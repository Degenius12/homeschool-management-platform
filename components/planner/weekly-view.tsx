import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ChevronLeft, ChevronRight, Plus, CheckCircle, Circle } from 'lucide-react'
import { cn } from '@/src/lib/utils'
import { formatDate } from '@/src/lib/utils'

interface WeeklyEvent {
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

interface WeeklyViewProps {
  events: WeeklyEvent[]
  onDateSelect?: (date: Date) => void
  onEventClick?: (event: WeeklyEvent) => void
  onAddLesson?: (date: Date) => void
}

export function WeeklyView({ events, onDateSelect, onEventClick, onAddLesson }: WeeklyViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date())

  const getWeekDays = (date: Date) => {
    const days: Date[] = []
    const current = new Date(date)
    const first = current.getDate() - current.getDay()

    for (let i = 0; i < 7; i++) {
      days.push(new Date(current.setDate(first + i)))
    }

    return days
  }

  const previousWeek = () => {
    const newDate = new Date(currentDate)
    newDate.setDate(newDate.getDate() - 7)
    setCurrentDate(newDate)
  }

  const nextWeek = () => {
    const newDate = new Date(currentDate)
    newDate.setDate(newDate.getDate() + 7)
    setCurrentDate(newDate)
  }

  const thisWeek = () => {
    setCurrentDate(new Date())
  }

  const weekDays = getWeekDays(currentDate)
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

  const getEventsForDate = (date: Date) => {
    return events.filter((event) => {
      const eventDate = new Date(event.date)
      return (
        eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear()
      )
    })
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    )
  }

  const getWeekRange = () => {
    const start = weekDays[0]
    const end = weekDays[6]
    return `${formatDate(start, 'short')} - ${formatDate(end, 'short')}`
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl">Week View</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">{getWeekRange()}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={thisWeek}>
              This Week
            </Button>
            <Button variant="outline" size="icon" onClick={previousWeek}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={nextWeek}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-4">
          {weekDays.map((date, index) => {
            const dayEvents = getEventsForDate(date)
            const completedCount = dayEvents.filter((e) => e.completed).length
            const totalHours = dayEvents.reduce((sum, e) => sum + e.duration, 0) / 60

            return (
              <div
                key={index}
                className={cn(
                  'space-y-2 border rounded-lg p-3',
                  isToday(date) && 'border-primary border-2 bg-primary/5'
                )}
              >
                {/* Day Header */}
                <div
                  className={cn(
                    'text-center pb-2 border-b transition-colors',
                    onDateSelect && 'cursor-pointer hover:bg-accent/30'
                  )}
                  onClick={() => onDateSelect?.(date)}
                >
                  <div
                    className={cn(
                      'text-xs font-medium text-muted-foreground uppercase',
                      isToday(date) && 'text-primary'
                    )}
                  >
                    {dayNames[index].substring(0, 3)}
                  </div>
                  <div
                    className={cn(
                      'text-2xl font-bold mt-1',
                      isToday(date) && 'text-primary'
                    )}
                  >
                    {date.getDate()}
                  </div>
                </div>

                {/* Stats */}
                {dayEvents.length > 0 && (
                  <div className="text-xs text-muted-foreground space-y-1">
                    <div>
                      {completedCount}/{dayEvents.length} done
                    </div>
                    <div>{totalHours.toFixed(1)}h total</div>
                  </div>
                )}

                {/* Events */}
                <div className="space-y-2">
                  {dayEvents.map((event) => (
                    <div
                      key={event.id}
                      className="group cursor-pointer p-2 rounded bg-accent/20 hover:bg-accent/40 transition-colors"
                      onClick={() => onEventClick?.(event)}
                    >
                      <div className="flex items-start gap-2">
                        {event.completed ? (
                          <CheckCircle className="h-3.5 w-3.5 text-success flex-shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium truncate">{event.title}</div>
                          <Badge variant="outline" className="text-[10px] px-1 py-0 mt-1">
                            {event.subject}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-[10px] text-muted-foreground mt-1 ml-5">
                        {event.duration} min
                      </div>
                    </div>
                  ))}

                  {/* Add Button */}
                  {onAddLesson && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full h-8 text-xs"
                      onClick={() => onAddLesson(date)}
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Add
                    </Button>
                  )}
                </div>

                {dayEvents.length === 0 && !onAddLesson && (
                  <div className="text-center py-4 text-xs text-muted-foreground">
                    No lessons
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
