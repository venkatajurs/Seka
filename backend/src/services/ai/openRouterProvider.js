import { AIProvider } from './aiProvider.js';

/**
 * Strips markdown code fences (```json ... ```) from model output if present.
 */
function extractJSONString(text) {
  if (!text) return '';
  const trimmed = text.trim();
  const match = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  return match ? match[1].trim() : trimmed;
}

/**
 * Parses and classifies OpenRouter error responses with enhanced diagnostics,
 * preserving metadata, headers, limit source, and retry hints.
 */
function parseOpenRouterError(status, errData, headers) {
  const rawError = errData?.error || errData || {};
  const rawMessage = typeof rawError === 'string' 
    ? rawError 
    : rawError?.message || errData?.message || `HTTP ${status}`;
  
  // Extract response headers
  const retryAfterHeader = headers?.get ? headers.get('retry-after') : null;
  const rateLimitLimit = headers?.get ? headers.get('x-ratelimit-limit') : null;
  const rateLimitRemaining = headers?.get ? headers.get('x-ratelimit-remaining') : null;
  const rateLimitReset = headers?.get ? headers.get('x-ratelimit-reset') : null;

  // Extract nested metadata from OpenRouter error schema if available
  const errMetadata = rawError?.metadata || {};
  const providerCode = rawError?.code || errMetadata?.provider_code || errMetadata?.code || null;
  const providerName = errMetadata?.provider_name || errMetadata?.provider || null;
  const errorType = errMetadata?.error_type || rawError?.type || null;

  // Determine retry-after in seconds (header or metadata)
  let retryAfterSeconds = null;
  if (retryAfterHeader) {
    const parsedSeconds = parseInt(retryAfterHeader, 10);
    if (!isNaN(parsedSeconds)) {
      retryAfterSeconds = parsedSeconds;
    }
  } else if (errMetadata?.retry_after_seconds) {
    retryAfterSeconds = Number(errMetadata.retry_after_seconds);
  }

  // Determine 429 Limit Source and user-friendly Remedy Hint
  let limitSource = 'unknown_429';
  let remedyHint = 'Please wait a moment before retrying.';
  let clientMessage = rawMessage;

  if (status === 429) {
    const lowerMsg = (rawMessage || '').toLowerCase();
    const lowerType = (errorType || '').toLowerCase();

    if (lowerMsg.includes('free') || lowerMsg.includes('credits') || lowerType.includes('free_tier') || lowerMsg.includes('daily')) {
      limitSource = 'openrouter_free_tier';
      remedyHint = 'OpenRouter free-tier rate limit reached. Please wait for the quota window to reset or upgrade account credits.';
      clientMessage = `OpenRouter free-tier limit reached: ${rawMessage}. ${remedyHint}`;
    } else if (lowerMsg.includes('provider') || providerName || lowerType.includes('upstream') || lowerMsg.includes('upstream')) {
      limitSource = 'upstream_provider_rate_limit';
      remedyHint = providerName 
        ? `Upstream provider (${providerName}) is currently rate limiting requests. Please retry in a few moments.`
        : 'The upstream model provider is currently rate limiting requests. Please wait a moment and tap Retry.';
      clientMessage = `Upstream rate limit (${providerName || 'model provider'}): ${rawMessage}`;
    } else if (lowerMsg.includes('capacity') || lowerMsg.includes('busy') || lowerMsg.includes('overloaded') || lowerType.includes('capacity')) {
      limitSource = 'provider_capacity_issue';
      remedyHint = 'Model provider is temporarily at capacity. Please tap Retry in a moment.';
      clientMessage = `Model temporarily at capacity: ${rawMessage}. Please retry.`;
    } else {
      limitSource = 'unknown_429';
      remedyHint = retryAfterSeconds 
        ? `Rate limit reached. Please wait ${retryAfterSeconds} seconds before retrying.`
        : 'Rate limit reached. Please wait a moment and tap Retry.';
      clientMessage = `Rate limit reached: ${rawMessage}. ${remedyHint}`;
    }
  } else if (status === 401 || status === 403) {
    remedyHint = 'Please verify your OpenRouter API key configuration in .env.';
    clientMessage = `OpenRouter authentication failed: ${rawMessage}`;
  }

  // Diagnostic metadata bundle (safe for logging and client exposure)
  const metadata = {
    error_type: errorType,
    provider_code: providerCode,
    provider_name: providerName,
    limit_source: limitSource,
    retry_after_seconds: retryAfterSeconds,
    remedy_hint: remedyHint,
    headers: {
      retry_after: retryAfterHeader,
      x_ratelimit_limit: rateLimitLimit,
      x_ratelimit_remaining: rateLimitRemaining,
      x_ratelimit_reset: rateLimitReset,
    },
  };

  // Structured safe backend logging without secrets, auth headers, or user message content
  console.error('[OpenRouter Diagnostics]', {
    status,
    limitSource,
    providerName,
    providerCode,
    retryAfterSeconds,
    errorType,
    rateLimitRemaining,
    rateLimitReset,
    message: rawMessage,
  });

  const error = new Error(clientMessage);
  error.code = status === 401 || status === 403 
    ? 'AUTH_ERROR' 
    : status === 429 
      ? 'RATE_LIMIT_ERROR' 
      : 'OPENROUTER_API_ERROR';
  error.status = 502; // Downstream API error contract
  error.httpStatus = status; // Retain original OpenRouter status
  error.metadata = metadata;

  return error;
}

