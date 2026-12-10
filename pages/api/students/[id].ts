import { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '../auth/[...nextauth]'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const userId = session.user.id
  const { id } = req.query

  if (typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid student ID' })
  }

  switch (req.method) {
    case 'GET':
      try {
        const student = await prisma.student.findFirst({
          where: {
            id,
            userId
          },
          include: {
            lessons: {
              orderBy: { date: 'desc' },
              take: 10
            },
            attendance: {
              orderBy: { date: 'desc' },
              take: 10
            },
            progress: true,
            portfolio: {
              orderBy: { dateCreated: 'desc' },
              take: 10
            }
          }
        })

        if (!student) {
          return res.status(404).json({ error: 'Student not found' })
        }

        res.status(200).json(student)
      } catch (error) {
        console.error('Error fetching student:', error)
        res.status(500).json({ error: 'Failed to fetch student' })
      }
      break

    default:
      res.setHeader('Allow', ['GET'])
      res.status(405).end(`Method ${req.method} Not Allowed`)
  }
}
