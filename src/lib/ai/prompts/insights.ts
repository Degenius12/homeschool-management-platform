import type { AIMessage } from '../client'

/**
 * Student data interface for insights generation
 */
export interface StudentInsightsData {
  student: {
    name: string
    grade: string
    age: number
  }
  recentLessons: Array<{
    title: string
    subject: string
    date: string
    duration: number
    completed: boolean
  }>
  progressBySubject: Array<{
    subject: string
    currentLevel: string
    percentage: number
    achievements: string[]
  }>
  attendanceSummary: {
    totalDays: number
    totalHours: number
    averageHoursPerDay: number
    attendanceRate: number
  }
  complianceStatus: {
    daysRequired: number
    daysCompleted: number
    onTrack: boolean
  }
}

/**
 * Expected response format from AI
 */
export interface InsightsResponse {
  summary: string
  strengths: string[]
  growthAreas: string[]
  trends: Record<string, string>
  recommendations: string[]
  complianceInsights: string
}

/**
 * Build prompt messages for generating student insights
 */
export function buildInsightsPrompt(data: StudentInsightsData): AIMessage[] {
  const systemMessage: AIMessage = {
    role: 'system',
    content: `You are an educational insights analyst for homeschool families. Your role is to analyze student progress data and provide actionable, encouraging insights.

Guidelines:
- Be specific and data-driven
- Focus on actionable recommendations
- Be encouraging and positive while identifying areas for growth
- Consider the student's grade level and age
- Provide concrete next steps
- Keep insights concise but meaningful`,
  }

  const userMessage: AIMessage = {
    role: 'user',
    content: `Analyze this student's progress and generate comprehensive insights:

## Student Profile
- Name: ${data.student.name}
- Grade: ${data.student.grade}
- Age: ${data.student.age} years old

## Recent Lessons (Last 20)
${data.recentLessons.map(lesson => `- ${lesson.subject}: "${lesson.title}" (${lesson.duration} min) - ${lesson.completed ? 'Completed' : 'Incomplete'} on ${lesson.date}`).join('\n')}

## Progress by Subject
${data.progressBySubject.map(progress => `- ${progress.subject}: ${progress.currentLevel} (${progress.percentage}% complete)
  Achievements: ${progress.achievements.length > 0 ? progress.achievements.join(', ') : 'None yet'}`).join('\n\n')}

## Attendance Summary
- Total days logged: ${data.attendanceSummary.totalDays}
- Total hours: ${data.attendanceSummary.totalHours.toFixed(1)}
- Average hours per day: ${data.attendanceSummary.averageHoursPerDay.toFixed(1)}
- Attendance rate: ${data.attendanceSummary.attendanceRate.toFixed(1)}%

## Compliance Status (Tennessee Requirements)
- Days required: ${data.complianceStatus.daysRequired}
- Days completed: ${data.complianceStatus.daysCompleted}
- Status: ${data.complianceStatus.onTrack ? 'On Track ✓' : 'Needs Attention ⚠'}

Please generate a comprehensive progress report in the following JSON format:

\`\`\`json
{
  "summary": "2-3 sentence overview of overall progress",
  "strengths": ["specific subject or skill areas where student excels"],
  "growthAreas": ["areas needing more attention or improvement"],
  "trends": {
    "Math": "trend analysis (improving/stable/declining)",
    "Reading": "trend analysis",
    "..." : "for each subject with sufficient data"
  },
  "recommendations": ["specific actionable suggestions for parents"],
  "complianceInsights": "analysis of attendance and compliance trajectory"
}
\`\`\`

Return ONLY the JSON object, no additional text.`,
  }

  return [systemMessage, userMessage]
}

/**
 * Parse AI response into structured insights
 */
export function parseInsightsResponse(response: string): InsightsResponse {
  try {
    // Extract JSON from markdown code blocks if present
    const jsonMatch = response.match(/```json\n?([\s\S]*?)\n?```/) || response.match(/```\n?([\s\S]*?)\n?```/)
    const jsonString = jsonMatch ? jsonMatch[1] : response

    const parsed = JSON.parse(jsonString)

    // Validate structure
    if (!parsed.summary || !Array.isArray(parsed.strengths)) {
      throw new Error('Invalid response structure')
    }

    return parsed as InsightsResponse
  } catch (error) {
    console.error('[Insights Parser] Error parsing response:', error)
    console.error('[Insights Parser] Raw response:', response)

    // Return fallback structure
    return {
      summary: 'Unable to generate insights at this time. Please try again.',
      strengths: [],
      growthAreas: [],
      trends: {},
      recommendations: ['Please try generating insights again.'],
      complianceInsights: 'Compliance data unavailable.',
    }
  }
}
