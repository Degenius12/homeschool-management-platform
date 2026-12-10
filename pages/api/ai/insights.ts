import type { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]'
import { prisma } from '@/lib/prisma'
import { aiService } from '@/src/lib/ai/client'
import { buildInsightsPrompt, parseInsightsResponse, type InsightsResponse } from '@/src/lib/ai/prompts/insights'
import { generateCacheKey, getCachedResponse, setCachedResponse } from '@/src/lib/ai/cache'
import { trackUsage, checkRateLimit } from '@/src/lib/ai/usage'

/**
 * POST /api/ai/insights
 *
 * Generate AI insights for a student
 *
 * Request body:
 * {
 *   studentId: string
 * }
 *
 * Response:
 * {
 *   insights: InsightsResponse
 *   cached: boolean
 * }
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    // 1. Authenticate user
    const session = await getServerSession(req, res, authOptions)
    if (!session?.user?.email) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    })

    if (!user) {
      return res.status(401).json({ error: 'User not found' })
    }

    // 2. Validate request
    const { studentId } = req.body

    if (!studentId || typeof studentId !== 'string') {
      return res.status(400).json({ error: 'Student ID is required' })
    }

    // 3. Check rate limits
    const rateLimit = await checkRateLimit(user.id)
    if (!rateLimit.allowed) {
      return res.status(429).json({
        error: 'Rate limit exceeded',
        reason: rateLimit.reason,
        current: rateLimit.current,
        limit: rateLimit.limit,
      })
    }

    // 4. Fetch student data
    const student = await prisma.student.findFirst({
      where: {
        id: studentId,
        userId: user.id, // Ensure user owns this student
      },
      include: {
        lessons: {
          orderBy: { date: 'desc' },
          take: 20,
        },
        progress: true,
        attendance: {
          orderBy: { date: 'desc' },
        },
      },
    })

    if (!student) {
      return res.status(404).json({ error: 'Student not found' })
    }

    // 5. Prepare data for AI
    const studentAge = Math.floor(
      (new Date().getTime() - new Date(student.dateOfBirth).getTime()) / (1000 * 60 * 60 * 24 * 365)
    )

    const attendanceSummary = {
      totalDays: student.attendance.length,
      totalHours: student.attendance.reduce((sum, a) => sum + a.hoursCompleted, 0),
      averageHoursPerDay:
        student.attendance.length > 0
          ? student.attendance.reduce((sum, a) => sum + a.hoursCompleted, 0) / student.attendance.length
          : 0,
      attendanceRate: 100, // Simplified - assumes all logged days are present
    }

    const complianceStatus = {
      daysRequired: 180, // Tennessee requirement
      daysCompleted: student.attendance.length,
      onTrack: student.attendance.length >= (180 * (new Date().getMonth() + 1)) / 12,
    }

    const insightsData = {
      student: {
        name: student.name,
        grade: student.grade,
        age: studentAge,
      },
      recentLessons: student.lessons.map(lesson => ({
        title: lesson.title,
        subject: lesson.subject,
        date: lesson.date.toISOString().split('T')[0],
        duration: lesson.duration,
        completed: lesson.completed,
      })),
      progressBySubject: student.progress.map(p => ({
        subject: p.subject,
        currentLevel: p.currentLevel,
        percentage: p.percentage,
        achievements: JSON.parse(p.achievements),
      })),
      attendanceSummary,
      complianceStatus,
    }

    // 6. Check cache
    const cacheKey = generateCacheKey({ studentId, insightsData })
    const cached = await getCachedResponse(cacheKey)

    if (cached) {
      console.log('[AI Insights] Using cached response')
      return res.status(200).json({
        insights: JSON.parse(cached),
        cached: true,
      })
    }

    // 7. Generate insights with AI
    const startTime = Date.now()
    const messages = buildInsightsPrompt(insightsData)

    let aiResponse
    try {
      aiResponse = await aiService.generate(messages, {
        temperature: 0.7,
        maxTokens: 2000,
      })
    } catch (error) {
      console.error('[AI Insights] AI generation failed:', error)

      // Track failed usage
      await trackUsage({
        userId: user.id,
        feature: 'insights',
        modelUsed: 'unknown',
        tokensIn: 0,
        tokensOut: 0,
        latencyMs: Date.now() - startTime,
        success: false,
      })

      return res.status(503).json({
        error: 'AI service unavailable',
        message: 'Please ensure Ollama is running and try again.',
      })
    }

    // 8. Parse response
    const insights = parseInsightsResponse(aiResponse.content)

    // 9. Track usage
    await trackUsage({
      userId: user.id,
      feature: 'insights',
      modelUsed: aiResponse.model,
      tokensIn: aiResponse.tokensIn,
      tokensOut: aiResponse.tokensOut,
      latencyMs: aiResponse.latencyMs,
      success: true,
    })

    // 10. Cache response
    await setCachedResponse(
      cacheKey,
      JSON.stringify(insights),
      aiResponse.model,
      { ttlDays: 7 }
    )

    // 11. Return response
    return res.status(200).json({
      insights,
      cached: false,
      metadata: {
        model: aiResponse.model,
        tokensUsed: aiResponse.tokensIn + aiResponse.tokensOut,
        latencyMs: aiResponse.latencyMs,
      },
    })
  } catch (error) {
    console.error('[AI Insights] Error:', error)
    return res.status(500).json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error',
    })
  }
}