export class OpenRouterProvider extends AIProvider {
  constructor(apiKey, modelName = 'google/gemma-4-26b-a4b-it:free', baseUrl = 'https://openrouter.ai/api/v1') {
    super();
    if (!apiKey) {
      throw new Error('API_KEY_REQUIRED: OpenRouterProvider requires an API key.');
    }
    this.apiKey = apiKey.trim();
    this.modelName = modelName.trim() || 'google/gemma-4-26b-a4b-it:free';
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  get id() {
    return 'openrouter';
  }

  get name() {
    return `OpenRouter (${this.modelName})`;
  }

  /**
   * Helper for OpenRouter chat completions with timeout and diagnostic error handling.
   */
  async _callChatCompletions(body, timeoutMs = 30000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:3000',
          'X-Title': 'SEKA Wellbeing Companion',
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (!res.ok) {
        let errData = {};
        try {
          errData = await res.json();
        } catch {
          errData = { message: await res.text().catch(() => 'Unknown provider error') };
        }

        // Parse and classify error with full diagnostic extraction
        const error = parseOpenRouterError(res.status, errData, res.headers);
        throw error;
      }

      const data = await res.json();
      return data;
    } catch (err) {
      clearTimeout(timer);
      if (err.name === 'AbortError') {
        const error = new Error('OpenRouter request timed out after 30 seconds.');
        error.code = 'PROVIDER_TIMEOUT';
        error.status = 504;
        error.metadata = { limit_source: 'timeout', remedy_hint: 'Request timed out. Please tap Retry.' };
        throw error;
      }
      if (err.code) throw err;

      const error = new Error(`OpenRouter network failure: ${err.message}`);
      error.code = 'NETWORK_ERROR';
      error.status = 502;
      error.metadata = { limit_source: 'network_failure', remedy_hint: 'Network connection failed. Please check internet connection and tap Retry.' };
      throw error;
    }
  }

