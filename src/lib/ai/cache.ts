import { prisma } from '@/lib/prisma'
import crypto from 'crypto'

/**
 * AI Response Caching
 *
 * Caches AI responses to reduce latency and costs.
 * Uses SQLite database with 7-day TTL by default.
 */

export interface CacheOptions {
  ttlDays?: number // Time to live in days (default: 7)
}

/**
 * Generate cache key from request parameters
 */
export function generateCacheKey(params: Record<string, any>): string {
  const normalized = JSON.stringify(params, Object.keys(params).sort())
  return crypto.createHash('sha256').update(normalized).digest('hex')
}

/**
 * Get cached AI response
 */
export async function getCachedResponse(key: string): Promise<string | null> {
  try {
    const cached = await prisma.aICache.findUnique({
      where: { key },
    })

    if (!cached) {
      return null
    }

    // Check if expired
    if (cached.expiresAt < new Date()) {
      // Delete expired cache entry
      await prisma.aICache.delete({ where: { key } })
      return null
    }

    // Increment hit count
    await prisma.aICache.update({
      where: { key },
      data: { hitCount: { increment: 1 } },
    })

    console.log(`[AI Cache] Hit for key: ${key.substring(0, 8)}... (hits: ${cached.hitCount + 1})`)
    return cached.response
  } catch (error) {
    console.error('[AI Cache] Error retrieving cache:', error)
    return null
  }
}

/**
 * Store AI response in cache
 */
export async function setCachedResponse(
  key: string,
  response: string,
  modelUsed: string,
  options: CacheOptions = {}
): Promise<void> {
  const ttlDays = options.ttlDays ?? 7
  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + ttlDays)

  try {
    await prisma.aICache.upsert({
      where: { key },
      create: {
        key,
        response,
        modelUsed,
        expiresAt,
        hitCount: 0,
      },
      update: {
        response,
        modelUsed,
        expiresAt,
      },
    })

    console.log(`[AI Cache] Stored response for key: ${key.substring(0, 8)}... (expires: ${expiresAt.toISOString()})`)
  } catch (error) {
    console.error('[AI Cache] Error storing cache:', error)
    // Don't throw - caching failures shouldn't break the app
  }
}

/**
 * Clear expired cache entries
 */
export async function clearExpiredCache(): Promise<number> {
  try {
    const result = await prisma.aICache.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    })

    console.log(`[AI Cache] Cleared ${result.count} expired entries`)
    return result.count
  } catch (error) {
    console.error('[AI Cache] Error clearing expired cache:', error)
    return 0
  }
}

/**
 * Get cache statistics
 */
export async function getCacheStats(): Promise<{
  totalEntries: number
  totalHits: number
  avgHitsPerEntry: number
  oldestEntry: Date | null
  newestEntry: Date | null
}> {
  try {
    const entries = await prisma.aICache.findMany({
      select: {
        hitCount: true,
        createdAt: true,
      },
    })

    const totalEntries = entries.length
    const totalHits = entries.reduce((sum, entry) => sum + entry.hitCount, 0)
    const avgHitsPerEntry = totalEntries > 0 ? totalHits / totalEntries : 0

    const dates = entries.map(e => e.createdAt)
    const oldestEntry = dates.length > 0 ? new Date(Math.min(...dates.map(d => d.getTime()))) : null
    const newestEntry = dates.length > 0 ? new Date(Math.max(...dates.map(d => d.getTime()))) : null

    return {
      totalEntries,
      totalHits,
      avgHitsPerEntry,
      oldestEntry,
      newestEntry,
    }
  } catch (error) {
    console.error('[AI Cache] Error getting cache stats:', error)
    return {
      totalEntries: 0,
      totalHits: 0,
      avgHitsPerEntry: 0,
      oldestEntry: null,
      newestEntry: null,
    }
  }
}
