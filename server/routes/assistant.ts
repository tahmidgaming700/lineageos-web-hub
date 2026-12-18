import { Router, Request, Response } from 'express';
import Anthropic from '@anthropic-ai/sdk';

/**
 * Server-side ROM Assistant, powered by Claude through the Anthropic TypeScript SDK.
 *
 * This route only exists when the Express server (server.ts) is self-hosted. The site calls it
 * only when it is built with VITE_ASSISTANT_URL pointing here (see src/lib/assistant.ts); the
 * GitHub Pages build leaves it unset and uses the built-in offline helper instead. The API key
 * is read from the server environment only and is never sent to, or bundled into, the browser.
 */

export const ASSISTANT_MODEL = process.env.ANTHROPIC_MODEL || 'claude-opus-5-5';

/**
 * Models that accept server-side refusal fallbacks (`fallbacks: 'default'` with the
 * server-side-fallback beta). Any other ANTHROPIC_MODEL override is sent without them, because
 * those models reject the parameter with a 400.
 */
const FALLBACK_MODELS = new Set(['claude-opus-5-5', 'claude-opus-5', 'claude-sonnet-5-5', 'claude-fable-5-1', 'claude-fable-5-2']);
export const supportsFallbacks = (model: string): boolean => FALLBACK_MODELS.has(model);

/** Older models (Haiku 4.5, Sonnet 4.5, Claude 3.x) reject `output_config.effort`. */
export const supportsEffort = (model: string): boolean => !/^claude-(3|haiku-4-5|sonnet-4-5|sonnet-4-0|opus-4-0|opus-4-1)/.test(model);

/** Input caps: questions are short, and long inputs would only run up the bill. */
export const MAX_PROMPT_CHARS = 4000;
export const MAX_CONTEXT_CHARS = 8000;

/** Per-IP limit: at most RATE_LIMIT requests in any RATE_WINDOW_MS window. */
export const RATE_LIMIT = 10;
export const RATE_WINDOW_MS = 60_000;
const hits = new Map<string, number[]>();

/** Records one request for `key` and reports whether it is over the limit. */
export const isRateLimited = (key: string, now: number = Date.now()): boolean => {
  const recent = (hits.get(key) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  // Keep the map from growing without bound on a long-running server.
  if (hits.size > 5000) {
    for (const [k, ts] of hits) if (ts.every((t) => now - t >= RATE_WINDOW_MS)) hits.delete(k);
  }
  return false;
};

/** True when the server has Anthropic credentials and can answer with Claude. */
export const isClaudeConfigured = (): boolean => !!process.env.ANTHROPIC_API_KEY;

const SYSTEM_PROMPT = `You are ROM Assistant, a senior Android engineer and firmware expert for DroidROM Web Hub.
You help people understand Android custom ROMs, LineageOS official builds, Generic System Images (GSI), recovery environments (TWRP, OrangeFox, Lineage Recovery), and flashing safety.
Rules:
1. Never invent firmware version strings, download URLs, or checksums. If you do not know, say so and point to the official source.
2. Matching the CPU architecture (for example ARM64) does not guarantee that a GSI will boot; the vendor interface (HAL/VNDK) must also be supported.
3. Unlocking a bootloader wipes user data, and flashing the wrong partition can brick a device. Say so whenever flashing is involved.
4. For GSIs on devices with dynamic partitions, flash from fastbootd (fastboot reboot fastboot), not bootloader fastboot.
5. Give clear, step-by-step, actionable answers and keep them concise.`;

let client: Anthropic | null = null;
const getClient = (): Anthropic => {
  if (!client) client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment
  return client;
};

export const assistantRouter = Router();

assistantRouter.post('/', async (req: Request, res: Response) => {
  const { prompt, context } = req.body || {};

  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Missing prompt parameter' });
  }
  if (prompt.length > MAX_PROMPT_CHARS || (typeof context === 'string' && context.length > MAX_CONTEXT_CHARS)) {
    return res.status(413).json({ error: `Question too long (limit ${MAX_PROMPT_CHARS} characters, context ${MAX_CONTEXT_CHARS}).` });
  }
  if (isRateLimited(req.ip || req.socket.remoteAddress || 'unknown')) {
    res.setHeader('Retry-After', String(Math.ceil(RATE_WINDOW_MS / 1000)));
    return res.status(429).json({ error: 'Too many questions in a short time. Please wait a minute and try again.' });
  }

  // Errors (not stock replies) when Claude cannot answer, so the site shows its offline answer
  // with this note instead of presenting a non-answer as Claude's (see src/lib/assistant.ts).
  if (!isClaudeConfigured()) {
    return res.status(503).json({ error: 'The assistant is not configured on this server.' });
  }

  const userMessage = `${typeof context === 'string' && context ? `Device/Context metadata:\n${context}\n\n` : ''}User question: ${prompt}`;

  try {
    const response = await getClient().beta.messages.create({
      model: ASSISTANT_MODEL,
      max_tokens: 16000,
      system: SYSTEM_PROMPT,
      ...(supportsEffort(ASSISTANT_MODEL) ? { output_config: { effort: 'medium' as const } } : {}),
      // If Claude declines on safety grounds, the API retries on a fallback model it picks.
      // Only sent to models that accept it (see FALLBACK_MODELS).
      ...(supportsFallbacks(ASSISTANT_MODEL)
        ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const }
        : {}),
      messages: [{ role: 'user', content: userMessage }],
    });

    if (response.stop_reason === 'refusal') {
      return res.json({
        reply: 'The assistant could not answer that request. Please consult the LineageOS Wiki (wiki.lineageos.org) and your device community for guidance.',
      });
    }

    const reply = response.content
      .filter((block): block is Anthropic.Beta.BetaTextBlock => block.type === 'text')
      .map((block) => block.text)
      .join('\n')
      .trim();

    res.json({ reply: reply || 'No response generated.' });
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) {
      console.warn('Claude assistant: invalid ANTHROPIC_API_KEY');
    } else if (err instanceof Anthropic.RateLimitError) {
      console.warn('Claude assistant: rate limited');
    } else if (err instanceof Anthropic.APIError) {
      console.warn(`Claude assistant API error ${err.status}:`, err.message);
    } else {
      console.warn('Claude assistant error:', err);
    }
    res.status(502).json({ error: 'Claude could not be reached right now.' });
  }
});
