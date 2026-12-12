import { FormEvent, useState } from 'react'
import toast from 'react-hot-toast'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { studentApi } from '@/lib/api'
import { AVATARS, GRADES, estimatedBirthday, fieldClass, labelClass } from './fields'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: (student: any) => void
}

export function AddStudentDialog({ open, onOpenChange, onCreated }: Props) {
  const [name, setName] = useState('')
  const [grade, setGrade] = useState('3')
  const [avatar, setAvatar] = useState(AVATARS[0])
  const [birthday, setBirthday] = useState('')
  const [saving, setSaving] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) return
    setSaving(true)
    try {
      const student = await studentApi.create({
        name: name.trim(),
        grade,
        dateOfBirth: birthday || estimatedBirthday(grade),
        avatar,
      })
      toast.success(`${student.name} added`)
      setName('')
      setBirthday('')
      onCreated?.(student)
      onOpenChange(false)
    } catch (error: any) {
      toast.error(error.message || 'Could not add the student')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a student</DialogTitle>
          <DialogDescription>You can change any of this later.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <StudentFields
            name={name}
            grade={grade}
            avatar={avatar}
            birthday={birthday}
            onName={setName}
            onGrade={setGrade}
            onAvatar={setAvatar}
            onBirthday={setBirthday}
          />
          <Button type="submit" className="h-11 w-full" disabled={saving || !name.trim()}>
            {saving ? 'Adding…' : 'Add student'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface FieldsProps {
  name: string
  grade: string
  avatar: string
  birthday: string
  onName: (v: string) => void
  onGrade: (v: string) => void
  onAvatar: (v: string) => void
  onBirthday: (v: string) => void
}

/** The child fields, shared by the dialog and the first-run wizard. */
export function StudentFields(props: FieldsProps) {
  return (
    <>
      <div>
        <label htmlFor="student-name" className={labelClass}>Child&apos;s name</label>
        <input
          id="student-name"
          value={props.name}
          onChange={(e) => props.onName(e.target.value)}
          className={fieldClass}
          autoComplete="off"
          placeholder="First name"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="student-grade" className={labelClass}>Grade</label>
          <select id="student-grade" value={props.grade} onChange={(e) => props.onGrade(e.target.value)} className={fieldClass}>
            {GRADES.map((g) => (
              <option key={g} value={g}>{g === 'K' ? 'Kindergarten' : `Grade ${g}`}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="student-birthday" className={labelClass}>Birthday (optional)</label>
          <input
            id="student-birthday"
            type="date"
            value={props.birthday}
            onChange={(e) => props.onBirthday(e.target.value)}
            className={fieldClass}
          />
        </div>
      </div>
      <p className="-mt-2 text-xs text-muted-foreground">
        If you leave the birthday blank, we estimate it from the grade. You can correct it later.
      </p>
      <fieldset>
        <legend className={labelClass}>Pick an avatar</legend>
        <div className="flex flex-wrap gap-2">
          {AVATARS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => props.onAvatar(emoji)}
              aria-pressed={props.avatar === emoji}
              aria-label={`Avatar ${emoji}`}
              className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 text-2xl transition-colors ${
                props.avatar === emoji ? 'border-primary bg-accent' : 'border-transparent bg-muted hover:border-input'
              }`}
            >
              {emoji}
            </button>
          ))}
        </div>
      </fieldset>
    </>
  )
}
