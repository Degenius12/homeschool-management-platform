import type { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getFamilySettings } from '@/lib/family'
import { authOptions } from './auth/[...nextauth]'

const updateSchema = z.object({
  schoolYearStart: z.string().optional(),
  schoolYearEnd: z.string().optional(),
  targetDays: z.number().int().min(1).max(366).optional(),
  subjects: z.array(z.string().min(1).max(40)).max(20).optional(),
})

/** GET/PUT /api/family: school year, 180-day target and chosen subjects. */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ error: 'Unauthorized' })
  const userId = session.user.id

  if (req.method === 'GET') {
    return res.status(200).json(await getFamilySettings(userId))
  }

  if (req.method === 'PUT') {
    const parsed = updateSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: 'Invalid settings' })
    const { schoolYearStart, schoolYearEnd, targetDays, subjects } = parsed.data
    const data: any = {}
    if (schoolYearStart) data.schoolYearStart = new Date(schoolYearStart)
    if (schoolYearEnd) data.schoolYearEnd = new Date(schoolYearEnd)
    if (targetDays) data.targetDays = targetDays
    if (subjects) data.subjects = subjects
    if (data.schoolYearStart && data.schoolYearEnd && data.schoolYearEnd <= data.schoolYearStart) {
      return res.status(400).json({ error: 'The school year must end after it starts' })
    }
    try {
      await prisma.familySettings.upsert({
        where: { userId },
        update: data,
        create: { userId, ...data },
      })
    } catch (error) {
      console.error('[family settings] save failed:', error)
      return res.status(503).json({
        error: 'Settings could not be saved yet. The database needs the redesign tables (docs/redesign-tables.sql).',
      })
    }
    return res.status(200).json(await getFamilySettings(userId))
  }

  res.setHeader('Allow', ['GET', 'PUT'])
  return res.status(405).end(`Method ${req.method} Not Allowed`)
}
