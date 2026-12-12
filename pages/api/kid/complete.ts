import type { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { logAttendanceFromLessons } from '@/lib/attendance'
import { awardLessonPoints, getKidState, POINTS_PER_LESSON } from '@/lib/kid'
import { authOptions } from '../auth/[...nextauth]'

const bodySchema = z.object({
  id: z.string().min(1),
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dayStart: z.string(),
  dayEnd: z.string(),
})

/**
 * POST /api/kid/complete: a child taps "Done!". Marks the lesson complete,
 * logs the day's attendance and adds points. A lesson that is already done
 * earns nothing, so tapping twice cannot add points twice.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  }
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ error: 'Unauthorized' })
  const userId = session.user.id

  const parsed = bodySchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid request' })
  const { id, day, dayStart, dayEnd } = parsed.data

  try {
    const lesson = await prisma.lesson.findFirst({ where: { id, student: { userId } } })
    if (!lesson) return res.status(404).json({ error: 'Lesson not found' })

    // Only the request that flips the lesson to done earns the points
    const flipped = await prisma.lesson.updateMany({ where: { id, completed: false }, data: { completed: true } })
    let earned = 0
    if (flipped.count === 1) {
      await logAttendanceFromLessons(lesson.studentId, day, dayStart, dayEnd)
      if (await awardLessonPoints(lesson.studentId)) earned = POINTS_PER_LESSON
    }
    const state = await getKidState(userId, lesson.studentId)
    return res.status(200).json({ earned, ...state })
  } catch (error) {
    console.error('[kid complete] failed:', error)
    return res.status(500).json({ error: 'Could not save that' })
  }
}
