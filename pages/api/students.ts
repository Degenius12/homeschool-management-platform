import { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { studentSchema } from '@/lib/validations'
import { getAvatars, saveAvatar, streakFromDays, weekStartUtc } from '@/lib/family'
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
        const students = await prisma.student.findMany({
          where: { userId },
          orderBy: { createdAt: 'asc' }
        })

        // Extras for the cards: avatar, this week's progress and streak
        const ids = students.map((s) => s.id)
        const avatars = await getAvatars(ids)
        const now = new Date()
        const weekStart = weekStartUtc(now)
        const weekEnd = new Date(weekStart)
        weekEnd.setUTCDate(weekEnd.getUTCDate() + 7)
        const since = new Date(now)
        since.setUTCDate(since.getUTCDate() - 120)
        const recent = ids.length
          ? await prisma.lesson.findMany({
              where: { studentId: { in: ids }, date: { gte: since } },
              select: { studentId: true, date: true, completed: true },
            })
          : []

        const enriched = students.map((student) => {
          const mine = recent.filter((l) => l.studentId === student.id)
          const week = mine.filter((l) => l.date >= weekStart && l.date < weekEnd)
          const weekDone = week.filter((l) => l.completed).length
          const doneDays = new Set(
            mine.filter((l) => l.completed).map((l) => l.date.toISOString().slice(0, 10))
          )
          return {
            ...student,
            avatar: avatars[student.id] || null,
            weekTotal: week.length,
            weekDone,
            weekProgress: week.length ? Math.round((weekDone / week.length) * 100) : 0,
            streak: streakFromDays(doneDays, now),
          }
        })
        res.status(200).json(enriched)
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch students' })
      }
      break

    case 'POST':
      try {
        const { avatar, ...body } = req.body || {}
        const validatedData = studentSchema.parse(body)
        const student = await prisma.student.create({
          data: {
            ...validatedData,
            userId
          }
        })
        const cleanAvatar = typeof avatar === 'string' ? avatar.slice(0, 16) : ''
        const avatarSaved = cleanAvatar ? await saveAvatar(student.id, cleanAvatar) : false
        res.status(201).json({ ...student, avatar: avatarSaved ? cleanAvatar : null })
      } catch (error) {
        if (error instanceof Error) {
          res.status(400).json({ error: error.message })
        } else {
          res.status(500).json({ error: 'Failed to create student' })
        }
      }
      break
    case 'PUT':
      try {
        const { id, avatar: newAvatar, ...updateData } = req.body
        const validatedData = studentSchema.partial().parse(updateData)
        
        // Verify student belongs to user
        const existingStudent = await prisma.student.findFirst({
          where: { id, userId }
        })
        
        if (!existingStudent) {
          return res.status(404).json({ error: 'Student not found' })
        }

        const student = await prisma.student.update({
          where: { id },
          data: validatedData
        })
        if (typeof newAvatar === 'string' && newAvatar) {
          await saveAvatar(id, newAvatar.slice(0, 16))
        }
        res.status(200).json(student)
      } catch (error) {
        if (error instanceof Error) {
          res.status(400).json({ error: error.message })
        } else {
          res.status(500).json({ error: 'Failed to update student' })
        }
      }
      break

    case 'DELETE':
      try {
        const { id } = req.body
        
        // Verify student belongs to user
        const existingStudent = await prisma.student.findFirst({
          where: { id, userId }
        })
        
        if (!existingStudent) {
          return res.status(404).json({ error: 'Student not found' })
        }

        await prisma.student.delete({
          where: { id }
        })
        res.status(200).json({ message: 'Student deleted successfully' })
      } catch (error) {
        res.status(500).json({ error: 'Failed to delete student' })
      }
      break

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE'])
      res.status(405).end(`Method ${req.method} Not Allowed`)
  }
}