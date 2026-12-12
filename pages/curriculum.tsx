import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/router'
import { upload } from '@vercel/blob/client'
import { BookOpen, FileText, FolderUp, KeyRound, Library, Trash2, Upload } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  CURRICULUM_MAX_BYTES,
  formatBytes,
  parseCurriculumPath,
  safeBlobSegment,
  userCurriculumPrefix,
} from '@/lib/curriculum'

interface Resource {
  id: string
  title: string
  subject: string
  level: string | null
  kind: string
  fileName: string
  size: number
  createdAt: string
}

type QueueStatus = 'waiting' | 'uploading' | 'saving' | 'done' | 'skipped' | 'failed'

interface QueueItem {
  key: string
  file: File
  relativePath: string
  status: QueueStatus
  percent: number
  message?: string
}

const MULTIPART_THRESHOLD = 20 * 1024 * 1024

const kindIcon = (kind: string) => {
  if (kind === 'Answer Key') return <KeyRound className="h-5 w-5 text-warning" />
  if (kind === 'Course Book') return <BookOpen className="h-5 w-5 text-success" />
  if (kind === 'Book Study') return <Library className="h-5 w-5 text-sky-700" />
  return <FileText className="h-5 w-5 text-rose-700" />
}

function isJunk(path: string) {
  const name = path.split('/').pop() || ''
  return path.includes('__MACOSX') || name.startsWith('._') || name.startsWith('.')
}

