import { FormEvent, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { lessonApi, localDayKey } from '@/lib/api'
import { SUBJECT_CHOICES, subjectStyle } from '@/lib/subjects'
import { fieldClass, labelClass } from './fields'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  students: any[]
  /** Subjects the family picked in the wizard. Falls back to the full list. */
  subjects?: string[]
  defaultDate?: Date
  defaultStudentId?: string
  onCreated?: (lesson: any) => void
}

export function AddLessonDialog({ open, onOpenChange, students, subjects, defaultDate, defaultStudentId, onCreated }: Props) {
  const choices = subjects && subjects.length > 0 ? subjects : SUBJECT_CHOICES
  const [fields, setFields] = useState<LessonFieldValues>(emptyLesson(choices[0]))
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setFields({
        ...emptyLesson(choices[0]),
        date: localDayKey(defaultDate || new Date()),
        studentId: defaultStudentId || students[0]?.id || '',
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!fields.title.trim() || !fields.studentId) return
    setSaving(true)
    try {
      const lesson = await lessonApi.create(lessonPayload(fields))
      toast.success('Lesson added')
      onCreated?.(lesson)
      onOpenChange(false)
    } catch (error: any) {
      toast.error(error.message || 'Could not add the lesson')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a lesson</DialogTitle>
          <DialogDescription>It shows up in the planner and on the Today page.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <LessonFields value={fields} onChange={setFields} students={students} subjects={choices} />
          <Button type="submit" className="h-11 w-full" disabled={saving || !fields.title.trim() || !fields.studentId}>
            {saving ? 'Adding…' : 'Add lesson'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export interface LessonFieldValues {
  studentId: string
  subject: string
  title: string
  date: string
  duration: number
}

export function emptyLesson(subject = SUBJECT_CHOICES[0]): LessonFieldValues {
  return { studentId: '', subject, title: '', date: localDayKey(new Date()), duration: 30 }
}

/** Lessons are stored at 9:00 local time on their day, so the day never shifts with time zones. */
export function lessonPayload(fields: LessonFieldValues) {
  const [y, m, d] = fields.date.split('-').map(Number)
  return {
    title: fields.title.trim(),
    subject: fields.subject,
    date: new Date(y, m - 1, d, 9, 0).toISOString(),
    duration: fields.duration,
    studentId: fields.studentId,
  }
}

interface FieldsProps {
  value: LessonFieldValues
  onChange: (value: LessonFieldValues) => void
  students: any[]
  subjects: string[]
}

/** Lesson fields, shared by the dialog and the first-run wizard. */
export function LessonFields({ value, onChange, students, subjects }: FieldsProps) {
  const set = (patch: Partial<LessonFieldValues>) => onChange({ ...value, ...patch })
  return (
    <>
      {students.length > 1 && (
        <div>
          <label htmlFor="lesson-student" className={labelClass}>Student</label>
          <select id="lesson-student" value={value.studentId} onChange={(e) => set({ studentId: e.target.value })} className={fieldClass}>
            {students.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      )}
      <fieldset>
        <legend className={labelClass}>Subject</legend>
        <div className="flex flex-wrap gap-2">
          {subjects.map((subject) => {
            const style = subjectStyle(subject)
            const active = value.subject === subject
            return (
              <button
                key={subject}
                type="button"
                aria-pressed={active}
                onClick={() => set({ subject })}
                className={`flex min-h-[40px] items-center gap-2 rounded-full border-2 px-3 text-sm font-semibold ${
                  active ? 'bg-accent' : 'border-transparent bg-muted'
                }`}
                style={active ? { borderColor: style.color } : undefined}
              >
                <span className="h-3 w-3 rounded-full" style={{ background: style.color }} />
                {subject}
              </button>
            )
          })}
        </div>
      </fieldset>
      <div>
        <label htmlFor="lesson-title" className={labelClass}>What is the lesson?</label>
        <input
          id="lesson-title"
          value={value.title}
          onChange={(e) => set({ title: e.target.value })}
          className={fieldClass}
          placeholder="e.g. Lesson 12, fractions"
          autoComplete="off"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lesson-date" className={labelClass}>Day</label>
          <input id="lesson-date" type="date" value={value.date} onChange={(e) => set({ date: e.target.value })} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="lesson-duration" className={labelClass}>Minutes</label>
          <input
            id="lesson-duration"
            type="number"
            min={5}
            max={480}
            step={5}
            value={value.duration}
            onChange={(e) => set({ duration: Math.max(1, parseInt(e.target.value, 10) || 0) })}
            className={fieldClass}
          />
        </div>
      </div>
    </>
  )
}
