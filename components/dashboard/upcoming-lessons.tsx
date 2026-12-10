import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CheckCircle, Circle, Clock, ChevronRight, BookOpen } from 'lucide-react'
import { formatDate, formatHours } from '@/lib/utils'
import { EmptyState } from '@/components/ui/empty-state'
import Link from 'next/link'

interface Lesson {
  id: string
  title: string
  subject: string
  date: Date
  duration: number
  completed: boolean
  student: {
    name: string
  }
}

interface UpcomingLessonsProps {
  lessons: Lesson[]
}

export function UpcomingLessons({ lessons }: UpcomingLessonsProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Today's Schedule</CardTitle>
          <CardDescription>Upcoming lessons and activities</CardDescription>
        </div>
        <Link href="/planner">
          <Button variant="ghost" size="sm">
            View All
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {lessons.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No lessons scheduled"
            description="Start planning your homeschool day"
            action={{
              label: 'Create Lesson',
              onClick: () => (window.location.href = '/lessons/new'),
            }}
          />
        ) : (
          <div className="space-y-3">
            {lessons.slice(0, 5).map((lesson) => (
              <div
                key={lesson.id}
                className="flex items-center gap-3 rounded-lg border p-3 hover:bg-accent/50 transition-colors"
              >
                <div>
                  {lesson.completed ? (
                    <CheckCircle className="h-5 w-5 text-success" />
                  ) : (
                    <Circle className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium truncate">{lesson.title}</p>
                    <Badge variant="outline" className="text-xs">
                      {lesson.subject}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                    <span>{lesson.student.name}</span>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{formatHours(lesson.duration / 60)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
