'use client';

import { useState, useEffect, useRef } from 'react';
import { aiService } from '../../../../modules/ai/services/ai.service';
import { coursesService } from '../../../../modules/courses/services/courses.service';
import { 
  Sparkles, 
  Send, 
  Bot, 
  User as UserIcon, 
  Loader2, 
  Code, 
  BookOpen, 
  Terminal, 
  CornerDownLeft,
  Lightbulb,
  Zap
} from 'lucide-react';

export default function AiTutorPage() {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    {
      role: 'assistant',
      content: `### 🎓 Welcome to DERSOO Antigravity AI Workspace!

I am your cognitive study assistant, optimized to help you master your curriculum. 

Here is how you can use this workspace:
*   **Paste your code/errors** and ask for strict, defensive engineering refactors.
*   **Request practice quiz prep** on any topic.
*   **Deep-dive into structural designs** like APIs, databases, or state engines.

How can I accelerate your learning journey today?`
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadCourses = async () => {
    try {
      const res = await coursesService.getMyEnrollments();
      const list = Array.isArray(res) ? res : [];
      setCourses(list);
    } catch (e) {
      console.error('Failed to load courses for AI Tutor:', e);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputText.trim();
    if (!query || loading) return;

    if (!textToSend) setInputText('');

    const newMessages = [...messages, { role: 'user', content: query } as const];
    setMessages(newMessages);
    setLoading(true);

    try {
      const response = await aiService.chatWithTutor(
        query,
        selectedCourseId || undefined,
        messages.filter(m => m.role !== 'assistant') // keep history clean
      );

      setMessages(prev => [...prev, { role: 'assistant', content: response.message }]);
    } catch (e: any) {
      console.error('AI chat failed:', e);
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: `⚠️ **Operational failure:** I encountered an error attempting to process your request. Please ensure the local NestJS server is running on port 4000.`
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const loadSuggestion = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  // Basic custom markdown-to-HTML parser to support clean rendering of bullet points, bold text, and code
  const formatMarkdown = (text: string) => {
    if (!text) return '';
    return text.split('\n').map((line, idx) => {
      let content = line;

      // Header h3
      if (content.startsWith('### ')) {
        return (
          <h3 key={idx} className="text-sm font-black text-slate-900 mt-4 mb-2 flex items-center gap-1.5 font-heading">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            {content.replace('### ', '')}
          </h3>
        );
      }
      // Header h4
      if (content.startsWith('#### ')) {
        return (
          <h4 key={idx} className="text-xs font-bold text-slate-800 mt-3 mb-1 uppercase tracking-wider">
            {content.replace('#### ', '')}
          </h4>
        );
      }
      // Bullet points
      if (content.trim().startsWith('* ')) {
        return (
          <li key={idx} className="text-xs text-slate-650 ml-4 list-disc mt-1 font-semibold leading-relaxed">
            {content.trim().replace('* ', '')}
          </li>
        );
      }
      // Numbered items
      if (/^\d+\.\s/.test(content.trim())) {
        return (
          <li key={idx} className="text-xs text-slate-650 ml-4 list-decimal mt-1 font-semibold leading-relaxed">
            {content.trim().replace(/^\d+\.\s/, '')}
          </li>
        );
      }
      // Code blocks start/end
      if (content.startsWith('```')) {
        if (content.length > 3) {
          return (
            <div key={idx} className="bg-slate-900 text-slate-200 px-4.5 py-1.5 rounded-t-brand font-bold text-[10px] text-slate-450 uppercase flex items-center justify-between border-b border-slate-800 mt-3.5">
              <span className="flex items-center gap-1.5">
                <Terminal className="w-3 h-3 text-indigo-400" />
                {content.replace('```', '')} Compiler
              </span>
              <span className="text-[9px] font-black text-emerald-500 tracking-wider">Production Mode</span>
            </div>
          );
        }
        return <div key={idx} className="h-2.5 bg-slate-900 rounded-b-brand mb-3.5 border-t border-slate-900" />;
      }
      // Inside code block check (simplistic layout formatting)
      if (line.startsWith('//') || line.includes('class ') || line.includes('interface ') || line.includes('public ')) {
        return (
          <div key={idx} className="bg-slate-900 text-indigo-200 px-4 py-0.5 font-mono text-[11px] leading-5 whitespace-pre">
            {content}
          </div>
        );
      }

      // Bold tag replacement
      const boldRegex = /\*\*(.*?)\*\*/g;
      if (boldRegex.test(content)) {
        const parts = content.split(boldRegex);
        return (
          <p key={idx} className="text-xs text-slate-650 mt-1.5 font-semibold leading-relaxed">
            {parts.map((p, i) => i % 2 === 1 ? <strong key={i} className="text-slate-900 font-extrabold">{p}</strong> : p)}
          </p>
        );
      }

      // Normal text fallback
      return content.trim() ? (
        <p key={idx} className="text-xs text-slate-650 mt-1.5 font-semibold leading-relaxed">
          {content}
        </p>
      ) : <div key={idx} className="h-2" />;
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight font-heading text-brand-primary flex items-center gap-2">
          <Bot className="w-8 h-8 text-indigo-600 animate-pulse" />
          AI Tutor Assistant Workspace
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Interact with a dedicated academic AI assistant contextually trained on your selected courses.
        </p>
      </div>

      <div className="grid grid-cols-4 gap-6 h-[72vh] items-stretch">
        
        {/* Course Context Picker Panel */}
        <div className="col-span-1 bg-white border border-slate-200 rounded-brand p-5 shadow-xs flex flex-col justify-between">
          <div className="space-y-5">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">
                Active Learning Context
              </label>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200/80 rounded-brand px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
              >
                <option value="">Global General Workspace</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.courseId}>
                    🎓 {c.course?.title || 'Enrolled Course'}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-100">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                Suggested Actions
              </span>
              
              <button 
                onClick={() => loadSuggestion('Explain the core differences between PUT and PATCH APIs')}
                className="w-full text-left p-3 rounded-brand border border-slate-100 bg-slate-50/50 hover:bg-slate-100 hover:border-slate-200 transition-all flex items-start gap-2.5 group"
              >
                <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span className="text-[10.5px] font-bold text-slate-600 leading-normal group-hover:text-slate-800">
                  Explain API differences (PUT vs PATCH)
                </span>
              </button>

              <button 
                onClick={() => loadSuggestion('Help me design a strict validator schema using class-validator DTOs')}
                className="w-full text-left p-3 rounded-brand border border-slate-100 bg-slate-50/50 hover:bg-slate-100 hover:border-slate-200 transition-all flex items-start gap-2.5 group"
              >
                <Code className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span className="text-[10.5px] font-bold text-slate-600 leading-normal group-hover:text-slate-800">
                  Write class-validator schemas
                </span>
              </button>

              <button 
                onClick={() => loadSuggestion('Why do we need key attributes in React listing items?')}
                className="w-full text-left p-3 rounded-brand border border-slate-100 bg-slate-50/50 hover:bg-slate-100 hover:border-slate-200 transition-all flex items-start gap-2.5 group"
              >
                <BookOpen className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span className="text-[10.5px] font-bold text-slate-600 leading-normal group-hover:text-slate-800">
                  Explain React listing keys
                </span>
              </button>
            </div>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-150 rounded-brand text-[10px] text-slate-400 font-semibold space-y-2.5">
            <div className="flex items-center gap-1.5 text-slate-600 font-black uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 text-indigo-500" />
              Cognitive Ledger Specs
            </div>
            <p>Your interactive prompt payloads are securely parsed dynamically to optimize student comprehension ratios.</p>
          </div>
        </div>

        {/* Chat Feed Panel */}
        <div className="col-span-3 bg-white border border-slate-200 rounded-brand shadow-xs flex flex-col overflow-hidden">
          
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-150 flex items-center justify-between bg-slate-50/60">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-black text-slate-800 uppercase tracking-widest">
                {selectedCourseId ? 'Contextual Course Assistant Loaded' : 'Global Study Assistant Mode'}
              </span>
            </div>
            <span className="text-[9.5px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded tracking-wide">
              GPT-4 / GEMINI OMNI ACTIVE
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/20">
            {messages.map((m, idx) => (
              <div 
                key={idx} 
                className={`flex gap-4 max-w-4xl ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.role === 'assistant' && (
                  <div className="w-9 h-9 rounded-brand bg-indigo-550 text-white shrink-0 flex items-center justify-center shadow-sm">
                    <Bot className="w-5 h-5" />
                  </div>
                )}
                
                <div className={`p-5 rounded-brand border ${
                  m.role === 'user' 
                    ? 'bg-slate-900 border-slate-950 text-white shadow-xs max-w-md' 
                    : 'bg-white border-slate-150 shadow-2xs'
                }`}>
                  {m.role === 'user' ? (
                    <p className="text-xs font-bold leading-relaxed whitespace-pre-wrap">{m.content}</p>
                  ) : (
                    <div className="space-y-1.5 prose max-w-none">
                      {formatMarkdown(m.content)}
                    </div>
                  )}
                </div>

                {m.role === 'user' && (
                  <div className="w-9 h-9 rounded-brand bg-slate-100 border border-slate-200 text-slate-600 shrink-0 flex items-center justify-center">
                    <UserIcon className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-4 items-center">
                <div className="w-9 h-9 rounded-brand bg-indigo-550 text-white shrink-0 flex items-center justify-center shadow-sm animate-pulse">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="bg-white border border-slate-150 p-5 rounded-brand shadow-2xs flex items-center gap-3">
                  <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
                  <span className="text-xs font-bold text-slate-500">Formulating cognitive explanation...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <div className="p-4 border-t border-slate-150 bg-white">
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex gap-3 items-center border border-slate-200 rounded-brand p-2 focus-within:ring-1 focus-within:ring-indigo-500 transition-all bg-slate-50"
            >
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Ask me a question or paste some code here..."
                className="flex-1 resize-none bg-transparent focus:outline-none text-xs font-semibold text-slate-700 min-h-[36px] max-h-[120px] px-2 py-1 leading-relaxed"
              />
              <button
                type="submit"
                disabled={loading || !inputText.trim()}
                className="h-9 px-4.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-brand transition-all flex items-center gap-1.5 shadow-sm text-xs font-bold shrink-0"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                Send
                <CornerDownLeft className="w-3 h-3 text-indigo-300 opacity-60 hidden md:block" />
              </button>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
}
