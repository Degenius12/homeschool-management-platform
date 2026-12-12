import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { ComplianceMeter } from '@/components/dashboard/compliance-meter'
import { AddLessonDialog } from '@/components/forms/add-lesson-dialog'
import { gradeLabel } from '@/components/forms/fields'
import { attendanceApi, familyApi, lessonApi, localDayKey, reportsApi, studentApi } from '@/lib/api'
import { kidSubjectColor, subjectStyle } from '@/lib/subjects'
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
      <header className="panel flex flex-wrap items-center gap-3.5 px-5 py-3.5">
        <span className="avatar-ring h-16 w-16 text-[34px]" aria-hidden="true">☀️</span>
        <div className="min-w-0">
          <h1 className="text-[28px] leading-tight">
            {greeting}{firstName ? `, ${firstName}` : ''}!
          </h1>
          <p className="font-bold text-slate-500">
            {today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            {!loading && todayLessons.length > 0 && ` · ${todayLessons.length - doneCount} ${todayLessons.length - doneCount === 1 ? 'lesson' : 'lessons'} to go`}
          </p>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2.5">
          {!loading && todayLessons.length > 0 && (
            <span className="chip text-lg">✅ {doneCount} of {todayLessons.length} done</span>
          )}
          {students.length > 0 && (
            <Button className="h-11" onClick={() => setAddFor(students[0].id)}>
              <Plus className="mr-1 h-5 w-5" />
              Add lesson
            </Button>
          )}
        </div>
      </header>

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
                <section key={student.id} aria-label={`${student.name} today`} className="panel p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-3.5">
                    <span className="avatar-ring h-14 w-14 text-3xl font-black" aria-hidden="true">
                      {student.avatar || <span className="text-lg">{getInitials(student.name)}</span>}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate text-2xl">
                        <Link href={`/students/${student.id}`} className="hover:underline">{student.name}</Link>
                      </h2>
                      <p className="font-bold text-slate-500">{gradeLabel(student.grade)}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {student.streak > 0 && <span className="chip">🔥 {student.streak}-day streak</span>}
                      {mine.length > 0 && <span className="chip">✅ {mineDone}/{mine.length}</span>}
                    </div>
                  </div>

                  {mine.length === 0 ? (
                    <div className="mt-4 rounded-2xl bg-slate-100 p-5 text-center">
                      <p className="text-3xl" aria-hidden="true">🌤️</p>
                      <p className="mt-1 font-semibold">Nothing planned for today</p>
                      <Button variant="outline" className="mt-3 h-11 bg-card" onClick={() => setAddFor(student.id)}>
                        <Plus className="mr-1 h-4 w-4" />
                        Add a lesson
                      </Button>
                    </div>
                  ) : (
                    <ul className="mt-4 grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))' }}>
                      {mine.map((lesson) => {
                        const style = subjectStyle(lesson.subject)
                        const color = kidSubjectColor(lesson.subject)
                        return (
                          <li
                            key={lesson.id}
                            className={`flex min-h-[150px] flex-col gap-1 rounded-3xl p-3.5 text-white shadow-[0_6px_0_rgba(0,0,0,.18)] ${
                              lesson.completed ? 'opacity-75 saturate-[.4]' : ''
                            }`}
                            style={{ background: color }}
                          >
                            <span className="text-3xl leading-none" aria-hidden="true">{style.emoji}</span>
                            <b className="text-lg font-black leading-tight">{lesson.subject}</b>
                            <small className="text-[13px] font-bold leading-snug opacity-95">{lesson.title} · {lesson.duration} min</small>
                            <button
                              type="button"
                              aria-pressed={lesson.completed}
                              aria-label={`${lesson.title}: ${lesson.completed ? 'done, press to undo' : 'mark as done'}`}
                              disabled={savingId === lesson.id}
                              onClick={() => toggleLesson(lesson)}
                              className={`mt-auto rounded-2xl px-2 py-2 text-base font-black shadow-[0_4px_0_rgba(0,0,0,.2)] focus:outline-none focus-visible:ring-4 focus-visible:ring-white/80 active:translate-y-1 active:shadow-none ${
                                lesson.completed ? 'bg-green-100 text-green-800' : 'bg-white'
                              }`}
                              style={lesson.completed ? undefined : { color }}
                            >
                              {lesson.completed ? 'Done 🎉' : 'Done! ✓'}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  )}

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-slate-200 pt-4">
                    <p className="font-bold">
                      <span className="font-black">{hours % 1 === 0 ? hours : hours.toFixed(1)}</span> of {FULL_DAY_HOURS} hours logged today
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
          <section aria-label="This week" className="panel p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-2xl">🗓️ This week</h2>
              <Link href="/planner" className="text-sm font-extrabold text-primary underline-offset-4 hover:underline">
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
                    className={`rounded-2xl p-2 text-center ${isToday ? 'bg-primary text-primary-foreground shadow-[0_4px_0_rgba(0,0,0,.2)]' : 'bg-slate-100'}`}
                    aria-current={isToday ? 'date' : undefined}
                  >
                    <p className={`text-xs font-extrabold uppercase ${isToday ? '' : 'text-slate-500'}`}>
                      {day.toLocaleDateString('en-US', { weekday: 'short' })}
                    </p>
                    <p className="text-xl font-black">{day.getDate()}</p>
                    <p className={`text-xs font-extrabold ${isToday ? '' : allDone ? 'text-success' : 'text-slate-500'}`}>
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
