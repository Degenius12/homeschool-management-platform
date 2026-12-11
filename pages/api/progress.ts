import { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { progressSchema } from '@/lib/validations'
import { authOptions } from './auth/[...nextauth]'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const userId = session.user.id

  switch (req.method) {
    case 'GET':
      try {
        const { studentId } = req.query
        const whereClause: any = {
          student: { userId }
        }
        
        if (studentId) {
          whereClause.studentId = studentId as string
        }

        const progress = await prisma.progress.findMany({
          where: whereClause,
          include: {
            student: {
              select: { id: true, name: true }
            }
          },
          orderBy: { lastUpdated: 'desc' }
        })
        res.status(200).json(progress)
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch progress' })
      }
      break
    case 'POST':
      try {
        const validatedData = progressSchema.parse(req.body)
        
        // Verify student belongs to user
        const student = await prisma.student.findFirst({
          where: { id: validatedData.studentId, userId }
        })
        
        if (!student) {
          return res.status(404).json({ error: 'Student not found' })
        }

        const progress = await prisma.progress.upsert({
          where: {
            studentId_subject: {
              studentId: validatedData.studentId,
              subject: validatedData.subject
            }
          },
          update: {
            currentLevel: validatedData.currentLevel,
            achievements: validatedData.achievements,
            percentage: validatedData.percentage,
            lastUpdated: new Date()
          },
          create: validatedData,
          include: {
            student: {
              select: { id: true, name: true }
            }
          }
        })
        res.status(201).json(progress)
      } catch (error) {
        if (error instanceof Error) {
          res.status(400).json({ error: error.message })
        } else {
          res.status(500).json({ error: 'Failed to create/update progress' })
        }
      }
      break
    case 'PUT':
      try {
        const { id, ...updateData } = req.body
        const validatedData = progressSchema.partial().parse(updateData)
        
        // Verify progress belongs to user's student
        const existingProgress = await prisma.progress.findFirst({
          where: { 
            id, 
            student: { userId }
          }
        })
        
        if (!existingProgress) {
          return res.status(404).json({ error: 'Progress record not found' })
        }

        const progress = await prisma.progress.update({
          where: { id },
          data: {
            ...validatedData,
            lastUpdated: new Date()
          },
          include: {
            student: {
              select: { id: true, name: true }
            }
          }
        })
        res.status(200).json(progress)
      } catch (error) {
        if (error instanceof Error) {
          res.status(400).json({ error: error.message })
        } else {
          res.status(500).json({ error: 'Failed to update progress' })
        }
      }
      break

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT'])
      res.status(405).end(`Method ${req.method} Not Allowed`)
  }
}