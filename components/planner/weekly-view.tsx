import { useState } from 'react'
import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Copy, Plus, Check, GripVertical } from 'lucide-react'
import { cn } from '@/src/lib/utils'
import { subjectStyle } from '@/lib/subjects'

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
  /** Called when a lesson is dragged onto another day. */
  onMoveLesson?: (event: WeeklyEvent, newDay: Date) => void
  /** Called with the Monday of the week on screen. */
  onCopyLastWeek?: (weekStart: Date) => void
  copying?: boolean
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

/** Monday of the week that holds the date. */
export function mondayOf(date: Date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d
}

export function WeeklyView({
  events,
  onDateSelect,
  onEventClick,
  onAddLesson,
  onMoveLesson,
  onCopyLastWeek,
  copying,
}: WeeklyViewProps) {
  const [weekStart, setWeekStart] = useState(() => mondayOf(new Date()))
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  )

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart)
    d.setDate(weekStart.getDate() + i)
    return d
  })

  const shiftWeek = (days: number) => {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + days)
    setWeekStart(d)
  }

  const range = `${weekDays[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} to ${weekDays[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`

  function handleDragEnd(result: DragEndEvent) {
    if (!result.over || !onMoveLesson) return
    const event = events.find((e) => e.id === result.active.id)
    const day = weekDays[Number(result.over.id)]
    if (!event || !day || sameDay(new Date(event.date), day)) return
    onMoveLesson(event, day)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-2xl">Week of {weekDays[0].toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">{range}. Drag a lesson to move it to another day.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onCopyLastWeek && (
              <Button variant="outline" className="h-10 bg-card" onClick={() => onCopyLastWeek(weekStart)} disabled={copying}>
                <Copy className="mr-2 h-4 w-4" />
                {copying ? 'Copying…' : 'Copy last week'}
              </Button>
            )}
            <Button variant="outline" className="h-10 bg-card" onClick={() => setWeekStart(mondayOf(new Date()))}>
              This week
            </Button>
            <Button variant="outline" size="icon" className="bg-card" onClick={() => shiftWeek(-7)} aria-label="Previous week">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" className="bg-card" onClick={() => shiftWeek(7)} aria-label="Next week">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-7">
            {weekDays.map((date, index) => (
              <DayColumn
                key={index}
                index={index}
                date={date}
                events={events.filter((e) => sameDay(new Date(e.date), date))}
                onDateSelect={onDateSelect}
                onEventClick={onEventClick}
                onAddLesson={onAddLesson}
              />
            ))}
          </div>
        </DndContext>
      </CardContent>
    </Card>
  )
}

interface DayColumnProps {
  index: number
  date: Date
  events: WeeklyEvent[]
  onDateSelect?: (date: Date) => void
  onEventClick?: (event: WeeklyEvent) => void
  onAddLesson?: (date: Date) => void
}

function DayColumn({ index, date, events, onDateSelect, onEventClick, onAddLesson }: DayColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: String(index) })
  const isToday = sameDay(date, new Date())
  const done = events.filter((e) => e.completed).length

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex min-h-[120px] flex-col gap-2 rounded-xl border bg-card p-2.5 transition-colors md:min-h-[320px]',
        isToday && 'border-2 border-primary',
        isOver && 'bg-accent'
      )}
    >
      <button
        type="button"
        className="flex items-baseline justify-between gap-2 rounded-lg px-1 py-1 text-left hover:bg-muted md:flex-col md:items-center md:justify-start md:gap-0 md:text-center"
        onClick={() => onDateSelect?.(date)}
        aria-label={`Open ${date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`}
      >
        <span className={cn('text-xs font-bold uppercase text-muted-foreground', isToday && 'text-primary')}>
          {date.toLocaleDateString('en-US', { weekday: 'short' })}
        </span>
        <span className={cn('font-display text-xl font-extrabold', isToday && 'text-primary')}>{date.getDate()}</span>
        <span className="text-xs text-muted-foreground">
          {events.length === 0 ? 'No lessons' : `${done}/${events.length} done`}
        </span>
      </button>

      {events.map((event) => (
        <LessonChip key={event.id} event={event} onClick={() => onEventClick?.(event)} />
      ))}

      {onAddLesson && (
        <Button
          variant="ghost"
          size="sm"
          className="mt-auto h-10 w-full border border-dashed text-xs text-muted-foreground"
          onClick={() => onAddLesson(date)}
        >
          <Plus className="mr-1 h-3.5 w-3.5" />
          Add
        </Button>
      )}
    </div>
  )
}

function LessonChip({ event, onClick }: { event: WeeklyEvent; onClick: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: event.id })
  const style = subjectStyle(event.subject)

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={onClick}
      aria-label={`${event.title}, ${event.subject}, ${event.student.name}. Drag to move to another day.`}
      className={cn(
        'cursor-grab touch-none rounded-lg border bg-card p-2 text-left shadow-sm',
        isDragging && 'relative z-50 cursor-grabbing shadow-lg',
        event.completed && 'opacity-70'
      )}
      style={{
        borderLeft: `5px solid ${style.color}`,
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
      }}
    >
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold leading-snug">{event.title}</p>
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
            {event.student.name} · {event.duration}m
          </p>
        </div>
        {event.completed ? (
          <Check className="h-4 w-4 flex-shrink-0 text-success" aria-label="Done" />
        ) : (
          <GripVertical className="h-4 w-4 flex-shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
      </div>
      <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold">
        <span className="h-2 w-2 rounded-full" style={{ background: style.color }} />
        {event.subject}
      </p>
    </div>
  )
}
