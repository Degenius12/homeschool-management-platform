import type { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { head, del } from '@vercel/blob'
import { prisma } from '@/lib/prisma'
import { authOptions } from '../auth/[...nextauth]'
import { compareResources, parseCurriculumPath, userCurriculumPrefix } from '@/lib/curriculum'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  if (!session?.user?.id) return res.status(401).json({ error: 'Unauthorized' })
  const userId = session.user.id

  if (req.method === 'GET') {
    const resources = await prisma.curriculumResource.findMany({ where: { userId } })
    resources.sort(compareResources)
    return res.status(200).json(
      resources.map(({ url, pathname, ...r }) => r) // keep storage paths server-side
    )
  }

  if (req.method === 'POST') {
    const { pathname, relativePath } = req.body || {}
    if (typeof pathname !== 'string' || !pathname.startsWith(userCurriculumPrefix(userId))) {
      return res.status(400).json({ error: 'Invalid file' })
    }

    // Confirm the file really is in storage and read its details from there.
    let blob
    try {
      blob = await head(pathname)
    } catch {
      return res.status(404).json({ error: 'File not found in storage' })
    }

    const original = typeof relativePath === 'string' && relativePath ? relativePath : pathname
    const parsed = parseCurriculumPath(original)
    const fileName = original.split(/[\\/]/).pop() || original

    const resource = await prisma.curriculumResource.upsert({
      where: { pathname: blob.pathname },
      update: {},
      create: {
        userId,
        title: parsed.title,
        level: parsed.level,
        subject: parsed.subject,
        kind: parsed.kind,
        fileName,
        pathname: blob.pathname,
        url: blob.url,
        size: blob.size,
        contentType: blob.contentType || 'application/pdf',
      },
    })
    const { url, pathname: _p, ...safe } = resource
    return res.status(201).json(safe)
  }

  if (req.method === 'DELETE') {
    const id = req.query.id
    if (typeof id !== 'string') return res.status(400).json({ error: 'Missing id' })
    const resource = await prisma.curriculumResource.findFirst({ where: { id, userId } })
    if (!resource) return res.status(404).json({ error: 'Not found' })
    await del(resource.pathname)
    await prisma.curriculumResource.delete({ where: { id } })
    return res.status(204).end()
  }

  res.setHeader('Allow', 'GET, POST, DELETE')
  return res.status(405).json({ error: 'Method not allowed' })
}
