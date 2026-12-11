import { Rocket } from './art'

const STOPS = [
  { at: 25, label: 'Day 45 · Moon base', color: '#FFD23F' },
  { at: 50, label: 'Day 90 · Mars', color: '#FF7A66' },
  { at: 75, label: 'Day 135 · Saturn', color: '#A78BFA' },
  { at: 100, label: 'Day 180 · Home', color: '#5BE49B' },
]

/** The 180-day Tennessee attendance requirement drawn as a flight path. */
export function Voyage({ day, required = 180 }: { day: number; required?: number }) {
  const percent = Math.max(0, Math.min(100, (day / required) * 100))
  const remaining = Math.max(0, required - day)

  return (
    <section aria-label="Voyage progress" className="rounded-2xl border bg-card p-6 space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-bold">The 180-day voyage</h2>
        <p className="text-muted-foreground">
          Tennessee requires 180 days of 4 hours.{' '}
          {remaining > 0 ? `${remaining} days to go.` : 'Voyage complete.'}
        </p>
      </div>
      <div
        className="relative h-[72px]"
        role="img"
        aria-label={`School day ${day} of ${required}`}
      >
        <div className="absolute inset-x-0 top-[30px] h-2.5 rounded-full bg-accent" />
        <div
          className="absolute left-0 top-[30px] h-2.5 rounded-full bg-primary transition-all duration-700"
          style={{ width: `${percent}%` }}
        />
        {STOPS.map((stop) => {
          const reached = percent >= stop.at
          return (
            <div
              key={stop.at}
              className="absolute top-[19px] h-8 w-8 rounded-full box-border"
              style={{
                left: `${stop.at}%`,
                marginLeft: stop.at === 100 ? -32 : -16,
                background: reached ? stop.color : 'hsl(var(--accent))',
                border: `3px solid ${stop.color}`,
              }}
            />
          )
        })}
        <div
          className="absolute top-[15px] transition-all duration-700"
          style={{ left: `clamp(0px, calc(${percent}% - 34px), calc(100% - 56px))` }}
        >
          <Rocket />
        </div>
      </div>
      <div className="hidden sm:flex justify-between gap-2 text-sm text-muted-foreground">
        <span>Launch</span>
        {STOPS.map((stop) => (
          <span key={stop.at}>{stop.label}</span>
        ))}
      </div>
      <p className="sm:hidden text-sm text-muted-foreground">
        School day {day} of {required}
      </p>
    </section>
  )
}
