import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Sparkles, RefreshCw, Download, Loader2, TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface InsightsResponse {
  summary: string
  strengths: string[]
  growthAreas: string[]
  trends: Record<string, string>
  recommendations: string[]
  complianceInsights: string
}

interface InsightsPanelProps {
  studentId: string
  studentName: string
}

export function InsightsPanel({ studentId, studentName }: InsightsPanelProps) {
  const [insights, setInsights] = useState<InsightsResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cached, setCached] = useState(false)

  const generateInsights = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ studentId }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || errorData.error || 'Failed to generate insights')
      }

      const data = await response.json()
      setInsights(data.insights)
      setCached(data.cached)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      console.error('Error generating insights:', err)
    } finally {
      setLoading(false)
    }
  }

  const getTrendIcon = (trend: string) => {
    const lowerTrend = trend.toLowerCase()
    if (lowerTrend.includes('improving') || lowerTrend.includes('strong')) {
      return <TrendingUp className="h-4 w-4 text-green-500" />
    }
    if (lowerTrend.includes('declining') || lowerTrend.includes('struggling')) {
      return <TrendingDown className="h-4 w-4 text-red-500" />
    }
    return <Minus className="h-4 w-4 text-yellow-500" />
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              AI Progress Insights
            </CardTitle>
            <CardDescription>
              AI-powered analysis of {studentName}'s learning progress
            </CardDescription>
          </div>
          <div className="flex gap-2">
            {insights && (
              <Button
                variant="outline"
                size="sm"
                onClick={generateInsights}
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Regenerate
              </Button>
            )}
            {!insights && (
              <Button
                onClick={generateInsights}
                disabled={loading}
                size="sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Insights
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {error && (
          <div className="rounded-lg bg-muted border p-4">
            <p className="font-semibold text-foreground">AI Insights Unavailable</p>
            <p className="text-sm mt-1 text-muted-foreground">{error}</p>
            {(error.includes('Ollama') || error.includes('All AI providers failed') || error.includes('unavailable')) && (
              <div className="text-sm mt-3 p-3 rounded bg-background border">
                <p className="font-medium text-foreground">This feature is optional</p>
                <p className="text-muted-foreground mt-1">
                  All other platform features work without AI. To enable AI insights,
                  install Ollama locally or configure a cloud GPU. See AI_SETUP.md for details.
                </p>
              </div>
            )}
          </div>
        )}

        {loading && !insights && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <div className="text-center">
              <p className="font-semibold">Analyzing student progress...</p>
              <p className="text-sm text-muted-foreground">This may take 10-15 seconds</p>
            </div>
          </div>
        )}

        {!loading && !insights && !error && (
          <div className="text-center py-12">
            <Sparkles className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">
              Click "Generate Insights" to get AI-powered analysis of {studentName}'s progress
            </p>
            <p className="text-xs text-muted-foreground">
              Powered by Llama 3.1 AI • Uses lesson data, attendance, and progress tracking
            </p>
          </div>
        )}

        {insights && (
          <div className="space-y-6">
            {/* Cached indicator */}
            {cached && (
              <Badge variant="secondary" className="mb-2">
                Cached result • Generated recently
              </Badge>
            )}

            {/* Summary */}
            <div>
              <h3 className="font-semibold text-lg mb-2">Summary</h3>
              <p className="text-muted-foreground">{insights.summary}</p>
            </div>

            {/* Strengths */}
            {insights.strengths.length > 0 && (
              <div>
                <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  Strengths
                </h3>
                <ul className="space-y-2">
                  {insights.strengths.map((strength, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-green-500 mt-1">✓</span>
                      <span>{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Growth Areas */}
            {insights.growthAreas.length > 0 && (
              <div>
                <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-500" />
                  Growth Opportunities
                </h3>
                <ul className="space-y-2">
                  {insights.growthAreas.map((area, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-blue-500 mt-1">→</span>
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Trends */}
            {Object.keys(insights.trends).length > 0 && (
              <div>
                <h3 className="font-semibold text-lg mb-3">Subject Trends</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {Object.entries(insights.trends).map(([subject, trend]) => (
                    <div
                      key={subject}
                      className="flex items-center gap-3 p-3 rounded-lg border bg-card"
                    >
                      {getTrendIcon(trend)}
                      <div className="flex-1">
                        <p className="font-medium text-sm">{subject}</p>
                        <p className="text-xs text-muted-foreground">{trend}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {insights.recommendations.length > 0 && (
              <div>
                <h3 className="font-semibold text-lg mb-2">Recommendations</h3>
                <div className="space-y-2">
                  {insights.recommendations.map((rec, i) => (
                    <div key={i} className="flex items-start gap-2 p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <span className="text-primary font-semibold">{i + 1}.</span>
                      <p className="flex-1">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Compliance Insights */}
            {insights.complianceInsights && (
              <div className="p-4 rounded-lg bg-accent/50 border">
                <h3 className="font-semibold mb-2">Compliance Status</h3>
                <p className="text-sm text-muted-foreground">{insights.complianceInsights}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 pt-4 border-t">
              <Button variant="outline" size="sm" disabled>
                <Download className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
              <p className="text-xs text-muted-foreground self-center ml-auto">
                Generated with AI • Verify important information
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
