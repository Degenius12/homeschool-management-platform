import type { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { compare, hash } from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { hasKidPin } from '@/lib/kid'
import { authOptions } from '../auth/[...nextauth]'

const pinSchema = z.object({ pin: z.string().regex(/^\d{4}$/) })
const setSchema = z.object({ pin: z.string().regex(/^\d{4}$/).nullable() })

/**
 * Parent PIN for leaving the kid view.
 * GET: { hasPin }. PUT { pin | null }: set or remove. POST { pin }: check it.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ error: 'Unauthorized' })
  const userId = session.user.id

  if (req.method === 'GET') {
    return res.status(200).json({ hasPin: await hasKidPin(userId) })
  }

  if (req.method === 'PUT') {
    const parsed = setSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: 'The PIN must be 4 digits' })
    try {
      const kidPinHash = parsed.data.pin ? await hash(parsed.data.pin, 10) : null
      await prisma.familySettings.upsert({
        where: { userId },
        update: { kidPinHash },
        create: { userId, kidPinHash },
      })
      return res.status(200).json({ hasPin: !!kidPinHash })
    } catch (error) {
      console.error('[kid pin] save failed:', error)
      return res.status(503).json({ error: 'The PIN could not be saved yet. The database needs the kid view tables.' })
    }
  }

  if (req.method === 'POST') {
    const parsed = pinSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: 'The PIN must be 4 digits' })
    try {
      const row = await prisma.familySettings.findUnique({ where: { userId }, select: { kidPinHash: true } })
      if (!row?.kidPinHash) return res.status(200).json({ ok: true })
      const ok = await compare(parsed.data.pin, row.kidPinHash)
      return res.status(ok ? 200 : 403).json(ok ? { ok: true } : { error: 'That PIN is not right' })
    } catch {
      return res.status(200).json({ ok: true })
    }
  }

  res.setHeader('Allow', ['GET', 'PUT', 'POST'])
  return res.status(405).end(`Method ${req.method} Not Allowed`)
}
