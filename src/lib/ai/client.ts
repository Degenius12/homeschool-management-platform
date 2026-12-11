import Ollama from 'ollama'

/**
 * AI Service Client
 *
 * Provides abstraction layer for AI model interactions with automatic fallback.
 * Currently supports Ollama (local/cloud GPU).
 * Future: Add OpenAI/Anthropic fallback for hybrid approach.
 */

export interface AIMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface GenerateOptions {
  temperature?: number
  maxTokens?: number
  stream?: boolean
}

export interface AIResponse {
  content: string
  model: string
  tokensIn: number
  tokensOut: number
  latencyMs: number
}

export interface AIProvider {
  name: string
  generate(messages: AIMessage[], options?: GenerateOptions): Promise<AIResponse>
  isAvailable(): Promise<boolean>
}

/**
 * Ollama Provider
 * Connects to local or cloud GPU Ollama instance
 */
class OllamaProvider implements AIProvider {
  name = 'ollama'
  private client: typeof Ollama
  private model: string
  private baseUrl: string

  constructor() {
    // Use cloud URL if available, otherwise localhost
    this.baseUrl = process.env.OLLAMA_CLOUD_URL || process.env.OLLAMA_URL || 'http://localhost:11434'
    this.model = process.env.OLLAMA_MODEL || 'llama3.1:8b-instruct-q4_K_M'
    this.client = Ollama
  }

  async isAvailable(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`)
      return response.ok
    } catch {
      return false
    }
  }

  async generate(messages: AIMessage[], options: GenerateOptions = {}): Promise<AIResponse> {
    const startTime = Date.now()

    try {
      const response = await this.client.chat({
        model: this.model,
        messages: messages.map(m => ({ role: m.role, content: m.content })),
        options: {
          temperature: options.temperature ?? 0.7,
          num_predict: options.maxTokens ?? 2000,
        },
        stream: false,
      })

      const latencyMs = Date.now() - startTime

      return {
        content: response.message.content,
        model: this.model,
        tokensIn: response.prompt_eval_count || 0,
        tokensOut: response.eval_count || 0,
        latencyMs,
      }
    } catch (error) {
      console.error('[Ollama Provider] Error:', error)
      throw new Error(`Ollama generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }
}

/**
 * AI Service
 * Main service class with provider fallback logic
 */
export class AIService {
  private providers: AIProvider[]

  constructor() {
    this.providers = [
      new OllamaProvider(),
      // Future: Add OpenAI provider for hybrid approach
      // new OpenAIProvider(),
    ]
  }

  /**
   * Generate AI response with automatic fallback
   */
  async generate(
    messages: AIMessage[],
    options: GenerateOptions = {}
  ): Promise<AIResponse> {
    for (const provider of this.providers) {
      try {
        // Check if provider is available
        const isAvailable = await provider.isAvailable()
        if (!isAvailable) {
          console.warn(`[AI Service] Provider ${provider.name} is not available, trying next...`)
          continue
        }

        // Attempt generation
        console.log(`[AI Service] Using provider: ${provider.name}`)
        const response = await provider.generate(messages, options)

        return response
      } catch (error) {
        console.error(`[AI Service] Provider ${provider.name} failed:`, error)
        // Continue to next provider
        continue
      }
    }

    throw new Error('All AI providers failed')
  }

  /**
   * Generate streaming response (for future implementation)
   */
  async *generateStream(
    messages: AIMessage[],
    options: GenerateOptions = {}
  ): AsyncGenerator<string> {
    // Future implementation for streaming responses
    throw new Error('Streaming not yet implemented')
  }
}

// Export singleton instance
export const aiService = new AIService()
