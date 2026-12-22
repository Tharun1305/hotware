import { NextRequest, NextResponse } from 'next/server';
import { OPENAI_MODELS, GROK_MODELS, GEMINI_MODELS, SYSTEM_PROMPT, resolveTargetedTools, ToolTrace } from '@/lib/geminiAdvisor';
import { HardwareRepository } from '@/lib/repository';
import { formatCurrencyINR, formatProductPriceRangeINR } from '@/lib/formatters';
import { extractConversationEntities, detectSmallTalk, type SmallTalkIntent } from '@/lib/advisorHistory';
import { apiManager } from '@/lib/geminiApiManager';

export const runtime = 'nodejs';

// Short-lived cooldowns (5 min) for providers returning billing/auth/quota errors so follow-up messages don't waste 1-2s per turn
const PROVIDER_COOLDOWN_MS = 5 * 60 * 1000;
const providerCooldowns = new Map<string, number>();

function isProviderOnCooldown(providerName: string): boolean {
  const until = providerCooldowns.get(providerName);
  if (!until) return false;
  if (Date.now() > until) {
    providerCooldowns.delete(providerName);
    return false;
  }
  return true;
}

function markProviderCooldown(providerName: string): void {
  providerCooldowns.set(providerName, Date.now() + PROVIDER_COOLDOWN_MS);
}

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  try {
    const body = await req.json();
    const { messages, stream = true, watchlistIds } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'Messages array is required.' }, { status: 400 });
    }

    // 1. Server-Side Rate Limiter & Request Throttling
    const clientId = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local-client';
    const rateLimit = apiManager.checkRateLimit(clientId);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: 'Hotware Advisor API rate limit reached. Request throttled to protect API quota.',
          retryAfterSeconds: rateLimit.retryAfterSeconds,
          currentUsage: rateLimit.currentUsage,
          message: `Please wait ${rateLimit.retryAfterSeconds}s before submitting your next prompt.`
        },
        {
          status: 429,
          headers: { 'Retry-After': rateLimit.retryAfterSeconds.toString() }
        }
      );
    }

    const openaiApiKey = process.env.OPENAI_API_KEY?.trim();
    const xaiApiKey = process.env.XAI_API_KEY?.trim();
    const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
    const lastUserMsg = messages[messages.length - 1];
    const userQuery = lastUserMsg?.content || '';

    // Immediately answer greetings/small talk naturally — never dump random hardware specs or burn API quota
    const smallTalkIntent = detectSmallTalk(userQuery);
    if (smallTalkIntent) {
      const reply = getSmallTalkReply(smallTalkIntent);
      apiManager.recordRequest({
        model: 'hotware-smalltalk-router',
        queryPreview: userQuery,
        cacheHit: true,
        promptTokens: 0,
        completionTokens: Math.ceil(reply.length / 4),
        latencyMs: Date.now() - startTime,
        status: 'success'
      });

      if (stream) {
        return createStreamResponse(reply, 'hotware-smalltalk-router', []);
      }
      return NextResponse.json({
        role: 'assistant',
        content: reply,
        modelUsed: 'hotware-smalltalk-router',
        toolTraces: []
      });
    }

    const openAiProviders: OpenAiCompatibleProvider[] = [
      ...(openaiApiKey && !isProviderOnCooldown('OpenAI') ? [{ name: 'OpenAI', endpointUrl: 'https://api.openai.com/v1/chat/completions', apiKey: openaiApiKey, models: OPENAI_MODELS }] : []),
      ...(xaiApiKey && !isProviderOnCooldown('xAI Grok') ? [{ name: 'xAI Grok', endpointUrl: 'https://api.x.ai/v1/chat/completions', apiKey: xaiApiKey, models: GROK_MODELS }] : [])
    ];

    // 2. Primary model preference: OpenAI -> Grok -> Gemini
    const requestedModel = openAiProviders[0]?.models[0] || GEMINI_MODELS[0];

    // Prune history for context window management:
    // Strip initial static welcome message if present
    const filteredMessages = messages.filter((m: any, idx: number) => {
      if (idx === 0 && m.role === 'assistant' && (m.id === 'welcome' || (typeof m.content === 'string' && m.content.includes('INTELLIGENT HARDWARE ADVISOR TERMINAL')))) {
        return false;
      }
      return true;
    });

    // Only cache single-turn queries so multi-turn conversations stay context-aware
    const isSingleTurn = filteredMessages.length <= 1;
    const cached = isSingleTurn ? apiManager.getCached(userQuery, requestedModel, watchlistIds) : null;
    if (cached) {
      apiManager.recordRequest({
        model: cached.model,
        queryPreview: userQuery,
        cacheHit: true,
        promptTokens: cached.promptTokens,
        completionTokens: cached.completionTokens,
        latencyMs: Date.now() - startTime,
        status: 'cached'
      });

      if (stream) {
        return createCachedStreamResponse(cached.fullText, cached.model, cached.toolTraces, cached.cachedAt);
      }

      return NextResponse.json({
        role: 'assistant',
        content: cached.fullText,
        modelUsed: cached.model,
        toolTraces: cached.toolTraces,
        cached: true,
        cachedAt: cached.cachedAt
      });
    }

    // Extract established conversation constraints across all turns
    const conversationEntities = extractConversationEntities(messages);

    // Bounded context window: keep at most the last 10 messages for natural multi-turn flow
    const recentMessages = filteredMessages.slice(-10);

    // Build OpenAI/Grok-compatible chat messages
    const openAiHistory = recentMessages
      .filter((m: any) => typeof m?.content === 'string' && m.content.trim().length > 0)
      .map((m: any) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content.trim()
      }));

    if (openAiHistory.length === 0) {
      openAiHistory.push({ role: 'user', content: userQuery });
    }

    // Ensure contents adheres to Gemini API's alternating user/model requirements
    const contents: any[] = [];
    for (let i = 0; i < recentMessages.length; i++) {
      const m = recentMessages[i];
      const role = m.role === 'assistant' ? 'model' : 'user';

      if (contents.length === 0 && role === 'model') {
        continue;
      }

      if (contents.length > 0 && contents[contents.length - 1].role === role) {
        contents[contents.length - 1].parts[0].text += `\n\n${m.content}`;
      } else {
        contents.push({
          role,
          parts: [{ text: m.content }]
        });
      }
    }

    if (contents.length === 0) {
      contents.push({
        role: 'user',
        parts: [{ text: userQuery }]
      });
    }

    // Execute targeted backend tools dynamically using clean user query (never pollutes search engines with bracketed context tags)
    const prevUserMsg = [...recentMessages]
      .reverse()
      .slice(1)
      .find((m: any) => m.role === 'user' && typeof m.content === 'string')?.content || '';
    const isShortFollowUp =
      userQuery.trim().split(/\s+/).length <= 5 &&
      (/\b(analyse|analyze|google|online|web|search|more|worth|price|specs|details|compare)\b/i.test(userQuery) ||
        !/\d/.test(userQuery));
    const toolQuery = isShortFollowUp && prevUserMsg ? `${prevUserMsg} ${userQuery}` : userQuery;
    const { toolTraces, targetedContext } = await resolveTargetedTools(toolQuery, { watchlistIds });
    const fullSystemInstruction = `${SYSTEM_PROMPT}

=== CONVERSATION CONTINUITY CONTEXT ===
${conversationEntities || 'New hardware consultation initiated.'}

=== RETRIEVED APPLICATION BACKEND TELEMETRY (GROUND TRUTH) ===
${targetedContext}`;

    // If no provider key is configured, use deterministic grounded fallback
    if (openAiProviders.length === 0 && !geminiApiKey) {
      const fallbackText = generateDeterministicReport(userQuery, toolTraces);
      apiManager.recordRequest({
        model: 'hotware-deterministic-offline',
        queryPreview: userQuery,
        cacheHit: false,
        promptTokens: Math.ceil(fullSystemInstruction.length / 4),
        completionTokens: Math.ceil(fallbackText.length / 4),
        latencyMs: Date.now() - startTime,
        status: 'fallback',
        errorDetail: 'No OPENAI_API_KEY, XAI_API_KEY, or GEMINI_API_KEY configured in .env.local'
      });

      if (stream) {
        return createStreamResponse(fallbackText, 'hotware-deterministic-offline', toolTraces);
      }
      return NextResponse.json({
        role: 'assistant',
        content: fallbackText,
        modelUsed: 'hotware-deterministic-offline',
        toolTraces
      });
    }

    const openAiMessages = [
      { role: 'system', content: fullSystemInstruction },
      ...openAiHistory
    ];

    // STREAMING REQUEST
    if (stream) {
      return handleStreamingChat({
        openAiProviders,
        geminiApiKey,
        fullSystemInstruction,
        openAiMessages,
        contents,
        userQuery,
        requestedModel,
        isSingleTurn,
        toolTraces,
        watchlistIds,
        startTime
      });
    }

    // NON-STREAMING REQUEST: Try OpenAI-compatible providers (OpenAI, xAI Grok), then Gemini
    let lastErrorDetail = '';

    for (const provider of openAiProviders) {
      const result = await callOpenAiCompatibleNonStreaming({
        provider,
        openAiMessages
      });
      if (result.text) {
        apiManager.recordRequest({
          model: result.model,
          queryPreview: userQuery,
          cacheHit: false,
          promptTokens: result.promptTokens || Math.ceil(fullSystemInstruction.length / 4),
          completionTokens: result.completionTokens || Math.ceil(result.text.length / 4),
          latencyMs: Date.now() - startTime,
          status: 'success'
        });

        if (isSingleTurn) {
          apiManager.setCached(
            userQuery,
            requestedModel,
            result.text,
            toolTraces,
            result.promptTokens || Math.ceil(fullSystemInstruction.length / 4),
            result.completionTokens || Math.ceil(result.text.length / 4),
            watchlistIds
          );
        }

        return NextResponse.json({
          role: 'assistant',
          content: result.text,
          modelUsed: result.model,
          requestedModel,
          fallbackOccurred: result.model !== requestedModel,
          toolTraces,
          usage: {
            promptTokens: result.promptTokens,
            completionTokens: result.completionTokens,
            totalTokens: (result.promptTokens || 0) + (result.completionTokens || 0)
          }
        });
      }
      if (result.error) {
        lastErrorDetail = result.error;
      }
    }

    if (geminiApiKey) {
      for (const model of GEMINI_MODELS) {
        let delay = 800;
        for (let attempt = 0; attempt <= 1; attempt++) {
          try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiApiKey}`;
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 14000);

            const res = await fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                systemInstruction: {
                  parts: [{ text: fullSystemInstruction }]
                },
                contents,
                generationConfig: {
                  temperature: 0.35,
                  maxOutputTokens: 550
                }
              }),
              signal: controller.signal
            });

            clearTimeout(timeout);

            if ((res.status === 429 || res.status === 503) && attempt < 1) {
              const errBody = await res.text();
              lastErrorDetail = `HTTP ${res.status} from ${model}`;
              const isLastModel = model === GEMINI_MODELS[GEMINI_MODELS.length - 1];
              if (errBody.includes('limit: 0') || !isLastModel) {
                break;
              }
              await new Promise(r => setTimeout(r, delay));
              delay *= 2;
              continue;
            }

            if (!res.ok) {
              lastErrorDetail = `HTTP ${res.status} ${await res.text()}`;
              break;
            }

            const data = await res.json();
            const candidate = data.candidates?.[0];
            const text = candidate?.content?.parts?.map((p: any) => p.text).filter(Boolean).join('\n');

            if (text && text.trim().length > 0) {
              const promptTokens = data.usageMetadata?.promptTokenCount || Math.ceil(fullSystemInstruction.length / 4);
              const completionTokens = data.usageMetadata?.candidatesTokenCount || Math.ceil(text.length / 4);

              apiManager.recordRequest({
                model,
                queryPreview: userQuery,
                cacheHit: false,
                promptTokens,
                completionTokens,
                latencyMs: Date.now() - startTime,
                status: 'success'
              });

              if (isSingleTurn) {
                apiManager.setCached(userQuery, requestedModel, text, toolTraces, promptTokens, completionTokens, watchlistIds);
              }

              return NextResponse.json({
                role: 'assistant',
                content: text,
                modelUsed: model,
                requestedModel,
                fallbackOccurred: model !== requestedModel,
                toolTraces,
                usage: {
                  promptTokens,
                  completionTokens,
                  totalTokens: promptTokens + completionTokens
                }
              });
            }
          } catch (err: any) {
            lastErrorDetail = err.message;
          }
        }
      }
    }

    // If all models failed, fall back to deterministic grounded solver
    const fallback = generateDeterministicReport(userQuery, toolTraces);
    const pTokens = Math.ceil(fullSystemInstruction.length / 4);
    const cTokens = Math.ceil(fallback.length / 4);

    apiManager.recordRequest({
      model: 'hotware-telemetry-engine',
      queryPreview: userQuery,
      cacheHit: false,
      promptTokens: pTokens,
      completionTokens: cTokens,
      latencyMs: Date.now() - startTime,
      status: 'fallback',
      errorDetail: lastErrorDetail || 'All AI providers temporarily unavailable'
    });

    return NextResponse.json({
      role: 'assistant',
      content: fallback,
      modelUsed: 'hotware-telemetry-engine',
      requestedModel,
      fallbackOccurred: true,
      fallbackReason: lastErrorDetail || 'Model capacity exhausted',
      toolTraces
    });

  } catch (error: any) {
    console.error('[Advisor API Error]:', error.message);
    apiManager.recordRequest({
      model: 'error',
      queryPreview: 'Unknown error',
      cacheHit: false,
      promptTokens: 0,
      completionTokens: 0,
      latencyMs: Date.now() - startTime,
      status: 'error',
      errorDetail: error.message
    });

    return NextResponse.json(
      {
        error: 'Failed to process AI Advisor request.',
        details: error.message
      },
      { status: 500 }
    );
  }
}

interface OpenAiCompatibleProvider {
  name: string;
  endpointUrl: string;
  apiKey: string;
  models: string[];
}

function shouldFailOverProvider(status: number, errBody: string): boolean {
  return (
    status === 401 ||
    status === 402 ||
    status === 403 ||
    (status === 429 && (errBody.includes('insufficient_quota') || errBody.includes('no credits')))
  );
}

/**
 * Calls an OpenAI-compatible Chat Completions API (OpenAI or xAI Grok) non-streaming.
 */
async function callOpenAiCompatibleNonStreaming({
  provider,
  openAiMessages
}: {
  provider: OpenAiCompatibleProvider;
  openAiMessages: Array<{ role: string; content: string }>;
}): Promise<{ text?: string; model: string; promptTokens?: number; completionTokens?: number; error?: string }> {
  let lastError = '';
  for (const model of provider.models) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 16000);
      const res = await fetch(provider.endpointUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${provider.apiKey}`
        },
        body: JSON.stringify({
          model,
          messages: openAiMessages,
          temperature: 0.4,
          max_tokens: 550
        }),
        signal: controller.signal
      });
      clearTimeout(timeout);

      if (!res.ok) {
        const errBody = await res.text();
        lastError = `${provider.name} HTTP ${res.status}: ${errBody.slice(0, 180)}`;
        if (shouldFailOverProvider(res.status, errBody)) {
          markProviderCooldown(provider.name);
          break;
        }
        continue;
      }

      const data = await res.json();
      const text = data.choices?.[0]?.message?.content;
      if (text && text.trim().length > 0) {
        return {
          text,
          model,
          promptTokens: data.usage?.prompt_tokens,
          completionTokens: data.usage?.completion_tokens
        };
      }
    } catch (err: any) {
      lastError = err.message;
    }
  }
  return { model: provider.models[0], error: lastError };
}

