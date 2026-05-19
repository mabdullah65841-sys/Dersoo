'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { coursesService } from '../../../../../modules/courses/services/courses.service';
import { 
  ArrowLeft, 
  Play, 
  CheckCircle, 
  Circle, 
  Download, 
  BookOpen, 
  FileText, 
  Award, 
  ChevronRight, 
  ChevronDown, 
  Loader2,
  Sparkles,
  Trophy
} from 'lucide-react';

export default function CoursePlayerPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;

  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeLesson, setActiveLesson] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'quizzes' | 'assignments'>('overview');
  
  // Progress states
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [enrollmentProgress, setEnrollmentProgress] = useState<number>(0);
  const [showCertificateCelebration, setShowCertificateCelebration] = useState(false);
  const [earnedCertificate, setEarnedCertificate] = useState<any>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrollSubmitting, setEnrollSubmitting] = useState(false);

  // Chapter toggles
  const [openChapters, setOpenChapters] = useState<{ [key: string]: boolean }>({});

  // Quiz states
  const [quizAnswers, setQuizAnswers] = useState<{ [key: string]: number }>({});
  const [quizSubmissionResult, setQuizSubmissionResult] = useState<any>(null);
  const [quizLoading, setQuizLoading] = useState(false);

  // Assignment states
  const [assignmentText, setAssignmentText] = useState('');
  const [assignmentFileUrl, setAssignmentFileUrl] = useState('');
  const [assignmentSubmitting, setAssignmentSubmitting] = useState(false);
  const [assignmentSubmissions, setAssignmentSubmissions] = useState<any[]>([]);

  useEffect(() => {
    loadCourseDetails();
  }, [courseId]);

  const loadCourseDetails = async () => {
    try {
      setLoading(true);
      const data = await coursesService.getCourse(courseId);
      setCourse(data);

      // Determine initial active lesson
      if (data.chapters && data.chapters.length > 0) {
        const firstChapter = data.chapters[0];
        setOpenChapters(prev => ({ ...prev, [firstChapter.id]: true }));
        if (firstChapter.lessons && firstChapter.lessons.length > 0) {
          setActiveLesson(firstChapter.lessons[0]);
        }
      }

      // Check enrollment
      const myEnrollments = await coursesService.getMyEnrollments();
      const currentEnrollment = myEnrollments.find((e: any) => e.courseId === courseId);
      
      if (currentEnrollment) {
        setIsEnrolled(true);
        setEnrollmentProgress(currentEnrollment.progress);
        
        // Fetch student completed lessons
        // For simplicity, we trigger progress toggle state tracking using LessonProgress relation or state
        // Let's populate mock checklist progress array from current progress ratio
        const allLessons = data.chapters.flatMap((c: any) => c.lessons);
        const completedCount = Math.round((currentEnrollment.progress / 100) * allLessons.length);
        const completedIds = allLessons.slice(0, completedCount).map((l: any) => l.id);
        setCompletedLessonIds(completedIds);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    try {
      setEnrollSubmitting(true);
      await coursesService.enrollInCourse(courseId);
      setIsEnrolled(true);
      setEnrollmentProgress(0);
      loadCourseDetails();
    } catch (e) {
      console.error(e);
    } finally {
      setEnrollSubmitting(false);
    }
  };

  const toggleChapter = (chapterId: string) => {
    setOpenChapters(prev => ({
      ...prev,
      [chapterId]: !prev[chapterId],
    }));
  };

  const handleToggleLessonComplete = async (lessonId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isEnrolled) return;

    const isCurrentlyCompleted = completedLessonIds.includes(lessonId);
    const newCompleted = !isCurrentlyCompleted;

    // Local optimistic update
    if (newCompleted) {
      setCompletedLessonIds(prev => [...prev, lessonId]);
    } else {
      setCompletedLessonIds(prev => prev.filter(id => id !== lessonId));
    }

    try {
      const response = await coursesService.toggleLessonProgress(lessonId, newCompleted);
      if (response && response.enrollment) {
        setEnrollmentProgress(response.enrollment.progress);
        
        // If earned certificate trigger celebration modal
        if (response.certificate) {
          setEarnedCertificate(response.certificate);
          setShowCertificateCelebration(true);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleQuizSubmit = async (quizId: string) => {
    try {
      setQuizLoading(true);
      // Map quiz answers dictionary into a clean sorted array matching questions
      const quiz = course.quizzes.find((q: any) => q.id === quizId);
      if (!quiz) return;

      const answersArray = quiz.questions.map((q: any, index: number) => {
        return quizAnswers[`${quizId}_${index}`] !== undefined ? quizAnswers[`${quizId}_${index}`] : -1;
      });

      const response = await coursesService.submitQuiz(quizId, answersArray);
      setQuizSubmissionResult(response);
    } catch (e) {
      console.error(e);
    } finally {
      setQuizLoading(false);
    }
  };

  const handleAssignmentSubmit = async (assignmentId: string) => {
    if (!assignmentText) return;
    try {
      setAssignmentSubmitting(true);
      const res = await coursesService.submitAssignment(assignmentId, assignmentText, assignmentFileUrl);
      setAssignmentSubmissions(prev => [res, ...prev]);
      setAssignmentText('');
      setAssignmentFileUrl('');
      alert('Assignment submitted successfully for Sarah Johnson to review!');
    } catch (e) {
      console.error(e);
    } finally {
      setAssignmentSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-secondary" />
        <p className="text-slate-500 text-sm font-semibold">Streaming premium syllabus profile...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center p-8 bg-white border border-slate-200 rounded-2xl max-w-md mx-auto mt-12 shadow-xs">
        <p className="text-slate-800 font-bold">Course profile not found.</p>
        <button onClick={() => router.push('/student')} className="mt-4 px-4.5 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl active:scale-97 transition-all cursor-pointer">
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Back button */}
      <div className="flex items-center justify-between">
        <button 
          onClick={() => router.push('/student')}
          className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Learn Desk
        </button>

        {isEnrolled ? (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Course Progress</p>
              <p className="text-sm font-black text-secondary">{enrollmentProgress}% Complete</p>
            </div>
            <div className="w-32 bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
              <div 
                className="bg-secondary h-full rounded-full transition-all duration-500"
                style={{ width: `${enrollmentProgress}%` }}
              />
            </div>
          </div>
        ) : (
          <button
            onClick={handleEnroll}
            disabled={enrollSubmitting}
            className="px-5 py-2.5 bg-secondary hover:bg-secondary-fixed text-on-secondary font-bold text-xs rounded-2xl transition-all flex items-center gap-2 shadow-xs cursor-pointer active:scale-97"
          >
            {enrollSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin text-on-secondary" />
            ) : (
              'Enroll in Course Now'
            )}
          </button>
        )}
      </div>

      {/* Main split player view */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Video Player and Tabs Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* HTML5 Player card */}
          <div className="bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden shadow-2xl relative aspect-video flex items-center justify-center group">
            {activeLesson && activeLesson.videoUrl && isEnrolled ? (
              <video 
                key={activeLesson.id}
                src={activeLesson.videoUrl} 
                controls 
                className="w-full h-full object-cover"
                poster="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80"
              />
            ) : (
              <div className="p-8 text-center max-w-sm space-y-4 text-slate-400">
                <div className="w-16 h-16 rounded-full bg-slate-850 flex items-center justify-center mx-auto text-secondary shadow-md">
                  <Play className="w-8 h-8 fill-current" />
                </div>
                {isEnrolled ? (
                  <div>
                    <h4 className="font-bold text-white text-sm">Select a lesson to begin</h4>
                    <p className="text-xs text-slate-550 mt-1">Choose any active topic module from the syllabus sidebar to play the video instruction.</p>
                  </div>
                ) : (
                  <div>
                    <h4 className="font-bold text-white text-sm">Syllabus Locked</h4>
                    <p className="text-xs text-slate-550 mt-1">You must enroll in this premium recorded workspace to access the lessons and visual code assets.</p>
                    <button
                      onClick={handleEnroll}
                      disabled={enrollSubmitting}
                      className="mt-4 px-4.5 py-2 bg-secondary text-white font-bold text-xs rounded-xl hover:bg-secondary-fixed transition-all cursor-pointer active:scale-97"
                    >
                      {enrollSubmitting ? 'Loading...' : 'Enroll Free Demonstration'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Details & Interactive Tabs */}
          <div className="bg-white border border-slate-200/80 rounded-3xl shadow-xs overflow-hidden">
            {/* Tab Selector */}
            <div className="flex border-b border-slate-100 bg-slate-50/50">
              <button
                onClick={() => setActiveTab('overview')}
                className={`flex-1 py-3.5 text-xs font-bold text-center border-b-2 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'overview' 
                    ? 'border-secondary text-secondary bg-white' 
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                Course Syllabus Overview
              </button>
              <button
                onClick={() => setActiveTab('quizzes')}
                className={`flex-1 py-3.5 text-xs font-bold text-center border-b-2 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'quizzes' 
                    ? 'border-secondary text-secondary bg-white' 
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileText className="w-4 h-4" />
                Interactive Quizzes ({course.quizzes?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('assignments')}
                className={`flex-1 py-3.5 text-xs font-bold text-center border-b-2 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'assignments' 
                    ? 'border-secondary text-secondary bg-white' 
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Award className="w-4 h-4" />
                Practical Assignments ({course.assignments?.length || 0})
              </button>
            </div>

            {/* Tab Panels */}
            <div className="p-6">
              {/* 1. Overview Tab */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold font-heading text-slate-900 mb-2">{course.title}</h2>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-4">
                      Program: {course.type} • Taught by Sarah Johnson
                    </p>
                    <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">{course.description}</p>
                  </div>

                  {/* Downloads list */}
                  {activeLesson?.resources && activeLesson.resources.length > 0 && (
                    <div className="pt-4 border-t border-slate-100">
                      <h4 className="text-sm font-bold font-heading text-slate-900 mb-3">Lesson Resources & Attachments</h4>
                      <div className="space-y-2.5">
                        {activeLesson.resources.map((res: any) => (
                          <div 
                            key={res.id} 
                            className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold"
                          >
                            <div className="flex items-center gap-2.5 text-slate-800">
                              <FileText className="w-4 h-4 text-secondary" />
                              <div>
                                <p className="font-bold">{res.title}</p>
                                <p className="text-[10px] text-slate-400">{res.fileSize}</p>
                              </div>
                            </div>
                            <a
                              href={res.fileUrl}
                              download
                              className="p-1.5 hover:bg-slate-200/80 text-slate-655 hover:text-secondary rounded-xl transition-all flex items-center gap-1.5 bg-white border border-slate-200 cursor-pointer active:scale-97 font-bold text-[10px]"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Download
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 2. Quizzes Tab */}
              {activeTab === 'quizzes' && (
                <div className="space-y-6">
                  {!isEnrolled ? (
                    <div className="text-center p-6 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">
                      Enroll in this course to challenge the interactive validation quizzes.
                    </div>
                  ) : course.quizzes && course.quizzes.length > 0 ? (
                    course.quizzes.map((q: any) => (
                      <div key={q.id} className="border border-slate-200/80 rounded-xl p-5 space-y-4">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900">{q.title}</h4>
                          <p className="text-xs text-slate-400 mt-0.5">{q.description}</p>
                        </div>

                        {/* Questions list */}
                        <div className="space-y-5 pt-3 border-t border-slate-100">
                          {q.questions.map((question: any, qIdx: number) => (
                            <div key={question.id} className="space-y-2.5">
                              <p className="text-xs font-bold text-slate-800">
                                {qIdx + 1}. {question.questionText}
                              </p>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                {question.options.split(';').map((opt: string, optIdx: number) => {
                                  const optionKey = `${q.id}_${qIdx}`;
                                  const isSelected = quizAnswers[optionKey] === optIdx;
                                  return (
                                    <button
                                      key={optIdx}
                                      onClick={() => setQuizAnswers(prev => ({ ...prev, [optionKey]: optIdx }))}
                                      className={`p-3 text-left text-xs font-semibold border rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
                                        isSelected 
                                          ? 'border-secondary bg-emerald-50/20 text-secondary' 
                                          : 'border-slate-200 hover:bg-slate-50 text-slate-650 bg-white'
                                      }`}
                                    >
                                      <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                                        isSelected ? 'border-secondary text-secondary' : 'border-slate-300'
                                      }`}>
                                        {isSelected && <div className="w-1.5 h-1.5 bg-secondary rounded-full" />}
                                      </div>
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Submission Panel */}
                        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                          <button
                            onClick={() => handleQuizSubmit(q.id)}
                            disabled={quizLoading}
                            className="px-4.5 py-2 bg-secondary hover:bg-secondary-fixed text-on-secondary font-bold text-xs rounded-xl transition-all flex items-center gap-2 cursor-pointer active:scale-97 shadow-xs"
                          >
                            {quizLoading ? <Loader2 className="w-4 h-4 animate-spin text-on-secondary" /> : 'Submit Quiz Answers'}
                          </button>

                          {quizSubmissionResult && (
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-semibold text-slate-550">Result:</span>
                              <span className={`font-bold px-2 py-0.5 rounded-full ${
                                quizSubmissionResult.submission.passed 
                                  ? 'bg-emerald-100 text-emerald-800' 
                                  : 'bg-rose-100 text-rose-800'
                              }`}>
                                {quizSubmissionResult.submission.passed ? 'PASSED' : 'FAILED'} ({quizSubmissionResult.submission.score}%)
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 text-center">No quizzes created for this course.</p>
                  )}
                </div>
              )}

              {/* 3. Assignments Tab */}
              {activeTab === 'assignments' && (
                <div className="space-y-6">
                  {!isEnrolled ? (
                    <div className="text-center p-6 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">
                      Enroll in this course to submit hands-on programming projects.
                    </div>
                  ) : course.assignments && course.assignments.length > 0 ? (
                    course.assignments.map((a: any) => (
                      <div key={a.id} className="border border-slate-200/80 rounded-xl p-5 space-y-4">
                        <div>
                          <span className="bg-violet-50 text-violet-700 border border-violet-100 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                            TUTOR ASSESSED
                          </span>
                          <h4 className="text-sm font-bold text-slate-900 mt-2">{a.title}</h4>
                          <p className="text-xs text-slate-500 mt-1">{a.description}</p>
                          <div className="mt-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-600 font-medium">
                            <span className="font-bold text-slate-800">Instructions:</span> {a.instructions}
                          </div>
                        </div>

                        {/* Submission Inputs */}
                        <div className="space-y-3 pt-3 border-t border-slate-100">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              Submission Details / Notes
                            </label>
                            <textarea
                              value={assignmentText}
                              onChange={(e) => setAssignmentText(e.target.value)}
                              placeholder="Describe your implementation details, project structures, and libraries used..."
                              rows={4}
                              className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-hidden bg-slate-50/50"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              Resource Attachment Link (e.g. GitHub Repository, ZIP cloud URL)
                            </label>
                            <input
                              type="text"
                              value={assignmentFileUrl}
                              onChange={(e) => setAssignmentFileUrl(e.target.value)}
                              placeholder="https://github.com/username/glassmorphic-dashboard"
                              className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-hidden bg-slate-50/50"
                            />
                          </div>

                          <div className="flex justify-end">
                            <button
                              onClick={() => handleAssignmentSubmit(a.id)}
                              disabled={assignmentSubmitting || !assignmentText}
                              className="px-4.5 py-2 bg-secondary hover:bg-secondary-fixed text-on-secondary font-bold text-xs rounded-xl transition-all cursor-pointer active:scale-97 disabled:opacity-50"
                            >
                              {assignmentSubmitting ? 'Uploading...' : 'Submit Portfolio'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 text-center">No assignments assigned to this course.</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>        {/* Right Course Syllabus Modules Accoridon */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-3xl shadow-xs p-5">
            <h3 className="text-base font-bold font-heading text-slate-900 mb-3">Course Modules</h3>
            
            <div className="space-y-3.5">
              {course.chapters && course.chapters.map((chapter: any, index: number) => {
                const isOpen = !!openChapters[chapter.id];
                return (
                  <div key={chapter.id} className="border border-slate-100 rounded-2xl overflow-hidden">
                    {/* Header */}
                    <button
                      onClick={() => toggleChapter(chapter.id)}
                      className="w-full flex items-center justify-between p-3.5 bg-slate-50/70 hover:bg-slate-100 text-left transition-colors border-b border-slate-100 cursor-pointer"
                    >
                      <div className="pr-2">
                        <p className="text-xs font-bold text-slate-950 line-clamp-1">{chapter.title}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">{chapter.lessons?.length || 0} Lessons</p>
                      </div>
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>

                    {/* Lessons list */}
                    {isOpen && (
                      <div className="bg-white divide-y divide-slate-50">
                        {chapter.lessons && chapter.lessons.map((lesson: any) => {
                          const isActive = activeLesson?.id === lesson.id;
                          const isCompleted = completedLessonIds.includes(lesson.id);
                          return (
                            <div
                              key={lesson.id}
                              onClick={() => {
                                if (isEnrolled) {
                                  setActiveLesson(lesson);
                                }
                              }}
                              className={`flex items-center justify-between p-3 text-xs cursor-pointer transition-colors ${
                                isActive ? 'bg-slate-50 text-secondary font-bold' : 'hover:bg-slate-50 text-slate-600'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 pr-2">
                                <button
                                  onClick={(e) => handleToggleLessonComplete(lesson.id, e)}
                                  className={`shrink-0 text-xs transition-colors cursor-pointer ${
                                    isCompleted ? 'text-secondary font-bold' : 'text-slate-300 hover:text-slate-450'
                                  }`}
                                  disabled={!isEnrolled}
                                >
                                  {isCompleted ? (
                                    <CheckCircle className="w-4.5 h-4.5 fill-emerald-50 text-secondary" />
                                  ) : (
                                    <Circle className="w-4.5 h-4.5" />
                                  )}
                                </button>
                                <span className={`line-clamp-1 ${isActive ? 'font-black' : 'font-semibold'}`}>
                                  {lesson.title}
                                </span>
                              </div>
                              <Play className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-secondary fill-current' : 'text-slate-350'}`} />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Certificate Confetti Celebration Modal */}
      {showCertificateCelebration && earnedCertificate && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 text-center space-y-5 shadow-2xl relative overflow-hidden">
            {/* Sparkle background elements */}
            <div className="absolute top-2 left-2 text-yellow-400 animate-pulse">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="absolute bottom-2 right-2 text-secondary animate-pulse">
              <Trophy className="w-6 h-6" />
            </div>

            <div className="w-16 h-16 rounded-full bg-emerald-50 text-secondary flex items-center justify-center mx-auto shadow-sm">
              <Award className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold font-heading text-slate-900">Congratulations, graduate!</h3>
              <p className="text-xs text-slate-500">
                You have successfully completed 100% of the lessons in <span className="font-bold text-slate-800">{course.title}</span>.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1.5">
              <p className="text-[10px] font-bold text-slate-405 tracking-wider">OFFICIAL GRADUATION CREDENTIAL</p>
              <p className="text-sm font-black text-slate-900">{earnedCertificate.credentialId}</p>
              <p className="text-[10px] text-slate-400 font-semibold">Tutor: Sarah Johnson • Verified via DERSOO Smart Engine</p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowCertificateCelebration(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer active:scale-97"
              >
                Close Panel
              </button>
              <button
                onClick={() => {
                  setShowCertificateCelebration(false);
                  router.push(`/student/certificates/verify/${earnedCertificate.credentialId}`);
                }}
                className="flex-1 py-2.5 bg-secondary hover:bg-secondary-fixed text-on-secondary text-xs font-bold rounded-xl transition-all cursor-pointer active:scale-97"
              >
                View Smart Certificate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
