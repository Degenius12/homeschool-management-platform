import { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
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
    const currentYear = year ? parseInt(year as string) : new Date().getFullYear()
    const startDate = new Date(currentYear, 7, 1) // August 1st (school year start)
    const endDate = new Date(currentYear + 1, 6, 31) // July 31st (school year end)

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

    // Calculate Tennessee compliance metrics
    const compliance = calculateTennesseeCompliance(attendanceData, startDate, endDate)

    res.status(200).json(compliance)
  } catch (error) {
    console.error('Compliance report error:', error)
    res.status(500).json({ error: 'Failed to generate compliance report' })
  }
}
function calculateTennesseeCompliance(attendanceData: any[], startDate: Date, endDate: Date) {
  const requiredDays = 180 // Tennessee requirement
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
      records: stats.records
    }
  })

  return {
    schoolYear: `${startDate.getFullYear()}-${endDate.getFullYear()}`,
    reportDate: new Date().toISOString(),
    requirements: {
      totalDays: requiredDays,
      hoursPerDay: requiredHoursPerDay,
      totalHours: totalRequiredHours
    },
    students: complianceReport
  }
}