import { prisma } from '@/lib/prisma'

/**
 * AI Usage Tracking
 *
 * Tracks AI usage for analytics, rate limiting, and cost management.
 */

export interface UsageRecord {
  userId: string
  feature: string // 'insights', 'recommendations', 'generate', 'assistant'
  modelUsed: string
  tokensIn: number
  tokensOut: number
  latencyMs: number
  success: boolean
  cost?: number
}

/**
 * Track AI usage
 */
export async function trackUsage(record: UsageRecord): Promise<void> {
  try {
    await prisma.aIUsage.create({
      data: {
        userId: record.userId,
        feature: record.feature,
        modelUsed: record.modelUsed,
        tokensIn: record.tokensIn,
        tokensOut: record.tokensOut,
        cost: record.cost ?? null,
        latencyMs: record.latencyMs,
        success: record.success,
      },
    })

    console.log(`[AI Usage] Tracked ${record.feature} for user ${record.userId}: ${record.tokensIn + record.tokensOut} tokens`)
  } catch (error) {
    console.error('[AI Usage] Error tracking usage:', error)
    // Don't throw - tracking failures shouldn't break the app
  }
}

/**
 * Get user's usage for today
 */
export async function getTodayUsage(userId: string): Promise<{
  requestCount: number
  totalTokens: number
  totalCost: number
}> {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const usage = await prisma.aIUsage.findMany({
      where: {
        userId,
        createdAt: {
          gte: today,
        },
      },
      select: {
        tokensIn: true,
        tokensOut: true,
        cost: true,
      },
    })

    const requestCount = usage.length
    const totalTokens = usage.reduce((sum, u) => sum + u.tokensIn + u.tokensOut, 0)
    const totalCost = usage.reduce((sum, u) => sum + (u.cost ?? 0), 0)

    return { requestCount, totalTokens, totalCost }
  } catch (error) {
    console.error('[AI Usage] Error getting today usage:', error)
    return { requestCount: 0, totalTokens: 0, totalCost: 0 }
  }
}

/**
 * Check if user has exceeded rate limits
 */
export async function checkRateLimit(userId: string): Promise<{
  allowed: boolean
  reason?: string
  current: number
  limit: number
}> {
  try {
    // Get user's AI configuration
    const config = await prisma.aIConfiguration.findUnique({
      where: { userId },
    })

    const maxRequestsPerDay = 50 // Default limit
    const maxTokensPerDay = config?.maxTokensPerDay ?? 50000

    const usage = await getTodayUsage(userId)

    // Check request limit
    if (usage.requestCount >= maxRequestsPerDay) {
      return {
        allowed: false,
        reason: 'Daily request limit exceeded',
        current: usage.requestCount,
        limit: maxRequestsPerDay,
      }
    }

    // Check token limit
    if (usage.totalTokens >= maxTokensPerDay) {
      return {
        allowed: false,
        reason: 'Daily token limit exceeded',
        current: usage.totalTokens,
        limit: maxTokensPerDay,
      }
    }

    return {
      allowed: true,
      current: usage.requestCount,
      limit: maxRequestsPerDay,
    }
  } catch (error) {
    console.error('[AI Usage] Error checking rate limit:', error)
    // Allow on error to prevent blocking users
    return { allowed: true, current: 0, limit: 50 }
  }
}

/**
 * Get usage statistics for a date range
 */
export async function getUsageStats(
  userId: string,
  startDate: Date,
  endDate: Date
): Promise<{
  totalRequests: number
  successfulRequests: number
  failedRequests: number
  totalTokens: number
  totalCost: number
  avgLatencyMs: number
  byFeature: Record<string, number>
  byModel: Record<string, number>
}> {
  try {
    const usage = await prisma.aIUsage.findMany({
      where: {
        userId,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
    })

    const totalRequests = usage.length
    const successfulRequests = usage.filter(u => u.success).length
    const failedRequests = usage.filter(u => !u.success).length
    const totalTokens = usage.reduce((sum, u) => sum + u.tokensIn + u.tokensOut, 0)
    const totalCost = usage.reduce((sum, u) => sum + (u.cost ?? 0), 0)
    const avgLatencyMs = usage.length > 0
      ? usage.reduce((sum, u) => sum + u.latencyMs, 0) / usage.length
      : 0

    // Group by feature
    const byFeature: Record<string, number> = {}
    usage.forEach(u => {
      byFeature[u.feature] = (byFeature[u.feature] ?? 0) + 1
    })

    // Group by model
    const byModel: Record<string, number> = {}
    usage.forEach(u => {
      byModel[u.modelUsed] = (byModel[u.modelUsed] ?? 0) + 1
    })

    return {
      totalRequests,
      successfulRequests,
      failedRequests,
      totalTokens,
      totalCost,
      avgLatencyMs,
      byFeature,
      byModel,
    }
  } catch (error) {
    console.error('[AI Usage] Error getting usage stats:', error)
    return {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      totalTokens: 0,
      totalCost: 0,
      avgLatencyMs: 0,
      byFeature: {},
      byModel: {},
    }
  }
}
