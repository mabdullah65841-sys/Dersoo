'use client';

import { useState } from 'react';
import { aiService } from '../../../../modules/ai/services/ai.service';
import { 
  Sparkles, 
  HelpCircle, 
  Check, 
  X, 
  Loader2, 
  Award, 
  BookOpen, 
  AlertCircle,
  ArrowRight,
  RefreshCw,
  Info
} from 'lucide-react';

export default function AiQuizPage() {
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState('MEDIUM');
  const [numQuestions, setNumQuestions] = useState(3);
  const [loading, setLoading] = useState(false);
  
  // State for generated quiz questions
  const [quizData, setQuizData] = useState<any>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  const handleGenerateQuiz = async () => {
    if (!topic.trim() || loading) return;

    setLoading(true);
    setQuizData(null);
    setSelectedAnswers({});
    setSubmitted(false);
    setScore(null);

    try {
      const res = await aiService.generatePracticeQuiz(topic, level, numQuestions);
      setQuizData(res);
    } catch (e) {
      console.error('Failed to generate practice quiz:', e);
      alert('Operation failed. Please ensure the NestJS backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (submitted) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleSubmitQuiz = () => {
    if (!quizData || submitted) return;

    let correctCount = 0;
    quizData.questions.forEach((q: any) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correctCount++;
      }
    });

    setScore(correctCount);
    setSubmitted(true);
  };

  const handleResetQuiz = () => {
    setQuizData(null);
    setSelectedAnswers({});
    setSubmitted(false);
    setScore(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight font-heading text-brand-primary flex items-center gap-2">
          <Sparkles className="w-8 h-8 text-amber-500 animate-pulse" />
          AI Practice Quiz Generator
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Instantly generate interactive multiple choice practice assessments to measure your topic retention.
        </p>
      </div>

      {!quizData ? (
        /* Configuration Panel */
        <div className="bg-white border border-slate-200 rounded-brand p-6 shadow-xs space-y-6">
          <h3 className="text-base font-black text-slate-900 font-heading border-b border-slate-100 pb-3 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-500" />
            Configure Practice Assessment
          </h3>

          <div className="grid grid-cols-3 gap-6">
            
            <div className="col-span-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">
                Assessment Topic or Subject
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. NextJS App Router Routing, SQL Connection Pools, Python Asyncio..."
                className="w-full bg-slate-50 border border-slate-200 rounded-brand px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-350"
              />
            </div>

            <div className="col-span-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">
                Difficulty Level
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-brand px-3 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
              >
                <option value="EASY">Easy Concepts</option>
                <option value="MEDIUM">Medium / Intermediate</option>
                <option value="HARD">Hard / Advanced Architect</option>
              </select>
            </div>

            <div className="col-span-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">
                Question Count
              </label>
              <select
                value={numQuestions}
                onChange={(e) => setNumQuestions(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-brand px-3 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
              >
                <option value="2">2 Questions</option>
                <option value="3">3 Questions</option>
                <option value="5">5 Questions</option>
              </select>
            </div>

            <div className="col-span-1 flex items-end">
              <button
                onClick={handleGenerateQuiz}
                disabled={loading || !topic.trim()}
                className="w-full h-[38px] bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-brand transition-all flex items-center justify-center gap-2 shadow-sm text-xs font-bold"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing topic...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Practice Quiz
                  </>
                )}
              </button>
            </div>

          </div>

          <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-brand flex items-start gap-3">
            <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-[10.5px] text-amber-800 font-semibold leading-relaxed">
              <strong>Interactive Learning Guard:</strong> These quizzes are dynamically parsed and structured using diagnostic assessment matrices to isolate key weaknesses in student topic comprehension patterns.
            </p>
          </div>
        </div>
      ) : (
        /* Render Generated Quiz Workspace */
        <div className="space-y-6">
          
          {/* Header Score Info */}
          <div className="bg-white border border-slate-200 rounded-brand p-5 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] font-black text-slate-450 uppercase tracking-widest block mb-1">
                Generated Practice Assessment
              </span>
              <h2 className="text-sm font-black text-slate-800 font-heading">
                Subject: <span className="text-indigo-600">"{quizData.topic}"</span> ({quizData.level} difficulty)
              </h2>
            </div>
            
            {submitted && score !== null && (
              <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 px-5 py-2.5 rounded-brand">
                <div className="text-right">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Final Score</span>
                  <span className="text-base font-black text-slate-900">
                    {score} / {quizData.questions.length} ({Math.round((score / quizData.questions.length) * 100)}%)
                  </span>
                </div>
                <div className="w-9 h-9 bg-emerald-50 text-emerald-600 rounded-brand flex items-center justify-center shadow-2xs">
                  <Award className="w-5 h-5" />
                </div>
              </div>
            )}
          </div>

          {/* Question List */}
          <div className="space-y-6">
            {quizData.questions.map((q: any, qIdx: number) => {
              const selectedIdx = selectedAnswers[q.id];
              
              return (
                <div key={q.id} className="bg-white border border-slate-200 rounded-brand p-6 shadow-xs space-y-4">
                  <div className="flex gap-3">
                    <span className="w-6 h-6 rounded-brand bg-slate-100 border border-slate-200 text-slate-600 text-xs font-black flex items-center justify-center shrink-0">
                      {qIdx + 1}
                    </span>
                    <h3 className="text-xs font-bold text-slate-800 leading-relaxed mt-0.5">
                      {q.questionText}
                    </h3>
                  </div>

                  {/* Options */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-9">
                    {q.options.map((opt: string, optIdx: number) => {
                      const isSelected = selectedIdx === optIdx;
                      const isCorrect = q.correctIndex === optIdx;
                      
                      let borderClass = 'border-slate-200 hover:border-slate-350 hover:bg-slate-50/30';
                      let bgClass = 'bg-white';
                      let textClass = 'text-slate-650';

                      if (isSelected) {
                        borderClass = 'border-indigo-500 ring-1 ring-indigo-500';
                        bgClass = 'bg-indigo-50/20';
                        textClass = 'text-indigo-900';
                      }

                      if (submitted) {
                        if (isCorrect) {
                          borderClass = 'border-emerald-500 bg-emerald-50/20 ring-1 ring-emerald-500';
                          textClass = 'text-emerald-900';
                        } else if (isSelected && !isCorrect) {
                          borderClass = 'border-rose-500 bg-rose-50/20 ring-1 ring-rose-500';
                          textClass = 'text-rose-900';
                        } else {
                          borderClass = 'border-slate-150 opacity-60';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleSelectOption(q.id, optIdx)}
                          disabled={submitted}
                          className={`w-full text-left p-4.5 rounded-brand border ${borderClass} ${bgClass} transition-all flex items-start justify-between gap-4 group`}
                        >
                          <span className={`text-xs font-bold ${textClass}`}>{opt}</span>
                          <span className="shrink-0 mt-0.5">
                            {submitted && isCorrect && <Check className="w-4 h-4 text-emerald-600" />}
                            {submitted && isSelected && !isCorrect && <X className="w-4 h-4 text-rose-600" />}
                            {!submitted && (
                              <div className={`w-4.5 h-4.5 rounded-full border border-slate-300 flex items-center justify-center group-hover:border-indigo-400 transition-colors ${
                                isSelected ? 'bg-indigo-600 border-indigo-600' : 'bg-transparent'
                              }`}>
                                {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                              </div>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation feedback panel */}
                  {submitted && (
                    <div className="pl-9 mt-4">
                      <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-brand flex gap-3">
                        <AlertCircle className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-0.5">
                            AI Explanation Ledger
                          </span>
                          <p className="text-[11px] text-slate-600 font-semibold leading-relaxed">
                            {q.explanation}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              );
            })}
          </div>

          {/* Action button bar */}
          <div className="flex justify-between items-center bg-white border border-slate-200 rounded-brand p-4 shadow-xs">
            <button
              onClick={handleResetQuiz}
              className="px-4.5 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800 text-xs font-bold rounded-brand transition-all flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Configure New Assessment
            </button>

            {!submitted ? (
              <button
                onClick={handleSubmitQuiz}
                disabled={Object.keys(selectedAnswers).length < quizData.questions.length}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-brand shadow-sm text-xs font-bold transition-all flex items-center gap-1.5"
              >
                Submit Answers
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={handleGenerateQuiz}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-brand shadow-sm text-xs font-bold transition-all flex items-center gap-1.5 animate-pulse"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry Similar Topic
              </button>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
