import { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { attendanceSchema } from '@/lib/validations'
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
        const { studentId, month, year } = req.query
        const whereClause: any = {
          student: { userId }
        }
        
        if (studentId) {
          whereClause.studentId = studentId as string
        }
        
        if (month && year) {
          const startDate = new Date(parseInt(year as string), parseInt(month as string) - 1, 1)
          const endDate = new Date(parseInt(year as string), parseInt(month as string), 0)
          
          whereClause.date = {
            gte: startDate,
            lte: endDate
          }
        }

        const attendance = await prisma.attendance.findMany({
          where: whereClause,
          include: {
            student: {
              select: { id: true, name: true }
            }
          },
          orderBy: { date: 'desc' }
        })
        res.status(200).json(attendance)
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch attendance' })
      }
      break
    case 'POST':
      try {
        const validatedData = attendanceSchema.parse(req.body)
        
        // Verify student belongs to user
        const student = await prisma.student.findFirst({
          where: { id: validatedData.studentId, userId }
        })
        
        if (!student) {
          return res.status(404).json({ error: 'Student not found' })
        }

        const attendance = await prisma.attendance.upsert({
          where: {
            studentId_date: {
              studentId: validatedData.studentId,
              date: validatedData.date
            }
          },
          update: {
            hoursCompleted: validatedData.hoursCompleted,
            notes: validatedData.notes
          },
          create: validatedData,
          include: {
            student: {
              select: { id: true, name: true }
            }
          }
        })
        res.status(201).json(attendance)
      } catch (error) {
        if (error instanceof Error) {
          res.status(400).json({ error: error.message })
        } else {
          res.status(500).json({ error: 'Failed to create/update attendance' })
        }
      }
      break

    case 'PUT':
      try {
        const { id, ...updateData } = req.body
        const validatedData = attendanceSchema.partial().parse(updateData)
        
        // Verify attendance belongs to user's student
        const existingAttendance = await prisma.attendance.findFirst({
          where: { 
            id, 
            student: { userId }
          }
        })
        
        if (!existingAttendance) {
          return res.status(404).json({ error: 'Attendance record not found' })
        }

        const attendance = await prisma.attendance.update({
          where: { id },
          data: validatedData,
          include: {
            student: {
              select: { id: true, name: true }
            }
          }
        })
        res.status(200).json(attendance)
      } catch (error) {
        if (error instanceof Error) {
          res.status(400).json({ error: error.message })
        } else {
          res.status(500).json({ error: 'Failed to update attendance' })
        }
      }
      break

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT'])
      res.status(405).end(`Method ${req.method} Not Allowed`)
  }
}