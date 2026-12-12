import { prisma } from './prisma'

export interface FamilySettingsData {
  schoolYearStart: string
  schoolYearEnd: string
  targetDays: number
  subjects: string[]
  /** False when the settings table is missing or nothing was saved yet. */
  saved: boolean
}

/** Default school year: August 1 to May 31 around today's date. */
export function defaultSchoolYear(now = new Date()) {
  const startYear = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1
  return {
    start: new Date(Date.UTC(startYear, 7, 1)),
    end: new Date(Date.UTC(startYear + 1, 4, 31)),
  }
}

/**
 * Reads a family's settings. The table is new, so a database that does not
 * have it yet gets the defaults instead of an error.
 */
export async function getFamilySettings(userId: string): Promise<FamilySettingsData> {
  const fallback = defaultSchoolYear()
  let row: any = null
  try {
    row = await prisma.familySettings.findUnique({ where: { userId } })
  } catch (error) {
    console.warn('[family settings] table not available, using defaults')
  }
  return {
    schoolYearStart: (row?.schoolYearStart || fallback.start).toISOString(),
    schoolYearEnd: (row?.schoolYearEnd || fallback.end).toISOString(),
    targetDays: row?.targetDays || 180,
    subjects: row?.subjects || [],
    saved: !!row,
  }
}

/** Avatars by student id. Empty when the rewards table is missing. */
export async function getAvatars(studentIds: string[]): Promise<Record<string, string>> {
  if (studentIds.length === 0) return {}
  try {
    const rows = await prisma.studentReward.findMany({
      where: { studentId: { in: studentIds } },
      select: { studentId: true, avatar: true },
    })
    const map: Record<string, string> = {}
    for (const row of rows) if (row.avatar) map[row.studentId] = row.avatar
    return map
  } catch {
    return {}
  }
}

export async function saveAvatar(studentId: string, avatar: string): Promise<boolean> {
  try {
    await prisma.studentReward.upsert({
      where: { studentId },
      update: { avatar },
      create: { studentId, avatar },
    })
    return true
  } catch {
    return false
  }
}

/** Monday 00:00 UTC of the week holding the given date. */
export function weekStartUtc(date: Date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
  const day = (d.getUTCDay() + 6) % 7
  d.setUTCDate(d.getUTCDate() - day)
  return d
}

/**
 * Consecutive days, ending today or yesterday, with at least one completed
 * lesson. `days` holds YYYY-MM-DD strings.
 */
export function streakFromDays(days: Set<string>, today = new Date()): number {
  const cursor = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()))
  const key = (d: Date) => d.toISOString().slice(0, 10)
  if (!days.has(key(cursor))) cursor.setUTCDate(cursor.getUTCDate() - 1)
  let streak = 0
  while (days.has(key(cursor))) {
    streak += 1
    cursor.setUTCDate(cursor.getUTCDate() - 1)
    // Weekends do not break a streak
    while (!days.has(key(cursor)) && (cursor.getUTCDay() === 0 || cursor.getUTCDay() === 6)) {
      cursor.setUTCDate(cursor.getUTCDate() - 1)
    }
  }
  return streak
}
