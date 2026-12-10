const { PrismaClient } = require('@prisma/client')
const { compare } = require('bcryptjs')

const prisma = new PrismaClient()

async function test() {
  const user = await prisma.user.findUnique({
    where: { email: 'demo@homeschool.com' }
  })

  console.log('User found:', user ? 'YES' : 'NO')
  if (user) {
    console.log('Email:', user.email)
    console.log('Password hash length:', user.password.length)
    console.log('Password hash start:', user.password.substring(0, 20))

    const testPassword = 'demo123'
    const isValid = await compare(testPassword, user.password)
    console.log('Password "demo123" valid:', isValid)
  }

  await prisma.$disconnect()
}

test().catch(console.error)
