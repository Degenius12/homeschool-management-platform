import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Create a demo user
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@homeschool.com' },
    update: {},
    create: {
      email: 'demo@homeschool.com',
      name: 'Demo Parent',
      password: await hash('demo123', 12),
    },
  })

  console.log('✅ Created demo user:', demoUser.email)

  // Create demo students
  const students = await Promise.all([
    prisma.student.upsert({
      where: { id: 'demo-student-1' },
      update: {},
      create: {
        id: 'demo-student-1',
        name: 'Emma Johnson',
        grade: '5th Grade',
        dateOfBirth: new Date('2013-03-15'),
        userId: demoUser.id,
      },
    }),
    prisma.student.upsert({
      where: { id: 'demo-student-2' },
      update: {},
      create: {
        id: 'demo-student-2',
        name: 'Noah Johnson',
        grade: '3rd Grade',
        dateOfBirth: new Date('2015-08-22'),
        userId: demoUser.id,
      },
    }),
  ])

  console.log('✅ Created demo students:', students.map(s => s.name))

  // Create some demo lessons
  const lessons = await Promise.all([
    prisma.lesson.create({
      data: {
        title: 'Introduction to Fractions',
        subject: 'Mathematics',
        description: 'Learning basic fraction concepts',
        date: new Date(),
        duration: 45,
        completed: true,
        studentId: students[0].id,
      },
    }),
    prisma.lesson.create({
      data: {
        title: 'Reading Comprehension',
        subject: 'English Language Arts',
        description: 'Practice reading skills',
        date: new Date(),
        duration: 30,
        completed: false,
        studentId: students[1].id,
      },
    }),
  ])

  console.log('✅ Created demo lessons:', lessons.length)

  // Create demo attendance records
  const today = new Date()
  const attendance = await Promise.all([
    prisma.attendance.create({
      data: {
        date: today,
        hoursCompleted: 6.5,
        notes: 'Great progress today!',
        studentId: students[0].id,
      },
    }),
    prisma.attendance.create({
      data: {
        date: today,
        hoursCompleted: 4.5,
        notes: 'Focused well during reading time',
        studentId: students[1].id,
      },
    }),
  ])

  console.log('✅ Created demo attendance records:', attendance.length)

  // Create demo progress records
  const progress = await Promise.all([
    prisma.progress.create({
      data: {
        subject: 'Mathematics',
        currentLevel: 'Grade 5.2',
        achievements: ['Completed fractions unit', 'Mastered basic multiplication'],
        percentage: 75,
        studentId: students[0].id,
      },
    }),
    prisma.progress.create({
      data: {
        subject: 'Reading',
        currentLevel: 'Grade 3.1',
        achievements: ['Read first chapter book', 'Improved comprehension'],
        percentage: 68,
        studentId: students[1].id,
      },
    }),
  ])

  console.log('✅ Created demo progress records:', progress.length)

  console.log('🎉 Database seeding completed successfully!')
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