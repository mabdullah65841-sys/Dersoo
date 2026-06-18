'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '../../../../store/auth';
import { 
  User, 
  Video, 
  PlusCircle, 
  Trash2, 
  Globe, 
  MapPin, 
  FolderGit, 
  Award, 
  BookOpen, 
  Briefcase, 
  Clock, 
  Eye, 
  Save, 
  Sparkles, 
  Loader2, 
  DollarSign, 
  CheckCircle2, 
  Percent, 
  Link as LinkIcon 
} from 'lucide-react';
import PremiumCard from '../../../../components/ui/PremiumCard';
import Badge from '../../../../components/ui/Badge';
import MediaUpload from '../../../../components/ui/MediaUpload';

interface TutorProfile {
  headline: string;
  bio: string;
  hourlyRate: string;
  skills: string[];
  languages: string[];
  experience: string;
  certifications: string[];
  videoUrl: string;
  portfolio: string[];
  socialLinks: {
    github: string;
    linkedin: string;
    website: string;
  };
}

export default function TutorProfilePage() {
  const { accessToken, user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [generatingAiBio, setGeneratingAiBio] = useState(false);

  // Profile data state
  const [profile, setProfile] = useState<TutorProfile>({
    headline: 'Senior Full-Stack Engineer & Next.js Core Instructor',
    bio: 'I am a software engineer with over 8 years of experience building modern web architectures. I specialize in teaching React, TypeScript, Node.js, and advanced PostgreSQL query optimizations. My goal is to help student programmers transcend standard bootcamp templates and master production-grade SaaS design principles.',
    hourlyRate: '45',
    skills: ['Next.js', 'React', 'TypeScript', 'Node.js', 'PostgreSQL', 'System Architecture'],
    languages: ['English (Fluent)', 'Urdu (Native)'],
    experience: '8+ Years as Lead Engineer at global SaaS startups & corporate technical mentor.',
    certifications: [
      'AWS Certified Solutions Architect',
      'Next.js Advanced Developer Certification'
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    portfolio: [
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=300&h=200',
      'https://images.unsplash.com/photo-1542744094-3a31f103e35f?auto=format&fit=crop&w=300&h=200',
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=300&h=200'
    ],
    socialLinks: {
      github: 'https://github.com',
      linkedin: 'https://linkedin.com',
      website: 'https://dersoo.com'
    }
  });

  // Dynamic values for list inputs
  const [newSkill, setNewSkill] = useState('');
  const [newLang, setNewLang] = useState('');
  const [newCert, setNewCert] = useState('');
  const [newPortfolio, setNewPortfolio] = useState('');

  // Fetch tutor profile data
  useEffect(() => {
    const loadProfile = async () => {
      if (!accessToken) return;
      setLoading(true);
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/tutors/profile/me`, {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        });
        const result = await response.json();
        if (response.ok && result.success && result.data) {
          const d = result.data;
          setProfile({
            headline: d.headline || '',
            bio: d.bio || '',
            hourlyRate: d.hourlyRate ? d.hourlyRate.toString() : '35',
            skills: d.skills ? d.skills.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
            languages: d.languages ? d.languages.split(',').map((l: string) => l.trim()).filter(Boolean) : ['English'],
            experience: d.experience || '',
            certifications: d.certifications ? d.certifications.split(',').map((c: string) => c.trim()).filter(Boolean) : [],
            videoUrl: d.videoUrl || '',
            portfolio: d.portfolio ? d.portfolio.split(',').map((p: string) => p.trim()).filter(Boolean) : [],
            socialLinks: {
              github: 'https://github.com',
              linkedin: 'https://linkedin.com',
              website: 'https://dersoo.com'
            }
          });
        }
      } catch (e) {
        console.error('Error fetching tutor profile:', e);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [accessToken]);

  // Calculate Profile Completion Percentage
  const getCompletionStats = () => {
    let score = 0;
    const items = [
      { name: 'Professional Headline', weight: 15, met: !!profile.headline },
      { name: 'Introduction Bio', weight: 20, met: profile.bio.length > 50 },
      { name: 'Hourly Pricing Rate', weight: 10, met: !!profile.hourlyRate },
      { name: 'Core Skill Tags (>= 3)', weight: 15, met: profile.skills.length >= 3 },
      { name: 'Intro Video Link', weight: 15, met: !!profile.videoUrl },
      { name: 'Certifications', weight: 10, met: profile.certifications.length > 0 },
      { name: 'Portfolio Gallery', weight: 15, met: profile.portfolio.length > 0 }
    ];

    const completed = items.filter(i => i.met);
    score = completed.reduce((acc, curr) => acc + curr.weight, 0);

    return { score, items };
  };

  const { score, items } = getCompletionStats();

  const handleSaveProfile = async () => {
    if (!accessToken) return;
    setSaving(true);
    setSaveSuccess(false);

    try {
      const payload = {
        headline: profile.headline,
        hourlyRate: parseFloat(profile.hourlyRate) || 0,
        skills: profile.skills.join(', '),
        languages: profile.languages.join(', '),
        bio: profile.bio,
        experience: profile.experience,
        certifications: profile.certifications.join(', '),
        videoUrl: profile.videoUrl,
        portfolio: profile.portfolio.join(', '),
      };

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/tutors/profile/me`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (response.ok && result.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        alert(result.message || 'Error occurred while saving profile.');
      }
    } catch (err: any) {
      alert(err.message || 'Network error saving profile data.');
    } finally {
      setSaving(false);
    }
  };

  // AI Assistant Bio Generator
  const generateAiBio = () => {
    setGeneratingAiBio(true);
    setTimeout(() => {
      const templates = [
        `Distinguished tutor and seasoned developer specialized in ${profile.skills.slice(0, 3).join(', ') || 'modern programming stacks'}. With ${profile.experience || 'extensive technical training credentials'}, I help learners craft beautiful web architectures, structure highly responsive database models, and write clean, maintainable software.`,
        `Passionate computer scientist and technical educator. I focus heavily on ${profile.skills.slice(0, 2).join(' & ') || 'backend engineering'} concepts. My lessons utilize interactive sandbox workspaces, automated test scripts, and architectural walkthroughs designed for fast professional feedback loops.`,
        `Unlock senior engineer blueprints with expert code instruction. Specializing in ${profile.skills.slice(0, 3).join(', ') || 'NextJS and cloud deployment'}, my training program covers enterprise scalability, REST design specifications, and real-time socket integrations.`
      ];
      const selected = templates[Math.floor(Math.random() * templates.length)];
      setProfile(prev => ({ ...prev, bio: selected }));
      setAiSuggestions([
        "Highlight your experience in local dev projects",
        "Add a brief syllabus structure note to your biography",
        "Introduce your preferred database models (e.g. Postgres, MongoDB)"
      ]);
      setGeneratingAiBio(false);
    }, 1500);
  };

  // Helper functions to manage array additions/removals
  const addSkill = () => {
    if (newSkill.trim() && !profile.skills.includes(newSkill.trim())) {
      setProfile(prev => ({ ...prev, skills: [...prev.skills, newSkill.trim()] }));
      setNewSkill('');
    }
  };

  const removeSkill = (sk: string) => {
    setProfile(prev => ({ ...prev, skills: prev.skills.filter(s => s !== sk) }));
  };

  const addLanguage = () => {
    if (newLang.trim() && !profile.languages.includes(newLang.trim())) {
      setProfile(prev => ({ ...prev, languages: [...prev.languages, newLang.trim()] }));
      setNewLang('');
    }
  };

  const removeLanguage = (lg: string) => {
    setProfile(prev => ({ ...prev, languages: prev.languages.filter(l => l !== lg) }));
  };

  const addCert = () => {
    if (newCert.trim() && !profile.certifications.includes(newCert.trim())) {
      setProfile(prev => ({ ...prev, certifications: [...prev.certifications, newCert.trim()] }));
      setNewCert('');
    }
  };

  const removeCert = (ct: string) => {
    setProfile(prev => ({ ...prev, certifications: prev.certifications.filter(c => c !== ct) }));
  };

  const addPortfolio = () => {
    if (newPortfolio.trim() && !profile.portfolio.includes(newPortfolio.trim())) {
      setProfile(prev => ({ ...prev, portfolio: [...prev.portfolio, newPortfolio.trim()] }));
      setNewPortfolio('');
    }
  };

  const removePortfolio = (idx: number) => {
    setProfile(prev => ({ ...prev, portfolio: prev.portfolio.filter((_, i) => i !== idx) }));
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 text-emerald-500 animate-spin mb-3" />
        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Constructing Profile Console...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      
      {/* Top Banner and Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/60 pb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight font-heading text-slate-900 flex items-center gap-2">
            <User className="h-7 w-7 text-slate-800" />
            Professional Creator Registry
          </h1>
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mt-1.5 leading-relaxed">
            Maintain your tutoring credentials, customize visual cards, and track public search index scores.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setPreviewMode(!previewMode)}
            className="px-4.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-black uppercase tracking-wider rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
          >
            <Eye className="w-4 h-4 text-slate-400" />
            {previewMode ? 'Edit Registry' : 'Preview Marketplace Card'}
          </button>
          
          <button
            onClick={handleSaveProfile}
            disabled={saving}
            className="px-5 py-2.5 bg-secondary hover:bg-secondary-fixed text-on-secondary text-xs font-black uppercase tracking-wider rounded-xl flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Registry
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-250/60 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
          <span>Professional tutor portfolio saved successfully to the global search index database!</span>
        </div>
      )}

      {previewMode ? (
        /* ==================== MARKETPLACE PREVIEW MODE ==================== */
        <div className="max-w-3xl mx-auto space-y-8 animate-zoom-in">
          
          {/* Glassmorphic Creator Showcase Header Card */}
          <div className="bg-gradient-to-r from-primary-container to-secondary-container/90 text-white rounded-3xl p-8 relative overflow-hidden shadow-xl border border-outline-variant/60">
            <div className="absolute top-0 right-0 w-80 h-80 bg-secondary/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex flex-col md:flex-row gap-6 items-start relative z-10">
              <div className="w-24 h-24 rounded-2xl bg-slate-850 border-2 border-white/10 shrink-0 overflow-hidden shadow-md">
                <img 
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150" 
                  alt="Tutor Avatar"
                  className="w-full h-full object-cover" 
                />
              </div>

              <div className="space-y-3.5 flex-1">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-extrabold font-heading text-white">{user?.name}</h2>
                    <p className="text-xs text-secondary font-bold uppercase tracking-wider mt-0.5">{profile.headline || 'DERSOO Certified Instructor'}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-emerald-400 text-lg font-black block">${profile.hourlyRate}/hr</span>
                    <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider block mt-0.5">Tutoring rate</span>
                  </div>
                </div>

                <p className="text-xs text-slate-350 leading-relaxed font-semibold">
                  {profile.bio || 'Tutor biography is currently pending edit.'}
                </p>

                <div className="flex flex-wrap gap-2.5 pt-1.5">
                  {profile.skills.map((sk, i) => (
                    <span key={i} className="text-[10px] font-bold px-2.5 py-1 bg-white/5 border border-white/10 text-slate-300 rounded-lg">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Grid Layout Detail Preview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Left side details */}
            <div className="md:col-span-2 space-y-6">
              
              {/* Introduction Video Preview Placeholder */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                  <Video className="w-4.5 h-4.5 text-secondary" />
                  Introduction Video Showcase
                </h3>

                {profile.videoUrl ? (
                  <div className="relative aspect-video bg-slate-950 rounded-xl overflow-hidden flex items-center justify-center border border-slate-900">
                    <video
                      src={profile.videoUrl}
                      controls
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="border border-dashed border-slate-250 rounded-xl p-8 text-center text-xs text-slate-455 font-bold uppercase tracking-wider">
                    No introduction video link loaded yet.
                  </div>
                )}
              </div>

              {/* Portfolio Grid */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                  <FolderGit className="w-4.5 h-4.5 text-secondary" />
                  Portfolio Showcase Gallery
                </h3>

                {profile.portfolio.length > 0 ? (
                  <div className="grid grid-cols-3 gap-3">
                    {profile.portfolio.map((img, i) => (
                      <div key={i} className="aspect-video bg-slate-100 rounded-xl border border-slate-200 overflow-hidden shadow-2xs hover:scale-102 transition-all">
                        <img src={img} alt="Portfolio Asset" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 font-semibold italic text-center py-4">No portfolio images uploaded.</p>
                )}
              </div>
            </div>

            {/* Right side specifications */}
            <div className="space-y-6">
              
              {/* Profile completeness score */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 text-center space-y-2">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Index visibility rank</span>
                <div className="text-3xl font-black font-heading text-secondary">{score}%</div>
                <div className="w-full bg-slate-150 h-2.5 rounded-full overflow-hidden border border-slate-200 shadow-2xs">
                  <div className="bg-emerald-500 h-full transition-all duration-550" style={{ width: `${score}%` }} />
                </div>
              </div>

              {/* Verified instructor badge */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3.5">
                <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Instructor Info</h4>
                
                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Teaching Experience</span>
                    <span className="font-bold text-slate-700 block mt-0.5 leading-relaxed">{profile.experience || 'Not provided'}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Spoken Languages</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {profile.languages.map((l, i) => (
                        <span key={i} className="text-[9.5px] font-bold px-2 py-0.5 bg-slate-200 border border-slate-300/40 text-slate-700 rounded-md">
                          {l}
                        </span>
                      ))}
                    </div>
                  </div>
                  {profile.certifications.length > 0 && (
                    <div>
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Certifications</span>
                      <ul className="space-y-1.5 mt-1 text-[10.5px] font-semibold text-slate-650 list-disc list-inside">
                        {profile.certifications.map((c, i) => (
                          <li key={i} className="truncate" title={c}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

            </div>

          </div>

        </div>
      ) : (
        /* ==================== CREATOR REGISTRY EDIT FORM ==================== */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Form Fields (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Primary Details Panel */}
            <PremiumCard>
              <h2 className="text-sm font-black font-heading text-slate-955 uppercase tracking-wider mb-5 flex items-center gap-2 border-b border-slate-100 pb-3">
                <User className="w-4.5 h-4.5 text-secondary" />
                Primary Creator Coordinates
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="md:col-span-2">
                  <label className="text-[9.5px] font-black text-slate-455 uppercase tracking-widest block mb-1.5">Professional Headline</label>
                  <input
                    type="text"
                    value={profile.headline}
                    onChange={(e) => setProfile(prev => ({ ...prev, headline: e.target.value }))}
                    placeholder="e.g. Lead Dev Architect & React Specialist"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20 transition-all focus:bg-white"
                  />
                </div>

                <div>
                  <label className="text-[9.5px] font-black text-slate-455 uppercase tracking-widest block mb-1.5">Hourly Pricing Rate (USD)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <DollarSign className="w-4 h-4 text-slate-400" />
                    </div>
                    <input
                      type="number"
                      value={profile.hourlyRate}
                      onChange={(e) => setProfile(prev => ({ ...prev, hourlyRate: e.target.value }))}
                      placeholder="35"
                      className="w-full pl-8 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20 transition-all focus:bg-white"
                    />
                  </div>
                </div>

                <div className="md:col-span-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[9.5px] font-black text-slate-455 uppercase tracking-widest block">Introduction Biography</label>
                    <button
                      type="button"
                      disabled={generatingAiBio}
                      onClick={generateAiBio}
                      className="text-[9.5px] font-black text-secondary hover:underline uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                    >
                      {generatingAiBio ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                      Generate AI Biography bio
                    </button>
                  </div>
                  <textarea
                    value={profile.bio}
                    onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                    placeholder="Provide a detailed description of your experience, target topics, and programming stacks..."
                    rows={6}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20 transition-all focus:bg-white leading-relaxed"
                  />
                </div>
              </div>
            </PremiumCard>

            {/* Arrays list fields (Skills, Languages, Certifications) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Skills Tags registry */}
              <PremiumCard>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-4 flex items-center gap-1">
                  <PlusCircle className="w-4 h-4 text-secondary" />
                  Expertise Stacks & Skills
                </h3>

                <div className="flex gap-2 mb-4.5">
                  <input
                    type="text"
                    placeholder="Next.js, Prisma, Tailwind"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20 focus:bg-white"
                  />
                  <button 
                    type="button" 
                    onClick={addSkill}
                    className="px-3 py-1.5 bg-secondary hover:bg-secondary-fixed text-on-secondary font-bold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((sk, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5 text-[10.5px] font-bold px-2.5 py-1 bg-secondary-container/20 border border-secondary-container/30 text-secondary rounded-lg">
                      {sk}
                      <button onClick={() => removeSkill(sk)} className="text-secondary/70 hover:text-secondary-fixed cursor-pointer">&times;</button>
                    </span>
                  ))}
                  {profile.skills.length === 0 && (
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">No skill tags linked.</p>
                  )}
                </div>
              </PremiumCard>

              {/* Languages registry */}
              <PremiumCard>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-4 flex items-center gap-1">
                  <Globe className="w-4 h-4 text-secondary" />
                  Spoken Languages
                </h3>

                <div className="flex gap-2 mb-4.5">
                  <input
                    type="text"
                    placeholder="English, Spanish, Urdu"
                    value={newLang}
                    onChange={(e) => setNewLang(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLanguage())}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20 focus:bg-white"
                  />
                  <button 
                    type="button" 
                    onClick={addLanguage}
                    className="px-3 py-1.5 bg-secondary hover:bg-secondary-fixed text-on-secondary font-bold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {profile.languages.map((lg, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5 text-[10.5px] font-bold px-2.5 py-1 bg-slate-100 border border-slate-200 text-slate-700 rounded-lg">
                      {lg}
                      <button onClick={() => removeLanguage(lg)} className="text-slate-400 hover:text-slate-700 cursor-pointer">&times;</button>
                    </span>
                  ))}
                </div>
              </PremiumCard>

            </div>

            {/* Certifications and experience credentials */}
            <PremiumCard>
              <h2 className="text-sm font-black font-heading text-slate-950 uppercase tracking-wider mb-5 flex items-center gap-2 border-b border-slate-100 pb-3">
                <Award className="w-4.5 h-4.5 text-secondary" />
                Certifications & Teaching Career
              </h2>

              <div className="space-y-5">
                <div>
                  <label className="text-[9.5px] font-black text-slate-455 uppercase tracking-widest block mb-1.5">Career Biography Summary</label>
                  <input
                    type="text"
                    value={profile.experience}
                    onChange={(e) => setProfile(prev => ({ ...prev, experience: e.target.value }))}
                    placeholder="e.g. 8+ Years building SaaS web apps, lead engineer at startup hub"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20 transition-all focus:bg-white"
                  />
                </div>

                <div>
                  <label className="text-[9.5px] font-black text-slate-455 uppercase tracking-widest block mb-1.5">Certifications (e.g. AWS, Scrum Master, NextJS Pro)</label>
                  <div className="flex gap-2 mb-3.5">
                    <input
                      type="text"
                      placeholder="Google Cloud Certified Architect"
                      value={newCert}
                      onChange={(e) => setNewCert(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCert())}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20 focus:bg-white"
                    />
                    <button 
                      type="button" 
                      onClick={addCert}
                      className="px-4 py-2 bg-secondary hover:bg-secondary-fixed text-on-secondary font-bold text-xs rounded-xl transition-all cursor-pointer"
                    >
                      Add
                    </button>
                  </div>

                  <div className="space-y-2">
                    {profile.certifications.map((ct, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200/50 rounded-xl text-xs">
                        <span className="font-bold text-slate-750 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          {ct}
                        </span>
                        <button onClick={() => removeCert(ct)} className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-rose-600 transition-all cursor-pointer">
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </PremiumCard>

            {/* Media Gallery (Intro video & Portfolio Gallery) */}
            <PremiumCard>
              <h2 className="text-sm font-black font-heading text-slate-950 uppercase tracking-wider mb-5 flex items-center gap-2 border-b border-slate-100 pb-3">
                <Video className="w-4.5 h-4.5 text-secondary" />
                Media Portfolios & Video Showcase
              </h2>

              <div className="space-y-5">
                <div>
                  <MediaUpload
                    initialValue={profile.videoUrl}
                    onUploadSuccess={(url) => setProfile(prev => ({ ...prev, videoUrl: url }))}
                    onRemove={() => setProfile(prev => ({ ...prev, videoUrl: '' }))}
                    label="Tutor Introduction Video Showcase"
                    maxSizeMB={100}
                  />
                </div>

                <div>
                  <label className="text-[9.5px] font-black text-slate-455 uppercase tracking-widest block mb-1.5">Portfolio image URLs</label>
                  <div className="flex gap-2 mb-4">
                    <input
                      type="text"
                      placeholder="Enter portfolio showcase image path or URL"
                      value={newPortfolio}
                      onChange={(e) => setNewPortfolio(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addPortfolio())}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20 focus:bg-white"
                    />
                    <button 
                      type="button" 
                      onClick={addPortfolio}
                      className="px-4 py-2 bg-secondary hover:bg-secondary-fixed text-on-secondary font-bold text-xs rounded-xl transition-all cursor-pointer"
                    >
                      Register
                    </button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                    {profile.portfolio.map((img, i) => (
                      <div key={i} className="relative aspect-video rounded-xl border border-slate-250 bg-slate-100 overflow-hidden shadow-2xs group">
                        <img src={img} alt="Portfolio preview" className="w-full h-full object-cover" />
                        <button 
                          type="button"
                          onClick={() => removePortfolio(i)}
                          className="absolute inset-0 bg-rose-600/90 text-white font-bold text-xs opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </PremiumCard>

          </div>

          {/* Right Column: Visibility Score and AI Assistant (4 Cols) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Visibility rank scorecard */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="space-y-1 text-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Profile Completeness</span>
                <h3 className="text-3xl font-black font-heading text-slate-900">{score}%</h3>
              </div>

              <div className="w-full bg-slate-150 h-3 rounded-full overflow-hidden border border-slate-200 shadow-2xs">
                <div className="bg-secondary h-full transition-all duration-550" style={{ width: `${score}%` }} />
              </div>

              <div className="h-px bg-slate-100 my-2" />

              <div className="space-y-3.5 pt-1">
                <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Onboarding checklists</h4>
                <div className="space-y-2.5">
                  {items.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-[11px] font-semibold">
                      <span className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border mt-0.5 ${
                         item.met 
                           ? 'bg-emerald-50 text-emerald-600 border-emerald-250/50' 
                           : 'bg-slate-50 text-slate-400 border-slate-205'
                      }`}>
                        {item.met ? '✓' : '○'}
                      </span>
                      <div className="flex-1 min-w-0">
                        <span className={`block truncate ${item.met ? 'text-slate-800' : 'text-slate-450'}`}>{item.name}</span>
                        <span className="text-[9.5px] text-slate-400 font-bold">Visibility weight: +{item.weight}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* AI Assistant Suggestions console */}
            <div className="bg-gradient-to-br from-secondary-container/10 to-slate-50 border border-slate-250/60 rounded-3xl p-6 space-y-5 shadow-sm">
              <h4 className="font-heading text-xs font-black text-slate-955 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles className="w-4.5 h-4.5 text-secondary animate-pulse" />
                AI Profile Optimizer
              </h4>
              
              <div className="space-y-3 text-xs leading-relaxed text-slate-600 font-semibold">
                <p>Based on our platform's cognitive search trends, adding certifications and video walkthroughs increases student inquiry volume by **up to 85%**.</p>
                
                {aiSuggestions.length > 0 ? (
                  <div className="space-y-2 pt-2 border-t border-secondary-container/20">
                    <span className="text-[9.5px] font-black text-secondary uppercase tracking-widest block">Actionable suggestions</span>
                    <ul className="space-y-2 text-[10.5px] text-secondary">
                      {aiSuggestions.map((sug, i) => (
                        <li key={i} className="flex items-start gap-2 font-bold">
                          <span className="text-secondary shrink-0 mt-0.5">•</span>
                          <span>{sug}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <button
                    onClick={generateAiBio}
                    className="w-full py-2 bg-secondary-container/25 hover:bg-secondary-container/45 text-secondary font-bold rounded-xl text-center transition-all cursor-pointer text-[10px] uppercase tracking-wider"
                  >
                    Scan Profile for Recommendations
                  </button>
                )}
              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
}
