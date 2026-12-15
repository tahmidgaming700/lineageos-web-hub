/**
 * Puter.js integration wrapper.
 * Provides authentication, KV storage, and AI features with graceful fallback.
 */

import { UserPreferences } from '../types';

declare global {
  interface Window {
    puter?: {
      auth: {
        signIn: (options?: Record<string, unknown>) => Promise<any>;
        signOut: () => Promise<void>;
        isSignedIn: () => boolean;
        getUser: () => Promise<{
          username: string;
          uuid?: string;
          email?: string;
        } | null>;
      };
      kv: {
        get: (key: string) => Promise<any>;
        set: (key: string, value: any) => Promise<any>;
        del: (key: string) => Promise<any>;
        list: () => Promise<string[]>;
      };
      ai: {
        chat: (prompt: string, options?: { model?: string; normalize?: boolean }) => Promise<any>;
      };
      print?: (data: any) => void;
    };
  }
}

const STORAGE_KEY = 'lineage_web_hub_user_prefs';

/** Shown in the assistant UI. */
export const ASSISTANT_PROVIDER_LABEL = 'Assistant powered by Claude (via Puter)';

/**
 * Claude models for puter.ai.chat, tried in order. The second is only used when Puter says the
 * first one does not exist (see isModelUnavailableError). Both ids are listed by Puter's
 * /puterai/chat/models/details; "anthropic/claude-sonnet-5-5" is only an alias of the first.
 */
export const CLAUDE_MODELS = ['claude-sonnet-5-5', 'claude-sonnet-4-6'] as const;

/** Text of an error Puter threw: an Error, a string, or a `{ error: { code, message } }` object. */
const errorText = (err: unknown): string => {
  if (typeof err === 'string') return err;
  if (!err || typeof err !== 'object') return '';
  const e = err as Record<string, any>;
  const inner = e.error && typeof e.error === 'object' ? e.error : {};
  return [e.code, e.message, typeof e.error === 'string' ? e.error : '', inner.code, inner.message]
    .filter((v) => typeof v === 'string')
    .join(' ');
};

/**
 * True only when Puter rejected the model itself (unknown, renamed or unavailable model). Only
 * then is the next model tried. Sign-in cancellations, usage limits and network errors stop the
 * loop, so the user never gets several sign-in popups or repeated failed calls for one question.
 */
export const isModelUnavailableError = (err: unknown): boolean => {
  const text = errorText(err).toLowerCase();
  if (!text) return false;
  if (/model_not_found|model not found|unknown model|invalid model|unsupported model/.test(text)) return true;
  return /\bmodel\b/.test(text) && /(not found|not available|unavailable|does not exist|not supported|no such)/.test(text);
};

/**
 * Pulls the reply text out of a puter.ai.chat result. Depending on the model and the
 * `normalize` option Puter returns a string, `message.content` as a string, Anthropic-style
 * content blocks, or an OpenAI-style `choices` array.
 */
export const extractReplyText = (res: unknown): string => {
  if (typeof res === 'string') return res.trim();
  if (!res || typeof res !== 'object') return '';
  const r = res as Record<string, any>;
  const fromContent = (content: unknown): string => {
    if (typeof content === 'string') return content.trim();
    if (Array.isArray(content)) {
      return content
        .filter((b) => b && typeof b === 'object' && b.type === 'text' && typeof b.text === 'string')
        .map((b) => b.text)
        .join('\n')
        .trim();
    }
    return '';
  };
  return (
    fromContent(r.message?.content) ||
    fromContent(r.choices?.[0]?.message?.content) ||
    (typeof r.text === 'string' ? r.text.trim() : '') ||
    (typeof r.toString === 'function' && r.toString !== Object.prototype.toString ? String(r).trim() : '')
  );
};

const defaultPreferences: UserPreferences = {
  theme: 'system',
  savedDevices: ['akita', 'alioth', 'aston', 'bramble'],
  bookmarkedBuilds: [],
  personalNotes: {},
};

export class PuterService {
  private static instance: PuterService;
  private currentUser: { username: string; email?: string } | null = null;
  private isLoaded = false;

  private constructor() {
    this.checkPuterAvailability();
  }

  public static getInstance(): PuterService {
    if (!PuterService.instance) {
      PuterService.instance = new PuterService();
    }
    return PuterService.instance;
  }

  public checkPuterAvailability(): boolean {
    if (typeof window !== 'undefined' && window.puter) {
      this.isLoaded = true;
      return true;
    }
    return false;
  }

  public async initUser(): Promise<{ username: string; email?: string } | null> {
    if (!this.checkPuterAvailability()) {
      return null;
    }
    try {
      if (window.puter?.auth.isSignedIn()) {
        const user = await window.puter.auth.getUser();
        if (user) {
          this.currentUser = { username: user.username, email: user.email };
          return this.currentUser;
        }
      }
    } catch (err) {
      console.warn('Puter user lookup error:', err);
    }
    return null;
  }

