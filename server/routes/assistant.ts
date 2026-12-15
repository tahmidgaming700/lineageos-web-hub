import { Router, Request, Response } from 'express';
import Anthropic from '@anthropic-ai/sdk';

/**
 * Server-side ROM Assistant, powered by Claude through the Anthropic TypeScript SDK.
 *
 * This route only exists when the Express server (server.ts) is self-hosted. The GitHub Pages
 * build is static and never calls it; there the assistant runs in the browser through Puter
 * (src/lib/puter.ts). The API key is read from the server environment only and is never sent
 * to, or bundled into, the browser.
 */

export const ASSISTANT_MODEL = process.env.ANTHROPIC_MODEL || 'claude-opus-5-5';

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

  if (!isClaudeConfigured()) {
    return res.json({
      reply: 'ROM Assistant is available in offline reference mode. Check the Installation Guides and Device Wiki links for verified instructions.',
    });
  }

  const userMessage = `${typeof context === 'string' && context ? `Device/Context metadata:\n${context}\n\n` : ''}User question: ${prompt}`;

  try {
    const response = await getClient().beta.messages.create({
      model: ASSISTANT_MODEL,
      max_tokens: 16000,
      system: SYSTEM_PROMPT,
      output_config: { effort: 'medium' },
      // If Claude declines on safety grounds, the API retries on a fallback model it picks.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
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
    res.json({
      reply: 'Unable to reach the assistant service at this moment. Please consult the LineageOS Wiki (wiki.lineageos.org) and device community forums for guidance.',
    });
  }
});
