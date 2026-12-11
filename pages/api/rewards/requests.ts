import type { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { authOptions } from '../auth/[...nextauth]'

const bodySchema = z.object({ id: z.string().min(1), action: z.enum(['approve', 'deny']) })

/** PUT /api/rewards/requests: a parent approves (points are taken) or declines a child's request. */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'PUT') {
    res.setHeader('Allow', ['PUT'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  }
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ error: 'Unauthorized' })
  const userId = session.user.id

  const parsed = bodySchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid request' })
  const { id, action } = parsed.data

  try {
    const request = await prisma.rewardRequest.findFirst({
      where: { id, status: 'pending', student: { userId } },
      include: { student: { include: { reward: true } } },
    })
    if (!request) return res.status(404).json({ error: 'Request not found' })

    if (action === 'deny') {
      await prisma.rewardRequest.update({ where: { id }, data: { status: 'denied', resolvedAt: new Date() } })
      return res.status(200).json({ ok: true })
    }

    if ((request.student.reward?.points || 0) < request.cost) {
      return res.status(400).json({ error: `${request.student.name} does not have enough points for this` })
    }
    await prisma.$transaction([
      prisma.studentReward.update({
        where: { studentId: request.studentId },
        data: { points: { decrement: request.cost } },
      }),
      prisma.rewardRequest.update({ where: { id }, data: { status: 'approved', resolvedAt: new Date() } }),
    ])
    return res.status(200).json({ ok: true })
  } catch (error) {
    console.error('[reward requests] failed:', error)
    return res.status(500).json({ error: 'Could not update that request' })
  }
}
