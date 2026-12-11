import type { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { issueSignedToken, presignUrl } from '@vercel/blob'
import { prisma } from '@/lib/prisma'
import { authOptions } from '../../auth/[...nextauth]'

// Opens one of the signed-in family's PDFs: checks ownership, then redirects to a
// short-lived signed link, so large books stream straight from storage.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const session = await getServerSession(req, res, authOptions)
  if (!session?.user?.id) return res.status(401).json({ error: 'Unauthorized' })

  const id = req.query.id
  if (typeof id !== 'string') return res.status(400).json({ error: 'Missing id' })

  const resource = await prisma.curriculumResource.findFirst({
    where: { id, userId: session.user.id },
  })
  if (!resource) return res.status(404).json({ error: 'Not found' })

  try {
    const validUntil = Date.now() + 60 * 60 * 1000 // 1 hour
    const token = await issueSignedToken({
      pathname: resource.pathname,
      operations: ['get'],
      validUntil,
    })
    const { presignedUrl } = await presignUrl(token, {
      operation: 'get',
      pathname: resource.pathname,
      access: 'private',
      validUntil,
    })
    res.setHeader('Cache-Control', 'private, no-store')
    return res.redirect(302, presignedUrl)
  } catch (error) {
    console.error('Could not open curriculum file', error instanceof Error ? error.message : error)
    return res.status(502).json({ error: 'Could not open this file right now' })
  }
}
