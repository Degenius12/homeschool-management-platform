import { useSession } from 'next-auth/react'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { formatDate } from '@/lib/utils'
import { useStudents, useLessons, useAttendance, useCompliance } from '@/lib/hooks'
import { QuickStats } from '@/components/dashboard/quick-stats'
import { UpcomingLessons } from '@/components/dashboard/upcoming-lessons'
import { RecentActivity } from '@/components/dashboard/recent-activity'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Plus, Users, GraduationCap } from 'lucide-react'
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

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back, {session.user?.name}!
        </h1>
        <p className="text-muted-foreground mt-1">
          {formatDate(currentDate, 'long')}
        </p>
      </div>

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

      {/* Main Content Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Today's Schedule */}
        <div className="md:col-span-1">
          {isLoading ? (
            <Skeleton className="h-[400px]" />
          ) : (
            <UpcomingLessons lessons={todayLessons} />
          )}
        </div>

        {/* Recent Activity */}
        <div className="md:col-span-1">
          {isLoading ? (
            <Skeleton className="h-[400px]" />
          ) : (
            <RecentActivity activities={recentActivities} />
          )}
        </div>
      </div>

      {/* Students Overview */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Your Students</CardTitle>
            <CardDescription>
              {students.length} {students.length === 1 ? 'student' : 'students'} enrolled
            </CardDescription>
          </div>
          <Link href="/students/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Student
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-20" />
              ))}
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-12">
              <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No students yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Get started by adding your first student
              </p>
              <Link href="/students/new">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Your First Student
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {students.map((student: any) => (
                <Link key={student.id} href={`/students/${student.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <GraduationCap className="h-6 w-6 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate">{student.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            Grade {student.grade}
                          </p>
                        </div>
                      </div>
                      {/* Student specific stats could go here */}
                      <div className="mt-4 space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-medium">85%</span>
                        </div>
                        <Progress value={85} variant="success" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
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
