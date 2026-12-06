import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, X, Send, Volume2, VolumeX, Bot, Cpu } from 'lucide-react';
import { useLearning } from '../../context/LearningContext';
import { askHumanverseTutor } from '../../services/aiTutorService';
import { speakText, stopSpeaking } from '../../services/speechService';

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source?: 'gemini' | 'knowledge-base';
  relatedStructureIds?: string[];
}

const SUGGESTED_QUESTIONS = [
  'How does the heart pump blood?',
  'Compare arteries and veins',
  'Explain the femur and why it is so strong',
  'What does the hippocampus do in the brain?',
  'Give me a quick anatomy quiz',
];

const renderFormattedText = (text: string) => {
  return text.split('\n').map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
    return (
      <div key={lineIdx} className={line.trim() === '' ? 'h-2' : undefined}>
        {parts.map((part, idx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={idx} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
          }
          if (part.startsWith('*') && part.endsWith('*')) {
            return <em key={idx} className="italic text-cyan-200/90">{part.slice(1, -1)}</em>;
          }
          if (part.startsWith('`') && part.endsWith('`')) {
            return <code key={idx} className="rounded bg-slate-800 px-1 py-0.5 text-[11px] text-cyan-300">{part.slice(1, -1)}</code>;
          }
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        })}
      </div>
    );
  });
};

export const AITutorDrawer: React.FC = () => {
  const { isTutorOpen, setTutorOpen, mode, tutorContext } = useLearning();
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Welcome to **HUMANVERSE AI**! Ask me to explain any organ, compare body systems, simplify scientific terms, or quiz your knowledge. I adapt automatically to **School** or **College** mode.',
      source: 'knowledge-base',
    },
  ]);

  if (!isTutorOpen) return null;

  const sendPrompt = async (promptText: string) => {
    const q = promptText.trim();
    if (!q || loading) return;
    setInput('');
    const userMsg: ChatMsg = { id: `u-${Date.now()}`, role: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    const res = await askHumanverseTutor(q, mode, tutorContext);
    setLoading(false);
    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: res.reply,
        source: res.source,
        relatedStructureIds: res.relatedStructureIds,
      },
    ]);
  };

  const toggleSpeak = (msg: ChatMsg) => {
    if (speakingId === msg.id) {
      stopSpeaking();
      setSpeakingId(null);
    } else {
      speakText(msg.text);
      setSpeakingId(msg.id);
    }
  };

  return (
    <div className="no-print fixed inset-y-0 right-0 z-50 w-full max-w-md border-l border-cyan-500/30 bg-lab-950/95 backdrop-blur-2xl shadow-2xl flex flex-col">
      <div className="flex items-center justify-between border-b border-cyan-500/20 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/25 to-purple-500/30 border border-cyan-400/40">
            <Bot className="h-4 w-4 text-cyan-300" />
          </div>
          <div>
            <div className="font-display text-sm font-bold text-white flex items-center gap-1.5">
              HUMANVERSE AI
              <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] font-mono text-cyan-300 uppercase">
                {mode}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 truncate max-w-[230px]">
              Context: {tutorContext}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            setTutorOpen(false);
          }}
          className="rounded-lg p-1.5 text-slate-400 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`rounded-2xl p-3 text-xs leading-relaxed ${
              m.role === 'user'
                ? 'ml-8 bg-blue-600/25 border border-blue-400/30 text-slate-100'
                : 'mr-4 bg-slate-900/90 border border-cyan-500/20 text-slate-200'
            }`}
          >
            <div className="space-y-0.5">{renderFormattedText(m.text)}</div>
            {m.role === 'assistant' && (
              <div className="mt-2 pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-mono text-slate-400">
                  <Cpu className="h-3 w-3 text-cyan-400" />
                  {m.source === 'gemini' ? 'Gemini Server API' : 'Verified OpenStax/NIH Base'}
                </span>
                <div className="flex items-center gap-2">
                  {m.relatedStructureIds?.map((sid) => (
                    <button
                      key={sid}
                      type="button"
                      onClick={() => {
                        setTutorOpen(false);
                        navigate(`/explorer?structure=${sid}`);
                      }}
                      className="rounded bg-cyan-500/15 px-2 py-0.5 text-[10px] text-cyan-300 hover:bg-cyan-500/25"
                    >
                      View in 3D →
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => toggleSpeak(m)}
                    className="rounded p-1 text-slate-400 hover:text-cyan-300"
                    title="Read Aloud (TTS)"
                  >
                    {speakingId === m.id ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="mr-8 rounded-2xl bg-slate-900/80 border border-cyan-500/20 p-3 text-xs text-cyan-300 flex items-center gap-2">
            <Sparkles className="h-4 w-4 animate-spin" /> Synthesizing anatomical explanation...
          </div>
        )}
      </div>

      <div className="border-t border-cyan-500/20 p-3 space-y-2.5 bg-lab-900/70">
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendPrompt(q)}
              className="rounded-lg bg-slate-800/90 border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200 transition text-left"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about human anatomy..."
            className="flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 p-2 text-white disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
        <p className="text-[10px] text-slate-500">
          Educational tool only — does not diagnose conditions or provide medical treatment advice.
        </p>
      </div>
    </div>
  );
};
