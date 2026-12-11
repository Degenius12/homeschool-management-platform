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
        title="Missions today"
        value={todayLessons}
        icon={BookOpen}
        description={`${completedLessons} completed`}
        variant="default"
      />
      <StatsCard
        title="Landed"
        value={completedLessons}
        icon={CheckCircle}
        description={`${todayLessons > 0 ? Math.round((completedLessons / todayLessons) * 100) : 0}% completion rate`}
        variant="success"
      />
      <StatsCard
        title="Hours logged"
        value={totalHours.toFixed(1)}
        icon={Clock}
        description="Today's learning time"
        variant="primary"
      />
      <StatsCard
        title="State compliance"
        value={`${Math.round(complianceRate)}%`}
        icon={TrendingUp}
        description="Of the 720 hours Tennessee requires"
        variant={complianceRate >= 80 ? 'success' : 'warning'}
      />
    </div>
  )
}
