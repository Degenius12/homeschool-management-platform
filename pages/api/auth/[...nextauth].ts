import NextAuth, { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import { PrismaAdapter } from '@next-auth/prisma-adapter'
import { compare } from 'bcryptjs'
import { prisma } from '@/lib/prisma'

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/auth/login',
    signUp: '/auth/register',
  },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) {
            console.log('Missing credentials')
            return null
          }

          console.log('Looking for user:', credentials.email)
          console.log('About to call prisma.user.findUnique')

          const user = await prisma.user.findUnique({
            where: { email: credentials.email }
          })

          console.log('User lookup completed')
          console.log('User lookup result:', user ? 'FOUND' : 'NOT FOUND')
          console.log('User data:', JSON.stringify(user, null, 2))

          if (!user) {
            console.log('User not found')
            return null
          }

          console.log('User found, checking password')
          console.log('Password from DB length:', user.password?.length)
          console.log('Password from input length:', credentials.password?.length)

          const isPasswordValid = await compare(credentials.password, user.password)

          console.log('Password valid:', isPasswordValid)

          if (!isPasswordValid) {
            console.log('Password invalid - authentication failed')
            return null
          }

          console.log('Authentication successful!')
          return {
            id: user.id,
            email: user.email,
            name: user.name,
          }
        } catch (error) {
          console.error('Authorization error:', error)
          return null
        }
      }
    }),    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        return {
          ...token,
          id: user.id,
        }
      }
      return token
    },
    async session({ session, token }) {
      return {
        ...session,
        user: {
          ...session.user,
          id: token.id,
        },
      }
    },
  },
}

export default NextAuth(authOptions)