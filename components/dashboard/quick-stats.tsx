import { BookOpen, Clock, CheckCircle, TrendingUp } from 'lucide-react'
import { StatsCard } from './stats-card'

interface QuickStatsProps {
  todayLessons: number
  completedLessons: number
  totalHours: number
  complianceRate: number
}

export function QuickStats({
  todayLessons,
  completedLessons,
  totalHours,
  complianceRate,
}: QuickStatsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatsCard
        title="Today's Lessons"
        value={todayLessons}
        icon={BookOpen}
        description={`${completedLessons} completed`}
        variant="default"
      />
      <StatsCard
        title="Completed Today"
        value={completedLessons}
        icon={CheckCircle}
        description={`${todayLessons > 0 ? Math.round((completedLessons / todayLessons) * 100) : 0}% completion rate`}
        variant="success"
      />
      <StatsCard
        title="Hours Logged"
        value={totalHours.toFixed(1)}
        icon={Clock}
        description="Today's learning time"
        variant="primary"
      />
      <StatsCard
        title="Compliance"
        value={`${Math.round(complianceRate)}%`}
        icon={TrendingUp}
        description="On track for this year"
        variant={complianceRate >= 80 ? 'success' : 'warning'}
      />
    </div>
  )
}
