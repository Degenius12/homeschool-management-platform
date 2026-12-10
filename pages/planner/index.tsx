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
import Link from 'next/link'
import { formatDate, formatHours } from '@/src/lib/utils'

export default function PlannerPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { lessons, loading: lessonsLoading } = useLessons()
  const { students, loading: studentsLoading } = useStudents()
  const [view, setView] = useState<'month' | 'week' | 'day' | 'list'>('month')
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [filterStudent, setFilterStudent] = useState<string | null>(null)
  const [filterSubject, setFilterSubject] = useState<string | null>(null)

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
    // Open add lesson modal with pre-filled date
    console.log('Add lesson for date:', date)
    router.push(`/lessons/new?date=${date.toISOString()}`)
  }

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date)
    setView('day')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Lesson Planner</h1>
          <p className="text-muted-foreground mt-1">
            Schedule and manage your homeschool lessons
          </p>
        </div>
        <Link href="/lessons/new">
          <Button size="lg">
            <Plus className="mr-2 h-5 w-5" />
            Add Lesson
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Lessons</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalLessons}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {formatHours(totalHours)} total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Completed</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">{completedLessons}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0}%
              completion rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Upcoming</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{upcomingLessons.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Scheduled ahead</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Students</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{students.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Active learners</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium">Filter by:</span>

              {/* Student Filter */}
              <div className="flex gap-1">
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
              <div className="flex gap-1">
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
            <div className="flex gap-1 border rounded-md p-1">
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
                    className="flex items-center gap-4 p-4 rounded-lg border hover:bg-accent/50 transition-colors cursor-pointer"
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
                        <Badge variant="outline">{lesson.subject}</Badge>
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
                  <Link href="/lessons/new">
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Create Your First Lesson
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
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

      <div className="grid gap-4 md:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>

      <Skeleton className="h-20" />
      <Skeleton className="h-[600px]" />
    </div>
  )
}