export default function Curriculum() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [resources, setResources] = useState<Resource[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [queue, setQueue] = useState<QueueItem[]>([])
  const [running, setRunning] = useState(false)
  const [levelFilter, setLevelFilter] = useState<string>('All')
  const fileInput = useRef<HTMLInputElement>(null)
  const folderInput = useRef<HTMLInputElement>(null)

  const loadResources = useCallback(async () => {
    try {
      const res = await fetch('/api/curriculum')
      if (!res.ok) throw new Error('Could not load your library')
      setResources(await res.json())
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load your library')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (status === 'authenticated') loadResources()
  }, [status, loadResources])

  useEffect(() => {
    if (folderInput.current) {
      folderInput.current.setAttribute('webkitdirectory', '')
      folderInput.current.setAttribute('directory', '')
    }
  }, [])

  const levels = useMemo(() => {
    const set = new Set(resources.map((r) => r.level || 'Other'))
    return ['All', ...Array.from(set)]
  }, [resources])

  const grouped = useMemo(() => {
    const groups = new Map<string, Resource[]>()
    for (const r of resources) {
      const key = r.level || 'Other'
      if (levelFilter !== 'All' && key !== levelFilter) continue
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key)!.push(r)
    }
    return Array.from(groups.entries())
  }, [resources, levelFilter])

  const totalSize = useMemo(() => resources.reduce((sum, r) => sum + r.size, 0), [resources])

  const updateItem = (key: string, patch: Partial<QueueItem>) =>
    setQueue((q) => q.map((item) => (item.key === key ? { ...item, ...patch } : item)))

  const addFiles = (list: FileList | null) => {
    if (!list || list.length === 0) return
    const existing = new Set(resources.map((r) => `${r.fileName}|${r.size}`))
    const items: QueueItem[] = []
    Array.from(list).forEach((file, i) => {
      const relativePath = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name
      if (isJunk(relativePath)) return
      const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
      const base: QueueItem = {
        key: `${Date.now()}-${i}-${relativePath}`,
        file,
        relativePath,
        status: 'waiting',
        percent: 0,
      }
      if (!isPdf) return
      if (existing.has(`${file.name}|${file.size}`)) {
        items.push({ ...base, status: 'skipped', message: 'Already in your library' })
      } else if (file.size > CURRICULUM_MAX_BYTES) {
        items.push({ ...base, status: 'failed', message: `Larger than ${formatBytes(CURRICULUM_MAX_BYTES)}` })
      } else {
        items.push(base)
      }
    })
    if (items.length === 0) {
      setError('No PDF files found there. If the lessons are still in a .zip, right-click it and choose "Extract All" first.')
      return
    }
    setError(null)
    setQueue((q) => [...q, ...items])
  }

  // Upload waiting files one at a time.
  useEffect(() => {
    if (running || !session?.user?.id) return
    const next = queue.find((item) => item.status === 'waiting')
    if (!next) return
    setRunning(true)
    ;(async () => {
      const parsed = parseCurriculumPath(next.relativePath)
      const folder = safeBlobSegment(parsed.level || 'other')
      const pathname = `${userCurriculumPrefix(session.user.id)}${folder}/${safeBlobSegment(next.file.name)}`
      try {
        updateItem(next.key, { status: 'uploading', percent: 0 })
        const blob = await upload(pathname, next.file, {
          access: 'private',
          handleUploadUrl: '/api/curriculum/upload',
          contentType: 'application/pdf',
          multipart: next.file.size > MULTIPART_THRESHOLD,
          onUploadProgress: ({ percentage }) => updateItem(next.key, { percent: Math.round(percentage) }),
        })
        updateItem(next.key, { status: 'saving', percent: 100 })
        const res = await fetch('/api/curriculum', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pathname: blob.pathname, relativePath: next.relativePath }),
        })
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Could not save to library')
        const saved: Resource = await res.json()
        setResources((r) => [...r.filter((x) => x.id !== saved.id), saved])
        updateItem(next.key, { status: 'done' })
      } catch (e) {
        updateItem(next.key, { status: 'failed', message: e instanceof Error ? e.message : 'Upload failed' })
      } finally {
        setRunning(false)
      }
    })()
  }, [queue, running, session?.user?.id])

  // Re-sort once a batch finishes.
  useEffect(() => {
    if (!running && queue.length > 0 && !queue.some((i) => i.status === 'waiting')) loadResources()
  }, [running, queue, loadResources])

  const removeResource = async (resource: Resource) => {
    if (!window.confirm(`Remove "${resource.title}" from your library? The file will be deleted.`)) return
    const res = await fetch(`/api/curriculum?id=${encodeURIComponent(resource.id)}`, { method: 'DELETE' })
    if (res.ok) setResources((r) => r.filter((x) => x.id !== resource.id))
    else setError('Could not remove that file. Please try again.')
  }

  if (status === 'loading') {
    return (
      <>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
        </div>
      </>
    )
  }

  if (status === 'unauthenticated') {
    router.push('/auth/login')
    return null
  }

  const waiting = queue.filter((i) => i.status === 'waiting' || i.status === 'uploading' || i.status === 'saving').length
  const done = queue.filter((i) => i.status === 'done').length
  const failed = queue.filter((i) => i.status === 'failed').length

  return (
    <>
      <div className="mx-auto max-w-6xl">
        <div className="panel mb-6 flex flex-wrap items-center gap-3.5 px-5 py-3.5">
          <span className="avatar-ring h-16 w-16 text-[34px]" aria-hidden="true">📚</span>
          <div className="mr-auto min-w-0 flex-1 basis-64">
            <h1 className="text-[28px] leading-tight">Curriculum Library</h1>
            <p className="font-bold text-slate-500">
              Your Good and the Beautiful books, answer keys and readers, kept privately in one place.
            </p>
            {resources.length > 0 && (
              <p className="mt-1 text-sm text-muted-foreground">
                {resources.length} files · {formatBytes(totalSize)}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => fileInput.current?.click()}>
              <Upload className="mr-2 h-4 w-4" /> Add PDFs
            </Button>
            <Button onClick={() => folderInput.current?.click()}>
              <FolderUp className="mr-2 h-4 w-4" /> Add a folder
            </Button>
            <input
              ref={fileInput}
              type="file"
              accept="application/pdf,.pdf"
              multiple
              className="hidden"
              onChange={(e) => {
                addFiles(e.target.files)
                e.target.value = ''
              }}
            />
            <input
              ref={folderInput}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                addFiles(e.target.files)
                e.target.value = ''
              }}
            />
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{error}</div>
        )}

        {queue.length > 0 && (
          <Card className="mb-8 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                {waiting > 0 ? `Uploading… ${waiting} left` : 'Uploads finished'}
              </h2>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span>{done} added</span>
                {failed > 0 && <span className="text-destructive">{failed} failed</span>}
                {waiting === 0 && (
                  <Button variant="ghost" size="sm" onClick={() => setQueue([])}>
                    Clear
                  </Button>
                )}
              </div>
            </div>
            {waiting > 0 && (
              <p className="mb-3 text-sm text-muted-foreground">Keep this page open until the uploads finish.</p>
            )}
            <ul className="max-h-72 space-y-2 overflow-y-auto">
              {queue.map((item) => (
                <li key={item.key} className="text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="truncate">{item.relativePath}</span>
                    <span
                      className={
                        item.status === 'failed'
                          ? 'text-destructive'
                          : item.status === 'done'
                          ? 'text-success'
                          : 'text-muted-foreground'
                      }
                    >
                      {item.status === 'uploading'
                        ? `${item.percent}%`
                        : item.status === 'saving'
                        ? 'Saving…'
                        : item.status === 'done'
                        ? 'Added'
                        : item.status === 'waiting'
                        ? 'Waiting'
                        : item.message || item.status}
                    </span>
                  </div>
                  {(item.status === 'uploading' || item.status === 'saving') && (
                    <div className="mt-1 h-1.5 w-full rounded bg-muted">
                      <div className="h-1.5 rounded bg-success" style={{ width: `${item.percent}%` }} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        )}

        {loading ? (
          <p className="text-muted-foreground">Loading your library…</p>
        ) : resources.length === 0 ? (
          <Card className="p-10 text-center">
            <Library className="mx-auto mb-4 h-12 w-12 text-success" />
            <h2 className="mb-2 text-xl font-semibold">Your library is empty</h2>
            <p className="mx-auto mb-6 max-w-xl text-muted-foreground">
              Unzip the course downloads from The Good and the Beautiful (right-click the .zip and choose
              &ldquo;Extract All&rdquo;), then choose <strong>Add a folder</strong> and pick the extracted folder. Books are
              sorted by level automatically.
            </p>
            <Button onClick={() => folderInput.current?.click()}>
              <FolderUp className="mr-2 h-4 w-4" /> Add a folder
            </Button>
          </Card>
        ) : (
          <>
            {levels.length > 2 && (
              <div className="mb-6 flex flex-wrap gap-2">
                {levels.map((level) => (
                  <Button
                    key={level}
                    size="sm"
                    variant={levelFilter === level ? 'default' : 'outline'}
                    onClick={() => setLevelFilter(level)}
                  >
                    {level}
                  </Button>
                ))}
              </div>
            )}
            <div className="space-y-10">
              {grouped.map(([level, items]) => (
                <section key={level}>
                  <h2 className="mb-4 text-xl font-semibold text-foreground">
                    {level}
                    <span className="ml-2 text-sm font-normal text-muted-foreground">{items[0]?.subject}</span>
                  </h2>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {items.map((r) => (
                      <Card key={r.id} className="flex items-start gap-4 p-5">
                        <div className="rounded-lg bg-muted p-2">{kindIcon(r.kind)}</div>
                        <div className="min-w-0 flex-1">
                          <a
                            href={`/api/curriculum/${r.id}/file`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-foreground hover:underline"
                          >
                            {r.title}
                          </a>
                          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <Badge variant="secondary">{r.kind}</Badge>
                            <span>{formatBytes(r.size)}</span>
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          <Button asChild size="sm" variant="outline">
                            <a href={`/api/curriculum/${r.id}/file`} target="_blank" rel="noopener noreferrer">
                              Open
                            </a>
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label={`Remove ${r.title}`}
                            onClick={() => removeResource(r)}
                          >
                            <Trash2 className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  )
}
