import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // Create demo user
  const hashedPassword = await hash('demo123', 10)

  const user = await prisma.user.upsert({
    where: { email: 'demo@homeschool.com' },
    update: {},
    create: {
      email: 'demo@homeschool.com',
      name: 'Demo User',
      password: hashedPassword,
    },
  })

  console.log('Created demo user:', user.email)

  // Create a demo student
  const student = await prisma.student.upsert({
    where: {
      id: 'demo-student-1'
    },
    update: {},
    create: {
      id: 'demo-student-1',
      name: 'John Doe',
      grade: '5th Grade',
      dateOfBirth: new Date('2014-09-01'),
      userId: user.id,
    },
  })

  console.log('Created demo student:', student.name)

  console.log('Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('Error during seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
