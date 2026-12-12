import type { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { authOptions } from '../auth/[...nextauth]'

const itemSchema = z.object({
  name: z.string().trim().min(1).max(60),
  emoji: z.string().trim().min(1).max(8).default('🎁'),
  cost: z.number().int().min(1).max(100000),
})

const MISSING = 'Rewards need the kid view tables in the database first.'

/**
 * Rewards a parent offers, plus what the kids have asked for.
 * GET: { items, requests, ready }. POST: add. PUT ?id=: edit. DELETE ?id=: remove.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ error: 'Unauthorized' })
  const userId = session.user.id
  const id = typeof req.query.id === 'string' ? req.query.id : ''

  try {
    if (req.method === 'GET') {
      const items = await prisma.rewardItem.findMany({ where: { userId, active: true }, orderBy: { cost: 'asc' } })
      const requests = await prisma.rewardRequest.findMany({
        where: { student: { userId } },
        orderBy: { createdAt: 'desc' },
        take: 30,
        include: {
          student: { select: { id: true, name: true, reward: { select: { points: true, avatar: true } } } },
          rewardItem: { select: { name: true, emoji: true } },
        },
      })
      return res.status(200).json({ items, requests, ready: true })
    }

    if (req.method === 'POST') {
      const parsed = itemSchema.safeParse(req.body)
      if (!parsed.success) return res.status(400).json({ error: 'A reward needs a name and a point cost' })
      const item = await prisma.rewardItem.create({ data: { userId, ...parsed.data } })
      return res.status(201).json(item)
    }

    if (req.method === 'PUT' || req.method === 'DELETE') {
      const existing = await prisma.rewardItem.findFirst({ where: { id, userId } })
      if (!existing) return res.status(404).json({ error: 'Reward not found' })
      if (req.method === 'DELETE') {
        // Kept (inactive) so past requests still show what was asked for
        await prisma.rewardItem.update({ where: { id }, data: { active: false } })
        await prisma.rewardRequest.updateMany({
          where: { rewardItemId: id, status: 'pending' },
          data: { status: 'denied', resolvedAt: new Date() },
        })
        return res.status(200).json({ ok: true })
      }
      const parsed = itemSchema.safeParse(req.body)
      if (!parsed.success) return res.status(400).json({ error: 'A reward needs a name and a point cost' })
      return res.status(200).json(await prisma.rewardItem.update({ where: { id }, data: parsed.data }))
    }
  } catch (error: any) {
    if (error?.code === 'P2021' || error?.code === 'P2022') {
      if (req.method === 'GET') return res.status(200).json({ items: [], requests: [], ready: false })
      return res.status(503).json({ error: MISSING })
    }
    console.error('[rewards] failed:', error)
    return res.status(500).json({ error: 'Something went wrong with rewards' })
  }

  res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE'])
  return res.status(405).end(`Method ${req.method} Not Allowed`)
}