/**
 * Streams an OpenAI-compatible Chat Completions SSE response (OpenAI or xAI Grok).
 */
async function streamOpenAiCompatible({
  provider,
  openAiMessages,
  onFallbackNotice,
  requestedModel,
  onChunk
}: {
  provider: OpenAiCompatibleProvider;
  openAiMessages: Array<{ role: string; content: string }>;
  onFallbackNotice: (modelUsed: string) => void;
  requestedModel: string;
  onChunk: (text: string, model: string) => void;
}): Promise<{ succeeded: boolean; model: string; text: string; promptTokens?: number; completionTokens?: number; error?: string }> {
  let lastError = '';
  for (const model of provider.models) {
    try {
      const abortController = new AbortController();
      const timeout = setTimeout(() => abortController.abort(), 18000);
      const res = await fetch(provider.endpointUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${provider.apiKey}`
        },
        body: JSON.stringify({
          model,
          messages: openAiMessages,
          temperature: 0.4,
          max_tokens: 550,
          stream: true,
          stream_options: { include_usage: true }
        }),
        signal: abortController.signal
      });
      clearTimeout(timeout);

      if (!res.ok) {
        const errBody = await res.text();
        lastError = `${provider.name} HTTP ${res.status}: ${errBody.slice(0, 180)}`;
        if (shouldFailOverProvider(res.status, errBody)) {
          markProviderCooldown(provider.name);
          break;
        }
        continue;
      }

      if (!res.body) continue;

      if (model !== requestedModel) {
        onFallbackNotice(model);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulatedText = '';
      let promptTokens: number | undefined;
      let completionTokens: number | undefined;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data: ')) continue;
          const jsonStr = trimmed.slice(6);
          if (jsonStr === '[DONE]') continue;
          try {
            const data = JSON.parse(jsonStr);
            if (data.usage) {
              promptTokens = data.usage.prompt_tokens || promptTokens;
              completionTokens = data.usage.completion_tokens || completionTokens;
            }
            const delta = data.choices?.[0]?.delta?.content;
            if (delta) {
              accumulatedText += delta;
              onChunk(delta, model);
            }
          } catch {
            // Ignore partial JSON lines
          }
        }
      }

      if (accumulatedText.length > 0) {
        return {
          succeeded: true,
          model,
          text: accumulatedText,
          promptTokens,
          completionTokens
        };
      }
    } catch (err: any) {
      lastError = err.message;
    }
  }
  return { succeeded: false, model: provider.models[0], text: '', error: lastError };
}

/**
 * Handles SSE streaming across OpenAI, xAI Grok, and Gemini with automatic deterministic fallback.
 */
async function handleStreamingChat({
  openAiProviders,
  geminiApiKey,
  fullSystemInstruction,
  openAiMessages,
  contents,
  userQuery,
  requestedModel,
  isSingleTurn,
  toolTraces,
  watchlistIds,
  startTime
}: {
  openAiProviders: OpenAiCompatibleProvider[];
  geminiApiKey?: string;
  fullSystemInstruction: string;
  openAiMessages: Array<{ role: string; content: string }>;
  contents: any[];
  userQuery: string;
  requestedModel: string;
  isSingleTurn: boolean;
  toolTraces: ToolTrace[];
  watchlistIds?: string[];
  startTime: number;
}) {
  const encoder = new TextEncoder();

  const customStream = new ReadableStream({
    async start(controller) {
      // 1. Emit executed tool traces event immediately
      if (toolTraces.length > 0) {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: 'tools', toolTraces })}\n\n`)
        );
      }

      let streamSucceeded = false;
      let activeModel = '';
      let accumulatedText = '';
      let promptTokens = Math.ceil(fullSystemInstruction.length / 4);
      let completionTokens = 0;
      let lastStreamError = '';
      let fallbackNoticeSent = false;

      // 2. Try configured OpenAI-compatible providers (OpenAI, xAI Grok)
      for (const provider of openAiProviders) {
        const result = await streamOpenAiCompatible({
          provider,
          openAiMessages,
          requestedModel,
          onFallbackNotice: (modelUsed) => {
            if (!fallbackNoticeSent) {
              fallbackNoticeSent = true;
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({
                  type: 'fallback_notice',
                  requestedModel,
                  modelUsed,
                  message: `Routed through '${modelUsed}'.`
                })}\n\n`)
              );
            }
          },
          onChunk: (text, model) => {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ text, model })}\n\n`)
            );
          }
        });

        if (result.succeeded) {
          streamSucceeded = true;
          activeModel = result.model;
          accumulatedText = result.text;
          promptTokens = result.promptTokens || promptTokens;
          completionTokens = result.completionTokens || Math.ceil(accumulatedText.length / 4);
          break;
        }
        if (result.error) {
          lastStreamError = result.error;
        }
      }

      // 3. Fallback to Gemini models if OpenAI / Grok weren't configured or had no credits
      if (!streamSucceeded && geminiApiKey) {
        for (const model of GEMINI_MODELS) {
          let delay = 800;
          for (let attempt = 0; attempt <= 1; attempt++) {
            try {
              const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${geminiApiKey}`;
              const abortController = new AbortController();
              const timeout = setTimeout(() => abortController.abort(), 16000);

              const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  systemInstruction: {
                    parts: [{ text: fullSystemInstruction }]
                  },
                  contents,
                  generationConfig: {
                    temperature: 0.4,
                    maxOutputTokens: 2000
                  }
                }),
                signal: abortController.signal
              });

              clearTimeout(timeout);

              if ((res.status === 429 || res.status === 503) && attempt < 1) {
                const errBody = await res.text();
                lastStreamError = `HTTP ${res.status} from ${model}`;
                const isLastModel = model === GEMINI_MODELS[GEMINI_MODELS.length - 1];
                if (errBody.includes('limit: 0') || !isLastModel) {
                  break;
                }
                await new Promise(r => setTimeout(r, delay));
                delay *= 2;
                continue;
              }

              if (!res.ok) {
                lastStreamError = `HTTP ${res.status} ${await res.text()}`;
                break;
              }

              if (!res.body) {
                break;
              }

              activeModel = model;
              const reader = res.body.getReader();
              const decoder = new TextDecoder();
              let buffer = '';

              if (model !== requestedModel && !fallbackNoticeSent) {
                fallbackNoticeSent = true;
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify({
                    type: 'fallback_notice',
                    requestedModel,
                    modelUsed: model,
                    message: openAiProviders.length > 0
                      ? `Primary AI provider unavailable (billing/credits required). Routing via '${model}'.`
                      : `Routing via '${model}'.`
                  })}\n\n`)
                );
              }

              while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() || '';

                for (const line of lines) {
                  const trimmed = line.trim();
                  if (trimmed.startsWith('data: ')) {
                    const jsonStr = trimmed.slice(6);
                    if (jsonStr === '[DONE]') continue;
                    try {
                      const data = JSON.parse(jsonStr);

                      if (data.usageMetadata) {
                        promptTokens = data.usageMetadata.promptTokenCount || promptTokens;
                        completionTokens = data.usageMetadata.candidatesTokenCount || completionTokens;
                      }

                      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
                      if (text) {
                        accumulatedText += text;
                        controller.enqueue(
                          encoder.encode(`data: ${JSON.stringify({ text, model })}\n\n`)
                        );
                        streamSucceeded = true;
                      }
                    } catch {
                      // Ignore partial JSON lines
                    }
                  }
                }
              }

              if (streamSucceeded) {
                break;
              }
            } catch (modelErr: any) {
              lastStreamError = modelErr.message;
            }
          }

          if (streamSucceeded) {
            break;
          }
        }
      }

      // If streaming from Grok or Gemini succeeded, record stats, cache, and complete
      if (streamSucceeded && accumulatedText.length > 0) {
        if (completionTokens === 0) {
          completionTokens = Math.ceil(accumulatedText.length / 4);
        }

        apiManager.recordRequest({
          model: activeModel,
          queryPreview: userQuery,
          cacheHit: false,
          promptTokens,
          completionTokens,
          latencyMs: Date.now() - startTime,
          status: 'success'
        });

        if (isSingleTurn) {
          apiManager.setCached(userQuery, requestedModel, accumulatedText, toolTraces, promptTokens, completionTokens, watchlistIds);
        }

        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({
            done: true,
            modelUsed: activeModel,
            requestedModel,
            fallbackOccurred: activeModel !== requestedModel,
            toolTraces,
            usage: {
              promptTokens,
              completionTokens,
              totalTokens: promptTokens + completionTokens
            }
          })}\n\n`)
        );
        controller.close();
        return;
      }

      // Fallback to grounded local report streamed smoothly
      const fallbackText = generateDeterministicReport(userQuery, toolTraces);
      const pTokens = Math.ceil(fullSystemInstruction.length / 4);
      const cTokens = Math.ceil(fallbackText.length / 4);

      apiManager.recordRequest({
        model: 'hotware-telemetry-engine',
        queryPreview: userQuery,
        cacheHit: false,
        promptTokens: pTokens,
        completionTokens: cTokens,
        latencyMs: Date.now() - startTime,
        status: 'fallback',
        errorDetail: lastStreamError || 'All streaming models unavailable'
      });

      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({
          type: 'fallback_notice',
          requestedModel,
          modelUsed: 'hotware-telemetry-engine',
          message: `AI providers temporarily unavailable. Telemetry served via Hotware Grounded Engine.`
        })}\n\n`)
      );

      const chunks = fallbackText.split(/(?<=\n| )/);
      for (const chunk of chunks) {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ text: chunk, model: 'hotware-telemetry-engine' })}\n\n`)
        );
        await new Promise(r => setTimeout(r, 14));
      }
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({
          done: true,
          modelUsed: 'hotware-telemetry-engine',
          requestedModel,
          fallbackOccurred: true,
          toolTraces
        })}\n\n`)
      );
      controller.close();
    }
  });

  return new Response(customStream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no'
    }
  });
}

