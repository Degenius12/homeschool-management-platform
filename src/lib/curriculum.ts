// Helpers for the Curriculum Library (TGTB PDFs stored in private Vercel Blob).

export const CURRICULUM_MAX_BYTES = 500 * 1024 * 1024 // 500 MB per PDF

export type CurriculumKind = 'Course Book' | 'Answer Key' | 'Book Study' | 'Reader' | 'Other'

export interface ParsedCurriculumFile {
  title: string
  level: string | null
  subject: string
  kind: CurriculumKind
}

/**
 * Works out title, level, subject and kind from a file's path, e.g.
 * "Level-4-Language-Arts/Level 4 Course Book Part 1_3.1.pdf".
 */
export function parseCurriculumPath(relativePath: string): ParsedCurriculumFile {
  const parts = relativePath.replace(/\\/g, '/').split('/').filter(Boolean)
  const fileName = parts[parts.length - 1] || relativePath
  const folders = parts.slice(0, -1).join(' ')
  const haystack = `${folders} ${fileName}`.replace(/[-_]/g, ' ')

  const levelMatch = haystack.match(/\blevel\s*(\d{1,2}|pre-?k|k)\b/i)
  const level = levelMatch ? `Level ${levelMatch[1].toUpperCase()}` : null

  const subject = /book stud/i.test(haystack) ? 'Book Studies' : 'Language Arts'

  const name = fileName.replace(/\.pdf$/i, '')
  let kind: CurriculumKind = 'Reader'
  if (/course book/i.test(name)) kind = 'Course Book'
  else if (/answer key/i.test(name)) kind = 'Answer Key'
  else if (/book study/i.test(name)) kind = 'Book Study'

  const title = name
    .replace(/[\s_]+v?\d+(\.\d+)+$/i, '') // trailing version like "_3.1" or " 2.3"
    .replace(/\s*_\s*/g, ': ')
    .replace(/\s{2,}/g, ' ')
    .trim()

  return { title: title || name, level, subject, kind }
}

export function safeBlobSegment(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[^\w.\- ]+/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 120) || 'file'
}

export function userCurriculumPrefix(userId: string): string {
  return `curriculum/${userId}/`
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024 / 1024).toFixed(1)} GB`
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(0)} MB`
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${bytes} B`
}

const LEVEL_ORDER = (level: string | null) => {
  if (!level) return 999
  const n = parseInt(level.replace(/\D/g, ''), 10)
  return Number.isNaN(n) ? 0 : n
}

const KIND_ORDER: Record<string, number> = {
  'Course Book': 0,
  'Answer Key': 1,
  Reader: 2,
  'Book Study': 3,
  Other: 4,
}

export function compareResources(
  a: { level: string | null; kind: string; title: string },
  b: { level: string | null; kind: string; title: string }
): number {
  return (
    LEVEL_ORDER(a.level) - LEVEL_ORDER(b.level) ||
    (KIND_ORDER[a.kind] ?? 9) - (KIND_ORDER[b.kind] ?? 9) ||
    a.title.localeCompare(b.title, undefined, { numeric: true })
  )
}
