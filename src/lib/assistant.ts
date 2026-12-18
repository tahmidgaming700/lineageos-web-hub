/**
 * ROM assistant client.
 *
 * - With VITE_ASSISTANT_URL set at build time (self-hosters running server.ts, for example
 *   VITE_ASSISTANT_URL=/api/assistant), questions are POSTed there as { prompt, context } and
 *   the server answers with Claude through the Anthropic API ({ reply } or { error }). The API
 *   key stays on that server.
 * - Without it (the public GitHub Pages site), the built-in offline helper answers from the
 *   site's own guides and data. It is not AI, and nothing is sent to any third party.
 */

import type { AssistantLink, OfflineAnswer } from './assistantKnowledge';

export type { AssistantLink } from './assistantKnowledge';

export type AssistantSource = 'server' | 'offline';

export interface AssistantReply {
  text: string;
  links: AssistantLink[];
  source: AssistantSource;
}

/** Self-hosted assistant endpoint, or '' for the offline helper. Undefined outside Vite (tests). */
export const ASSISTANT_URL: string = String(import.meta.env?.VITE_ASSISTANT_URL ?? '').trim();

export const assistantSource = (url: string = ASSISTANT_URL): AssistantSource => (url ? 'server' : 'offline');

export const PROVIDER_LABEL: Record<AssistantSource, string> = {
  offline: 'Built-in helper (offline)',
  server: 'Claude (self-hosted server)',
};

/** Shown in the assistant header. */
export const ASSISTANT_PROVIDER_LABEL = PROVIDER_LABEL[assistantSource()];

/** The server route waits for Claude; give it time, but not forever. */
const SERVER_TIMEOUT_MS = 90_000;

/** Same limits as server/routes/assistant.ts, so a long question fails here with a clear message. */
const MAX_PROMPT_CHARS = 4000;

const loadOffline = () => import('./assistantKnowledge');

const offline = async (question: string, deviceCodename?: string): Promise<OfflineAnswer> =>
  (await loadOffline()).answerOffline(question, deviceCodename);

/** Reads `{ reply }` or `{ error }` from the server route. */
export const readServerReply = (body: unknown): { reply?: string; error?: string } => {
  if (!body || typeof body !== 'object') return {};
  const b = body as Record<string, unknown>;
  return {
    reply: typeof b.reply === 'string' && b.reply.trim() ? b.reply.trim() : undefined,
    error: typeof b.error === 'string' && b.error.trim() ? b.error.trim() : undefined,
  };
};

export async function askAssistant(
  question: string,
  opts: { deviceCodename?: string; url?: string; fetchImpl?: typeof fetch } = {},
): Promise<AssistantReply> {
  const url = opts.url ?? ASSISTANT_URL;
  const local = await offline(question, opts.deviceCodename);

  if (!url) return { text: local.text, links: local.links, source: 'offline' };

  let problem = 'The self-hosted assistant could not be reached.';
  if (question.length <= MAX_PROMPT_CHARS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), SERVER_TIMEOUT_MS);
    try {
      const res = await (opts.fetchImpl ?? fetch)(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: question,
          context: opts.deviceCodename ? `Currently viewed device: ${opts.deviceCodename}` : undefined,
        }),
        signal: controller.signal,
      });
      const body = readServerReply(await res.json().catch(() => null));
      if (res.ok && body.reply) {
        // Links to the matching views are added when the offline helper found a topic.
        return { text: body.reply, links: local.topics.length ? local.links : [], source: 'server' };
      }
      if (body.error) problem = body.error;
    } catch {
      /* network error or timeout: fall through to the offline answer */
    } finally {
      clearTimeout(timer);
    }
  } else {
    problem = `Questions are limited to ${MAX_PROMPT_CHARS} characters.`;
  }

  return { text: `${problem} Here is the built-in offline answer instead.\n\n${local.text}`, links: local.links, source: 'offline' };
}
