import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useSession } from 'next-auth/react'
import { Check } from 'lucide-react'
import toast from 'react-hot-toast'
import { useStudents } from '@/lib/hooks'
import { lessonApi } from '@/lib/api'
import { CrewAvatar, crewColor, subjectColor, subjectCode } from '@/components/space/art'

const STARS_PER_MISSION = 20

function Starfield() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 390 220"
      className="pointer-events-none absolute right-0 top-0 h-[220px] w-[390px] max-w-full"
    >
      <circle cx="40" cy="30" r="2" fill="#F2F4FF" />
      <circle cx="120" cy="70" r="1.5" fill="#FFD23F" />
      <circle cx="210" cy="24" r="2" fill="#4DE2F0" />
      <circle cx="350" cy="130" r="1.5" fill="#F2F4FF" />
      <circle cx="270" cy="34" r="2" fill="#FF7A66" />
      <circle cx="330" cy="70" r="46" fill="#1C1750" />
      <ellipse cx="330" cy="70" rx="68" ry="14" fill="none" stroke="#A78BFA" strokeWidth="3" transform="rotate(-18 330 70)" />
    </svg>
  )
}

export default function KidMode() {
  const { status } = useSession()
  const router = useRouter()
  const { students, loading: studentsLoading } = useStudents()
  const [pilotId, setPilotId] = useState<string | null>(null)
  const [lessons, setLessons] = useState<any[]>([])
  const [lessonsLoading, setLessonsLoading] = useState(false)
  const [inFlightId, setInFlightId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/login')
  }, [status, router])

  // With one student there is nothing to choose
  useEffect(() => {
    if (!pilotId && students.length === 1) setPilotId(students[0].id)
  }, [students, pilotId])

  useEffect(() => {
    if (!pilotId) return
    let cancelled = false
    setLessonsLoading(true)
    const today = new Date()
    lessonApi
      .getAll({ studentId: pilotId, date: today.toISOString().split('T')[0] })
      .then((data: any[]) => {
        if (cancelled) return
        setLessons(data.filter((l) => new Date(l.date).toDateString() === today.toDateString()))
      })
      .catch(() => toast.error('Could not load missions'))
      .finally(() => !cancelled && setLessonsLoading(false))
    return () => {
      cancelled = true
    }
  }, [pilotId])

  if (status !== 'authenticated') return null

  const pilotIndex = students.findIndex((s: any) => s.id === pilotId)
  const pilot = pilotIndex >= 0 ? students[pilotIndex] : null
  const done = lessons.filter((l) => l.completed)
  const next = lessons.find((l) => !l.completed)
  const later = lessons.filter((l) => !l.completed && l.id !== next?.id)
  const allDone = lessons.length > 0 && done.length === lessons.length

  async function completeMission(lesson: any) {
    setSaving(true)
    try {
      await lessonApi.update(lesson.id, { completed: true })
      setLessons((prev) => prev.map((l) => (l.id === lesson.id ? { ...l, completed: true } : l)))
      setInFlightId(null)
      toast.success(`Mission landed. +${STARS_PER_MISSION} stars`)
    } catch {
      toast.error('Could not save. Try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <Starfield />
      <div className="relative mx-auto flex min-h-screen w-full max-w-xl flex-col gap-4 px-5 pb-24 pt-7">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            {pilot ? `Pilot ${pilot.name}` : 'Kid mode'}
          </p>
          <Link
            href="/dashboard"
            className="flex min-h-[44px] items-center rounded-xl border bg-card px-4 text-sm font-semibold"
          >
            Exit
          </Link>
        </div>

        {studentsLoading ? (
          <p className="text-muted-foreground">Warming up the engines…</p>
        ) : students.length === 0 ? (
          <div className="rounded-2xl border bg-card p-6">
            <h1 className="text-2xl font-bold">No crew yet</h1>
            <p className="mt-2 text-muted-foreground">Ask your parent to add you as a student first.</p>
          </div>
        ) : !pilot ? (
          <>
            <h1 className="text-3xl font-bold leading-tight">Who is flying today?</h1>
            <div className="flex flex-col gap-3">
              {students.map((student: any, index: number) => (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => setPilotId(student.id)}
                  className="flex items-center gap-4 rounded-2xl border bg-card p-4 text-left hover:border-primary"
                >
                  <CrewAvatar color={crewColor(index)} size={60} />
                  <span>
                    <span className="block font-display text-xl font-bold">{student.name}</span>
                    <span className="text-muted-foreground">Grade {student.grade}</span>
                  </span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-bold leading-tight">
              {allDone ? 'All missions landed!' : inFlightId ? 'Mission in flight' : 'Ready for launch?'}
            </h1>

            {/* Fuel bar */}
            <div className="rounded-2xl border bg-card p-4 space-y-2.5">
              <div className="flex items-baseline justify-between">
                <p className="font-semibold">Today&apos;s fuel</p>
                <p className="font-semibold text-warning">
                  {done.length} of {lessons.length} missions
                </p>
              </div>
              <div
                className="flex gap-2"
                role="img"
                aria-label={`${done.length} of ${lessons.length} missions complete`}
              >
                {(lessons.length ? lessons : [null]).map((_, i) => (
                  <span
                    key={i}
                    className={`h-3.5 flex-1 rounded-full ${i < done.length ? 'bg-warning' : 'bg-accent'}`}
                  />
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                {done.length * STARS_PER_MISSION} stars earned today
                {next ? `. ${lessons.length - done.length} to go.` : '.'}
              </p>
            </div>

            {lessonsLoading ? (
              <p className="text-muted-foreground">Loading missions…</p>
            ) : lessons.length === 0 ? (
              <div className="rounded-2xl border bg-card p-6">
                <p className="font-semibold">No missions on the flight plan today</p>
                <p className="mt-1 text-sm text-muted-foreground">Enjoy your free time, pilot.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {done.map((lesson) => (
                  <div key={lesson.id} className="flex items-center gap-4 rounded-2xl bg-card p-3.5">
                    <span className="flex h-[52px] w-[52px] flex-shrink-0 items-center justify-center rounded-2xl bg-success text-success-foreground">
                      <Check className="h-7 w-7" strokeWidth={3} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{lesson.subject}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {lesson.title} · done, +{STARS_PER_MISSION} stars
                      </p>
                    </div>
                  </div>
                ))}

                {next && (
                  <div className="flex flex-col gap-3 rounded-3xl bg-destructive p-5 text-destructive-foreground">
                    <p className="text-sm font-semibold uppercase tracking-widest">
                      {inFlightId === next.id ? 'In flight' : 'Next mission'} · {next.duration} min
                    </p>
                    <h2 className="text-2xl font-bold leading-tight">
                      {next.subject}: {next.title}
                    </h2>
                    {next.description && <p>{next.description}</p>}
                    {inFlightId === next.id ? (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => completeMission(next)}
                        className="min-h-[52px] rounded-2xl bg-background text-lg font-semibold text-foreground disabled:opacity-60"
                      >
                        {saving ? 'Landing…' : 'Mission complete'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setInFlightId(next.id)}
                        className="min-h-[52px] rounded-2xl bg-background text-lg font-semibold text-foreground"
                      >
                        Start mission
                      </button>
                    )}
                  </div>
                )}

                {later.map((lesson) => (
                  <div key={lesson.id} className="flex items-center gap-4 rounded-2xl bg-card p-3.5">
                    <span
                      className="flex h-[52px] w-[52px] flex-shrink-0 items-center justify-center rounded-2xl font-bold text-primary-foreground"
                      style={{ background: subjectColor(lesson.subject) }}
                    >
                      {subjectCode(lesson.subject)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{lesson.subject}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {lesson.title} · {lesson.duration} min
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {students.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setPilotId(null)
                  setLessons([])
                  setInFlightId(null)
                }}
                className="mt-2 min-h-[44px] self-start rounded-xl border px-4 text-sm font-semibold"
              >
                Switch pilot
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
