import { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { getFamilySettings } from '@/lib/family'
import { authOptions } from '../auth/[...nextauth]'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const session = await getServerSession(req, res, authOptions)
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const userId = session.user.id
  const { studentId, year } = req.query

  try {
    // The school year comes from the family's settings unless a year is asked for
    const settings = await getFamilySettings(userId)
    let startDate = new Date(settings.schoolYearStart)
    let endDate = new Date(settings.schoolYearEnd)
    if (year) {
      const startYear = parseInt(year as string)
      startDate = new Date(startYear, 7, 1) // August 1st
      endDate = new Date(startYear + 1, 6, 31) // July 31st
    }

    // Get attendance data
    const attendanceData = await prisma.attendance.findMany({
      where: {
        student: { userId },
        studentId: studentId as string || undefined,
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      include: {
        student: {
          select: { id: true, name: true, grade: true }
        }
      }
    })

    // Every student appears, including ones with no attendance yet
    const allStudents = await prisma.student.findMany({
      where: { userId, id: (studentId as string) || undefined },
      select: { id: true, name: true, grade: true },
      orderBy: { createdAt: 'asc' },
    })

    // Calculate Tennessee compliance metrics
    const compliance = calculateTennesseeCompliance(attendanceData, startDate, endDate, allStudents, settings.targetDays)

    res.status(200).json(compliance)
  } catch (error) {
    console.error('Compliance report error:', error)
    res.status(500).json({ error: 'Failed to generate compliance report' })
  }
}
function calculateTennesseeCompliance(
  attendanceData: any[],
  startDate: Date,
  endDate: Date,
  allStudents: Array<{ id: string; name: string; grade: string }> = [],
  targetDays = 180
) {
  const requiredDays = targetDays // Tennessee requires 180
  const requiredHoursPerDay = 4 // Minimum hours per day
  const totalRequiredHours = requiredDays * requiredHoursPerDay // 720 hours
  
  // Group by student
  const studentStats = attendanceData.reduce((acc, record) => {
    const studentId = record.studentId
    if (!acc[studentId]) {
      acc[studentId] = {
        student: record.student,
        totalHours: 0,
        totalDays: 0,
        records: []
      }
    }
    
    acc[studentId].totalHours += record.hoursCompleted
    if (record.hoursCompleted >= requiredHoursPerDay) {
      acc[studentId].totalDays += 1
    }
    acc[studentId].records.push(record)
    
    return acc
  }, {})

  for (const student of allStudents) {
    if (!studentStats[student.id]) {
      studentStats[student.id] = { student, totalHours: 0, totalDays: 0, records: [] }
    }
  }

  // How far through the school year we are, to judge on track or behind
  const now = Date.now()
  const span = Math.max(1, endDate.getTime() - startDate.getTime())
  const elapsed = Math.min(1, Math.max(0, (now - startDate.getTime()) / span))
  const expectedDays = Math.round(requiredDays * elapsed)

  // Calculate compliance for each student
  const complianceReport = Object.values(studentStats).map((stats: any) => {
    const hoursCompliance = (stats.totalHours / totalRequiredHours) * 100
    const daysCompliance = (stats.totalDays / requiredDays) * 100
    
    return {
      student: stats.student,
      totalHours: stats.totalHours,
      requiredHours: totalRequiredHours,
      hoursCompliance: Math.min(hoursCompliance, 100),
      totalDays: stats.totalDays,
      requiredDays: requiredDays,
      daysCompliance: Math.min(daysCompliance, 100),
      isCompliant: hoursCompliance >= 100 && daysCompliance >= 100,
      expectedDays,
      onTrack: stats.totalDays >= expectedDays - 3,
      records: stats.records
    }
  })

  return {
    schoolYear: `${startDate.getFullYear()}-${endDate.getFullYear()}`,
    reportDate: new Date().toISOString(),
    schoolYearStart: startDate.toISOString(),
    schoolYearEnd: endDate.toISOString(),
    expectedDays,
    requirements: {
      totalDays: requiredDays,
      hoursPerDay: requiredHoursPerDay,
      totalHours: totalRequiredHours
    },
    students: complianceReport
  }
}