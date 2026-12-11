import { ShieldCheck } from 'lucide-react'

interface StudentCompliance {
  student: { id: string; name: string }
  totalDays: number
  requiredDays: number
  expectedDays: number
  onTrack: boolean
}

interface Props {
  students: StudentCompliance[]
  schoolYearEnd?: string
  avatars?: Record<string, string | null>
}

/** Tennessee compliance: days logged out of the target, per child, with pace. */
export function ComplianceMeter({ students, schoolYearEnd, avatars = {} }: Props) {
  const allOnTrack = students.every((s) => s.onTrack)
  const end = schoolYearEnd
    ? new Date(schoolYearEnd).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    : null

  return (
    <section aria-label="Tennessee compliance" className="rounded-2xl border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold">Tennessee compliance</h2>
            <p className="text-sm text-muted-foreground">
              Days with 4 or more hours logged{end ? `, school year ends ${end}` : ''}
            </p>
          </div>
        </div>
        {students.length > 0 && (
          <span
            className={`rounded-full px-3 py-1.5 text-sm font-bold ${
              allOnTrack ? 'bg-success text-success-foreground' : 'bg-warning text-warning-foreground'
            }`}
          >
            {allOnTrack ? '✓ On track' : '! Behind pace'}
          </span>
        )}
      </div>

      <div className="mt-5 space-y-4">
        {students.map((entry) => {
          const percent = Math.min(100, (entry.totalDays / entry.requiredDays) * 100)
          const expectedPercent = Math.min(100, (entry.expectedDays / entry.requiredDays) * 100)
          const gap = entry.expectedDays - entry.totalDays
          return (
            <div key={entry.student.id}>
              <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3">
                <p className="font-semibold">
                  {avatars[entry.student.id] ? `${avatars[entry.student.id]} ` : ''}
                  {entry.student.name}
                </p>
                <p className="text-sm">
                  <span className="font-bold">{entry.totalDays}</span> of {entry.requiredDays} days
                  <span className="text-muted-foreground">
                    {' · '}
                    {entry.onTrack ? 'on track' : `${gap} ${gap === 1 ? 'day' : 'days'} behind pace`}
                  </span>
                </p>
              </div>
              <div
                className="relative h-3.5 rounded-full bg-muted"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={entry.requiredDays}
                aria-valuenow={entry.totalDays}
                aria-label={`${entry.student.name}: ${entry.totalDays} of ${entry.requiredDays} days`}
              >
                <div
                  className={`h-3.5 rounded-full ${entry.onTrack ? 'bg-success' : 'bg-warning'}`}
                  style={{ width: `${percent}%` }}
                />
                <div
                  className="absolute -top-1 h-5 w-0.5 bg-foreground"
                  style={{ left: `${expectedPercent}%` }}
                  title={`Pace for today: day ${entry.expectedDays}`}
                />
              </div>
            </div>
          )
        })}
      </div>
      {students.length > 0 && (
        <p className="mt-3 text-xs text-muted-foreground">The dark line marks where today falls in your school year.</p>
      )}
    </section>
  )
}
