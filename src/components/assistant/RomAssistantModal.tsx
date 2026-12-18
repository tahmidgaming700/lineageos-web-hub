import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  X,
  Send,
  Sparkles,
  ShieldAlert,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';
import { puterService, ASSISTANT_PROVIDER_LABEL } from '../../lib/puter';

interface Message {
  role: 'assistant' | 'user';
  text: string;
}

interface RomAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeDeviceCodename?: string;
}

export const RomAssistantModal: React.FC<RomAssistantModalProps> = ({
  isOpen,
  onClose,
  activeDeviceCodename,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: `Hello! I'm ROM Assistant for DroidROM Hub. I can help explain partition structures, GSI variant codes (like arm64_bgN), fastbootd instructions, checksum verification, or troubleshooting steps. How can I help you today?`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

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
      const context = activeDeviceCodename
        ? `Currently viewed device: ${activeDeviceCodename}`
        : undefined;
      const reply = await puterService.askAssistant(textToSend, context);
      setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Unable to reach the assistant right now. Please check your network connection or consult the official LineageOS Wiki.',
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
      className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/25 dark:bg-black/55 p-0 sm:p-4 motion-safe:animate-[glass-fade_0.2s_ease-out]"
      onClick={onClose}
    >
      <div
        className="glass-strong w-full sm:max-w-md h-full sm:h-[90vh] rounded-none sm:rounded-[1.75rem] flex flex-col overflow-hidden text-slate-900 dark:text-slate-100 motion-safe:animate-[glass-slide-in_0.4s_cubic-bezier(0.22,1.2,0.36,1)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-glass">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[0.875rem] bg-linear-to-b from-teal-500 to-teal-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_6px_14px_-6px_rgba(13,148,136,0.7)] flex items-center justify-center text-white">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-bold flex items-center gap-1.5">
                <span>ROM Assistant</span>
                <span className="glass-chip px-1.5 py-px text-[10px] font-mono font-medium bg-teal-500/10 dark:bg-teal-400/10 border-teal-600/20 dark:border-teal-300/20 text-teal-800 dark:text-teal-200">
                  Claude
                </span>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-[#a1a8b3]">
                {activeDeviceCodename ? `Device context: ${activeDeviceCodename}` : 'Android firmware guidance'}
              </div>
              <div className="text-[10px] text-slate-600 dark:text-[#a1a8b3]">{ASSISTANT_PROVIDER_LABEL}</div>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close assistant"
            className="glass-btn p-2 text-slate-600 dark:text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Messages scroll area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] p-3.5 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-teal-700 dark:bg-teal-400/20 text-white dark:text-teal-50 rounded-tr-md border border-white/20 dark:border-teal-300/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_6px_16px_-8px_rgba(13,148,136,0.6)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                    : 'glass-inset text-slate-800 dark:text-slate-200 rounded-tl-md'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="glass-inset p-3.5 rounded-2xl rounded-tl-md text-slate-600 dark:text-[#a1a8b3] flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-teal-600 dark:bg-teal-400 motion-safe:animate-ping" />
                <span>Consulting firmware documentation...</span>
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Quick Suggestion Pills */}
        <div className="px-3 pr-10 py-2.5 border-t border-glass overflow-x-auto flex gap-1.5 text-[11px] scroll-fade-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[
            'What does arm64_bgN mean?',
            'How to flash GSI with fastbootd?',
            'Why verify SHA-256 before flashing?',
          ].map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSend(prompt)}
              className="glass-chip px-3 py-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:border-teal-600/40 dark:hover:border-teal-300/40 hover:text-teal-800 dark:hover:text-teal-200 whitespace-nowrap cursor-pointer transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input box */}
        <div className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-glass flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about ROMs, GSIs, or flashing..."
            className="glass-input flex-1 min-w-0 px-4 py-2.5 rounded-full text-xs"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            className="glass-btn-primary p-2.5"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
