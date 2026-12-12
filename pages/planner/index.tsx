import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { useSession } from 'next-auth/react'
import { useLessons, useStudents } from '@/src/lib/hooks'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { CalendarView } from '@/components/planner/calendar-view'
import { WeeklyView } from '@/components/planner/weekly-view'
import { DayView } from '@/components/planner/day-view'
import {
  Calendar,
  List,
  Grid,
  Plus,
  Filter,
  CheckCircle,
  Circle,
  Clock,
  BookOpen,
  CalendarDays,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { lessonApi } from '@/lib/api'
import { subjectColor } from '@/lib/subjects'
import { AddLessonDialog } from '@/components/forms/add-lesson-dialog'
import { formatDate, formatHours } from '@/src/lib/utils'

export default function PlannerPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { lessons, loading: lessonsLoading, refetch } = useLessons()
  const { students, loading: studentsLoading } = useStudents()
  const [view, setView] = useState<'month' | 'week' | 'day' | 'list'>('week')
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [filterStudent, setFilterStudent] = useState<string | null>(null)
  const [filterSubject, setFilterSubject] = useState<string | null>(null)
  const [addDate, setAddDate] = useState<Date | null>(null)
  const [copying, setCopying] = useState(false)

  if (status === 'unauthenticated') {
    router.push('/auth/login')
    return null
  }

  if (status === 'loading' || lessonsLoading || studentsLoading) {
    return <PlannerSkeleton />
  }

  // Filter lessons
  const filteredLessons = lessons.filter((lesson: any) => {
    const matchesStudent = filterStudent ? lesson.studentId === filterStudent : true
    const matchesSubject = filterSubject ? lesson.subject === filterSubject : true
    return matchesStudent && matchesSubject
  })

  // Get unique subjects
  const subjects = [...new Set(lessons.map((l: any) => l.subject))].sort()

  // Calculate stats
  const totalLessons = filteredLessons.length
  const completedLessons = filteredLessons.filter((l: any) => l.completed).length
  const upcomingLessons = filteredLessons.filter((l: any) => {
    const lessonDate = new Date(l.date)
    const today = new Date()
    return lessonDate >= today && !l.completed
  })
  const totalHours = filteredLessons.reduce((sum: number, l: any) => sum + l.duration, 0) / 60

  const handleEventClick = (event: any) => {
    // Navigate to lesson detail or open edit modal
    console.log('Event clicked:', event)
  }

  const handleAddLesson = (date: Date) => {
    setAddDate(date)
  }

  // Dragging a lesson to another day keeps its time of day
  const handleMoveLesson = async (lesson: any, newDay: Date) => {
    const old = new Date(lesson.date)
    const moved = new Date(newDay.getFullYear(), newDay.getMonth(), newDay.getDate(), old.getHours(), old.getMinutes())
    try {
      await lessonApi.update(lesson.id, { date: moved.toISOString() })
      toast.success(`Moved to ${moved.toLocaleDateString('en-US', { weekday: 'long' })}`)
      await refetch()
    } catch {
      toast.error('Could not move the lesson')
    }
  }

  // Copies every lesson from the week before the one on screen, shifted 7 days
  const handleCopyLastWeek = async (weekStart: Date) => {
    const from = new Date(weekStart)
    from.setDate(from.getDate() - 7)
    const source = lessons.filter((l: any) => {
      const d = new Date(l.date)
      return d >= from && d < weekStart
    })
    if (source.length === 0) {
      toast('There are no lessons in the week before this one to copy.')
      return
    }
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekEnd.getDate() + 7)
    const existing = lessons.filter((l: any) => {
      const d = new Date(l.date)
      return d >= weekStart && d < weekEnd
    })
    const isDuplicate = (l: any, date: Date) =>
      existing.some(
        (e: any) =>
          e.studentId === l.studentId &&
          e.title === l.title &&
          e.subject === l.subject &&
          new Date(e.date).toDateString() === date.toDateString()
      )
    setCopying(true)
    let copied = 0
    try {
      for (const l of source as any[]) {
        const date = new Date(l.date)
        date.setDate(date.getDate() + 7)
        if (isDuplicate(l, date)) continue
        await lessonApi.create({
          title: l.title,
          subject: l.subject,
          description: l.description || undefined,
          date: date.toISOString(),
          duration: l.duration,
          studentId: l.studentId,
        })
        copied += 1
      }
      toast.success(copied ? `Copied ${copied} ${copied === 1 ? 'lesson' : 'lessons'} from last week` : 'This week already has those lessons')
    } catch {
      toast.error(`Copied ${copied}, then something went wrong`)
    } finally {
      setCopying(false)
      await refetch()
    }
  }

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date)
    setView('day')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="panel flex flex-wrap items-center gap-3.5 px-5 py-3.5">
        <span className="avatar-ring h-16 w-16 text-[34px]" aria-hidden="true">🗓️</span>
        <div className="mr-auto">
          <h1 className="text-[28px] leading-tight">Lesson Planner</h1>
          <p className="font-bold text-slate-500">
            Schedule and manage your homeschool lessons
          </p>
        </div>
        <Button size="lg" onClick={() => setAddDate(new Date())} disabled={students.length === 0}>
          <Plus className="mr-2 h-5 w-5" />
          Add Lesson
        </Button>
      </div>

      {/* Summary line */}
      <p className="text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">{totalLessons}</span> lessons ·{' '}
        <span className="font-semibold text-foreground">{completedLessons}</span> completed ·{' '}
        <span className="font-semibold text-foreground">{upcomingLessons.length}</span> upcoming ·{' '}
        {formatHours(totalHours)} planned
      </p>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium">Filter by:</span>

              {/* Student Filter */}
              <div className="flex flex-wrap gap-1">
                <Button
                  variant={filterStudent === null ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterStudent(null)}
                >
                  All Students
                </Button>
                {students.map((student: any) => (
                  <Button
                    key={student.id}
                    variant={filterStudent === student.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilterStudent(student.id)}
                  >
                    {student.name}
                  </Button>
                ))}
              </div>

              {/* Subject Filter */}
              <div className="flex flex-wrap gap-1">
                <Button
                  variant={filterSubject === null ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterSubject(null)}
                >
                  All Subjects
                </Button>
                {subjects.slice(0, 5).map((subject) => (
                  <Button
                    key={subject}
                    variant={filterSubject === subject ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilterSubject(subject as string)}
                  >
                    {subject}
                  </Button>
                ))}
              </div>
            </div>

            {/* View Switcher */}
            <div className="flex gap-1 border rounded-xl p-1 self-start">
              <Button
                variant={view === 'month' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setView('month')}
              >
                <Calendar className="h-4 w-4 mr-2" />
                Month
              </Button>
              <Button
                variant={view === 'week' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setView('week')}
              >
                <Grid className="h-4 w-4 mr-2" />
                Week
              </Button>
              <Button
                variant={view === 'day' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setView('day')}
              >
                <CalendarDays className="h-4 w-4 mr-2" />
                Day
              </Button>
              <Button
                variant={view === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setView('list')}
              >
                <List className="h-4 w-4 mr-2" />
                List
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Calendar Views */}
      {view === 'month' && (
        <CalendarView
          events={filteredLessons}
          onEventClick={handleEventClick}
          onAddLesson={handleAddLesson}
          onDateSelect={handleDateSelect}
        />
      )}

      {view === 'week' && (
        <WeeklyView
          events={filteredLessons}
          onEventClick={handleEventClick}
          onAddLesson={handleAddLesson}
          onDateSelect={handleDateSelect}
          onMoveLesson={handleMoveLesson}
          onCopyLastWeek={handleCopyLastWeek}
          copying={copying}
        />
      )}

      {view === 'day' && (
        <DayView
          currentDate={selectedDate}
          events={filteredLessons}
          onEventClick={handleEventClick}
          onAddLesson={handleAddLesson}
        />
      )}

      {view === 'list' && (
        <Card>
          <CardHeader>
            <CardTitle>All Lessons</CardTitle>
            <CardDescription>
              {filteredLessons.length} lessons · {completedLessons} completed
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {filteredLessons
                .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map((lesson: any) => (
                  <div
                    key={lesson.id}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-slate-100 hover:bg-accent transition-colors cursor-pointer"
                    onClick={() => handleEventClick(lesson)}
                  >
                    {lesson.completed ? (
                      <CheckCircle className="h-6 w-6 text-success flex-shrink-0" />
                    ) : (
                      <Circle className="h-6 w-6 text-muted-foreground flex-shrink-0" />
                    )}

                    <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="md:col-span-2">
                        <h3 className="font-semibold truncate">{lesson.title}</h3>
                        {lesson.description && (
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {lesson.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="gap-1.5">
                          <span className="h-2 w-2 rounded-full" style={{ background: subjectColor(lesson.subject) }} />
                          {lesson.subject}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {lesson.student.name}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>{formatDate(lesson.date, 'long')}</span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {lesson.duration} min
                        </span>
                      </div>
                    </div>
                  </div>
                ))}

              {filteredLessons.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <BookOpen className="mx-auto h-12 w-12 mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">No lessons found</h3>
                  <p className="text-sm mb-4">Start planning your homeschool schedule</p>
                  <Button onClick={() => setAddDate(new Date())} disabled={students.length === 0}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Your First Lesson
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
      <AddLessonDialog
        open={addDate !== null}
        onOpenChange={(open) => !open && setAddDate(null)}
        students={students}
        defaultDate={addDate || undefined}
        defaultStudentId={filterStudent || undefined}
        onCreated={() => refetch()}
      />
    </div>
  )
}

function PlannerSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-64 mt-2" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>

      <Skeleton className="h-5 w-72" />

      <Skeleton className="h-20" />
      <Skeleton className="h-[600px]" />
    </div>
  )
}
