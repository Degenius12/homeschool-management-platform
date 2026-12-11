import { useState } from 'react'
import { formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ChevronLeft, ChevronRight, Plus, CheckCircle, Circle } from 'lucide-react'

interface Lesson {
  id: string
  title: string
  subject: string
  description?: string
  date: string | Date
  duration: number
  completed: boolean
  student: {
    id: string
    name: string
  }
}

interface DayViewProps {
  currentDate: Date
  events: Lesson[]
  onAddLesson?: (date: Date) => void
  onEventClick?: (event: Lesson) => void
}

// Subject colors matching the planner theme
const subjectColors: Record<string, string> = {
  Math: '#3b82f6',
  Reading: '#22c55e',
  Writing: '#a855f7',
  Science: '#f59e0b',
  History: '#ef4444',
  Art: '#ec4899',
  Music: '#8b5cf6',
  'Physical Education': '#10b981',
}

export function DayView({ currentDate, events, onAddLesson, onEventClick }: DayViewProps) {
  const [viewDate, setViewDate] = useState(currentDate)

  // Timeline configuration
  const startHour = 6 // 6 AM
  const endHour = 21 // 9 PM
  const totalHours = endHour - startHour
  const slotHeight = 60 // pixels per hour

  // Navigation handlers
  const previousDay = () => {
    const newDate = new Date(viewDate)
    newDate.setDate(newDate.getDate() - 1)
    setViewDate(newDate)
  }

  const nextDay = () => {
    const newDate = new Date(viewDate)
    newDate.setDate(newDate.getDate() + 1)
    setViewDate(newDate)
  }

  const today = () => {
    setViewDate(new Date())
  }

  // Format time helper
  const formatTime = (hour: number, minute: number = 0) => {
    const period = hour >= 12 ? 'PM' : 'AM'
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour
    const displayMinute = minute.toString().padStart(2, '0')
    return `${displayHour}:${displayMinute} ${period}`
  }

  // Filter events for the current view date
  const dayEvents = events.filter((event) => {
    const eventDate = new Date(event.date)
    return (
      eventDate.getDate() === viewDate.getDate() &&
      eventDate.getMonth() === viewDate.getMonth() &&
      eventDate.getFullYear() === viewDate.getFullYear()
    )
  })

  // Calculate lesson positioning in timeline
  const getlessonPosition = (lesson: Lesson) => {
    const lessonDate = new Date(lesson.date)
    const lessonHour = lessonDate.getHours()
    const lessonMinute = lessonDate.getMinutes()

    // If no time is set (midnight), default to 9 AM
    const hour = lessonHour === 0 && lessonMinute === 0 ? 9 : lessonHour
    const minute = lessonHour === 0 && lessonMinute === 0 ? 0 : lessonMinute

    const topOffset = ((hour - startHour) + (minute / 60)) * slotHeight
    const height = Math.max((lesson.duration / 60) * slotHeight, 30) // Minimum 30px height

    return { top: topOffset, height }
  }

  // Group overlapping lessons
  const groupOverlappingLessons = () => {
    const sorted = [...dayEvents].sort((a, b) => {
      const dateA = new Date(a.date).getTime()
      const dateB = new Date(b.date).getTime()
      return dateA - dateB
    })

    const groups: Lesson[][] = []
    sorted.forEach((lesson) => {
      const pos = getlessonPosition(lesson)
      let placed = false

      for (const group of groups) {
        const lastLesson = group[group.length - 1]
        const lastPos = getlessonPosition(lastLesson)

        // Check if this lesson overlaps with any in this group
        const overlaps = group.some((groupLesson) => {
          const groupPos = getlessonPosition(groupLesson)
          return pos.top < groupPos.top + groupPos.height && pos.top + pos.height > groupPos.top
        })

        if (!overlaps) {
          group.push(lesson)
          placed = true
          break
        }
      }

      if (!placed) {
        groups.push([lesson])
      }
    })

    return groups.flatMap((group, groupIndex) =>
      group.map((lesson, index) => ({
        lesson,
        column: index,
        totalColumns: group.length,
      }))
    )
  }

  const positionedLessons = groupOverlappingLessons()

  return (
    <Card className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            {formatDate(viewDate, 'long')}
          </h2>
          <p className="text-sm text-muted-foreground">
            {dayEvents.length} {dayEvents.length === 1 ? 'lesson' : 'lessons'} scheduled
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={today}>
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={previousDay}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={nextDay}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          {onAddLesson && (
            <Button variant="default" size="sm" onClick={() => onAddLesson(viewDate)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Lesson
            </Button>
          )}
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        <div className="flex">
          {/* Time labels */}
          <div className="w-20 flex-shrink-0">
            {Array.from({ length: totalHours }).map((_, i) => {
              const hour = startHour + i
              return (
                <div
                  key={hour}
                  className="relative"
                  style={{ height: `${slotHeight}px` }}
                >
                  <span className="absolute -top-3 right-4 text-xs text-muted-foreground">
                    {formatTime(hour)}
                  </span>
                </div>
              )
            })}
          </div>

          {/* Timeline grid and lessons */}
          <div className="flex-1 relative border-l border-border">
            {/* Grid lines */}
            {Array.from({ length: totalHours * 2 }).map((_, i) => (
              <div
                key={i}
                className="absolute left-0 right-0 border-t border-border"
                style={{ top: `${i * (slotHeight / 2)}px` }}
              />
            ))}

            {/* Lessons */}
            {positionedLessons.length > 0 ? (
              positionedLessons.map(({ lesson, column, totalColumns }) => {
                const pos = getlessonPosition(lesson)
                const widthPercent = 100 / totalColumns
                const leftPercent = widthPercent * column

                return (
                  <div
                    key={lesson.id}
                    className="absolute px-2 cursor-pointer hover:opacity-90 transition-opacity"
                    style={{
                      top: `${pos.top}px`,
                      height: `${pos.height}px`,
                      left: `${leftPercent}%`,
                      width: `${widthPercent}%`,
                      paddingRight: '8px',
                    }}
                    onClick={() => onEventClick?.(lesson)}
                  >
                    <div
                      className="h-full rounded-lg border-l-4 bg-card shadow-sm p-2 overflow-hidden"
                      style={{
                        borderLeftColor: subjectColors[lesson.subject] || '#6b7280',
                      }}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm truncate">{lesson.title}</h4>
                          <p className="text-xs text-muted-foreground truncate">{lesson.student.name}</p>
                        </div>
                        {lesson.completed ? (
                          <CheckCircle className="h-4 w-4 text-success flex-shrink-0" />
                        ) : (
                          <Circle className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        )}
                      </div>
                      <Badge
                        variant="secondary"
                        className="text-xs"
                        style={{
                          backgroundColor: `${subjectColors[lesson.subject] || '#6b7280'}20`,
                          color: subjectColors[lesson.subject] || '#6b7280',
                        }}
                      >
                        {lesson.subject}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {lesson.duration} min
                      </p>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center py-12">
                  <p className="text-muted-foreground mb-4">No lessons scheduled for this day</p>
                  {onAddLesson && (
                    <Button variant="outline" size="sm" onClick={() => onAddLesson(viewDate)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add First Lesson
                    </Button>
                  )}
                </div>
              </div>
            )}

            {/* Current time indicator (if viewing today) */}
            {viewDate.toDateString() === new Date().toDateString() && (() => {
              const now = new Date()
              const currentHour = now.getHours()
              const currentMinute = now.getMinutes()

              if (currentHour >= startHour && currentHour < endHour) {
                const topOffset = ((currentHour - startHour) + (currentMinute / 60)) * slotHeight

                return (
                  <div
                    className="absolute left-0 right-0 z-10"
                    style={{ top: `${topOffset}px` }}
                  >
                    <div className="flex items-center">
                      <div className="w-2 h-2 rounded-full bg-destructive/100 -ml-1" />
                      <div className="flex-1 h-0.5 bg-destructive/100" />
                    </div>
                  </div>
                )
              }
              return null
            })()}
          </div>
        </div>
      </div>
    </Card>
  )
}