function createCachedStreamResponse(
  fullText: string,
  modelUsed: string,
  toolTraces: ToolTrace[],
  cachedAt: number
): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      if (toolTraces.length > 0) {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: 'tools', toolTraces, cached: true })}\n\n`)
        );
      }
      const chunks = fullText.split(/(?<=\n| )/);
      for (const chunk of chunks) {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ text: chunk, model: modelUsed, cached: true })}\n\n`)
        );
        await new Promise(r => setTimeout(r, 6));
      }
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({
          done: true,
          modelUsed,
          toolTraces,
          cached: true,
          cachedAt
        })}\n\n`)
      );
      controller.close();
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Hotware-Cache': 'HIT'
    }
  });
}

function createStreamResponse(fullText: string, modelUsed: string, toolTraces: ToolTrace[]): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      if (toolTraces.length > 0) {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: 'tools', toolTraces })}\n\n`)
        );
      }
      const chunks = fullText.split(/(?<=\n| )/);
      for (const chunk of chunks) {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ text: chunk, model: modelUsed })}\n\n`)
        );
        await new Promise(r => setTimeout(r, 15));
      }
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ done: true, modelUsed, toolTraces })}\n\n`)
      );
      controller.close();
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive'
    }
  });
}

function getSmallTalkReply(intent: SmallTalkIntent): string {
  switch (intent) {
    case 'greeting':
      return `Hi! How can I help you today? Ask me about **CPUs, GPUs, laptops, smartphones**, estimated Indian prices, comparisons, or PC build compatibility.`;
    case 'how_are_you':
      return `Doing great, thanks for asking! What hardware are you researching today — a CPU, GPU, laptop, smartphone, or PC build?`;
    case 'identity':
      return `I'm the **Hotware AI Advisor**. I can help you compare **CPUs, GPUs, laptops, and smartphones**, check estimated Indian market price ranges, verify PC build compatibility, and find alternatives.`;
    case 'thanks':
      return `You're welcome! Let me know if you want to compare anything else or check prices.`;
    case 'bye':
      return `See you later! Come back anytime you need hardware specs, comparisons, or build advice.`;
    case 'ack':
      return `Got it! Feel free to ask whenever you'd like to check a spec, compare models, or plan a build.`;
  }
}

