import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useSession } from 'next-auth/react'
import { Printer, ShieldCheck, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { progressApi, reportsApi } from '@/lib/api'

function formatDay(iso?: string) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

export default function Reports() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [report, setReport] = useState<any>(null)
  const [hasProgress, setHasProgress] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/login')
    if (status !== 'authenticated') return
    Promise.all([
      reportsApi.getCompliance().catch(() => null),
      progressApi.getAll().catch(() => []),
    ]).then(([compliance, progress]) => {
      setReport(compliance)
      setHasProgress(Array.isArray(progress) && progress.length > 0)
      setLoading(false)
    })
  }, [status, router])

  if (status !== 'authenticated') return null

  const students: any[] = report?.students || []

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="no-print">
        <h1 className="text-3xl font-extrabold tracking-tight">Reports</h1>
        <p className="mt-1 text-muted-foreground">Records you can print or save for your files.</p>
      </div>

      {/* Compliance: the main report */}
      <section aria-label="Compliance report" className="rounded-2xl border bg-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
              <ShieldCheck className="h-7 w-7" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-2xl font-extrabold">Tennessee compliance report</h2>
              <p className="mt-1 text-muted-foreground">
                Attendance toward {report?.requirements?.totalDays || 180} days of at least{' '}
                {report?.requirements?.hoursPerDay || 4} hours.
                {report && ` School year ${formatDay(report.schoolYearStart)} to ${formatDay(report.schoolYearEnd)}.`}
              </p>
              {session?.user?.name && (
                <p className="print-only hidden text-sm">Prepared for {session.user.name} on {formatDay(report?.reportDate)}</p>
              )}
            </div>
          </div>
          <Button size="lg" className="no-print h-12 px-6 text-base" onClick={() => window.print()} disabled={students.length === 0}>
            <Printer className="mr-2 h-5 w-5" />
            Print report
          </Button>
        </div>

        <div className="mt-6">
          {loading ? (
            <Skeleton className="h-32" />
          ) : students.length === 0 ? (
            <EmptyState
              emoji="🗂️"
              title="No attendance to report yet"
              description="Add a student and check off lessons on the Today page. Their days and hours show up here."
              action={{ label: 'Go to Today', onClick: () => router.push('/dashboard') }}
              className="min-h-[200px]"
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left">
                <thead>
                  <tr className="border-b text-sm text-muted-foreground">
                    <th scope="col" className="py-2 pr-4 font-semibold">Student</th>
                    <th scope="col" className="py-2 pr-4 font-semibold">Days logged</th>
                    <th scope="col" className="py-2 pr-4 font-semibold">Hours logged</th>
                    <th scope="col" className="py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((entry) => (
                    <tr key={entry.student.id} className="border-b last:border-0">
                      <th scope="row" className="py-3 pr-4 font-semibold">
                        {entry.student.name}
                        <span className="block text-sm font-normal text-muted-foreground">Grade {entry.student.grade}</span>
                      </th>
                      <td className="py-3 pr-4">
                        <span className="text-lg font-bold">{entry.totalDays}</span> of {entry.requiredDays}
                      </td>
                      <td className="py-3 pr-4">
                        <span className="text-lg font-bold">{Math.round(entry.totalHours * 10) / 10}</span> of {entry.requiredHours}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-sm font-bold ${
                            entry.isCompliant || entry.onTrack ? 'bg-success text-success-foreground' : 'bg-warning text-warning-foreground'
                          }`}
                        >
                          {entry.isCompliant ? 'Complete' : entry.onTrack ? 'On track' : 'Behind pace'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Progress: shown only when there is progress data */}
      {hasProgress && (
        <section aria-label="Progress report" className="no-print flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-6">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-primary">
              <TrendingUp className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-xl font-extrabold">Progress</h2>
              <p className="text-muted-foreground">Levels and trends by subject for each student.</p>
            </div>
          </div>
          <Link href="/progress">
            <Button variant="outline" className="h-11 bg-card">View progress</Button>
          </Link>
        </section>
      )}

      <p className="no-print text-sm text-muted-foreground">
        More reports are coming: transcripts, portfolios and custom reports.
      </p>
    </div>
  )
}
