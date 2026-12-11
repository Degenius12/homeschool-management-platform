import type { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { generateText } from 'ai'
import { z } from 'zod'
import { authOptions } from '../auth/[...nextauth]'
import { builtInAnswer, systemPrompt } from '@/src/lib/help/guide'

const bodySchema = z.object({
  audience: z.enum(['parent', 'kid']).default('parent'),
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().min(1).max(1000),
      })
    )
    .min(1)
    .max(20),
})

const HELP_MODEL = process.env.HELP_CHAT_MODEL || 'anthropic/claude-haiku-5.5'

/**
 * POST /api/help/chat
 * Answers a help question as Sunny, the help guide. Uses the Vercel AI Gateway when it is
 * reachable and falls back to the built-in guide answers when it is not.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const session = await getServerSession(req, res, authOptions)
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const parsed = bodySchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid request' })
  }
  const { audience, messages } = parsed.data
  const lastQuestion = [...messages].reverse().find((m) => m.role === 'user')?.content || ''

  try {
    const result = await generateText({
      model: HELP_MODEL,
      system: systemPrompt(audience),
      messages: messages.slice(-10),
      maxOutputTokens: 300,
      abortSignal: AbortSignal.timeout(12000),
    })
    const reply = result.text.trim()
    if (!reply) throw new Error('Empty reply')
    return res.status(200).json({ reply, source: 'ai' })
  } catch (error) {
    console.warn('[help chat] AI unavailable, using built-in guide:', error instanceof Error ? error.message : error)
    return res.status(200).json({ reply: builtInAnswer(lastQuestion, audience), source: 'guide' })
  }
}
