import type { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getKidState } from '@/lib/kid'
import { authOptions } from '../auth/[...nextauth]'

const bodySchema = z.object({ studentId: z.string().min(1), rewardItemId: z.string().min(1) })

/** POST /api/kid/redeem: a child asks for a reward. A parent approves it in Settings. */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  }
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ error: 'Unauthorized' })
  const userId = session.user.id

  const parsed = bodySchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid request' })
  const { studentId, rewardItemId } = parsed.data

  try {
    const student = await prisma.student.findFirst({ where: { id: studentId, userId }, include: { reward: true } })
    const item = await prisma.rewardItem.findFirst({ where: { id: rewardItemId, userId, active: true } })
    if (!student || !item) return res.status(404).json({ error: 'Not found' })

    const pending = await prisma.rewardRequest.findMany({ where: { studentId, status: 'pending' } })
    if (pending.some((r) => r.rewardItemId === item.id)) {
      return res.status(409).json({ error: 'You already asked for this one' })
    }
    // Points already promised to other pending requests cannot be spent twice
    const promised = pending.reduce((sum, r) => sum + r.cost, 0)
    if ((student.reward?.points || 0) - promised < item.cost) {
      return res.status(400).json({ error: 'Not enough points yet' })
    }
    await prisma.rewardRequest.create({ data: { studentId, rewardItemId: item.id, cost: item.cost } })
    return res.status(201).json(await getKidState(userId, studentId))
  } catch (error) {
    console.error('[kid redeem] failed:', error)
    return res.status(500).json({ error: 'Could not ask for that reward' })
  }
}
