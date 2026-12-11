import { prisma } from './prisma'

/**
 * Logs attendance for a child's day from their completed lessons: hours are
 * the total time of the lessons done that day. Hours a parent already logged
 * by hand are never lowered. Returns the hours now on record.
 */
export async function logAttendanceFromLessons(
  studentId: string,
  day: string,
  dayStart: string,
  dayEnd: string
): Promise<number> {
  const doneToday = await prisma.lesson.findMany({
    where: { studentId, completed: true, date: { gte: new Date(dayStart), lt: new Date(dayEnd) } },
    select: { duration: true },
  })
  const lessonHours = Math.round((doneToday.reduce((sum, l) => sum + l.duration, 0) / 60) * 100) / 100

  const date = new Date(`${day}T00:00:00.000Z`)
  const key = { studentId_date: { studentId, date } }
  const current = await prisma.attendance.findUnique({ where: key })
  if (lessonHours > (current?.hoursCompleted || 0)) {
    const saved = await prisma.attendance.upsert({
      where: key,
      update: { hoursCompleted: lessonHours },
      create: { studentId, date, hoursCompleted: lessonHours, notes: 'Logged from completed lessons' },
    })
    return saved.hoursCompleted
  }
  return current?.hoursCompleted || 0
}
