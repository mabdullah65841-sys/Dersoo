'use client';

import { useState } from 'react';
import { aiService } from '../../../../modules/ai/services/ai.service';
import { 
  Sparkles, 
  Map, 
  CheckCircle, 
  Loader2, 
  ArrowRight, 
  Calendar, 
  Zap, 
  ShieldCheck,
  TrendingUp,
  Circle,
  Search
} from 'lucide-react';
import Link from 'next/link';

export default function LearningPathsPage() {
  const [career, setCareer] = useState('');
  const [level, setLevel] = useState('BEGINNER');
  const [loading, setLoading] = useState(false);
  const [pathData, setPathData] = useState<any>(null);

  const handleGeneratePath = async () => {
    if (!career.trim() || loading) return;

    setLoading(true);
    setPathData(null);

    try {
      const res = await aiService.generateLearningPath(career, level);
      setPathData(res);
    } catch (e) {
      console.error('Failed to generate career learning pathway:', e);
      alert('Operation failed. Please ensure the NestJS backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight font-heading text-brand-primary flex items-center gap-2">
          <Map className="w-8 h-8 text-indigo-600 animate-pulse" />
          AI Smart Learning Path Architect
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Input your dream career role, and our AI model will map out a production-grade development syllabus showing what topics and skills to master.
        </p>
      </div>

      {!pathData ? (
        /* Form configuration panel */
        <div className="bg-white border border-slate-200 rounded-brand p-6 shadow-xs space-y-6">
          <h3 className="text-base font-black text-slate-900 font-heading border-b border-slate-100 pb-3 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            Architect Career Pathways
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            
            <div className="md:col-span-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">
                Target Professional Goal / Job Role
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={career}
                  onChange={(e) => setCareer(e.target.value)}
                  placeholder="e.g. Generative AI Specialist, Senior DevOps Engineer..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-brand pl-10 pr-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-350"
                />
              </div>
            </div>

            <div className="md:col-span-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">
                Your Skill Base
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-brand px-3 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
              >
                <option value="BEGINNER">Absolute Beginner</option>
                <option value="INTERMEDIATE">Intermediate Engineer</option>
                <option value="ADVANCED">Advanced Practitioner</option>
              </select>
            </div>

            <div className="md:col-span-1">
              <button
                onClick={handleGeneratePath}
                disabled={loading || !career.trim()}
                className="w-full h-[38px] bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-brand transition-all flex items-center justify-center gap-2 shadow-sm text-xs font-bold"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Architecting Path...
                  </>
                ) : (
                  <>
                    <Map className="w-4 h-4" />
                    Build Custom Syllabus
                  </>
                )}
              </button>
            </div>

          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-brand grid grid-cols-3 gap-6">
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0 mt-0.5 shadow-2xs">
                <Zap className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[10px] font-black text-slate-800 uppercase tracking-wide block mb-0.5">Skill Mapping</span>
                <p className="text-[9.5px] text-slate-400 font-semibold leading-relaxed">Isolate missing nodes in core architectures.</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-9 h-9 rounded bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 mt-0.5 shadow-2xs">
                <Calendar className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[10px] font-black text-slate-800 uppercase tracking-wide block mb-0.5">Estimated Duration</span>
                <p className="text-[9.5px] text-slate-400 font-semibold leading-relaxed">Study schedules calibrated to optimize focus times.</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-9 h-9 rounded bg-amber-50 flex items-center justify-center text-amber-600 shrink-0 mt-0.5 shadow-2xs">
                <ShieldCheck className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[10px] font-black text-slate-800 uppercase tracking-wide block mb-0.5">Confidence Metrics</span>
                <p className="text-[9.5px] text-slate-400 font-semibold leading-relaxed">Algorithms validated against job market requirements.</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Render Visual Map Output */
        <div className="space-y-6">
          
          {/* Header Specs Card */}
          <div className="bg-white border border-slate-200 rounded-brand p-6 shadow-xs flex justify-between items-center bg-slate-50/20">
            <div className="space-y-1">
              <span className="text-[9.5px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wider">
                PERSONALIZED CURRICULUM SYLLABUS
              </span>
              <h2 className="text-base font-black text-slate-800 font-heading">
                Pathway target: <span className="text-indigo-600">"{pathData.careerPath}"</span>
              </h2>
            </div>
            
            <div className="flex items-center gap-6 divide-x divide-slate-150">
              <div className="text-right pl-4">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Est. Time</span>
                <span className="text-xs font-black text-slate-800">{pathData.estimatedCompletionTime}</span>
              </div>
              <div className="text-right pl-4">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Market Match</span>
                <span className="text-xs font-black text-emerald-600">{Math.round(pathData.confidenceScore * 100)}% Match</span>
              </div>
            </div>
          </div>

          {/* Visual Step-by-Step Curriculum Timeline */}
          <div className="relative pl-8 space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            {pathData.curriculum.map((stage: any, sIdx: number) => (
              <div key={stage.id} className="relative space-y-4">
                
                {/* Timeline Connector Indicator Dot */}
                <div className="absolute -left-[35px] top-1.5 w-6 h-6 rounded-full bg-white border-2 border-indigo-500 flex items-center justify-center shadow-xs">
                  <CheckCircle className="w-3.5 h-3.5 text-indigo-600" />
                </div>

                <div className="bg-white border border-slate-200 rounded-brand p-6 shadow-xs">
                  
                  {/* Title & Phase */}
                  <div className="flex justify-between items-start gap-4 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">
                        Module {sIdx + 1} ({stage.duration})
                      </span>
                      <h3 className="text-xs font-black text-slate-800 font-heading flex items-center gap-1.5">
                        {stage.title}
                      </h3>
                    </div>
                  </div>

                  {/* Skills to master grid */}
                  <div className="mt-4">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">
                      Target Skills Mastered
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {stage.skills.map((skill: string, sIdx2: number) => (
                        <span 
                          key={sIdx2} 
                          className="px-2.5 py-1 bg-slate-50 border border-slate-150 rounded text-[9.5px] font-black text-slate-600 uppercase tracking-wide"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Detailed Study topics */}
                  <div className="mt-5 space-y-3">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                      Phase Study Agenda
                    </span>
                    <div className="space-y-2">
                      {stage.topics.map((topic: string, tIdx: number) => (
                        <div key={tIdx} className="flex gap-2.5 items-start pl-1">
                          <Circle className="w-3 h-3 text-indigo-500 shrink-0 mt-1 fill-indigo-500/20" />
                          <p className="text-xs text-slate-650 font-semibold leading-relaxed">
                            {topic}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </div>
            ))}
          </div>

          {/* Action Bar */}
          <div className="flex justify-between items-center bg-white border border-slate-200 rounded-brand p-4 shadow-xs">
            <button
              onClick={() => setPathData(null)}
              className="px-4.5 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800 text-xs font-bold rounded-brand transition-all flex items-center gap-1.5 font-heading"
            >
              Configure New Pathway
            </button>

            <Link
              href="/student/marketplace"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-brand shadow-sm text-xs font-bold transition-all flex items-center gap-1.5"
            >
              Browse Recommended Courses
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>
      )}

    </div>
  );
}
