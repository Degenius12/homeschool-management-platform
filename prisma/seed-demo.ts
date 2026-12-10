import { PrismaClient } from '@prisma/client'
import * as dotenv from 'dotenv'
import * as path from 'path'

// Load environment variables from .env.local
dotenv.config({ path: path.join(__dirname, '..', '.env.local') })

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding demo data...')

  // Find demo user
  const demoUser = await prisma.user.findUnique({
    where: { email: 'demo@homeschool.com' }
  })

  if (!demoUser) {
    console.error('Demo user not found. Please run the main seed first.')
    return
  }

  console.log('✅ Using existing demo user')

  // Delete existing demo data
  console.log('🗑️  Cleaning existing demo data...')
  const existingStudents = await prisma.student.findMany({ where: { userId: demoUser.id } })
  const studentIds = existingStudents.map(s => s.id)

  if (studentIds.length > 0) {
    await prisma.lesson.deleteMany({ where: { studentId: { in: studentIds } } })
    await prisma.attendance.deleteMany({ where: { studentId: { in: studentIds } } })
    await prisma.progress.deleteMany({ where: { studentId: { in: studentIds } } })
    await prisma.portfolio.deleteMany({ where: { studentId: { in: studentIds } } })
    await prisma.schedule.deleteMany({ where: { studentId: { in: studentIds } } })
  }
  await prisma.student.deleteMany({ where: { userId: demoUser.id } })

  // Create 5 students
  console.log('👨‍🎓 Creating 5 students...')

  const students = await Promise.all([
    prisma.student.create({
      data: {
        name: 'Emma Johnson',
        grade: '3rd Grade',
        dateOfBirth: new Date('2016-03-15'),
        userId: demoUser.id,
      }
    }),
    prisma.student.create({
      data: {
        name: 'Liam Smith',
        grade: '5th Grade',
        dateOfBirth: new Date('2014-08-22'),
        userId: demoUser.id,
      }
    }),
    prisma.student.create({
      data: {
        name: 'Olivia Davis',
        grade: '7th Grade',
        dateOfBirth: new Date('2012-11-10'),
        userId: demoUser.id,
      }
    }),
    prisma.student.create({
      data: {
        name: 'Noah Williams',
        grade: '9th Grade',
        dateOfBirth: new Date('2010-05-07'),
        userId: demoUser.id,
      }
    }),
    prisma.student.create({
      data: {
        name: 'Sophia Martinez',
        grade: '11th Grade',
        dateOfBirth: new Date('2008-09-18'),
        userId: demoUser.id,
      }
    }),
  ])

  console.log(`✅ Created ${students.length} students`)

  // Create lessons
  console.log('📚 Creating lessons...')

  const subjects = ['Math', 'Reading', 'Writing', 'Science', 'History', 'Art']
  const today = new Date()
  let lessonCount = 0

  for (const student of students) {
    // Create lessons for the past week and next week
    for (let dayOffset = -7; dayOffset <= 7; dayOffset++) {
      const lessonDate = new Date(today)
      lessonDate.setDate(lessonDate.getDate() + dayOffset)

      // Skip weekends
      if (lessonDate.getDay() === 0 || lessonDate.getDay() === 6) continue

      // 4-5 lessons per day
      const dailySubjects = subjects.slice(0, Math.floor(Math.random() * 2) + 4)

      for (const subject of dailySubjects) {
        const isPast = lessonDate < today
        const completed = isPast && Math.random() > 0.1 // 90% completion for past

        await prisma.lesson.create({
          data: {
            title: `${subject} - ${getLessonTitle(subject, student.grade)}`,
            description: getLessonDescription(subject),
            subject,
            date: lessonDate,
            duration: Math.floor(Math.random() * 30) + 30, // 30-60 min
            completed,
            studentId: student.id,
          }
        })
        lessonCount++
      }
    }
  }

  console.log(`✅ Created ${lessonCount} lessons`)

  // Create attendance
  console.log('📅 Creating attendance...')

  let attendanceCount = 0
  for (const student of students) {
    // Last 20 school days
    for (let dayOffset = -20; dayOffset < 0; dayOffset++) {
      const attDate = new Date(today)
      attDate.setDate(attDate.getDate() + dayOffset)

      if (attDate.getDay() === 0 || attDate.getDay() === 6) continue

      await prisma.attendance.create({
        data: {
          date: attDate,
          hoursCompleted: Math.floor(Math.random() * 2) + 4, // 4-6 hours
          notes: Math.random() > 0.95 ? 'Field trip day' : '',
          studentId: student.id,
        }
      })
      attendanceCount++
    }
  }

  console.log(`✅ Created ${attendanceCount} attendance records`)

  // Create progress
  console.log('📊 Creating progress...')

  let progressCount = 0
  for (const student of students) {
    for (const subject of subjects) {
      await prisma.progress.create({
        data: {
          subject,
          currentLevel: getGradeLevel(student.grade),
          percentage: Math.floor(Math.random() * 20) + 75, // 75-95%
          achievements: JSON.stringify([
            `Completed ${Math.floor(Math.random() * 10) + 15} lessons`,
            `Mastered ${Math.floor(Math.random() * 5) + 3} skills`,
          ]),
          studentId: student.id,
        }
      })
      progressCount++
    }
  }

  console.log(`✅ Created ${progressCount} progress records`)

  // Create portfolio
  console.log('🎨 Creating portfolio...')

  let portfolioCount = 0
  for (const student of students) {
    const numItems = Math.floor(Math.random() * 5) + 5

    for (let i = 0; i < numItems; i++) {
      const itemDate = new Date(today)
      itemDate.setDate(itemDate.getDate() - Math.floor(Math.random() * 60))

      await prisma.portfolio.create({
        data: {
          title: `${subjects[Math.floor(Math.random() * subjects.length)]} Project ${i + 1}`,
          description: 'Completed assignment demonstrating understanding',
          category: subjects[Math.floor(Math.random() * subjects.length)],
          dateCreated: itemDate,
          studentId: student.id,
        }
      })
      portfolioCount++
    }
  }

  console.log(`✅ Created ${portfolioCount} portfolio items`)

  // Create schedules
  console.log('🗓️  Creating schedules...')

  let scheduleCount = 0
  const days = [1, 2, 3, 4, 5] // Monday-Friday (0=Sunday, 6=Saturday)
  const times = ['8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '1:00 PM', '2:00 PM']

  for (const student of students) {
    for (const day of days) {
      const dailySubjects = subjects.slice(0, 4)

      for (let i = 0; i < dailySubjects.length; i++) {
        await prisma.schedule.create({
          data: {
            dayOfWeek: day,
            timeSlot: `${times[i]}-${times[i + 1] || '3:00 PM'}`,
            subject: dailySubjects[i],
            studentId: student.id,
          }
        })
        scheduleCount++
      }
    }
  }

  console.log(`✅ Created ${scheduleCount} schedule items`)

  console.log('\n🎉 Demo data seeding completed!')
  console.log(`\n📊 Summary:`)
  console.log(`   👨‍🎓 Students: ${students.length}`)
  console.log(`   📚 Lessons: ${lessonCount}`)
  console.log(`   📅 Attendance: ${attendanceCount}`)
  console.log(`   📊 Progress: ${progressCount}`)
  console.log(`   🎨 Portfolio: ${portfolioCount}`)
  console.log(`   🗓️  Schedules: ${scheduleCount}`)
}

function getLessonTitle(subject: string, grade: string): string {
  const titles: Record<string, string[]> = {
    Math: ['Addition', 'Fractions', 'Algebra', 'Geometry', 'Calculus'],
    Reading: ['Phonics', 'Comprehension', 'Literature', 'Analysis'],
    Writing: ['Sentences', 'Paragraphs', 'Essays', 'Research'],
    Science: ['Life Science', 'Earth Science', 'Biology', 'Chemistry'],
    History: ['Local History', 'US History', 'World History'],
    Art: ['Drawing', 'Painting', 'Sculpture']
  }

  const list = titles[subject] || ['Lesson']
  return list[Math.floor(Math.random() * list.length)]
}

function getLessonDescription(subject: string): string {
  return `Practice and learning activities for ${subject}`
}

function getGradeLevel(grade: string): string {
  const num = parseInt(grade)
  if (num <= 5) return 'Elementary'
  if (num <= 8) return 'Middle School'
  return 'High School'
}

main()
  .catch((e) => {
    console.error('❌ Error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
