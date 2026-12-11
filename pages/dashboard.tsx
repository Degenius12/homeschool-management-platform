import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'
import { Check, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { ComplianceMeter } from '@/components/dashboard/compliance-meter'
import { AddLessonDialog } from '@/components/forms/add-lesson-dialog'
import { gradeLabel } from '@/components/forms/fields'
import { attendanceApi, familyApi, lessonApi, localDayKey, reportsApi, studentApi } from '@/lib/api'
import { subjectStyle } from '@/lib/subjects'
import { getInitials } from '@/lib/utils'
import { ONBOARDING_SKIPPED_KEY } from './onboarding'

const FULL_DAY_HOURS = 4

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

export default function Today() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [today] = useState(() => new Date())
  const [loading, setLoading] = useState(true)
  const [students, setStudents] = useState<any[]>([])
  const [lessons, setLessons] = useState<any[]>([])
  const [compliance, setCompliance] = useState<any>(null)
  const [subjects, setSubjects] = useState<string[]>([])
  const [hoursToday, setHoursToday] = useState<Record<string, number>>({})
  const [savingId, setSavingId] = useState<string | null>(null)
  const [addFor, setAddFor] = useState<string | null>(null)

  const todayKey = localDayKey(today)

  const loadCompliance = useCallback(async () => {
    const report = await reportsApi.getCompliance()
    setCompliance(report)
    const hours: Record<string, number> = {}
    for (const entry of report.students || []) {
      const record = (entry.records || []).find((r: any) => String(r.date).slice(0, 10) === todayKey)
      hours[entry.student.id] = record?.hoursCompleted || 0
    }
    setHoursToday(hours)
  }, [todayKey])

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/login')
    if (status !== 'authenticated') return
    let cancelled = false
    ;(async () => {
      try {
        const studentList = await studentApi.getAll()
        if (cancelled) return
        // A brand-new family goes to the setup wizard first
        if (studentList.length === 0 && !window.localStorage.getItem(ONBOARDING_SKIPPED_KEY)) {
          router.replace('/onboarding')
          return
        }
        setStudents(studentList)
        const [lessonList, settings] = await Promise.all([
          lessonApi.getAll(),
          familyApi.get().catch(() => null),
        ])
        if (cancelled) return
        setLessons(lessonList)
        setSubjects(settings?.subjects || [])
        await loadCompliance()
      } catch {
        toast.error('Could not load today. Please refresh.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [status, router, loadCompliance])

  // Monday to Sunday of this week
  const weekDays = useMemo(() => {
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7))
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      return d
    })
  }, [today])

  if (status !== 'authenticated') return null

  const todayLessons = lessons.filter((l) => sameDay(new Date(l.date), today))
  const doneCount = todayLessons.filter((l) => l.completed).length
  const hour = today.getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const firstName = (session?.user?.name || '').split(' ')[0]
  const avatars: Record<string, string | null> = {}
  for (const s of students) avatars[s.id] = s.avatar

  async function toggleLesson(lesson: any) {
    setSavingId(lesson.id)
    const completed = !lesson.completed
    setLessons((prev) => prev.map((l) => (l.id === lesson.id ? { ...l, completed } : l)))
    try {
      const result = await lessonApi.setCompleted(lesson.id, completed, today)
      setHoursToday((prev) => ({ ...prev, [lesson.studentId]: result.hoursToday }))
      if (completed) toast.success('Nice work! Attendance updated.')
      loadCompliance().catch(() => {})
    } catch {
      setLessons((prev) => prev.map((l) => (l.id === lesson.id ? { ...l, completed: !completed } : l)))
      toast.error('Could not save. Please try again.')
    } finally {
      setSavingId(null)
    }
  }

  async function logFullDay(studentId: string) {
    try {
      await attendanceApi.create({ studentId, date: todayKey, hoursCompleted: FULL_DAY_HOURS })
      toast.success('Full day logged')
      await loadCompliance()
    } catch {
      toast.error('Could not log the day')
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">
            {today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {greeting}{firstName ? `, ${firstName}` : ''}
          </h1>
          {!loading && todayLessons.length > 0 && (
            <p className="mt-1 text-muted-foreground">
              {doneCount} of {todayLessons.length} lessons done today
            </p>
          )}
        </div>
        {students.length > 0 && (
          <Button className="h-11" onClick={() => setAddFor(students[0].id)}>
            <Plus className="mr-1 h-5 w-5" />
            Add lesson
          </Button>
        )}
      </div>

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      ) : students.length === 0 ? (
        <EmptyState
          emoji="👋"
          title="Let's set up your homeschool"
          description="Add your first child and plan a lesson. It takes about two minutes."
          action={{ label: 'Start setup', onClick: () => router.push('/onboarding') }}
        />
      ) : (
        <>
          {/* One card per child */}
          <div className="grid gap-6 lg:grid-cols-2">
            {students.map((student) => {
              const mine = todayLessons.filter((l) => l.studentId === student.id)
              const mineDone = mine.filter((l) => l.completed).length
              const hours = hoursToday[student.id] || 0
              return (
                <section key={student.id} aria-label={`${student.name} today`} className="rounded-2xl border bg-card p-5 sm:p-6">
                  <div className="flex items-center gap-4">
                    <span className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-accent text-3xl font-bold text-accent-foreground" aria-hidden="true">
                      {student.avatar || <span className="text-lg">{getInitials(student.name)}</span>}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate text-xl font-extrabold">
                        <Link href={`/students/${student.id}`} className="hover:underline">{student.name}</Link>
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        {gradeLabel(student.grade)}
                        {student.streak > 0 && ` · 🔥 ${student.streak}-day streak`}
                      </p>
                    </div>
                    {mine.length > 0 && (
                      <span className="rounded-full bg-muted px-3 py-1 text-sm font-bold">
                        {mineDone}/{mine.length}
                      </span>
                    )}
                  </div>

                  {mine.length === 0 ? (
                    <div className="mt-4 rounded-xl bg-muted p-5 text-center">
                      <p className="text-3xl" aria-hidden="true">🌤️</p>
                      <p className="mt-1 font-semibold">Nothing planned for today</p>
                      <Button variant="outline" className="mt-3 h-11 bg-card" onClick={() => setAddFor(student.id)}>
                        <Plus className="mr-1 h-4 w-4" />
                        Add a lesson
                      </Button>
                    </div>
                  ) : (
                    <ul className="mt-4 space-y-2">
                      {mine.map((lesson) => {
                        const style = subjectStyle(lesson.subject)
                        return (
                          <li key={lesson.id}>
                            <label
                              className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors ${
                                lesson.completed ? 'bg-muted' : 'bg-card hover:bg-muted/60'
                              }`}
                              style={{ borderLeftWidth: 6, borderLeftColor: style.color }}
                            >
                              <input
                                type="checkbox"
                                className="peer sr-only"
                                checked={lesson.completed}
                                disabled={savingId === lesson.id}
                                onChange={() => toggleLesson(lesson)}
                              />
                              <span
                                className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg border-2 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 ${
                                  lesson.completed ? 'border-success bg-success text-success-foreground' : 'border-input bg-card'
                                }`}
                                aria-hidden="true"
                              >
                                {lesson.completed && <Check className="h-5 w-5" strokeWidth={3} />}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className={`block truncate font-semibold ${lesson.completed ? 'text-muted-foreground line-through' : ''}`}>
                                  {lesson.title}
                                </span>
                                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: style.color }} />
                                  {lesson.subject} · {lesson.duration} min
                                </span>
                              </span>
                            </label>
                          </li>
                        )
                      })}
                    </ul>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-4">
                    <p className="text-sm">
                      <span className="font-bold">{hours % 1 === 0 ? hours : hours.toFixed(1)}</span> of {FULL_DAY_HOURS} hours logged today
                      {hours >= FULL_DAY_HOURS && <span className="ml-1 font-semibold text-success">· counts as a school day</span>}
                    </p>
                    {hours < FULL_DAY_HOURS && (
                      <Button variant="outline" size="sm" className="h-10 bg-card" onClick={() => logFullDay(student.id)}>
                        Log a full day
                      </Button>
                    )}
                  </div>
                </section>
              )
            })}
          </div>

          {/* This week */}
          <section aria-label="This week" className="rounded-2xl border bg-card p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold">This week</h2>
              <Link href="/planner" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
                Open planner
              </Link>
            </div>
            <ol className="grid grid-cols-7 gap-1.5 sm:gap-3">
              {weekDays.map((day) => {
                const dayLessons = lessons.filter((l) => sameDay(new Date(l.date), day))
                const done = dayLessons.filter((l) => l.completed).length
                const isToday = sameDay(day, today)
                const allDone = dayLessons.length > 0 && done === dayLessons.length
                return (
                  <li
                    key={day.toISOString()}
                    className={`rounded-xl border p-2 text-center ${isToday ? 'border-2 border-primary bg-accent' : 'bg-card'}`}
                    aria-current={isToday ? 'date' : undefined}
                  >
                    <p className="text-xs font-semibold uppercase text-muted-foreground">
                      {day.toLocaleDateString('en-US', { weekday: 'short' })}
                    </p>
                    <p className="text-lg font-extrabold">{day.getDate()}</p>
                    <p className={`text-xs font-semibold ${allDone ? 'text-success' : 'text-muted-foreground'}`}>
                      {dayLessons.length === 0 ? '–' : allDone ? '✓ done' : `${done}/${dayLessons.length}`}
                    </p>
                  </li>
                )
              })}
            </ol>
          </section>

          {compliance && (
            <ComplianceMeter
              students={compliance.students || []}
              schoolYearEnd={compliance.schoolYearEnd}
              avatars={avatars}
            />
          )}
        </>
      )}

      <AddLessonDialog
        open={addFor !== null}
        onOpenChange={(open) => !open && setAddFor(null)}
        students={students}
        subjects={subjects}
        defaultDate={today}
        defaultStudentId={addFor || undefined}
        onCreated={(lesson) => setLessons((prev) => [...prev, lesson])}
      />
    </div>
  )
}
