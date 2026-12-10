import { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from './auth/[...nextauth]'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const userId = session.user.id
  const { studentId } = req.query

  if (typeof studentId !== 'string') {
    return res.status(400).json({ error: 'Invalid student ID' })
  }

  switch (req.method) {
    case 'GET':
      try {
        // Verify the student belongs to the user
        const student = await prisma.student.findFirst({
          where: {
            id: studentId,
            userId
          }
        })

        if (!student) {
          return res.status(404).json({ error: 'Student not found' })
        }

        const portfolio = await prisma.portfolio.findMany({
          where: { studentId },
          orderBy: { dateCreated: 'desc' }
        })

        res.status(200).json(portfolio)
      } catch (error) {
        console.error('Error fetching portfolio:', error)
        res.status(500).json({ error: 'Failed to fetch portfolio' })
      }
      break

    default:
      res.setHeader('Allow', ['GET'])
      res.status(405).end(`Method ${req.method} Not Allowed`)
  }
}
