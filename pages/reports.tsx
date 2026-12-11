import { useSession } from 'next-auth/react'
import { useRouter } from 'next/router'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function Reports() {
  const { data: session, status } = useSession()
  const router = useRouter()

  if (status === 'loading') {
    return (
      <>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading...</p>
          </div>
        </div>
      </>
    )
  }

  if (status === 'unauthenticated') {
    router.push('/auth/login')
    return null
  }

  return (
    <>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Reports & Analytics</h1>
          <p className="mt-2 text-muted-foreground">Generate compliance reports and analyze student progress</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Compliance Report */}
          <Card className="p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-primary/15 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Compliance Report</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Generate state-mandated attendance and progress reports
            </p>
            <Button variant="default" size="sm" onClick={() => router.push('/dashboard')}>
              View Report
            </Button>
          </Card>

          {/* Progress Report */}
          <Card className="p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-success/15 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Progress Report</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Track student learning progress across all subjects
            </p>
            <Button variant="secondary" size="sm" disabled>
              Coming Soon
            </Button>
          </Card>

          {/* Transcript */}
          <Card className="p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-[hsl(var(--signal-violet))]/15 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-[hsl(var(--signal-violet))]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Transcript</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Official academic transcript for high school students
            </p>
            <Button variant="secondary" size="sm" disabled>
              Coming Soon
            </Button>
          </Card>

          {/* Portfolio Report */}
          <Card className="p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-warning/15 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Portfolio Report</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Compile student work samples and achievements
            </p>
            <Button variant="secondary" size="sm" disabled>
              Coming Soon
            </Button>
          </Card>

          {/* Analytics Dashboard */}
          <Card className="p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-[hsl(var(--signal-violet))]/15 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-[hsl(var(--signal-violet))]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                </svg>
              </div>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Analytics</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Visual insights and learning trends over time
            </p>
            <Button variant="secondary" size="sm" disabled>
              Coming Soon
            </Button>
          </Card>

          {/* Custom Report Builder */}
          <Card className="p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
                </svg>
              </div>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Custom Reports</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Build your own custom reports with filters
            </p>
            <Button variant="secondary" size="sm" disabled>
              Coming Soon
            </Button>
          </Card>
        </div>
      </div>
    </>
  )
}
