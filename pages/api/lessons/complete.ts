import type { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { logAttendanceFromLessons } from '@/lib/attendance'
import { authOptions } from '../auth/[...nextauth]'

const bodySchema = z.object({
  id: z.string().min(1),
  completed: z.boolean(),
  /** The family's local calendar day, YYYY-MM-DD, used as the attendance date. */
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** Start and end of that local day as ISO times, to find the day's lessons. */
  dayStart: z.string(),
  dayEnd: z.string(),
})

/**
 * POST /api/lessons/complete
 * Checks a lesson off (or back on) and logs attendance for the day: hours are
 * the total time of that child's completed lessons. Hours a parent already
 * logged by hand are never lowered.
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
  const { id, completed, day, dayStart, dayEnd } = parsed.data

  try {
    const existing = await prisma.lesson.findFirst({ where: { id, student: { userId } } })
    if (!existing) return res.status(404).json({ error: 'Lesson not found' })

    const lesson = await prisma.lesson.update({
      where: { id },
      data: { completed },
      include: { student: { select: { id: true, name: true } } },
    })

    const hoursToday = await logAttendanceFromLessons(lesson.studentId, day, dayStart, dayEnd)

    return res.status(200).json({ lesson, hoursToday })
  } catch (error) {
    console.error('[lesson complete] failed:', error)
    return res.status(500).json({ error: 'Failed to update lesson' })
  }
}
