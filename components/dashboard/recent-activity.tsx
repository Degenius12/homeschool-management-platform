import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getInitials, formatDate } from '@/lib/utils'
import { CheckCircle, FileText, Calendar, BookOpen } from 'lucide-react'
import { EmptyState } from '@/components/ui/empty-state'

interface Activity {
  id: string
  type: 'lesson_completed' | 'attendance_logged' | 'portfolio_added' | 'progress_updated'
  description: string
  student: {
    name: string
  }
  timestamp: Date
}

interface RecentActivityProps {
  activities: Activity[]
}

const activityIcons = {
  lesson_completed: CheckCircle,
  attendance_logged: Calendar,
  portfolio_added: FileText,
  progress_updated: BookOpen,
}

const activityColors = {
  lesson_completed: 'text-success',
  attendance_logged: 'text-primary',
  portfolio_added: 'text-accent',
  progress_updated: 'text-secondary',
}

export function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest updates and completions</CardDescription>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <EmptyState
            title="No recent activity"
            description="Activity will appear here as you use the platform"
          />
        ) : (
          <div className="space-y-4">
            {activities.slice(0, 6).map((activity) => {
              const Icon = activityIcons[activity.type]
              return (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className={`p-2 rounded-full bg-muted ${activityColors[activity.type]}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{activity.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Avatar className="h-5 w-5">
                        <AvatarFallback className="text-xs">
                          {getInitials(activity.student.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs text-muted-foreground">
                        {activity.student.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        · {formatDate(activity.timestamp, 'time')}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