  public async signIn(): Promise<{ username: string; email?: string } | null> {
    if (!this.checkPuterAvailability()) {
      throw new Error('Puter SDK is not available in this environment.');
    }
    try {
      const res = await window.puter!.auth.signIn();
      const user = await window.puter!.auth.getUser();
      if (user) {
        this.currentUser = { username: user.username, email: user.email };
        return this.currentUser;
      }
      return null;
    } catch (err) {
      console.error('Puter sign in failed:', err);
      throw err;
    }
  }

  public async signOut(): Promise<void> {
    if (this.checkPuterAvailability()) {
      try {
        await window.puter!.auth.signOut();
      } catch (err) {
        console.warn('Puter sign out error:', err);
      }
    }
    this.currentUser = null;
  }

  public getCurrentUser(): { username: string; email?: string } | null {
    return this.currentUser;
  }

  public isSignedIn(): boolean {
    if (this.checkPuterAvailability() && window.puter?.auth.isSignedIn()) {
      return true;
    }
    return !!this.currentUser;
  }

  // --- Key-Value Storage with Puter & localStorage Fallback ---

  public async loadPreferences(): Promise<UserPreferences> {
    // Try Puter KV if signed in
    if (this.isSignedIn() && window.puter?.kv) {
      try {
        const remoteData = await window.puter.kv.get(STORAGE_KEY);
        if (remoteData) {
          const parsed = typeof remoteData === 'string' ? JSON.parse(remoteData) : remoteData;
          return { ...defaultPreferences, ...parsed };
        }
      } catch (err) {
        console.warn('Could not read from Puter KV, checking localStorage:', err);
      }
    }

    // Fallback to localStorage
    try {
      const local = localStorage.getItem(STORAGE_KEY);
      if (local) {
        return { ...defaultPreferences, ...JSON.parse(local) };
      }
    } catch (err) {
      console.warn('Error reading localStorage:', err);
    }

    return defaultPreferences;
  }

  public async savePreferences(prefs: UserPreferences): Promise<void> {
    // Save to localStorage immediately
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (err) {
      console.warn('Failed saving to localStorage:', err);
    }

    // If Puter signed in, sync to Puter KV
    if (this.isSignedIn() && window.puter?.kv) {
      try {
        await window.puter.kv.set(STORAGE_KEY, JSON.stringify(prefs));
      } catch (err) {
        console.warn('Failed saving to Puter KV:', err);
      }
    }
  }

  // --- AI ROM Assistant ---
  public async askAssistant(prompt: string, context?: string): Promise<string> {
    const fullPrompt = `You are ROM Assistant, an expert technical assistant for DroidROM Hub.
You provide accurate, safety-oriented, real information about Android ROMs, LineageOS builds, Generic System Images (GSI), recovery environments, Treble requirements, checksums, and flashing safety.
Rules:
- Never fabricate firmware versions, checksums, or compatibility promises.
- Architecture matching (e.g. ARM64) alone does NOT guarantee a GSI will boot without vendor interface support.
- Warn users that unlocking bootloaders and flashing partitions wipes data and carries brick risks.
- Keep responses concise, structured, and helpful.

${context ? `Context about current device/build:\n${context}\n` : ''}
User inquiry: ${prompt}`;

    // Claude through Puter.js: Puter runs the model call for the signed-in Puter user, so no
    // Anthropic key ever ships with this static site. The next model is tried only when Puter
    // says the current one does not exist; any other error (sign-in cancelled, usage limit,
    // network) ends the attempt after one call.
    if (this.checkPuterAvailability() && window.puter?.ai?.chat) {
      for (const model of CLAUDE_MODELS) {
        try {
          const res = await window.puter.ai.chat(fullPrompt, { model, normalize: true });
          const text = extractReplyText(res);
          if (text) return text;
          break;
        } catch (puterErr) {
          if (!isModelUnavailableError(puterErr)) {
            console.warn(`Puter Claude model ${model} failed:`, puterErr);
            break;
          }
          console.warn(`Puter does not offer ${model}, trying the next model:`, puterErr);
        }
      }
    }

    // GitHub Pages is static hosting and has no private Express endpoint.
    // Never send prompts to a non-existent /api route or expose an API key
    // in browser code. Claude via Puter is the hosted assistant provider.
    return "ROM Assistant is currently unavailable. Sign in to Puter and try again, or consult the official LineageOS Wiki (wiki.lineageos.org) and the installation guides for verified instructions.";
  }
}

export const puterService = PuterService.getInstance();