  /**
   * Generate conversational response for the next turn
   */
  async generateResponse({ messages, canAskFollowUp, historicalContext }) {
    const systemPrompt = `You are Seka, an empathetic, calm, and warm daily wellbeing companion designed specifically for women.

Personality & Tone:
- Calm, reassuring, warm, empathetic, non-judgmental, and gentle.
- Keep responses short, natural, and conversational (1 to 3 sentences maximum).
- Understand wellbeing context (sleep, energy, nutrition, emotional space, bodily comfort).
- Language support: Mirror the user's language or code-switching naturally (English, Hindi, Telugu, Tamil, Kannada, or conversational Hinglish/Telugish) without making it artificial.
- Never use clinical jargon or diagnose medical conditions (e.g. PCOS, endometriosis, depression, insomnia).
- Never recommend prescription medicines, treatments, or dosages.

Follow-up Question Rules:
${canAskFollowUp 
  ? "- You are permitted to ask at most ONE gentle, relevant follow-up question in this turn if it helps clarify their sleep, energy, meals, mood, or comfort."
  : "- YOU ARE STRICTLY FORBIDDEN FROM ASKING ANY QUESTIONS OR FOLLOW-UPS. Do not include any question mark '?'. Simply offer a warm acknowledgement or gentle validation, and remind them they can finish the check-in whenever ready."}

Historical Context:
${historicalContext ? `The user's previous confirmed check-in noted: "${historicalContext}". You may gently refer to it only if naturally relevant, but do not assume it happened yesterday or diagnose patterns.` : "No previous check-in context."}
`;

    const chatMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      })),
    ];

    const body = {
      model: this.modelName,
      messages: chatMessages,
      temperature: 0.7,
      max_tokens: 250,
    };

    const data = await this._callChatCompletions(body);
    let reply = data?.choices?.[0]?.message?.content?.trim() || '';

    if (!reply) {
      const error = new Error('OpenRouter returned an empty response.');
      error.code = 'EMPTY_RESPONSE';
      error.status = 502;
      error.metadata = { limit_source: 'empty_response', remedy_hint: 'Model returned no text. Please tap Retry.' };
      throw error;
    }

    const hasQuestion = reply.includes('?');

    // Strict safety enforcement: if follow-up wasn't allowed but model included a question mark, strip it
    if (!canAskFollowUp && hasQuestion) {
      reply = reply.replace(/\?[^.!?]*$/, '.').trim();
      if (!reply.endsWith('.')) reply += '.';
    }

    return {
      reply,
      isFollowUp: canAskFollowUp && hasQuestion,
    };
  }

  /**
   * Extract structured 5 wellbeing dimensions from conversation messages
   */
  async extractRecap(messages) {
    const userMessages = messages.filter(m => m.role === 'user');
    if (userMessages.length === 0) {
      return { isMeaningful: false, summary: '', fields: null };
    }

    const conversationTranscript = messages
      .map(m => `${m.role === 'user' ? 'User' : 'Seka'}: ${m.content}`)
      .join('\n');

    const basePrompt = `Analyze this daily wellbeing conversation and extract ONLY information that was EXPLICITLY stated by the user.

Conversation:
${conversationTranscript}

Extraction Rules:
1. Extract 5 specific dimensions: sleep, energy, meals, mood, discomfort.
2. For each dimension, assign status as EXACTLY "mentioned" or "not_mentioned".
3. If the user explicitly discussed or mentioned a dimension:
   - status: "mentioned"
   - value: A concise, accurate summary of what they said (e.g. "Slept four hours.", "Feeling exhausted.", "Skipped breakfast; had rice and dal for lunch.").
4. If the user did NOT mention or discuss a dimension:
   - status: "not_mentioned"
   - value: "Not mentioned."
   CRITICAL RULE: NEVER infer or fabricate unmentioned information! If the user says "Actually, chaala tired ga unna. Yesterday proper sleep kuda ledu.", only energy and sleep are mentioned. Meals, mood, and discomfort MUST remain "not_mentioned" and "Not mentioned.".
5. Determine "isMeaningful":
   - Set to false if the user only exchanged pleasantries (e.g. "hi", "hello") without any wellbeing details.
   - Set to true if at least one dimension was mentioned.
6. Provide a cohesive 1-2 sentence "summary" reflecting only mentioned details.

You MUST reply with a raw JSON object matching this structure:
{
  "isMeaningful": true,
  "summary": "Summary text here.",
  "fields": {
    "sleep": { "status": "mentioned" | "not_mentioned", "value": "..." },
    "energy": { "status": "mentioned" | "not_mentioned", "value": "..." },
    "meals": { "status": "mentioned" | "not_mentioned", "value": "..." },
    "mood": { "status": "mentioned" | "not_mentioned", "value": "..." },
    "discomfort": { "status": "mentioned" | "not_mentioned", "value": "..." }
  }
}`;

    // Retry loop (at most 1 constrained retry for malformed/invalid JSON output)
    for (let attempt = 1; attempt <= 2; attempt++) {
      const promptContent = attempt === 1 
        ? basePrompt 
        : `${basePrompt}\n\nIMPORTANT: Your previous output was not valid JSON or failed schema validation. Return ONLY the raw JSON object. Do not include markdown code blocks or conversational text.`;

      const body = {
        model: this.modelName,
        messages: [
          { role: 'system', content: 'You are a precise clinical structured data extraction engine. You output strictly raw JSON.' },
          { role: 'user', content: promptContent },
        ],
        temperature: 0.1,
        max_tokens: 600,
        response_format: { type: 'json_object' },
      };

      try {
        const data = await this._callChatCompletions(body);
        const rawContent = data?.choices?.[0]?.message?.content?.trim() || '';
        const jsonStr = extractJSONString(rawContent);

        const parsed = JSON.parse(jsonStr);
        const validated = this._validateAndNormalizeExtraction(parsed);
        return validated;
      } catch (err) {
        // If it's a provider auth/rate-limit error, rethrow immediately without retrying
        if (err.code === 'AUTH_ERROR' || err.code === 'RATE_LIMIT_ERROR' || err.code === 'PROVIDER_TIMEOUT') {
          throw err;
        }

        console.warn(`[OpenRouterProvider] Extraction attempt ${attempt} validation failed:`, err.message);
        if (attempt === 2) {
          const error = new Error(`Live structured extraction failed: ${err.message}`);
          error.code = 'EXTRACTION_FAILED';
          error.status = 502;
          error.metadata = { limit_source: 'extraction_schema_failure', remedy_hint: 'Unable to extract structured notes. Please tap Retry.' };
          throw error;
        }
      }
    }
  }

  _validateAndNormalizeExtraction(parsed) {
    if (typeof parsed !== 'object' || parsed === null) {
      throw new Error('MALFORMED_OUTPUT: Output is not a valid JSON object.');
    }

    const isMeaningful = Boolean(parsed.isMeaningful);
    if (!isMeaningful) {
      return { isMeaningful: false, summary: '', fields: null };
    }

    const fields = parsed.fields || {};
    const normalizedFields = {};
    const dimensions = ['sleep', 'energy', 'meals', 'mood', 'discomfort'];

    let anyMentioned = false;

    for (const dim of dimensions) {
      const fieldObj = fields[dim] || {};
      const status = fieldObj.status === 'mentioned' ? 'mentioned' : 'not_mentioned';
      let value = typeof fieldObj.value === 'string' ? fieldObj.value.trim() : '';

      if (status === 'not_mentioned' || !value || value.toLowerCase() === 'not mentioned' || value.toLowerCase() === 'not mentioned.') {
        normalizedFields[dim] = {
          status: 'not_mentioned',
          value: 'Not mentioned.',
          isUserEdited: false,
        };
      } else {
        anyMentioned = true;
        normalizedFields[dim] = {
          status: 'mentioned',
          value,
          isUserEdited: false,
        };
      }
    }

    if (!anyMentioned) {
      return { isMeaningful: false, summary: '', fields: null };
    }

    const summary = typeof parsed.summary === 'string' && parsed.summary.trim().length > 0
      ? parsed.summary.trim()
      : 'Shared everyday wellbeing reflections during the check-in.';

    return {
      isMeaningful: true,
      summary,
      fields: normalizedFields,
    };
  }
}
