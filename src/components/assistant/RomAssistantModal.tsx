import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  X,
  Send,
  Sparkles,
  ShieldAlert,
  Smartphone,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { askAssistant, assistantSource, ASSISTANT_PROVIDER_LABEL, AssistantLink, AssistantSource } from '../../lib/assistant';
import { AppSection } from '../../types';
import { useModalDialog } from '../../lib/useModalDialog';

interface Message {
  role: 'assistant' | 'user';
  text: string;
  links?: AssistantLink[];
  source?: AssistantSource;
}

interface RomAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeDeviceCodename?: string;
  /** Opens a view of the site from a link in an answer. */
  onNavigate?: (section: AppSection, meta?: AssistantLink['meta']) => void;
}

const SOURCE = assistantSource();

const GREETING =
  SOURCE === 'server'
    ? "Hello! I'm ROM Assistant, answering with Claude on this self-hosted server. Ask about GSI variant codes (like arm64_bgN), fastbootd, checksum verification, recoveries or troubleshooting."
    : "Hello! I'm the built-in ROM helper. I'm not AI: I answer from this site's own guides and data, offline, and link you to the right page. Ask about flashing a GSI, GSI variant codes (like arm64_bgN), unlocking, recoveries, checksums or boot loops.";

export const RomAssistantModal: React.FC<RomAssistantModalProps> = ({
  isOpen,
  onClose,
  activeDeviceCodename,
  onNavigate,
}) => {
  const [messages, setMessages] = useState<Message[]>([{ role: 'assistant', text: GREETING, source: SOURCE }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // Esc closes, focus moves to the message field, Tab stays in the sheet, focus returns to the launcher.
  useModalDialog(isOpen, sheetRef, onClose, inputRef);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = { role: 'user', text: textToSend };
    setMessages((prev) => [...prev, userMsg]);
    if (!customPrompt) setInput('');
    setLoading(true);

    try {
      const reply = await askAssistant(textToSend, { deviceCodename: activeDeviceCodename });
      setMessages((prev) => [...prev, { role: 'assistant', text: reply.text, links: reply.links, source: reply.source }]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Something went wrong while answering. Please try again, or open the Installation Guides and the official LineageOS Wiki.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ROM Technical Assistant"
      className="m3-scrim fixed inset-0 z-50 flex items-stretch justify-end motion-safe:animate-m3-fade-in"
      onClick={onClose}
    >
      {/* M3 modal side sheet from sm up; full-screen dialog on phones */}
      <div
        ref={sheetRef}
        className="m3-side-sheet w-full sm:max-w-[26rem] h-full rounded-none sm:rounded-l-shape-lg max-sm:bg-surface max-sm:shadow-none flex flex-col overflow-hidden motion-safe:max-sm:animate-m3-slide-up motion-safe:sm:animate-m3-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-3 pl-5 pr-3 pt-4 pb-3 sm:pt-5">
          <div className="w-12 h-12 m3-shape-cookie bg-primary-container text-on-primary-container flex items-center justify-center shrink-0" aria-hidden="true">
            <Bot className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="type-title-lg text-on-surface">ROM Assistant</h2>
              <span className={`m3-tag font-mono ${SOURCE === 'server' ? 'm3-tag-tertiary' : 'm3-tag-secondary'}`}>
                {SOURCE === 'server' ? 'Claude' : 'Offline'}
              </span>
            </div>
            <div className="type-body-sm text-on-surface-variant truncate">
              {activeDeviceCodename ? `Device context: ${activeDeviceCodename}` : 'Android firmware guidance'}
            </div>
            <div className="type-body-sm text-on-surface-variant truncate">{ASSISTANT_PROVIDER_LABEL}</div>
          </div>

          <button onClick={onClose} aria-label="Close assistant" className="m3-icon-btn self-start">
            <X />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 type-body-md">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] px-4 py-3 ${
                  m.role === 'user'
                    ? 'bg-primary text-on-primary rounded-[20px] rounded-br-shape-xs'
                    : 'bg-surface-container-high text-on-surface rounded-[20px] rounded-tl-shape-xs'
                }`}
              >
                <div className="whitespace-pre-wrap">{m.text}</div>
                {m.role === 'assistant' && m.links && m.links.length > 0 && onNavigate && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {m.links.map((l) => (
                      <button
                        key={l.label}
                        onClick={() => {
                          onNavigate(l.section, l.meta);
                          onClose();
                        }}
                        className="m3-chip bg-surface-container-low"
                      >
                        <span>{l.label}</span>
                        <ArrowRight className="text-primary" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                )}
                {m.role === 'assistant' && idx > 0 && m.source === 'offline' && (
                  <div className="mt-2 type-body-sm text-on-surface-variant">
                    Built-in offline helper · from this site's guides and data, not AI
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div role="status" className="bg-surface-container-high text-on-surface-variant rounded-[20px] rounded-tl-shape-xs px-4 py-3 flex flex-col gap-2">
                <span>{SOURCE === 'server' ? 'Asking the assistant…' : 'Looking it up…'}</span>
                <div className="m3-progress-wavy w-28" aria-hidden="true" />
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Suggestion chips */}
        <div className="px-4 py-2 flex flex-wrap gap-2">
          {[
            'What does arm64_bgN mean?',
            'How to flash GSI with fastbootd?',
            'Why verify SHA-256 before flashing?',
          ].map((prompt) => (
            <button key={prompt} onClick={() => handleSend(prompt)} className="m3-chip">
              <Sparkles aria-hidden="true" />
              {prompt}
            </button>
          ))}
        </div>

        {/* Composer */}
        <div className="px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about ROMs, GSIs, or flashing..."
            aria-label="Message"
            className="m3-field-search flex-1 min-w-0"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            aria-label="Send"
            className="m3-icon-btn-filled [--m3-btn-h:48px] [--m3-btn-r:24px]"
          >
            <Send />
          </button>
        </div>
      </div>
    </div>
  );
};
