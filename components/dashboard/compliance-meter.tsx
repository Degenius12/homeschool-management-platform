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
    <section aria-label="Tennessee compliance" className="panel p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div>
            <h2 className="text-2xl">🛡️ Tennessee compliance</h2>
            <p className="font-bold text-slate-500">
              Days with 4 or more hours logged{end ? `, school year ends ${end}` : ''}
            </p>
          </div>
        </div>
        {students.length > 0 && (
          <span
            className={`rounded-full px-3.5 py-2 text-base font-black ${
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
                <p className="text-lg font-black">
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
                className="relative h-[22px] rounded-full bg-slate-200"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={entry.requiredDays}
                aria-valuenow={entry.totalDays}
                aria-label={`${entry.student.name}: ${entry.totalDays} of ${entry.requiredDays} days`}
              >
                <div
                  className="h-[22px] rounded-full"
                  style={{
                    width: `${percent}%`,
                    background: entry.onTrack ? 'linear-gradient(90deg,#22c55e,#84cc16)' : 'linear-gradient(90deg,#f59e0b,#facc15)',
                  }}
                />
                <div
                  className="absolute -top-1 h-[30px] w-1 rounded-full bg-slate-700"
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
