import { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { lessonSchema } from '@/lib/validations'
import { authOptions } from '../auth/[...nextauth]'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const userId = session.user.id

  switch (req.method) {
    case 'GET':
      try {
        const { studentId, date } = req.query
        const whereClause: any = {
          student: { userId }
        }
        
        if (studentId) {
          whereClause.studentId = studentId as string
        }
        
        if (date) {
          const queryDate = new Date(date as string)
          const nextDay = new Date(queryDate)
          nextDay.setDate(queryDate.getDate() + 1)
          
          whereClause.date = {
            gte: queryDate,
            lt: nextDay
          }
        }

        const lessons = await prisma.lesson.findMany({
          where: whereClause,
          include: {
            student: {
              select: { id: true, name: true }
            }
          },
          orderBy: { date: 'asc' }
        })
        res.status(200).json(lessons)
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch lessons' })
      }
      break
    case 'POST':
      try {
        const validatedData = lessonSchema.parse(req.body)
        
        // Verify student belongs to user
        const student = await prisma.student.findFirst({
          where: { id: validatedData.studentId, userId }
        })
        
        if (!student) {
          return res.status(404).json({ error: 'Student not found' })
        }

        const lesson = await prisma.lesson.create({
          data: validatedData,
          include: {
            student: {
              select: { id: true, name: true }
            }
          }
        })
        res.status(201).json(lesson)
      } catch (error) {
        if (error instanceof Error) {
          res.status(400).json({ error: error.message })
        } else {
          res.status(500).json({ error: 'Failed to create lesson' })
        }
      }
      break

    case 'PUT':
      try {
        const { id, ...updateData } = req.body
        const validatedData = lessonSchema.partial().parse(updateData)
        
        // Verify lesson belongs to user's student
        const existingLesson = await prisma.lesson.findFirst({
          where: { 
            id, 
            student: { userId }
          }
        })
        
        if (!existingLesson) {
          return res.status(404).json({ error: 'Lesson not found' })
        }

        const lesson = await prisma.lesson.update({
          where: { id },
          data: validatedData,
          include: {
            student: {
              select: { id: true, name: true }
            }
          }
        })
        res.status(200).json(lesson)
      } catch (error) {
        if (error instanceof Error) {
          res.status(400).json({ error: error.message })
        } else {
          res.status(500).json({ error: 'Failed to update lesson' })
        }
      }
      break
    case 'DELETE':
      try {
        const { id } = req.body
        
        // Verify lesson belongs to user's student
        const existingLesson = await prisma.lesson.findFirst({
          where: { 
            id, 
            student: { userId }
          }
        })
        
        if (!existingLesson) {
          return res.status(404).json({ error: 'Lesson not found' })
        }

        await prisma.lesson.delete({
          where: { id }
        })
        res.status(200).json({ message: 'Lesson deleted successfully' })
      } catch (error) {
        res.status(500).json({ error: 'Failed to delete lesson' })
      }
      break

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE'])
      res.status(405).end(`Method ${req.method} Not Allowed`)
  }
}