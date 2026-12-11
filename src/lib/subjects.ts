/** One place for subject colors and icons, so a subject looks the same everywhere. */

export interface SubjectStyle {
  key: string
  label: string
  color: string
  emoji: string
}

export const SUBJECTS: Record<string, SubjectStyle> = {
  math: { key: 'math', label: 'Math', color: '#3b82f6', emoji: '🔢' },
  reading: { key: 'reading', label: 'Reading', color: '#ec4899', emoji: '📚' },
  science: { key: 'science', label: 'Science', color: '#22c55e', emoji: '🔬' },
  art: { key: 'art', label: 'Art', color: '#f59e0b', emoji: '🎨' },
  history: { key: 'history', label: 'History', color: '#8b5cf6', emoji: '🏛️' },
  other: { key: 'other', label: 'Other', color: '#64748b', emoji: '✏️' },
}

/** Subjects offered in the wizard and the add-lesson form. */
export const SUBJECT_CHOICES = [
  'Math',
  'Reading',
  'Language Arts',
  'Science',
  'History',
  'Art',
  'Handwriting',
  'Music',
  'Bible',
  'PE',
]

const MATCHERS: Array<[RegExp, keyof typeof SUBJECTS]> = [
  [/math|algebra|geometry|arithmetic/i, 'math'],
  [/read|language arts|english|book stud|literature|spelling|phonics|writing|grammar/i, 'reading'],
  [/scien|nature|biology|chemistry|physics/i, 'science'],
  [/art|music|craft|draw|paint/i, 'art'],
  [/history|geography|social|civics|bible/i, 'history'],
]

/** Finds the style for any subject name, e.g. "Language Arts" or "Mathematics". */
export function subjectStyle(subject?: string | null): SubjectStyle {
  const name = subject || ''
  for (const [pattern, key] of MATCHERS) {
    if (pattern.test(name)) return SUBJECTS[key]
  }
  return SUBJECTS.other
}

/**
 * Quest card colors for the kid view, taken from the kid mockup. History has
 * no card in the mockup; it gets pink so it does not look like Reading.
 */
const KID_COLORS: Record<string, string> = {
  math: '#3b82f6',
  reading: '#a855f7',
  science: '#10b981',
  art: '#f97316',
  history: '#ec4899',
  other: '#64748b',
}

export function kidSubjectColor(subject?: string | null): string {
  return KID_COLORS[subjectStyle(subject).key]
}

export function subjectColor(subject?: string | null): string {
  return subjectStyle(subject).color
}