/**
 * Deterministic grounded telemetry solver covering all hardware categories
 */
function generateDeterministicReport(query: string, toolTraces: ToolTrace[] = []): string {
  const smallTalk = detectSmallTalk(query);
  if (smallTalk) return getSmallTalkReply(smallTalk);

  const q = query.toLowerCase();
  const laptops = HardwareRepository.getLaptops();
  const cpus = HardwareRepository.getCPUs();
  const gpus = HardwareRepository.getGPUs();
  const smartphones = HardwareRepository.getSmartphones();
  const allProducts = HardwareRepository.getAllProducts();

  // 1. Direct product match (require length >= 4 to prevent accidental short-word hits)
  const matchedProduct = allProducts.find(p =>
    (p.slug.length >= 4 && q.includes(p.slug.toLowerCase())) ||
    (p.name.length >= 4 && q.includes(p.name.toLowerCase())) ||
    (p.modelNumber && p.modelNumber.length >= 4 && q.includes(p.modelNumber.toLowerCase()))
  );

  if (matchedProduct) {
    let specLine = '';
    if (matchedProduct.cpuSpecs) {
      specLine = `- **Specs:** ${matchedProduct.cpuSpecs.totalCores}C/${matchedProduct.cpuSpecs.threads}T (${matchedProduct.cpuSpecs.architecture}), Boost ${matchedProduct.cpuSpecs.maxBoostClockGHz} GHz, ${matchedProduct.cpuSpecs.l3CacheMB || 0}MB L3, ${matchedProduct.cpuSpecs.basePowerTDPWatts}W TDP`;
    } else if (matchedProduct.gpuSpecs) {
      specLine = `- **Specs:** ${matchedProduct.gpuSpecs.vramGB}GB ${matchedProduct.gpuSpecs.vramType} (${matchedProduct.gpuSpecs.memoryBusWidthBits}-bit), ${matchedProduct.gpuSpecs.tgpWatts.typical}W TGP`;
    } else if (matchedProduct.laptopSpecs) {
      specLine = `- **Specs:** ${matchedProduct.laptopSpecs.cpuModel}, ${matchedProduct.laptopSpecs.gpuModel} (${matchedProduct.laptopSpecs.gpuConfiguredTGPWatts}W TGP), ${matchedProduct.laptopSpecs.ramGB}GB RAM, ${matchedProduct.laptopSpecs.displaySizeInches}" ${matchedProduct.laptopSpecs.displayRefreshHz}Hz`;
    } else if (matchedProduct.smartphoneSpecs) {
      const s = matchedProduct.smartphoneSpecs;
      specLine = `- **Specs:** ${s.chipset}, ${s.displaySizeInches ? `${s.displaySizeInches}" ` : ''}${s.displayType}${s.refreshRateHz ? ` (${s.refreshRateHz}Hz)` : ''}, ${s.ramOptions.join('/')} RAM, ${s.batteryNote}`;
    } else if (matchedProduct.shortSummary) {
      specLine = `- **Summary:** ${matchedProduct.shortSummary}`;
    }

    const scoreLine = matchedProduct.benchmarks.cpuMark
      ? `\n- **PassMark CPU:** ${matchedProduct.benchmarks.cpuMark.toLocaleString()}`
      : matchedProduct.benchmarks.timeSpyGraphicsScore
      ? `\n- **Time Spy Graphics:** ${matchedProduct.benchmarks.timeSpyGraphicsScore.toLocaleString()}`
      : '';

    return `[**${matchedProduct.name}**](/product/${matchedProduct.slug}) — **Estimated Market Price: ${formatProductPriceRangeINR(matchedProduct)}** (Ref MSRP ${formatCurrencyINR(matchedProduct.msrpINR)})
${specLine}${scoreLine}`;
  }

  // 2. Live online web search hits (preferred when local DB has no exact match, e.g. newly launched phones)
  const webTrace = toolTraces.find(
    t => (t.tool === 'onlineWebSearch' || t.name === 'onlineWebSearch') && t.result?.results?.length > 0
  );
  const searchTrace = toolTraces.find(
    t => (t.tool === 'searchHardwareProducts' || t.name === 'searchHardwareProducts') && t.result?.products?.length > 0
  );

  // If user asked for a specific model/number (like "4a", "9070", "17") and local DB hits don't contain it, prefer live web results
  const specificTokens = q.split(/\s+/).filter(t => /\d/.test(t) && t.length >= 2);
  const localHitsMatchSpecific =
    searchTrace &&
    (specificTokens.length === 0 ||
      (searchTrace.result.products as Array<any>).some(p => {
        const hay = `${p.name} ${p.slug}`.toLowerCase();
        return specificTokens.every(tok => hay.includes(tok));
      }));

  if (searchTrace && localHitsMatchSpecific) {
    const items = (searchTrace.result.products as Array<any>).slice(0, 3);
    const lines = items.map(
      p => `- **[${p.name}](${p.url || `/product/${p.slug}`})** (${p.estimatedMarketPriceINR})${p.summary ? ` — ${p.summary}` : ''}`
    );
    return lines.join('\n');
  }

  if (webTrace) {
    const hits = (webTrace.result.results as Array<{ source?: string; title: string; snippet?: string; url?: string }>).slice(0, 3);
    const lines = hits.map(h => {
      const title = h.url ? `[${h.title}](${h.url})` : `**${h.title}**`;
      const snip = h.snippet ? ` — ${h.snippet.slice(0, 140).trim()}${h.snippet.length > 140 ? '…' : ''}` : '';
      return `- ${title}${snip}`;
    });
    return `Here's the latest info found online for **${query.trim()}**:\n\n${lines.join('\n')}`;
  }

  // 3. Smartphone Comparison / Queries (match brand mentioned & sort newest-first — NEVER return iPhone 2007 for Android/Nothing!)
  const phoneBrands = ['nothing', 'oneplus', 'samsung', 'galaxy', 'pixel', 'google', 'xiaomi', 'redmi', 'realme', 'vivo', 'oppo', 'iqoo', 'poco', 'motorola', 'iphone', 'apple'];
  const matchedPhoneBrand = phoneBrands.find(b => q.includes(b));
  if (/\b(smartphone|smartphones|phone|phones|mobile|mobiles)\b/.test(q) || matchedPhoneBrand) {
    const brandPool = matchedPhoneBrand
      ? smartphones.filter(p => {
          const hay = `${p.brandId} ${p.name}`.toLowerCase();
          if (matchedPhoneBrand === 'galaxy') return hay.includes('samsung');
          if (matchedPhoneBrand === 'iphone') return hay.includes('apple');
          return hay.includes(matchedPhoneBrand);
        })
      : smartphones;

    const sortedPhones = [...brandPool].sort(
      (a, b) => (b.smartphoneSpecs?.releaseYear || 0) - (a.smartphoneSpecs?.releaseYear || 0)
    );

    if (sortedPhones.length === 0) {
      return `**${query.trim()}** isn't in Hotware's verified phone database yet. Try checking the exact model name or browse [Mobile Phone Comparator](/compare/smartphone).`;
    }

    const top = sortedPhones.slice(0, 2);
    const lines = top.map(
      p => `- **[${p.name}](/product/${p.slug})** (${formatProductPriceRangeINR(p)}): ${p.smartphoneSpecs?.chipset || 'Verified SoC'}${p.smartphoneSpecs?.batteryNote ? `, ${p.smartphoneSpecs.batteryNote}` : ''}`
    );
    const note = specificTokens.length > 0 && !localHitsMatchSpecific
      ? `**${query.trim()}** isn't indexed yet — closest latest ${matchedPhoneBrand ? matchedPhoneBrand.charAt(0).toUpperCase() + matchedPhoneBrand.slice(1) + ' ' : ''}models:\n\n`
      : '';
    return `${note}${lines.join('\n')}\n\n[Compare Smartphones](/compare/smartphone${top.length >= 2 ? `?left=${top[0].slug}&right=${top[1].slug}` : ''})`;
  }

  // 4. CPU Comparison
  if (/\b(cpu|cpus|processor|processors|ryzen|intel|core\s*i\d|core\s*ultra)\b/.test(q)) {
    const x3d = cpus.find(c => c.slug.includes('7800x3d')) || cpus[0];
    const intel14900k = cpus.find(c => c.slug.includes('14900k')) || cpus[1];

    return `- **[${x3d.name}](/product/${x3d.slug})** (Estimated Market Price: ${formatProductPriceRangeINR(x3d)}): 8C/16T, 96MB 3D V-Cache, 120W TDP — top pick for pure gaming.
- **[${intel14900k.name}](/product/${intel14900k.slug})** (Estimated Market Price: ${formatProductPriceRangeINR(intel14900k)}): 24C/32T (8P+16E), 253W MTP — stronger for heavy multi-core rendering.

[Side-by-Side CPU Compare](/compare/cpu?left=${x3d.slug}&right=${intel14900k.slug})`;
  }

  // 5. GPU Comparison
  if (/\b(gpu|gpus|graphics|rtx|gtx|radeon|rx\s*\d{4})\b/.test(q)) {
    const rtx4070 = gpus.find(g => g.slug.includes('4070-super') || g.slug.includes('4070')) || gpus[0];
    const rx7800 = gpus.find(g => g.slug.includes('7800-xt')) || gpus[1];

    return `- **[${rtx4070.name}](/product/${rtx4070.slug})** (Estimated Market Price: ${formatProductPriceRangeINR(rtx4070)}): ${rtx4070.gpuSpecs?.vramGB}GB GDDR6X, ${rtx4070.gpuSpecs?.tgpWatts.typical}W TGP — best for DLSS 3.5, ray tracing & CUDA.
- **[${rx7800.name}](/product/${rx7800.slug})** (Estimated Market Price: ${formatProductPriceRangeINR(rx7800)}): 16GB GDDR6, ${rx7800.gpuSpecs?.tgpWatts.typical}W TGP — stronger raw raster value & VRAM headroom.

[Side-by-Side GPU Compare](/compare/gpu?left=${rtx4070.slug}&right=${rx7800.slug})`;
  }

  // 6. Watchlist Portfolio
  if (/\b(watchlist|tracked|portfolio)\b/.test(q)) {
    const x3d = cpus.find(c => c.slug.includes('7800x3d')) || cpus[0];
    const rtx4070 = gpus.find(g => g.slug.includes('4070-super')) || gpus[0];
    const legion = laptops.find(l => l.slug.includes('legion')) || laptops[0];
    return `- **[${x3d.name}](/product/${x3d.slug}):** Estimated Market Price ${formatProductPriceRangeINR(x3d)}
- **[${rtx4070.name}](/product/${rtx4070.slug}):** Estimated Market Price ${formatProductPriceRangeINR(rtx4070)}
- **[${legion.name}](/product/${legion.slug}):** Estimated Market Price ${formatProductPriceRangeINR(legion)}

Manage alerts in [Tracked Watchlist](/watchlist).`;
  }

  // 7. PC Rig Compatibility
  if (/\b(compatib\w*|builder|psu|motherboard|pc\s*build|rig)\b/.test(q)) {
    return `- **AM5 Platforms:** Require B650/X670E boards and **DDR5** RAM (DDR4 won't fit).
- **PSU:** Use ATX 3.0 with native 12V-2x6 cable for modern RTX GPUs.
- **Cooling:** Chips over 200W turbo (e.g. 14900K) need a 360mm AIO or flagship dual-tower air cooler.

Verify exact parts in the [PC Builder](/builder).`;
  }

  // 8. Laptop Recommendation — ONLY when the query actually asks about laptops!
  if (/\b(laptop|laptops|notebook|notebooks|gaming laptop|macbook|ultrabook)\b/.test(q)) {
    const victus = laptops.find(l => l.slug.includes('victus')) || laptops[0];
    const legion = laptops.find(l => l.slug.includes('legion')) || laptops[1];

    return `- **[${victus.name}](/product/${victus.slug})** (Estimated Market Price: ${formatProductPriceRangeINR(victus)}): ${victus.laptopSpecs?.cpuModel}, ${victus.laptopSpecs?.gpuModel} (${victus.laptopSpecs?.gpuConfiguredTGPWatts}W TGP), ${victus.laptopSpecs?.ramGB}GB RAM — strong value pick.
- **[${legion.name}](/product/${legion.slug})** (Estimated Market Price: ${formatProductPriceRangeINR(legion)}): Full **140W TGP** & **100% sRGB** display if budget allows.

[Compare Laptops](/compare/laptop?left=${victus.slug}&right=${legion.slug})`;
  }

  // 9. Honest unmatched fallback — never emit unrelated laptop recommendations
  return `I couldn't find an exact match for that in Hotware's verified hardware database right now. Try asking about a specific **CPU, GPU, laptop, smartphone, price in India, or PC build** (for example: *"Compare Ryzen 7 7800X3D vs Core i7-14700K"* or *"Best gaming laptop under ₹90k"*).`;
}
