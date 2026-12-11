import { useSession } from 'next-auth/react'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { formatDate } from '@/lib/utils'
import { useStudents, useLessons, useAttendance, useCompliance } from '@/lib/hooks'
import { QuickStats } from '@/components/dashboard/quick-stats'
import { Voyage } from '@/components/space/voyage'
import { CrewAvatar, crewColor, subjectColor, subjectCode } from '@/components/space/art'
import { RecentActivity } from '@/components/dashboard/recent-activity'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { Plus, Users } from 'lucide-react'
import Link from 'next/link'

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [currentDate] = useState(new Date())

  // Data hooks
  const { students, loading: studentsLoading } = useStudents()
  const { lessons, loading: lessonsLoading } = useLessons({
    date: currentDate.toISOString().split('T')[0]
  })
  const { attendance, loading: attendanceLoading } = useAttendance({
    month: currentDate.getMonth() + 1,
    year: currentDate.getFullYear()
  })
  const { compliance, loading: complianceLoading } = useCompliance()

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
    }
  }, [status, router])

  if (status === 'loading') {
    return <DashboardSkeleton />
  }

  if (!session) {
    return null
  }

  // Calculate today's stats
  const todayLessons = lessons.filter((lesson: any) => {
    const lessonDate = new Date(lesson.date).toDateString()
    return lessonDate === currentDate.toDateString()
  })

  const completedLessons = todayLessons.filter((lesson: any) => lesson.completed)

  const todayAttendance = attendance.find((record: any) => {
    const recordDate = new Date(record.date).toDateString()
    return recordDate === currentDate.toDateString()
  })

  const totalHoursToday = todayAttendance?.hoursCompleted || 0

  // Calculate compliance overview
  const overallCompliance = compliance?.students?.reduce((acc: number, student: any) =>
    acc + student.hoursCompliance, 0
  ) / (compliance?.students?.length || 1) || 0

  // Mock recent activity data (you can replace with real API call)
  const recentActivities = lessons
    .filter((l: any) => l.completed)
    .slice(0, 6)
    .map((lesson: any) => ({
      id: lesson.id,
      type: 'lesson_completed' as const,
      description: `Completed ${lesson.title}`,
      student: lesson.student,
      timestamp: new Date(lesson.date),
    }))

  const isLoading = studentsLoading || lessonsLoading || attendanceLoading || complianceLoading

  const voyageDay = Math.max(
    0,
    ...(compliance?.students?.map((s: any) => s.totalDays || 0) || [0])
  )
  const complianceByStudent: Record<string, any> = {}
  for (const entry of compliance?.students || []) {
    if (entry.student?.id) complianceByStudent[entry.student.id] = entry
  }
  const hour = currentDate.getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const firstName = (session.user?.name || '').split(' ')[0]
  const nextLessonId = todayLessons.find((l: any) => !l.completed)?.id

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            {formatDate(currentDate, 'long')}
            {voyageDay > 0 && ` · School day ${voyageDay} of 180`}
          </p>
          <h1 className="mt-1 text-3xl md:text-4xl font-bold tracking-tight">
            {greeting}, Commander{firstName ? ` ${firstName}` : ''}
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/attendance">
            <Button variant="outline" className="h-11 bg-card">Mark attendance</Button>
          </Link>
          <Link href="/planner">
            <Button variant="destructive" className="h-11 font-semibold">
              <Plus className="mr-1 h-4 w-4" />
              New mission
            </Button>
          </Link>
        </div>
      </div>

      {/* 180-day voyage */}
      {isLoading ? <Skeleton className="h-48" /> : <Voyage day={voyageDay} />}

      {/* Quick Stats */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : (
        <QuickStats
          todayLessons={todayLessons.length}
          completedLessons={completedLessons.length}
          totalHours={totalHoursToday}
          complianceRate={overallCompliance}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Today's missions */}
        <section aria-label="Today's missions" className="lg:col-span-3 rounded-2xl border bg-card p-6 space-y-3">
          <h2 className="text-xl font-bold">Today&apos;s missions</h2>
          {isLoading ? (
            <Skeleton className="h-64" />
          ) : todayLessons.length === 0 ? (
            <div className="rounded-xl bg-muted p-6 text-center">
              <p className="font-semibold">No missions planned for today</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Add lessons in the Flight Plan and they will show up here.
              </p>
              <Link href="/planner">
                <Button className="mt-4">Open the Flight Plan</Button>
              </Link>
            </div>
          ) : (
            <>
              {todayLessons.slice(0, 5).map((lesson: any) => {
                const isNext = lesson.id === nextLessonId
                return (
                  <div
                    key={lesson.id}
                    className={`flex items-center gap-4 rounded-xl bg-muted p-3.5 ${isNext ? 'border border-warning' : ''}`}
                  >
                    <span
                      className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl font-bold text-primary-foreground"
                      style={{ background: subjectColor(lesson.subject) }}
                    >
                      {subjectCode(lesson.subject)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{lesson.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {lesson.student?.name} · {lesson.subject} · {lesson.duration} min
                      </p>
                    </div>
                    <span
                      className={`text-sm font-semibold ${
                        lesson.completed ? 'text-success' : isNext ? 'text-warning' : 'text-muted-foreground'
                      }`}
                    >
                      {lesson.completed ? 'Landed' : isNext ? 'Up next' : 'Ready'}
                    </span>
                  </div>
                )
              })}
              <Link href="/planner" className="inline-block py-2 font-semibold text-primary hover:underline">
                See all {todayLessons.length} in the Flight Plan
              </Link>
            </>
          )}
        </section>

        {/* Crew */}
        <section aria-label="Crew" className="lg:col-span-2 rounded-2xl border bg-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold">Your crew</h2>
            <Link href="/students">
              <Button variant="ghost" size="sm">
                <Plus className="mr-1 h-4 w-4" />
                Add
              </Button>
            </Link>
          </div>
          {isLoading ? (
            <Skeleton className="h-40" />
          ) : students.length === 0 ? (
            <div className="rounded-xl bg-muted p-6 text-center">
              <Users className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
              <p className="font-semibold">No crew members yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Add your first student to begin the voyage.</p>
              <Link href="/students">
                <Button className="mt-4">Add your first student</Button>
              </Link>
            </div>
          ) : (
            students.map((student: any, index: number) => {
              const stats = complianceByStudent[student.id]
              const days = stats?.totalDays || 0
              return (
                <Link
                  key={student.id}
                  href={`/students/${student.id}`}
                  className="flex items-center gap-4 rounded-xl p-2 -m-2 hover:bg-accent/50 transition-colors"
                >
                  <CrewAvatar color={crewColor(index)} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">
                      {student.name} · Grade {student.grade}
                    </p>
                    <div className="my-2 h-2 rounded-full bg-accent">
                      <div
                        className="h-2 rounded-full"
                        style={{ width: `${Math.min(100, (days / 180) * 100)}%`, background: crewColor(index) }}
                      />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {days} of 180 days · {Math.round(stats?.totalHours || 0)} hours logged
                    </p>
                  </div>
                </Link>
              )
            })
          )}
        </section>
      </div>

      {/* Recent Activity */}
      {!isLoading && recentActivities.length > 0 && <RecentActivity activities={recentActivities} />}
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-48 mt-2" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-[400px]" />
        <Skeleton className="h-[400px]" />
      </div>
      <Skeleton className="h-[300px]" />
    </div>
  )
}
