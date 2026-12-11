import type { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { authOptions } from '../auth/[...nextauth]'
import { CURRICULUM_MAX_BYTES, userCurriculumPrefix } from '@/lib/curriculum'

// Issues short-lived client tokens so the browser can upload PDFs straight to
// private Vercel Blob storage (large files go up in parts, never through this function).
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const body = req.body as HandleUploadBody
  let userId: string | null = null

  if (body?.type === 'blob.generate-client-token') {
    const session = await getServerSession(req, res, authOptions)
    if (!session?.user?.id) return res.status(401).json({ error: 'Unauthorized' })
    userId = session.user.id
  }

  try {
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!userId || !pathname.startsWith(userCurriculumPrefix(userId))) {
          throw new Error('Not allowed to upload to this location')
        }
        return {
          allowedContentTypes: ['application/pdf'],
          maximumSizeInBytes: CURRICULUM_MAX_BYTES,
          addRandomSuffix: true,
        }
      },
      // No completion callback: the browser saves the library record itself
      // after the upload finishes (POST /api/curriculum).
    })
    return res.status(200).json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Upload failed'
    return res.status(400).json({ error: message })
  }
}
