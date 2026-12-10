import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { useSession } from 'next-auth/react'
import { useProgress, useStudents, useLessons, useAttendance } from '@/src/lib/hooks'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import {
  TrendingUp,
  Award,
  Target,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  CheckCircle,
} from 'lucide-react'
import { formatDate } from '@/src/lib/utils'

const COLORS = {
  primary: 'hsl(217.2 91.2% 59.8%)',
  secondary: 'hsl(142.1 76.2% 36.3%)',
  accent: 'hsl(271.5 81.3% 55.9%)',
  success: 'hsl(142.1 76.2% 36.3%)',
  warning: 'hsl(38 92% 50%)',
  destructive: 'hsl(0 84.2% 60.2%)',
}

const SUBJECT_COLORS = [
  COLORS.primary,
  COLORS.secondary,
  COLORS.accent,
  COLORS.warning,
  '#8b5cf6',
  '#ec4899',
  '#06b6d4',
  '#84cc16',
]

export default function ProgressPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { students, loading: studentsLoading } = useStudents()
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null)
  const { progress, loading: progressLoading } = useProgress(selectedStudent || undefined)
  const { lessons, loading: lessonsLoading } = useLessons({
    studentId: selectedStudent || undefined,
  })
  const { attendance, loading: attendanceLoading } = useAttendance({
    studentId: selectedStudent || undefined,
  })

  useEffect(() => {
    if (students.length === 1 && !selectedStudent) {
      setSelectedStudent(students[0].id)
    }
  }, [students, selectedStudent])

  if (status === 'unauthenticated') {
    router.push('/auth/login')
    return null
  }

  const loading = studentsLoading || progressLoading || lessonsLoading || attendanceLoading

  if (status === 'loading' || loading) {
    return <ProgressSkeleton />
  }

  // Prepare data for charts
  const subjectProgressData = progress.map((p: any) => ({
    subject: p.subject,
    percentage: p.percentage,
    level: p.currentLevel,
  }))

  // Monthly completion trend (last 6 months)
  const getMonthlyCompletionData = () => {
    const months = []
    const today = new Date()

    for (let i = 5; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1)
      const monthName = date.toLocaleDateString('en-US', { month: 'short' })
      const year = date.getFullYear()

      const monthLessons = lessons.filter((l: any) => {
        const lessonDate = new Date(l.date)
        return (
          lessonDate.getMonth() === date.getMonth() &&
          lessonDate.getFullYear() === date.getFullYear()
        )
      })

      const completed = monthLessons.filter((l: any) => l.completed).length

      months.push({
        month: `${monthName} ${year}`,
        total: monthLessons.length,
        completed,
        percentage: monthLessons.length > 0 ? (completed / monthLessons.length) * 100 : 0,
      })
    }

    return months
  }

  // Subject distribution (pie chart)
  const getSubjectDistribution = () => {
    const subjectCounts: { [key: string]: number } = {}

    lessons.forEach((lesson: any) => {
      if (lesson.completed) {
        subjectCounts[lesson.subject] = (subjectCounts[lesson.subject] || 0) + 1
      }
    })

    return Object.entries(subjectCounts).map(([subject, count]) => ({
      subject,
      count,
    }))
  }

  // Weekly hours trend
  const getWeeklyHoursData = () => {
    const weeks = []
    const today = new Date()

    for (let i = 7; i >= 0; i--) {
      const weekStart = new Date(today)
      weekStart.setDate(today.getDate() - (i * 7))
      const weekEnd = new Date(weekStart)
      weekEnd.setDate(weekStart.getDate() + 6)

      const weekAttendance = attendance.filter((a: any) => {
        const attDate = new Date(a.date)
        return attDate >= weekStart && attDate <= weekEnd
      })

      const totalHours = weekAttendance.reduce((sum: number, a: any) => sum + a.hoursCompleted, 0)

      weeks.push({
        week: `Week ${8 - i}`,
        hours: parseFloat(totalHours.toFixed(1)),
      })
    }

    return weeks
  }

  // Calculate overall stats
  const totalLessons = lessons.length
  const completedLessons = lessons.filter((l: any) => l.completed).length
  const completionRate = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0
  const averageProgress =
    progress.length > 0
      ? progress.reduce((sum: number, p: any) => sum + p.percentage, 0) / progress.length
      : 0

  const totalAchievements = progress.reduce(
    (sum: number, p: any) => sum + (p.achievements?.length || 0),
    0
  )

  const monthlyData = getMonthlyCompletionData()
  const subjectDistribution = getSubjectDistribution()
  const weeklyHours = getWeeklyHoursData()

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Progress Tracking</h1>
          <p className="text-muted-foreground mt-1">
            Visualize learning progress and achievements
          </p>
        </div>
      </div>

      {/* Student Selector */}
      {students.length > 1 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium">Select Student:</span>
              {students.map((student: any) => (
                <Button
                  key={student.id}
                  variant={selectedStudent === student.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedStudent(student.id)}
                >
                  {student.name}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {!selectedStudent && students.length > 1 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <BarChart3 className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Select a Student</h3>
            <p className="text-sm text-muted-foreground">
              Choose a student above to view their progress analytics
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="pb-3">
                <CardDescription className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Overall Progress
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{Math.round(averageProgress)}%</div>
                <Progress value={averageProgress} variant="success" className="mt-2" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardDescription className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  Completion Rate
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-success">
                  {Math.round(completionRate)}%
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {completedLessons} of {totalLessons} lessons
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardDescription className="flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  Active Subjects
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{progress.length}</div>
                <p className="text-xs text-muted-foreground mt-1">Being tracked</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardDescription className="flex items-center gap-2">
                  <Award className="h-4 w-4" />
                  Achievements
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-accent">{totalAchievements}</div>
                <p className="text-xs text-muted-foreground mt-1">Milestones reached</p>
              </CardContent>
            </Card>
          </div>

          {/* Charts Tabs */}
          <Tabs defaultValue="subjects" className="space-y-4">
            <TabsList>
              <TabsTrigger value="subjects">
                <BarChart3 className="mr-2 h-4 w-4" />
                Subject Progress
              </TabsTrigger>
              <TabsTrigger value="completion">
                <TrendingUp className="mr-2 h-4 w-4" />
                Completion Trends
              </TabsTrigger>
              <TabsTrigger value="distribution">
                <PieChartIcon className="mr-2 h-4 w-4" />
                Subject Distribution
              </TabsTrigger>
              <TabsTrigger value="hours">
                <Activity className="mr-2 h-4 w-4" />
                Weekly Hours
              </TabsTrigger>
            </TabsList>

            {/* Subject Progress Bar Chart */}
            <TabsContent value="subjects">
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Subject Progress Overview</CardTitle>
                    <CardDescription>Current progress by subject</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={subjectProgressData}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis dataKey="subject" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="percentage" fill={COLORS.primary} radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Subject Details</CardTitle>
                    <CardDescription>Progress breakdown</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {progress.map((p: any, index: number) => (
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
            </TabsContent>

            {/* Monthly Completion Trend */}
            <TabsContent value="completion">
              <Card>
                <CardHeader>
                  <CardTitle>Completion Trend</CardTitle>
                  <CardDescription>Monthly lesson completion over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="completed"
                        stroke={COLORS.success}
                        strokeWidth={2}
                        name="Completed Lessons"
                      />
                      <Line
                        type="monotone"
                        dataKey="total"
                        stroke={COLORS.primary}
                        strokeWidth={2}
                        name="Total Lessons"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Subject Distribution Pie Chart */}
            <TabsContent value="distribution">
              <Card>
                <CardHeader>
                  <CardTitle>Subject Distribution</CardTitle>
                  <CardDescription>Completed lessons by subject</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <PieChart>
                      <Pie
                        data={subjectDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={(entry: any) => `${entry.subject}: ${entry.count}`}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="count"
                      >
                        {subjectDistribution.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={SUBJECT_COLORS[index % SUBJECT_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  {subjectDistribution.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No completed lessons yet
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Weekly Hours Chart */}
            <TabsContent value="hours">
              <Card>
                <CardHeader>
                  <CardTitle>Weekly Learning Hours</CardTitle>
                  <CardDescription>Hours logged over the last 8 weeks</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={weeklyHours}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="week" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="hours" fill={COLORS.accent} radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Achievements Section */}
          {totalAchievements > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-accent" />
                  Recent Achievements
                </CardTitle>
                <CardDescription>Milestones and accomplishments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  {progress
                    .filter((p: any) => p.achievements && p.achievements.length > 0)
                    .map((p: any) => (
                      <Card key={p.id}>
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-base">{p.subject}</CardTitle>
                            <Badge variant="secondary">{p.currentLevel}</Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {p.achievements.map((achievement: string, idx: number) => (
                              <li
                                key={idx}
                                className="text-sm flex items-start gap-2 text-muted-foreground"
                              >
                                <CheckCircle className="h-4 w-4 text-success flex-shrink-0 mt-0.5" />
                                <span>{achievement}</span>
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}

function ProgressSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-4 w-64 mt-2" />
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>

      <Skeleton className="h-12" />
      <Skeleton className="h-[500px]" />
    </div>
  )
}
