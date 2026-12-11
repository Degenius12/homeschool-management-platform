export const GRADES = ['K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']

export const AVATARS = ['🦊', '🦁', '🐼', '🦄', '🐸', '🦉', '🐙', '🚀', '🌻', '⚽', '🎨', '🦖']

export const fieldClass =
  'h-11 w-full rounded-xl border border-input bg-card px-3 text-base focus:outline-none focus:ring-2 focus:ring-ring'

export const labelClass = 'mb-1 block text-sm font-semibold'

/** A likely birthday for a grade, used only when the parent leaves it blank. */
export function estimatedBirthday(grade: string, now = new Date()) {
  const gradeNumber = grade === 'K' ? 0 : parseInt(grade, 10) || 0
  const schoolYear = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1
  return `${schoolYear - gradeNumber - 5}-07-01`
}

/** Turns "5th Grade" or "Grade 5" into "5". */
export function gradeLabel(grade: string) {
  const g = (grade || '').replace(/grade/i, '').replace(/(st|nd|rd|th)/i, '').trim()
  if (/^k/i.test(g)) return 'Kindergarten'
  return g ? `Grade ${g}` : 'Grade not set'
}
