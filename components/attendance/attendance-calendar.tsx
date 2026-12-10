import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ChevronLeft, ChevronRight, Check, X, Minus } from 'lucide-react'
import { cn } from '@/src/lib/utils'

interface AttendanceRecord {
  id: string
  date: Date
  hoursCompleted: number
  notes?: string
  studentId: string
}

interface AttendanceCalendarProps {
  records: AttendanceRecord[]
  onDateClick?: (date: Date) => void
  selectedStudent?: string
}

export function AttendanceCalendar({
  records,
  onDateClick,
  selectedStudent,
}: AttendanceCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    return new Date(year, month + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    return new Date(year, month, 1).getDay()
  }

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
  }

  const today = () => {
    setCurrentDate(new Date())
  }

  const daysInMonth = getDaysInMonth(currentDate)
  const firstDayOfMonth = getFirstDayOfMonth(currentDate)
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ]

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  // Generate calendar days
  const calendarDays: (number | null)[] = []
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(null)
  }
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(i)
  }

  // Get attendance record for a specific date
  const getRecordForDate = (day: number) => {
    const date = new Date(year, month, day)
    return records.find((record) => {
      const recordDate = new Date(record.date)
      const matchesDate =
        recordDate.getDate() === date.getDate() &&
        recordDate.getMonth() === date.getMonth() &&
        recordDate.getFullYear() === date.getFullYear()
      const matchesStudent = selectedStudent
        ? record.studentId === selectedStudent
        : true
      return matchesDate && matchesStudent
    })
  }

  const isToday = (day: number) => {
    const today = new Date()
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    )
  }

  const isWeekend = (day: number) => {
    const date = new Date(year, month, day)
    const dayOfWeek = date.getDay()
    return dayOfWeek === 0 || dayOfWeek === 6
  }

  const getAttendanceStatus = (hours: number) => {
    if (hours >= 5) return 'full' // Full day
    if (hours >= 3) return 'partial' // Partial day
    return 'minimal' // Minimal hours
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'full':
        return 'bg-success text-success-foreground'
      case 'partial':
        return 'bg-warning text-warning-foreground'
      case 'minimal':
        return 'bg-muted text-muted-foreground'
      default:
        return ''
    }
  }

  // Calculate monthly stats
  const monthRecords = records.filter((record) => {
    const recordDate = new Date(record.date)
    const matchesMonth =
      recordDate.getMonth() === month && recordDate.getFullYear() === year
    const matchesStudent = selectedStudent ? record.studentId === selectedStudent : true
    return matchesMonth && matchesStudent
  })

  const totalDays = monthRecords.length
  const totalHours = monthRecords.reduce((sum, r) => sum + r.hoursCompleted, 0)
  const avgHours = totalDays > 0 ? totalHours / totalDays : 0

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl">
              {monthNames[month]} {year}
            </CardTitle>
            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
              <span>{totalDays} days logged</span>
              <span>·</span>
              <span>{totalHours.toFixed(1)} hours total</span>
              <span>·</span>
              <span>{avgHours.toFixed(1)} hours avg/day</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={today}>
              Today
            </Button>
            <Button variant="outline" size="icon" onClick={previousMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={nextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Legend */}
        <div className="flex items-center gap-4 mb-4 text-xs">
          <span className="font-medium">Legend:</span>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded bg-success" />
            <span>Full Day (5+ hrs)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded bg-warning" />
            <span>Partial Day (3-5 hrs)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded bg-muted border" />
            <span>Minimal (&lt;3 hrs)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded border border-dashed" />
            <span>Not logged</span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {/* Day headers */}
          {dayNames.map((day) => (
            <div
              key={day}
              className="text-center text-sm font-semibold text-muted-foreground py-2"
            >
              {day}
            </div>
          ))}

          {/* Calendar days */}
          {calendarDays.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} className="aspect-square" />
            }

            const record = getRecordForDate(day)
            const hasRecord = !!record
            const status = record ? getAttendanceStatus(record.hoursCompleted) : null
            const weekend = isWeekend(day)

            return (
              <div
                key={day}
                className={cn(
                  'aspect-square border rounded-lg p-2 cursor-pointer transition-all hover:shadow-md relative',
                  isToday(day) && 'border-primary border-2',
                  weekend && 'bg-muted/30',
                  hasRecord && status && getStatusColor(status),
                  !hasRecord && 'border-dashed'
                )}
                onClick={() => {
                  const date = new Date(year, month, day)
                  onDateClick?.(date)
                }}
              >
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        'text-sm font-medium',
                        isToday(day) && !hasRecord && 'text-primary font-bold',
                        hasRecord && 'font-bold'
                      )}
                    >
                      {day}
                    </span>
                    {hasRecord && (
                      <Check className="h-3 w-3" />
                    )}
                  </div>

                  {hasRecord && record && (
                    <div className="flex-1 flex flex-col justify-end">
                      <div className="text-xs font-bold">
                        {record.hoursCompleted.toFixed(1)}h
                      </div>
                      {record.notes && (
                        <div className="text-[10px] truncate opacity-80 mt-0.5">
                          {record.notes}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
