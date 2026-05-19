'use client';

import { useState } from 'react';
import { 
  User, 
  BookOpen, 
  GraduationCap, 
  Award, 
  Globe, 
  Sliders, 
  Sparkles, 
  Plus, 
  Trash2, 
  Eye, 
  EyeOff, 
  Save, 
  Activity,
  Heart,
  TrendingUp
} from 'lucide-react';
import PremiumCard from '../../../../components/ui/PremiumCard';

interface SchoolItem {
  id: string;
  name: string;
  degree: string;
  year: string;
}

interface AchievementItem {
  id: string;
  title: string;
  description: string;
}

export default function ProfessionalProfilePage() {
  // Public vs Private profile control
  const [isPublic, setIsPublic] = useState(true);
  
  // Profile stats
  const [bio, setBio] = useState('An aspiring full-stack software engineer and cloud designer focused on clean system architectures and modular web designs. Passionate about AI-assisted tutoring tools and scalable SaaS infrastructures.');
  const [goals, setGoals] = useState('Master TypeScript backend services, secure a remote software architect mentorship position, and complete NestJS advanced microservices pathways.');
  
  // Dynamic skill tags
  const [skills, setSkills] = useState<string[]>(['TypeScript', 'Next.js', 'React', 'NestJS', 'PostgreSQL', 'Prisma ORM', 'Tailwind CSS', 'Docker']);
  const [newSkill, setNewSkill] = useState('');

  // Dynamic languages
  const [languages, setLanguages] = useState<string[]>(['English (Fluent)', 'Urdu (Native)', 'German (Intermediate)']);
  const [newLang, setNewLang] = useState('');

  // Subject Interests
  const [interests, setInterests] = useState<string[]>(['Distributed Systems', 'UI/UX Design Systems', 'WebRTC Live Video Streams', 'Vector Embeddings & LLMs']);
  const [newInterest, setNewInterest] = useState('');

  // Academic Institutions
  const [schools, setSchools] = useState<SchoolItem[]>([
    { id: '1', name: 'National University of Computer and Emerging Sciences', degree: 'BS Computer Science', year: '2022 - 2026' },
    { id: '2', name: 'Punjab College of Sciences', degree: 'FSc Pre-Engineering', year: '2020 - 2022' }
  ]);
  const [schoolName, setSchoolName] = useState('');
  const [schoolDegree, setSchoolDegree] = useState('');
  const [schoolYear, setSchoolYear] = useState('');

  // Dynamic certifications
  const [certs, setCerts] = useState<string[]>([
    'DERSOO React 19 Core Framework Graduate',
    'Advanced Next.js Architectural Design badge',
    'AWS Cloud Architect Associate (Exam Prep)'
  ]);
  const [newCert, setNewCert] = useState('');

  // Academic Achievements
  const [achievements, setAchievements] = useState<AchievementItem[]>([
    { id: 'a1', title: 'Deans Honor List', description: 'Maintained 3.85 CGPA for 4 consecutive college semesters.' },
    { id: 'a2', title: 'University Hackathon Winner', description: 'Designed a real-time collaborative whiteboard platform using socket.io.' }
  ]);
  const [achTitle, setAchTitle] = useState('');
  const [achDesc, setAchDesc] = useState('');

  // Calculate profile completion percentage
  const calculateCompletion = () => {
    let score = 20; // base bio score
    if (bio.length > 50) score += 10;
    if (goals.length > 30) score += 10;
    if (skills.length > 3) score += 15;
    if (languages.length > 0) score += 10;
    if (schools.length > 0) score += 15;
    if (certs.length > 0) score += 10;
    if (achievements.length > 0) score += 10;
    return Math.min(score, 100);
  };

  const completionProgress = calculateCompletion();

  // Add / Remove handlers
  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const handleAddLang = (e: React.FormEvent) => {
    e.preventDefault();
    if (newLang.trim() && !languages.includes(newLang.trim())) {
      setLanguages([...languages, newLang.trim()]);
      setNewLang('');
    }
  };

  const handleAddInterest = (e: React.FormEvent) => {
    e.preventDefault();
    if (newInterest.trim() && !interests.includes(newInterest.trim())) {
      setInterests([...interests, newInterest.trim()]);
      setNewInterest('');
    }
  };

  const handleAddSchool = (e: React.FormEvent) => {
    e.preventDefault();
    if (schoolName.trim() && schoolDegree.trim()) {
      setSchools([...schools, {
        id: Date.now().toString(),
        name: schoolName.trim(),
        degree: schoolDegree.trim(),
        year: schoolYear.trim() || 'Ongoing'
      }]);
      setSchoolName('');
      setSchoolDegree('');
      setSchoolYear('');
    }
  };

  const handleAddCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCert.trim()) {
      setCerts([...certs, newCert.trim()]);
      setNewCert('');
    }
  };

  const handleAddAchievement = (e: React.FormEvent) => {
    e.preventDefault();
    if (achTitle.trim()) {
      setAchievements([...achievements, {
        id: Date.now().toString(),
        title: achTitle.trim(),
        description: achDesc.trim()
      }]);
      setAchTitle('');
      setAchDesc('');
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      
      {/* Page Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 border-b border-slate-200/60 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 font-heading flex items-center gap-2">
            <User className="h-8 w-8 text-emerald-500" />
            Professional Student Profile
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-1">
            Build your academic identity, show credentials, and feed stack analytics into DERSOO recommenders.
          </p>
        </div>

        {/* Public / Private profile controller */}
        <button
          onClick={() => setIsPublic(!isPublic)}
          className={`px-4.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-xs transition-all border ${
            isPublic
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
              : 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200'
          }`}
        >
          {isPublic ? (
            <>
              <Eye className="w-4 h-4" />
              Public Visibility Active
            </>
          ) : (
            <>
              <EyeOff className="w-4 h-4" />
              Private Mode Enabled
            </>
          )}
        </button>
      </div>

      {/* Completion Metric widget */}
      <div className="bg-gradient-to-r from-primary-container to-secondary-container/90 border border-outline-variant/60 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-1.5 bg-white/5 w-fit px-3 py-1 rounded-lg border border-white/10 text-[9.5px] font-black text-secondary uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-secondary" />
            Academic Identity Score
          </div>
          <h3 className="font-heading font-black text-lg text-slate-100">Complete Profile to Boost Tutor Discovery</h3>
          <p className="text-xs text-slate-350 leading-relaxed font-semibold max-w-xl">
            Tutors and mentors are 80% more likely to customize course curriculum structures for students who maintain a detailed registry of academic interests.
          </p>
        </div>

        <div className="w-full md:w-64 space-y-2 shrink-0">
          <div className="flex justify-between text-xs font-black text-slate-200">
            <span>COMPLETION METRIC</span>
            <span className="text-emerald-400">{completionProgress}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden border border-slate-700/50">
            <div 
              className="bg-emerald-400 h-full rounded-full transition-all duration-500" 
              style={{ width: `${completionProgress}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider text-right">Target status: Excellent</p>
        </div>
      </div>

      {/* Main Grid Workspaces */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Double-Col Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Bio and Learning Goals Profile Panel */}
          <PremiumCard>
            <h3 className="text-base font-black font-heading text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <BookOpen className="w-4.5 h-4.5 text-slate-850" />
              Academic Bio & Learning Aspirations
            </h3>
            
            <div className="space-y-4 pt-3">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">About Section / Academic Bio</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-700 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20 focus:bg-white transition-all min-h-[90px]"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Primary Learning Goals</label>
                <textarea
                  value={goals}
                  onChange={(e) => setGoals(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-700 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20 focus:bg-white transition-all min-h-[70px]"
                />
              </div>
            </div>
          </PremiumCard>

          {/* Education History Registry */}
          <PremiumCard>
            <h3 className="text-base font-black font-heading text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-secondary" />
              Academic History & Institutions
            </h3>

            {/* List Schools */}
            <div className="space-y-3 pt-3">
              {schools.map((item) => (
                <div key={item.id} className="p-4 bg-slate-50 border border-slate-200/50 rounded-2xl flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 bg-secondary-container/20 text-secondary rounded-xl shrink-0">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-slate-900">{item.name}</h4>
                      <p className="text-[10.5px] text-slate-550 font-bold uppercase mt-1 tracking-wider">{item.degree}</p>
                      <span className="text-[9.5px] text-slate-400 font-bold block mt-1">{item.year}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setSchools(schools.filter((s) => s.id !== item.id))}
                    className="p-1 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-4.5 h-4.5" />
                  </button>
                </div>
              ))}

              {/* Add School Form */}
              <form onSubmit={handleAddSchool} className="bg-slate-50/40 p-4 border border-dashed border-slate-200 rounded-2xl space-y-3 mt-4">
                <span className="text-[10px] font-black text-slate-450 uppercase tracking-widest block">Register Institution</span>
                
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-3">
                    <input
                      type="text"
                      required
                      placeholder="School / College / University Name"
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="text"
                      required
                      placeholder="Degree / Majors (e.g. BS Software Engineering)"
                      value={schoolDegree}
                      onChange={(e) => setSchoolDegree(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20"
                    />
                  </div>
                  <div className="col-span-1">
                    <input
                      type="text"
                      placeholder="Years (e.g. 2022 - 2026)"
                      value={schoolYear}
                      onChange={(e) => setSchoolYear(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-secondary hover:bg-secondary-fixed text-on-secondary rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer w-fit"
                >
                  <Plus className="w-4 h-4" />
                  Add Institution
                </button>
              </form>
            </div>
          </PremiumCard>

          {/* Academic Achievements log */}
          <PremiumCard>
            <h3 className="text-base font-black font-heading text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500 animate-bounce-slow" />
              Academic Achievements & Hackathons
            </h3>

            <div className="space-y-3.5 pt-3">
              {achievements.map((item) => (
                <div key={item.id} className="p-4 bg-slate-50 border border-slate-200/50 rounded-2xl flex items-start justify-between gap-4">
                  <div>
                    <h4 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-400" />
                      {item.title}
                    </h4>
                    <p className="text-[11px] text-slate-550 font-semibold mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <button
                    onClick={() => setAchievements(achievements.filter((a) => a.id !== item.id))}
                    className="p-1 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-4.5 h-4.5" />
                  </button>
                </div>
              ))}

              {/* Add Achievement Form */}
              <form onSubmit={handleAddAchievement} className="bg-slate-50/40 p-4 border border-dashed border-slate-200 rounded-2xl space-y-3 mt-4">
                <span className="text-[10px] font-black text-slate-455 uppercase tracking-widest block">Register Achievement</span>
                
                <div className="space-y-2.5">
                  <input
                    type="text"
                    required
                    placeholder="Award / Competition Title"
                    value={achTitle}
                    onChange={(e) => setAchTitle(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20"
                  />
                  <input
                    type="text"
                    placeholder="Brief details or score description"
                    value={achDesc}
                    onChange={(e) => setAchDesc(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-secondary hover:bg-secondary-fixed text-on-secondary rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer w-fit"
                >
                  <Plus className="w-4 h-4" />
                  Add Achievement
                </button>
              </form>
            </div>
          </PremiumCard>
        </div>

        {/* Right Sidebar Column */}
        <div className="space-y-6">
          
          {/* Skill Tag Deck */}
          <PremiumCard>
            <h3 className="text-base font-black font-heading text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Sliders className="w-4.5 h-4.5 text-indigo-500" />
              Technical Skill Deck
            </h3>

            <div className="space-y-4 pt-3">
              <div className="flex flex-wrap gap-1.5">
                {skills.map((skill) => (
                  <span 
                    key={skill} 
                    className="text-[10.5px] font-bold px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-xl text-slate-650 flex items-center gap-1 group/chip"
                  >
                    {skill}
                    <button 
                      onClick={() => setSkills(skills.filter((s) => s !== skill))}
                      className="text-slate-350 hover:text-rose-500 transition-colors cursor-pointer"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>

              {/* Add Skill Form */}
              <form onSubmit={handleAddSkill} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Redis, GraphQL"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20 focus:bg-white"
                />
                <button
                  type="submit"
                  className="p-2 bg-secondary hover:bg-secondary-fixed text-on-secondary rounded-xl transition-all cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>
            </div>
          </PremiumCard>

          {/* Subject Interests list */}
          <PremiumCard>
            <h3 className="text-base font-black font-heading text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Heart className="w-4.5 h-4.5 text-emerald-500" />
              Subject Interests
            </h3>

            <div className="space-y-4 pt-3">
              <div className="space-y-2">
                {interests.map((item) => (
                  <div key={item} className="flex items-center justify-between p-2 bg-slate-55 rounded-lg border border-slate-100 text-xs font-bold text-slate-650">
                    <span className="line-clamp-1">{item}</span>
                    <button 
                      onClick={() => setInterests(interests.filter((i) => i !== item))}
                      className="text-slate-450 hover:text-rose-500 cursor-pointer"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>

              {/* Add Interest Form */}
              <form onSubmit={handleAddInterest} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Microservices, WebRTC"
                  value={newInterest}
                  onChange={(e) => setNewInterest(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20 focus:bg-white"
                />
                <button
                  type="submit"
                  className="p-2 bg-secondary hover:bg-secondary-fixed text-on-secondary rounded-xl transition-all cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>
            </div>
          </PremiumCard>

          {/* Languages panel */}
          <PremiumCard>
            <h3 className="text-base font-black font-heading text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Globe className="w-4.5 h-4.5 text-slate-800" />
              Languages spoken
            </h3>

            <div className="space-y-4 pt-3">
              <div className="flex flex-wrap gap-1.5">
                {languages.map((lang) => (
                  <span 
                    key={lang} 
                    className="text-[10px] font-bold px-2 py-1 bg-slate-50 border border-slate-150 rounded-xl text-slate-600 flex items-center gap-1"
                  >
                    {lang}
                    <button 
                      onClick={() => setLanguages(languages.filter((l) => l !== lang))}
                      className="text-slate-400 hover:text-rose-550 transition-colors cursor-pointer"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>

              {/* Add Language Form */}
              <form onSubmit={handleAddLang} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Spanish (Basic)"
                  value={newLang}
                  onChange={(e) => setNewLang(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20 focus:bg-white"
                />
                <button
                  type="submit"
                  className="p-2 bg-secondary hover:bg-secondary-fixed text-on-secondary rounded-xl transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>
            </div>
          </PremiumCard>

          {/* Certifications & Badges */}
          <PremiumCard>
            <h3 className="text-base font-black font-heading text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Award className="w-4.5 h-4.5 text-amber-500" />
              Verified Certifications
            </h3>

            <div className="space-y-4 pt-3">
              <div className="space-y-2">
                {certs.map((cert) => (
                  <div key={cert} className="p-3 bg-slate-50 border border-slate-200/50 rounded-xl flex items-start gap-2.5 relative overflow-hidden">
                    <Award className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0 pr-4">
                      <span className="text-[11px] font-bold text-slate-750 block leading-tight">{cert}</span>
                    </div>
                    <button 
                      onClick={() => setCerts(certs.filter((c) => c !== cert))}
                      className="absolute top-2 right-2 text-slate-350 hover:text-rose-500 transition-colors cursor-pointer"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>

              {/* Add Cert Form */}
              <form onSubmit={handleAddCert} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. AWS Certified Practitioner"
                  value={newCert}
                  onChange={(e) => setNewCert(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20 focus:bg-white"
                />
                <button
                  type="submit"
                  className="p-2 bg-secondary hover:bg-secondary-fixed text-on-secondary rounded-xl transition-all cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>
            </div>
          </PremiumCard>

        </div>
      </div>

    </div>
  );
}
