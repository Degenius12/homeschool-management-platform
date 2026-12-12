import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  ArrowLeft,
  Edit,
  Calendar,
  BookOpen,
  TrendingUp,
  FileText,
  Clock,
  Award,
  ChevronRight,
  CheckCircle,
  Circle,
  BarChart3,
} from 'lucide-react'
import { getInitials, formatDate, formatHours } from '@/src/lib/utils'
import { studentApi, lessonApi, attendanceApi, progressApi, portfolioApi } from '@/src/lib/api'
import { InsightsPanel } from '@/components/ai/insights-panel'

export default function StudentDetailPage() {
  const router = useRouter()
  const { id } = router.query
  const { data: session, status } = useSession()
  const [student, setStudent] = useState<any>(null)
  const [lessons, setLessons] = useState<any[]>([])
  const [attendance, setAttendance] = useState<any[]>([])
  const [progress, setProgress] = useState<any[]>([])
  const [portfolio, setPortfolio] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id || !session) return

    const fetchStudentData = async () => {
      try {
        setLoading(true)
        const [studentData, lessonsData, attendanceData, progressData, portfolioData] =
          await Promise.all([
            studentApi.getById(id as string),
            lessonApi.getAll({ studentId: id as string }),
            attendanceApi.getAll({ studentId: id as string }),
            progressApi.getAll(id as string),
            portfolioApi.getAll(id as string),
          ])

        setStudent(studentData)
        setLessons(lessonsData)
        setAttendance(attendanceData)
        setProgress(progressData)
        setPortfolio(portfolioData)
      } catch (error) {
        console.error('Failed to fetch student data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStudentData()
  }, [id, session])

  if (status === 'unauthenticated') {
    router.push('/auth/login')
    return null
  }

  if (loading || !student) {
    return <StudentDetailSkeleton />
  }

  // Calculate stats
  const totalLessons = lessons.length
  const completedLessons = lessons.filter((l) => l.completed).length
  const completionRate = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0

  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const monthlyAttendance = attendance.filter((a) => {
    const date = new Date(a.date)
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear
  })
  const monthlyHours = monthlyAttendance.reduce((sum, a) => sum + a.hoursCompleted, 0)

  const age = calculateAge(student.dateOfBirth)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="panel flex flex-wrap items-center gap-3.5 px-5 py-3.5">
        <Link href="/students">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-[28px] leading-tight">{student.name}</h1>
          <p className="font-bold text-slate-500">
            Grade {student.grade} · Age {age} · Enrolled{' '}
            {formatDate(student.enrollmentDate, 'long')}
          </p>
        </div>
        <Link href={`/students/${id}/edit`}>
          <Button variant="outline">
            <Edit className="mr-2 h-4 w-4" />
            Edit Profile
          </Button>
        </Link>
      </div>

      {/* Student Info Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-6">
            {/* Avatar */}
            <Avatar className="h-24 w-24">
              <AvatarFallback className="text-3xl bg-primary text-primary-foreground">
                {getInitials(student.name)}
              </AvatarFallback>
            </Avatar>

            {/* Quick Stats */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-6">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Completion Rate</div>
                <div className="text-2xl font-bold text-primary">{completionRate.toFixed(0)}%</div>
                <Progress value={completionRate} variant="success" className="mt-2" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">Lessons Completed</div>
                <div className="text-2xl font-bold text-secondary">
                  {completedLessons}/{totalLessons}
                </div>
                <div className="text-xs text-muted-foreground mt-2">This year</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">Hours This Month</div>
                <div className="text-2xl font-bold text-accent">
                  {formatHours(monthlyHours)}
                </div>
                <div className="text-xs text-muted-foreground mt-2">
                  {monthlyAttendance.length} days logged
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">Portfolio Items</div>
                <div className="text-2xl font-bold">{portfolio.length}</div>
                <div className="text-xs text-muted-foreground mt-2">Work samples</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">
            <BookOpen className="mr-2 h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="lessons">
            <Calendar className="mr-2 h-4 w-4" />
            Lessons
          </TabsTrigger>
          <TabsTrigger value="attendance">
            <Clock className="mr-2 h-4 w-4" />
            Attendance
          </TabsTrigger>
          <TabsTrigger value="progress">
            <TrendingUp className="mr-2 h-4 w-4" />
            Progress
          </TabsTrigger>
          <TabsTrigger value="portfolio">
            <FileText className="mr-2 h-4 w-4" />
            Portfolio
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Recent Lessons */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Recent Lessons</CardTitle>
                  <CardDescription>Latest learning activities</CardDescription>
                </div>
                <Link href={`/students/${id}?tab=lessons`}>
                  <Button variant="ghost" size="sm">
                    View All
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {lessons.slice(0, 5).map((lesson) => (
                    <div
                      key={lesson.id}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-slate-100 hover:bg-accent transition-colors"
                    >
                      {lesson.completed ? (
                        <CheckCircle className="h-5 w-5 text-success flex-shrink-0" />
                      ) : (
                        <Circle className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{lesson.title}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Badge variant="outline" className="text-xs">
                            {lesson.subject}
                          </Badge>
                          <span>{formatDate(lesson.date, 'short')}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {lessons.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No lessons yet
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Subject Progress */}
            <Card>
              <CardHeader>
                <CardTitle>Subject Progress</CardTitle>
                <CardDescription>Current standing by subject</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {progress.map((p) => (
                    <div key={p.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{p.subject}</span>
                          <Badge variant="secondary" className="text-xs">
                            {p.currentLevel}
                          </Badge>
                        </div>
                        <span className="text-sm font-semibold">{p.percentage}%</span>
                      </div>
                      <Progress value={p.percentage} variant="success" />
                    </div>
                  ))}
                  {progress.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No progress data yet
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Insights Panel - Full Width */}
          <div className="mt-6">
            <InsightsPanel studentId={id as string} studentName={student.name} />
          </div>
        </TabsContent>

        {/* Lessons Tab */}
        <TabsContent value="lessons">
          <Card>
            <CardHeader>
              <CardTitle>All Lessons</CardTitle>
              <CardDescription>
                {totalLessons} total lessons · {completedLessons} completed
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {lessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-slate-100 hover:bg-accent transition-colors"
                  >
                    {lesson.completed ? (
                      <CheckCircle className="h-6 w-6 text-success flex-shrink-0" />
                    ) : (
                      <Circle className="h-6 w-6 text-muted-foreground flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold truncate">{lesson.title}</h3>
                      {lesson.description && (
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {lesson.description}
                        </p>
                      )}
                      <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
                        <Badge variant="outline">{lesson.subject}</Badge>
                        <span>{formatDate(lesson.date, 'long')}</span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {lesson.duration} min
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                {lessons.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    No lessons scheduled yet
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Attendance Tab */}
        <TabsContent value="attendance">
          <Card>
            <CardHeader>
              <CardTitle>Attendance History</CardTitle>
              <CardDescription>
                {monthlyHours.toFixed(1)} hours this month · {monthlyAttendance.length} days
                logged
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {attendance
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((record) => (
                    <div
                      key={record.id}
                      className="flex items-center justify-between p-4 rounded-2xl bg-slate-100"
                    >
                      <div>
                        <div className="font-medium">{formatDate(record.date, 'long')}</div>
                        {record.notes && (
                          <p className="text-sm text-muted-foreground mt-1">{record.notes}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary">
                          {formatHours(record.hoursCompleted)}
                        </div>
                        <div className="text-xs text-muted-foreground">hours</div>
                      </div>
                    </div>
                  ))}
                {attendance.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    No attendance records yet
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Progress Tab */}
        <TabsContent value="progress">
          <div className="grid gap-6 md:grid-cols-2">
            {progress.map((p) => (
              <Card key={p.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{p.subject}</CardTitle>
                    <Badge variant="secondary">{p.currentLevel}</Badge>
                  </div>
                  <CardDescription>Last updated {formatDate(p.lastUpdated, 'long')}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Progress</span>
                      <span className="text-lg font-bold">{p.percentage}%</span>
                    </div>
                    <Progress value={p.percentage} variant="success" />
                  </div>

                  {(() => {
                    try {
                      const achievements = typeof p.achievements === 'string'
                        ? JSON.parse(p.achievements)
                        : p.achievements || []
                      return achievements.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                            <Award className="h-4 w-4 text-accent" />
                            Achievements
                          </h4>
                          <ul className="space-y-1">
                            {achievements.map((achievement: string, idx: number) => (
                              <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                                <CheckCircle className="h-4 w-4 text-success flex-shrink-0 mt-0.5" />
                                <span>{achievement}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )
                    } catch (e) {
                      return null
                    }
                  })()}
                </CardContent>
              </Card>
            ))}
            {progress.length === 0 && (
              <Card className="md:col-span-2">
                <CardContent className="text-center py-12 text-muted-foreground">
                  No progress tracking data yet
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Portfolio Tab */}
        <TabsContent value="portfolio">
          <Card>
            <CardHeader>
              <CardTitle>Portfolio</CardTitle>
              <CardDescription>{portfolio.length} work samples</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {portfolio.map((item) => (
                  <Card key={item.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <FileText className="h-10 w-10 text-primary" />
                        <Badge variant="outline">{item.category}</Badge>
                      </div>
                      <CardTitle className="text-base">{item.title}</CardTitle>
                      {item.description && (
                        <CardDescription className="line-clamp-2">
                          {item.description}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{formatDate(item.dateCreated, 'short')}</span>
                        {item.fileName && (
                          <span className="truncate ml-2">{item.fileName}</span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {portfolio.length === 0 && (
                  <div className="md:col-span-3 text-center py-12 text-muted-foreground">
                    No portfolio items yet
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function calculateAge(dateOfBirth: string | Date): number {
  const today = new Date()
  const birthDate = new Date(dateOfBirth)
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }

  return age
}

function StudentDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-10 w-10" />
        <div className="flex-1">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-4 w-96 mt-2" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
      <Skeleton className="h-40" />
      <Skeleton className="h-12 w-full" />
      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </div>
    </div>
  )
}
