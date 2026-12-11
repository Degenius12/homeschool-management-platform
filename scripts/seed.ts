import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

/**
 * Seeds a demo family for reviewing the screens: 2 kids, last week and this
 * week of lessons, and attendance since the start of the school year.
 * Sign in with demo@homeschool.com / demo123. Safe to run again: it replaces
 * the demo family's lessons and attendance and touches no other account.
 */
async function main() {
  console.log('🌱 Seeding the demo family...')

  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@homeschool.com' },
    update: {},
    create: {
      email: 'demo@homeschool.com',
      name: 'Demo Parent',
      password: await hash('demo123', 12),
    },
  })

  const kids = [
    { id: 'demo-student-1', name: 'Emma', grade: '5', dateOfBirth: new Date('2015-03-15'), avatar: '🦊' },
    { id: 'demo-student-2', name: 'Noah', grade: '3', dateOfBirth: new Date('2017-08-22'), avatar: '🦖' },
  ]

  for (const kid of kids) {
    const { avatar, ...data } = kid
    await prisma.student.upsert({
      where: { id: kid.id },
      update: { name: kid.name, grade: kid.grade },
      create: { ...data, userId: demoUser.id },
    })
    await prisma.studentReward.upsert({
      where: { studentId: kid.id },
      update: { avatar },
      create: { studentId: kid.id, avatar },
    })
  }
  const ids = kids.map((k) => k.id)

  // School year: August 1 to May 31 around today
  const now = new Date()
  const startYear = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1
  const schoolYearStart = new Date(Date.UTC(startYear, 7, 1))
  const schoolYearEnd = new Date(Date.UTC(startYear + 1, 4, 31))
  const subjects = ['Math', 'Reading', 'Language Arts', 'Science', 'History', 'Art']
  await prisma.familySettings.upsert({
    where: { userId: demoUser.id },
    update: { schoolYearStart, schoolYearEnd, targetDays: 180, subjects },
    create: { userId: demoUser.id, schoolYearStart, schoolYearEnd, targetDays: 180, subjects },
  })

  await prisma.lesson.deleteMany({ where: { studentId: { in: ids } } })
  await prisma.attendance.deleteMany({ where: { studentId: { in: ids } } })
  await prisma.progress.deleteMany({ where: { studentId: { in: ids } } })

  // Lessons: Monday to Friday of last week and this week
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  const plan: Record<string, Array<[string, string, number]>> = {
    'demo-student-1': [
      ['Math', 'Fractions practice', 45],
      ['Language Arts', 'Level 5 lesson', 45],
      ['Science', 'The water cycle', 40],
      ['History', 'Tennessee statehood', 30],
    ],
    'demo-student-2': [
      ['Math', 'Multiplication facts', 30],
      ['Reading', 'Read-aloud chapter', 30],
      ['Art', 'Watercolor leaves', 40],
    ],
  }
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const lessons: Array<{ studentId: string; subject: string; title: string; duration: number; date: Date; completed: boolean }> = []
  for (let offset = -7; offset < 5; offset++) {
    if (offset >= -2 && offset < 0) continue // skip last weekend
    const day = new Date(monday)
    day.setDate(monday.getDate() + offset)
    if (day.getDay() === 0 || day.getDay() === 6) continue
    for (const studentId of ids) {
      plan[studentId].forEach(([subject, title], index) => {
        const date = new Date(day)
        date.setHours(9 + index, 0, 0, 0)
        lessons.push({
          studentId,
          subject,
          title,
          duration: plan[studentId][index][2],
          date,
          // Past days are done; today is half done; later days are open
          completed: day < today || (day.getTime() === today.getTime() && index < 2),
        })
      })
    }
  }
  await prisma.lesson.createMany({ data: lessons })

  // Attendance: a full day for each weekday since the school year began,
  // with Noah a little behind pace so both statuses can be seen
  const attendance: Array<{ studentId: string; date: Date; hoursCompleted: number }> = []
  const cursor = new Date(schoolYearStart)
  const todayUtc = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
  let dayNumber = 0
  while (cursor < todayUtc) {
    const weekday = cursor.getUTCDay()
    if (weekday !== 0 && weekday !== 6) {
      dayNumber += 1
      if (dayNumber % 9 !== 0) {
        attendance.push({ studentId: ids[0], date: new Date(cursor), hoursCompleted: 4.5 })
      }
      if (dayNumber % 4 !== 0) {
        attendance.push({ studentId: ids[1], date: new Date(cursor), hoursCompleted: 4 })
      }
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }
  await prisma.attendance.createMany({ data: attendance })

  // Kid view: points, a few rewards and one request waiting for a parent
  const totals: Record<string, { points: number; xp: number }> = {
    'demo-student-1': { points: 120, xp: 365 },
    'demo-student-2': { points: 110, xp: 140 },
  }
  for (const id of ids) {
    await prisma.studentReward.update({
      where: { studentId: id },
      data: { ...totals[id], level: Math.floor(totals[id].xp / 100) + 1 },
    })
  }
  await prisma.rewardItem.deleteMany({ where: { userId: demoUser.id } })
  await prisma.rewardItem.createMany({
    data: [
      { id: 'demo-reward-1', userId: demoUser.id, name: '30 min game time', emoji: '🎮', cost: 100 },
      { id: 'demo-reward-2', userId: demoUser.id, name: 'Ice cream trip', emoji: '🍦', cost: 150 },
      { id: 'demo-reward-3', userId: demoUser.id, name: 'Pick family movie', emoji: '🎬', cost: 200 },
    ],
  })
  await prisma.rewardRequest.create({
    data: { studentId: ids[1], rewardItemId: 'demo-reward-1', cost: 100 },
  })
  await prisma.badge.deleteMany({ where: { studentId: { in: ids } } })

  await prisma.progress.createMany({
    data: [
      { studentId: ids[0], subject: 'Math', currentLevel: 'Grade 5', achievements: ['Finished the fractions unit'], percentage: 75 },
      { studentId: ids[1], subject: 'Reading', currentLevel: 'Grade 3', achievements: ['Read a first chapter book'], percentage: 68 },
    ],
  })

  console.log(`✅ Demo family ready: ${kids.length} kids, ${lessons.length} lessons, ${attendance.length} attendance days`)
  console.log('   Sign in with demo@homeschool.com / demo123')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Seeding failed:', e)
    await prisma.$disconnect()
    process.exit(1)
  })
