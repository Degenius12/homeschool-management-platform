import { prisma } from './prisma'
import { streakFromDays } from './family'
import { subjectStyle } from './subjects'

/** Points and XP a child earns for finishing one lesson. */
export const POINTS_PER_LESSON = 10
export const XP_PER_LEVEL = 100

const LEVEL_TITLES = [
  'New Adventurer',
  'Eager Learner',
  'Bright Thinker',
  'Curious Explorer',
  'Super Scholar',
  'Quest Champion',
  'Master Explorer',
  'Wisdom Wizard',
  'Learning Legend',
]

export function levelInfo(xp: number) {
  const level = Math.floor(xp / XP_PER_LEVEL) + 1
  return {
    level,
    title: LEVEL_TITLES[Math.min(level, LEVEL_TITLES.length) - 1],
    xpInLevel: xp % XP_PER_LEVEL,
    xpPerLevel: XP_PER_LEVEL,
  }
}

interface BadgeStats {
  lessonsDone: number
  readingDone: number
  streak: number
  xp: number
}

export const BADGES: Array<{ key: string; emoji: string; label: string; hint: string; earned: (s: BadgeStats) => boolean }> = [
  { key: 'first-quest', emoji: '🌱', label: 'First quest', hint: 'Finish your first quest', earned: (s) => s.lessonsDone >= 1 },
  { key: 'bookworm', emoji: '📖', label: 'Bookworm', hint: 'Finish 5 reading quests', earned: (s) => s.readingDone >= 5 },
  { key: 'streak-5', emoji: '🔥', label: '5-day streak', hint: 'Learn 5 days in a row', earned: (s) => s.streak >= 5 },
  { key: 'rocket', emoji: '🚀', label: 'Rocket', hint: 'Finish 25 quests', earned: (s) => s.lessonsDone >= 25 },
  { key: 'big-brain', emoji: '🧠', label: 'Big brain', hint: 'Reach Level 5', earned: (s) => s.xp >= 4 * XP_PER_LEVEL },
  { key: 'royal', emoji: '👑', label: 'Royal learner', hint: 'Learn 20 days in a row', earned: (s) => s.streak >= 20 },
]

async function badgeStats(studentId: string, xp: number): Promise<BadgeStats> {
  const done = await prisma.lesson.findMany({
    where: { studentId, completed: true },
    select: { subject: true, date: true },
  })
  const days = new Set(done.map((l) => l.date.toISOString().slice(0, 10)))
  return {
    lessonsDone: done.length,
    readingDone: done.filter((l) => subjectStyle(l.subject).key === 'reading').length,
    streak: streakFromDays(days),
    xp,
  }
}

/** Everything the kid screen shows besides the day's lessons. Works (with zeros) before the reward tables exist. */
export async function getKidState(userId: string, studentId: string) {
  let reward: any = null
  let ready = true
  try {
    reward = await prisma.studentReward.findUnique({ where: { studentId } })
  } catch {
    ready = false
  }
  const xp = reward?.xp || 0
  const stats = await badgeStats(studentId, xp)

  let earnedKeys = new Set<string>()
  let rewards: Array<{ id: string; name: string; emoji: string; cost: number; pending: boolean }> = []
  try {
    const earned = await prisma.badge.findMany({ where: { studentId }, select: { key: true } })
    earnedKeys = new Set(earned.map((b) => b.key))
    // Award anything newly earned
    const fresh = BADGES.filter((b) => !earnedKeys.has(b.key) && b.earned(stats))
    if (fresh.length) {
      await prisma.badge.createMany({
        data: fresh.map((b) => ({ studentId, key: b.key })),
        skipDuplicates: true,
      })
      fresh.forEach((b) => earnedKeys.add(b.key))
    }
    const items = await prisma.rewardItem.findMany({
      where: { userId, active: true },
      orderBy: { cost: 'asc' },
      include: { requests: { where: { studentId, status: 'pending' }, select: { id: true } } },
    })
    rewards = items.map((i) => ({ id: i.id, name: i.name, emoji: i.emoji, cost: i.cost, pending: i.requests.length > 0 }))
  } catch {
    ready = false
  }

  return {
    ready,
    avatar: reward?.avatar || null,
    points: reward?.points || 0,
    xp,
    ...levelInfo(xp),
    streak: stats.streak,
    badges: BADGES.map((b) => ({ key: b.key, emoji: b.emoji, label: b.label, hint: b.hint, earned: earnedKeys.has(b.key) })),
    rewards,
  }
}

/** Adds the points for one finished lesson. Returns false if the reward table is missing. */
export async function awardLessonPoints(studentId: string): Promise<boolean> {
  try {
    const row = await prisma.studentReward.upsert({
      where: { studentId },
      update: { points: { increment: POINTS_PER_LESSON }, xp: { increment: POINTS_PER_LESSON }, lastActiveDate: new Date() },
      create: { studentId, points: POINTS_PER_LESSON, xp: POINTS_PER_LESSON, lastActiveDate: new Date() },
    })
    await prisma.studentReward.update({ where: { studentId }, data: { level: levelInfo(row.xp).level } })
    return true
  } catch {
    return false
  }
}

export async function hasKidPin(userId: string): Promise<boolean> {
  try {
    const row = await prisma.familySettings.findUnique({ where: { userId }, select: { kidPinHash: true } })
    return !!row?.kidPinHash
  } catch {
    return false
  }
}
