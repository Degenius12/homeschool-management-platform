import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'
import { Check, GraduationCap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { familyApi, lessonApi, studentApi } from '@/lib/api'
import { SUBJECT_CHOICES, subjectStyle } from '@/lib/subjects'
import { StudentFields } from '@/components/forms/add-student-dialog'
import { LessonFields, emptyLesson, lessonPayload, type LessonFieldValues } from '@/components/forms/add-lesson-dialog'
import { AVATARS, estimatedBirthday, fieldClass, labelClass } from '@/components/forms/fields'

export const ONBOARDING_SKIPPED_KEY = 'hh-onboarding-skipped'

const STEPS = ['Your child', 'Subjects', 'School year', 'First lesson']

export default function Onboarding() {
  const { status } = useSession()
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [busy, setBusy] = useState(false)

  // Step 1
  const [name, setName] = useState('')
  const [grade, setGrade] = useState('3')
  const [avatar, setAvatar] = useState(AVATARS[0])
  const [birthday, setBirthday] = useState('')
  const [students, setStudents] = useState<any[]>([])

  // Step 2
  const [subjects, setSubjects] = useState<string[]>(['Math', 'Reading', 'Science'])

  // Step 3
  const [yearStart, setYearStart] = useState('')
  const [yearEnd, setYearEnd] = useState('')
  const [targetDays, setTargetDays] = useState(180)

  // Step 4
  const [lesson, setLesson] = useState<LessonFieldValues>(emptyLesson())

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/login')
  }, [status, router])

  useEffect(() => {
    if (status !== 'authenticated') return
    familyApi
      .get()
      .then((settings: any) => {
        setYearStart(settings.schoolYearStart.slice(0, 10))
        setYearEnd(settings.schoolYearEnd.slice(0, 10))
        setTargetDays(settings.targetDays)
        if (settings.subjects?.length) setSubjects(settings.subjects)
      })
      .catch(() => {})
    studentApi.getAll().then(setStudents).catch(() => {})
  }, [status])

  if (status !== 'authenticated') return null

  const isLast = step === STEPS.length - 1

  function finish() {
    window.localStorage.setItem(ONBOARDING_SKIPPED_KEY, '1')
    router.push('/dashboard')
  }

  function next() {
    if (isLast) finish()
    else setStep(step + 1)
  }

  async function saveStep() {
    setBusy(true)
    try {
      if (step === 0) {
        if (!name.trim()) {
          toast.error("Type your child's name, or press Skip")
          return
        }
        const student = await studentApi.create({
          name: name.trim(),
          grade,
          dateOfBirth: birthday || estimatedBirthday(grade),
          avatar,
        })
        setStudents([...students, student])
        setLesson((l) => ({ ...l, studentId: student.id }))
        setName('')
      }
      if (step === 1) {
        await saveSettings({ subjects })
        setLesson((l) => ({ ...l, subject: subjects[0] || l.subject }))
      }
      if (step === 2) {
        if (yearEnd <= yearStart) {
          toast.error('The last day must come after the first day')
          return
        }
        await saveSettings({
          schoolYearStart: new Date(`${yearStart}T00:00:00.000Z`).toISOString(),
          schoolYearEnd: new Date(`${yearEnd}T00:00:00.000Z`).toISOString(),
          targetDays,
        })
      }
      if (step === 3) {
        const studentId = lesson.studentId || students[0]?.id
        if (!studentId) {
          toast.error('Add a child first, or press Skip')
          return
        }
        if (!lesson.title.trim()) {
          toast.error('Give the lesson a name, or press Skip')
          return
        }
        await lessonApi.create(lessonPayload({ ...lesson, studentId }))
        toast.success('You are all set')
      }
      next()
    } catch (error: any) {
      toast.error(error.message || 'Something went wrong')
    } finally {
      setBusy(false)
    }
  }

  // Settings are optional: if they cannot be saved yet, the wizard still moves on
  async function saveSettings(data: Parameters<typeof familyApi.update>[0]) {
    try {
      await familyApi.update(data)
    } catch (error: any) {
      toast(error.message || 'These settings could not be saved yet', { icon: 'ℹ️' })
    }
  }

  const lessonSubjects = subjects.length ? subjects : SUBJECT_CHOICES

  return (
    <div className="min-h-screen bg-background px-4 py-8">
      <div className="mx-auto w-full max-w-xl">
        <div className="mb-6 flex items-center justify-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <GraduationCap className="h-6 w-6" />
          </span>
          <span className="font-display text-xl font-extrabold">HomeschoolHub</span>
        </div>

        {/* Progress stepper */}
        <ol className="mb-6 flex items-start" aria-label="Setup steps">
          {STEPS.map((label, index) => {
            const done = index < step
            const current = index === step
            return (
              <li key={label} className="flex flex-1 flex-col items-center gap-1.5 text-center" aria-current={current ? 'step' : undefined}>
                <div className="flex w-full items-center">
                  <span className={`h-1 flex-1 rounded ${index === 0 ? 'invisible' : done || current ? 'bg-primary' : 'bg-border'}`} />
                  <span
                    className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      done ? 'bg-primary text-primary-foreground' : current ? 'border-2 border-primary bg-card text-primary' : 'border-2 border-border bg-card text-muted-foreground'
                    }`}
                  >
                    {done ? <Check className="h-5 w-5" aria-label="Done" /> : index + 1}
                  </span>
                  <span className={`h-1 flex-1 rounded ${index === STEPS.length - 1 ? 'invisible' : done ? 'bg-primary' : 'bg-border'}`} />
                </div>
                <span className={`text-xs font-semibold ${current ? 'text-foreground' : 'text-muted-foreground'}`}>{label}</span>
              </li>
            )
          })}
        </ol>

        <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-extrabold">Welcome! Who are you teaching?</h1>
                <p className="mt-1 text-muted-foreground">Add one child now. You can add more later.</p>
              </div>
              {students.length > 0 && (
                <p className="rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground">
                  Added so far: {students.map((s) => s.name).join(', ')}
                </p>
              )}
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
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-extrabold">Which subjects do you teach?</h1>
                <p className="mt-1 text-muted-foreground">Each subject keeps the same color everywhere in the app.</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {SUBJECT_CHOICES.map((subject) => {
                  const style = subjectStyle(subject)
                  const active = subjects.includes(subject)
                  return (
                    <button
                      key={subject}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSubjects(active ? subjects.filter((s) => s !== subject) : [...subjects, subject])}
                      className={`flex min-h-[52px] items-center gap-3 rounded-2xl border-2 px-4 text-left font-semibold ${active ? 'bg-accent' : 'border-border bg-card'}`}
                      style={active ? { borderColor: style.color } : undefined}
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg text-white" style={{ background: style.color }} aria-hidden="true">
                        {active ? <Check className="h-5 w-5" /> : null}
                      </span>
                      {subject}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-extrabold">When is your school year?</h1>
                <p className="mt-1 text-muted-foreground">
                  Tennessee asks for 180 days of at least 4 hours. We use these dates to tell you if you are on track.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="year-start" className={labelClass}>First day</label>
                  <input id="year-start" type="date" value={yearStart} onChange={(e) => setYearStart(e.target.value)} className={fieldClass} />
                </div>
                <div>
                  <label htmlFor="year-end" className={labelClass}>Last day</label>
                  <input id="year-end" type="date" value={yearEnd} onChange={(e) => setYearEnd(e.target.value)} className={fieldClass} />
                </div>
              </div>
              <div>
                <label htmlFor="target-days" className={labelClass}>School days to reach</label>
                <input
                  id="target-days"
                  type="number"
                  min={1}
                  max={366}
                  value={targetDays}
                  onChange={(e) => setTargetDays(parseInt(e.target.value, 10) || 180)}
                  className={`${fieldClass} max-w-[140px]`}
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-extrabold">Plan your first lesson</h1>
                <p className="mt-1 text-muted-foreground">One is enough to see how the Today page works.</p>
              </div>
              {students.length === 0 ? (
                <p className="rounded-xl bg-muted px-4 py-3 text-sm">
                  A lesson needs a child. Go back to add one, or skip this step.
                </p>
              ) : (
                <LessonFields
                  value={{ ...lesson, studentId: lesson.studentId || students[0].id }}
                  onChange={setLesson}
                  students={students}
                  subjects={lessonSubjects}
                />
              )}
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <Button variant="ghost" className="h-11" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0 || busy}>
              Back
            </Button>
            <div className="flex gap-3">
              <Button variant="outline" className="h-11" onClick={next} disabled={busy}>
                Skip
              </Button>
              <Button className="h-11 min-w-[120px]" onClick={saveStep} disabled={busy}>
                {busy ? 'Saving…' : isLast ? 'Finish' : 'Save and continue'}
              </Button>
            </div>
          </div>
        </div>

        <p className="mt-4 text-center">
          <button type="button" onClick={finish} className="min-h-[44px] px-3 text-sm font-semibold text-muted-foreground underline underline-offset-4 hover:text-foreground">
            Skip setup and go to the app
          </button>
        </p>
      </div>
    </div>
  )
}
