import type { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { getKidState, hasKidPin } from '@/lib/kid'
import { authOptions } from '../auth/[...nextauth]'

/** GET /api/kid/:studentId?dayStart&dayEnd: one child's day for the kid view. */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  }
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ error: 'Unauthorized' })
  const userId = session.user.id

  const studentId = String(req.query.studentId)
  const dayStart = new Date(String(req.query.dayStart))
  const dayEnd = new Date(String(req.query.dayEnd))
  if (isNaN(dayStart.getTime()) || isNaN(dayEnd.getTime())) {
    return res.status(400).json({ error: 'Invalid day' })
  }

  try {
    const student = await prisma.student.findFirst({ where: { id: studentId, userId } })
    if (!student) return res.status(404).json({ error: 'Student not found' })

    const lessons = await prisma.lesson.findMany({
      where: { studentId, date: { gte: dayStart, lt: dayEnd } },
      orderBy: { date: 'asc' },
      select: { id: true, title: true, subject: true, duration: true, completed: true },
    })
    const state = await getKidState(userId, studentId)
    return res.status(200).json({
      student: { id: student.id, name: student.name },
      lessons,
      hasPin: await hasKidPin(userId),
      ...state,
    })
  } catch (error) {
    console.error('[kid view] failed:', error)
    return res.status(500).json({ error: 'Could not load the day' })
  }
}
