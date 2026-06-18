'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Save, 
  Sparkles, 
  ChevronRight, 
  Plus, 
  Trash2, 
  MoveUp, 
  MoveDown, 
  Video, 
  FileText, 
  Coins, 
  Eye, 
  Check, 
  AlertCircle, 
  BookOpen, 
  Settings, 
  Upload, 
  BookOpenCheck,
  Award,
  ChevronDown,
  RefreshCw,
  FolderOpen,
  Laptop,
  Tablet,
  Smartphone,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Clock,
  ExternalLink,
  ChevronLeft,
  Info,
  CalendarDays,
  Lock,
  Play,
  RotateCcw,
  BookCheck,
  CheckSquare,
  Sparkle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { coursesService } from '../services/courses.service';
import MediaUpload from '../../../components/ui/MediaUpload';

interface CourseBuilderWorkspaceProps {
  courseId?: string | null;
  onClose: () => void;
}

export default function CourseBuilderWorkspace({ courseId, onClose }: CourseBuilderWorkspaceProps) {
  const [activeStep, setActiveStep] = useState(1);
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [savingState, setSavingState] = useState<'idle' | 'saving' | 'saved' | 'error'>('saved');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Step 1 Details Form State
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState(0);
  const [type, setType] = useState('RECORDED');
  const [imageUrl, setImageUrl] = useState('');
  
  // Parsed metadata fields
  const [subtitle, setSubtitle] = useState('');
  const [descriptionText, setDescriptionText] = useState('');
  const [category, setCategory] = useState('Development');
  const [level, setLevel] = useState('Beginner');
  const [language, setLanguage] = useState('English');
  const [tags, setTags] = useState('');
  const [prerequisites, setPrerequisites] = useState('');
  const [outcomes, setOutcomes] = useState('');
  const [duration, setDuration] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');

  // Step 2 Curriculum State
  const [editingNode, setEditingNode] = useState<{ type: 'chapter' | 'lesson'; id: string; val: string } | null>(null);

  // Step 3/4 Lesson Picker State
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [lessonContent, setLessonContent] = useState('');
  const [lessonVideoUrl, setLessonVideoUrl] = useState('');
  const [resources, setResources] = useState<any[]>([]);
  const [newResourceTitle, setNewResourceTitle] = useState('');
  const [newResourceFileUrl, setNewResourceFileUrl] = useState('');

  // Step 4 Assignments State (Attached to Course)
  const [assignments, setAssignments] = useState<any[]>([]);
  const [newAssignmentTitle, setNewAssignmentTitle] = useState('');
  const [newAssignmentDesc, setNewAssignmentDesc] = useState('');
  const [newAssignmentMaxScore, setNewAssignmentMaxScore] = useState(100);

  // Preview Mode & Simulator States
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewTab, setPreviewTab] = useState<'syllabus' | 'info' | 'quizzes'>('syllabus');
  const [simulatedLessonId, setSimulatedLessonId] = useState<string | null>(null);
  const [simulatedLessonVideo, setSimulatedLessonVideo] = useState<string | null>(null);
  const [simulatedLessonNotes, setSimulatedLessonNotes] = useState<string | null>(null);
  const [simulatedLessonResources, setSimulatedLessonResources] = useState<any[]>([]);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);

  // Workspace Sidebar Collapsed
  const [workspaceSidebarCollapsed, setWorkspaceSidebarCollapsed] = useState(false);

  // Publish Modal States
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [publishImmediately, setPublishImmediately] = useState(true);
  const [publishDate, setPublishDate] = useState('');
  const [publishTime, setPublishTime] = useState('12:00');
  const [isPublishSuccess, setIsPublishSuccess] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);

  // Debounced Autosave effect
  const autosaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Trigger Toast Notification Helper
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Fetch course details on mount / load
  useEffect(() => {
    if (courseId && courseId !== 'new') {
      loadCourseData();
    } else {
      handleCreateNewCourse();
    }
  }, [courseId]);

  const loadCourseData = async (idToLoad?: string) => {
    try {
      setLoading(true);
      const targetId = idToLoad || courseId;
      if (!targetId || targetId === 'new') return;
      
      const data = await coursesService.getCourse(targetId);
      setCourse(data);
      
      // Map core database fields
      setTitle(data.title);
      setPrice(Number(data.price));
      setType(data.type);
      setImageUrl(data.imageUrl || '');

      // Parse JSON description metadata
      let parsed = { subtitle: '', description: '', category: 'Development', level: 'Beginner', language: 'English', tags: '', prerequisites: '', outcomes: '', duration: '', bannerUrl: '' };
      try {
        if (data.description && data.description.trim().startsWith('{')) {
          parsed = { ...parsed, ...JSON.parse(data.description) };
        } else {
          parsed.description = data.description || '';
        }
      } catch (e) {
        parsed.description = data.description || '';
      }

      setDescriptionText(parsed.description);
      setSubtitle(parsed.subtitle);
      setCategory(parsed.category);
      setLevel(parsed.level);
      setLanguage(parsed.language);
      setTags(parsed.tags);
      setPrerequisites(parsed.prerequisites);
      setOutcomes(parsed.outcomes);
      setDuration(parsed.duration);
      setBannerUrl(parsed.bannerUrl || '');

      // Load Assignments attached to Course
      setAssignments(data.assignments || []);
      
      // Auto select first lesson if exists
      if (data.chapters && data.chapters.length > 0 && data.chapters[0].lessons && data.chapters[0].lessons.length > 0) {
        const firstLesson = data.chapters[0].lessons[0];
        selectLesson(firstLesson);
        setSimulatedLessonId(firstLesson.id);
        setSimulatedLessonVideo(firstLesson.videoUrl || '');
        setSimulatedLessonNotes(firstLesson.content || '');
        setSimulatedLessonResources(firstLesson.resources || []);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to fetch course details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNewCourse = async () => {
    try {
      setLoading(true);
      const newCourse = await coursesService.createCourse({
        title: 'Untitled Course Draft',
        description: JSON.stringify({
          subtitle: '',
          description: 'Introduce your course to prospective students.',
          category: 'Development',
          level: 'Beginner',
          language: 'English',
          tags: '',
          prerequisites: '',
          outcomes: '',
          duration: '',
          bannerUrl: '',
        }),
        price: 0,
        type: 'RECORDED'
      });
      setCourse(newCourse);
      setTitle(newCourse.title);
      showToast('New course draft initialized.', 'info');
      loadCourseData(newCourse.id);
    } catch (err: any) {
      showToast(err.message || 'Failed to initialize course draft.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Helper to package metadata into description column JSON string
  const serializeMetadata = () => {
    return JSON.stringify({
      subtitle,
      description: descriptionText,
      category,
      level,
      language,
      tags,
      prerequisites,
      outcomes,
      duration,
      bannerUrl,
    });
  };

  // Centralised Save Handler (Also supports Autosaving)
  const saveCourseDetails = async (isAutosave = false) => {
    if (!course) return;
    setSavingState('saving');
    try {
      const updated = await coursesService.updateCourse(course.id, {
        title,
        price: Number(price),
        type,
        imageUrl,
        description: serializeMetadata(),
      });
      
      setCourse((prev: any) => ({ ...prev, ...updated }));
      setSavingState('saved');
      if (!isAutosave) {
        showToast('Changes saved successfully.');
      }
    } catch (err: any) {
      setSavingState('error');
      showToast(err.message || 'Failed to save progress.', 'error');
    }
  };

  // Handle value changes with Autosave debounce
  const triggerAutosave = () => {
    setSavingState('idle'); 
    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
    }
    autosaveTimerRef.current = setTimeout(() => {
      saveCourseDetails(true);
    }, 2000);
  };

  // Clean up timer
  useEffect(() => {
    return () => {
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    };
  }, []);

  // Lesson selection handler
  const selectLesson = (lesson: any) => {
    setSelectedLessonId(lesson.id);
    setLessonContent(lesson.content || '');
    setLessonVideoUrl(lesson.videoUrl || '');
    setResources(lesson.resources || []);
  };

  // Step 2 Curriculum management functions
  const addChapter = async () => {
    if (!course) return;
    try {
      setSavingState('saving');
      await coursesService.createChapter(course.id, `Module ${course.chapters?.length + 1 || 1}`);
      await loadCourseData();
      showToast('Module added.');
    } catch (err: any) {
      showToast(err.message || 'Failed to create chapter.', 'error');
    }
  };

  const addLesson = async (chapterId: string) => {
    try {
      setSavingState('saving');
      const ch = course.chapters.find((c: any) => c.id === chapterId);
      const nextOrder = ch?.lessons?.length + 1 || 1;
      await coursesService.createLesson(chapterId, `Lecture ${nextOrder}`);
      await loadCourseData();
      showToast('Lesson lecture added.');
    } catch (err: any) {
      showToast(err.message || 'Failed to create lesson.', 'error');
    }
  };

  const renameChapter = async (chapterId: string, newTitle: string) => {
    try {
      setSavingState('saving');
      await coursesService.updateChapter(chapterId, newTitle);
      setEditingNode(null);
      await loadCourseData();
      showToast('Module title updated.');
    } catch (err: any) {
      showToast(err.message || 'Failed to update module title.', 'error');
    }
  };

  const renameLesson = async (lessonId: string, newTitle: string) => {
    try {
      setSavingState('saving');
      await coursesService.updateLesson(lessonId, { title: newTitle });
      setEditingNode(null);
      await loadCourseData();
      showToast('Lesson title updated.');
    } catch (err: any) {
      showToast(err.message || 'Failed to update lesson title.', 'error');
    }
  };

  const deleteChapter = async (chapterId: string) => {
    if (!window.confirm('Are you sure you want to delete this module and all its lessons?')) return;
    try {
      setSavingState('saving');
      await coursesService.deleteChapter(chapterId);
      await loadCourseData();
      showToast('Module deleted.');
    } catch (err: any) {
      showToast(err.message || 'Failed to delete module.', 'error');
    }
  };

  const deleteLesson = async (lessonId: string) => {
    if (!window.confirm('Are you sure you want to delete this lesson?')) return;
    try {
      setSavingState('saving');
      await coursesService.deleteLesson(lessonId);
      if (selectedLessonId === lessonId) setSelectedLessonId(null);
      await loadCourseData();
      showToast('Lesson deleted.');
    } catch (err: any) {
      showToast(err.message || 'Failed to delete lesson.', 'error');
    }
  };

  // Reorder helper
  const reorderChapter = async (chapterId: string, direction: 'up' | 'down') => {
    const chapters = [...(course.chapters || [])];
    const index = chapters.findIndex((c) => c.id === chapterId);
    if (index === -1) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === chapters.length - 1) return;

    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    const currentSort = chapters[index].sortOrder;
    const swapSort = chapters[swapIndex].sortOrder;

    try {
      setSavingState('saving');
      await coursesService.updateChapter(chapterId, undefined, swapSort);
      await coursesService.updateChapter(chapters[swapIndex].id, undefined, currentSort);
      await loadCourseData();
      showToast('Curriculum reordered.');
    } catch (err: any) {
      showToast(err.message || 'Reorder failed.', 'error');
    }
  };

  const reorderLesson = async (chapterId: string, lessonId: string, direction: 'up' | 'down') => {
    const ch = course.chapters.find((c: any) => c.id === chapterId);
    if (!ch) return;
    const lessons = [...(ch.lessons || [])];
    const index = lessons.findIndex((l) => l.id === lessonId);
    if (index === -1) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === lessons.length - 1) return;

    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    const currentSort = lessons[index].sortOrder;
    const swapSort = lessons[swapIndex].sortOrder;

    try {
      setSavingState('saving');
      await coursesService.updateLesson(lessonId, { sortOrder: swapSort });
      await coursesService.updateLesson(lessons[swapIndex].id, { sortOrder: currentSort });
      await loadCourseData();
      showToast('Curriculum reordered.');
    } catch (err: any) {
      showToast(err.message || 'Reorder failed.', 'error');
    }
  };

  // Step 3: Lesson Video URL Save
  const saveLessonMedia = async () => {
    if (!selectedLessonId) return;
    try {
      setSavingState('saving');
      await coursesService.updateLesson(selectedLessonId, { 
        videoUrl: lessonVideoUrl,
        content: lessonContent
      });
      await loadCourseData();
      showToast('Lesson media details updated.');
    } catch (err: any) {
      showToast(err.message || 'Failed to update lesson media.', 'error');
    }
  };

  // Step 4: Add Resource
  const handleAddResource = async () => {
    if (!selectedLessonId || !newResourceTitle || !newResourceFileUrl) {
      showToast('Please specify a resource title and URL.', 'error');
      return;
    }
    try {
      setSavingState('saving');
      const res = await coursesService.createResource(selectedLessonId, {
        title: newResourceTitle,
        fileUrl: newResourceFileUrl,
        fileSize: '1.2MB'
      });
      setResources((prev) => [...prev, res]);
      setNewResourceTitle('');
      setNewResourceFileUrl('');
      await loadCourseData();
      showToast('Resource added.');
    } catch (err: any) {
      showToast(err.message || 'Failed to add resource.', 'error');
    }
  };

  const handleDeleteResource = async (resourceId: string) => {
    try {
      setSavingState('saving');
      await coursesService.deleteResource(resourceId);
      setResources((prev) => prev.filter((r) => r.id !== resourceId));
      await loadCourseData();
      showToast('Resource removed.');
    } catch (err: any) {
      showToast(err.message || 'Failed to delete resource.', 'error');
    }
  };

  // Step 4: Add Assignment
  const handleAddAssignment = async () => {
    if (!course || !newAssignmentTitle || !newAssignmentDesc) {
      showToast('Please specify a title and description.', 'error');
      return;
    }
    try {
      setSavingState('saving');
      const res = await coursesService.createAssignment(course.id, {
        title: newAssignmentTitle,
        description: newAssignmentDesc,
        maxScore: Number(newAssignmentMaxScore),
      });
      setAssignments((prev) => [...prev, res]);
      setNewAssignmentTitle('');
      setNewAssignmentDesc('');
      setNewAssignmentMaxScore(100);
      showToast('Assignment added.');
    } catch (err: any) {
      showToast(err.message || 'Failed to add assignment.', 'error');
    }
  };

  const handleDeleteAssignment = async (assignmentId: string) => {
    try {
      setSavingState('saving');
      await coursesService.deleteAssignment(assignmentId);
      setAssignments((prev) => prev.filter((a) => a.id !== assignmentId));
      showToast('Assignment deleted.');
    } catch (err: any) {
      showToast(err.message || 'Failed to delete assignment.', 'error');
    }
  };

  // Step 6: Publish / Visibility Changes
  const handlePublishCourse = async () => {
    if (!course) return;
    setIsScheduling(true);
    try {
      setSavingState('saving');
      await coursesService.updateCourse(course.id, {
        isPublished: true,
      });
      setCourse((prev: any) => ({ ...prev, isPublished: true }));
      setSavingState('saved');
      setIsPublishSuccess(true);
      showToast('Congratulations! Your course is published live.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Publish failed.', 'error');
    } finally {
      setIsScheduling(false);
    }
  };

  const handleUnpublishCourse = async () => {
    if (!course) return;
    try {
      setSavingState('saving');
      await coursesService.updateCourse(course.id, {
        isPublished: false,
      });
      setCourse((prev: any) => ({ ...prev, isPublished: false }));
      setSavingState('saved');
      setIsPublishSuccess(false);
      setIsPublishModalOpen(false);
      showToast('Course status reverted to draft.');
    } catch (err: any) {
      showToast(err.message || 'Unpublish failed.', 'error');
    }
  };

  // Real-Time Steps & Validation Checklist Categories
  const validateChecklist = {
    // 1. Details & Metadata
    hasTitle: (title || '').length >= 5 && title !== 'Untitled Course Draft',
    hasSubtitle: (subtitle || '').length >= 10,
    hasDescription: (descriptionText || '').length >= 20,
    hasCategory: !!category && !!level,
    // 2. Course Assets
    hasThumbnail: !!imageUrl,
    hasBanner: !!bannerUrl,
    // 3. Syllabus Chapters & Lessons
    hasChapters: (course?.chapters?.length || 0) > 0,
    hasLessons: (course?.chapters?.flatMap((c: any) => c.lessons || [])?.length || 0) > 0,
    // 4. Video Content
    hasVideos: (course?.chapters?.flatMap((c: any) => c.lessons || [])?.filter((l: any) => l.videoUrl)?.length || 0) > 0,
    // 5. Monetization Pricing
    hasPricing: price >= 0,
  };

  const checklistItemsCount = Object.keys(validateChecklist).length;
  const completedChecklistCount = Object.values(validateChecklist).filter(Boolean).length;
  
  // Real-Time Publish Readiness Score (Percentage)
  const readinessScore = Math.round((completedChecklistCount / checklistItemsCount) * 100);
  const isReadyToPublish = completedChecklistCount === checklistItemsCount;

  // Step-by-Step progress calculation (percentages)
  const getStepProgress = () => {
    // Step 1: Details
    let detailsFields = 0;
    if (title && title !== 'Untitled Course Draft') detailsFields += 1;
    if (subtitle) detailsFields += 1;
    if (descriptionText && descriptionText.length > 20) detailsFields += 1;
    if (category) detailsFields += 1;
    if (level) detailsFields += 1;
    if (language) detailsFields += 1;
    if (duration) detailsFields += 1;
    if (imageUrl) detailsFields += 1;
    if (bannerUrl) detailsFields += 1;
    const step1Progress = Math.round((detailsFields / 9) * 100);

    // Step 2: Curriculum Outline
    const chaptersCount = course?.chapters?.length || 0;
    const lessonsCount = course?.chapters?.flatMap((c: any) => c.lessons || [])?.length || 0;
    let step2Progress = 0;
    if (chaptersCount > 0) step2Progress += 50;
    if (lessonsCount > 0) step2Progress += 50;

    // Step 3: Videos Content
    const totalLessons = lessonsCount;
    const lessonsWithVideo = course?.chapters?.flatMap((c: any) => c.lessons || [])?.filter((l: any) => l.videoUrl)?.length || 0;
    const step3Progress = totalLessons > 0 ? Math.round((lessonsWithVideo / totalLessons) * 100) : 0;

    // Step 4: Companion resources & Assignments
    const totalResources = course?.chapters?.flatMap((c: any) => c.lessons || [])?.flatMap((l: any) => l.resources || [])?.length || 0;
    const totalAssignments = assignments.length;
    let step4Progress = 0;
    if (totalResources > 0) step4Progress += 50;
    if (totalAssignments > 0) step4Progress += 50;

    // Step 5: Monetization
    const step5Progress = price >= 0 ? 100 : 0;

    // Step 6: Validate & Publish Score
    const step6Progress = readinessScore;

    return {
      1: step1Progress,
      2: step2Progress,
      3: step3Progress,
      4: step4Progress,
      5: step5Progress,
      6: step6Progress
    };
  };

  const stepProgressMap: Record<number, number> = getStepProgress();

  const steps = [
    { number: 1, label: 'Course Details', desc: 'Metadata & assets' },
    { number: 2, label: 'Curriculum Builder', desc: 'Syllabus outlining' },
    { number: 3, label: 'Video Uploads', desc: 'Lecture recordings' },
    { number: 4, label: 'Resources & Tasks', desc: 'Files & assignments' },
    { number: 5, label: 'Pricing & Tiers', desc: 'Distribution values' },
    { number: 6, label: 'Publish & Preview', desc: 'Readiness & check' },
  ];

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center space-y-4">
          <RefreshCw className="w-10 h-10 text-indigo-600 animate-spin mx-auto" />
          <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Loading Creator Workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#F8FAFC] flex flex-col font-sans overflow-hidden">
      
      {/* Dynamic Toast Alert Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-6 right-6 z-55 px-5 py-3.5 rounded-2xl shadow-xl border text-xs font-extrabold flex items-center gap-2.5 ${
              toast.type === 'error' 
                ? 'bg-rose-50 border-rose-150 text-rose-800' 
                : toast.type === 'info'
                ? 'bg-indigo-50 border-indigo-150 text-indigo-850'
                : 'bg-emerald-50 border-emerald-150 text-emerald-800'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4.5 h-4.5 text-rose-600" />
            ) : (
              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600" />
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Premium Top Action Bar */}
      <header className="h-16 shrink-0 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-4">
          <button 
            onClick={onClose}
            className="w-10 h-10 border border-slate-200/80 hover:border-slate-300 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-all cursor-pointer"
            title="Exit Workspace"
          >
            <ArrowLeft className="w-4.5 h-4.5" />
          </button>
          
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h1 className="font-heading font-extrabold text-sm text-slate-900 tracking-tight truncate max-w-[200px] sm:max-w-xs">{title}</h1>
              <span className={`px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider rounded-md border ${
                course?.isPublished 
                  ? 'bg-emerald-50 border-emerald-150 text-emerald-700' 
                  : 'bg-amber-50 border-amber-150 text-amber-700'
              }`}>
                {course?.isPublished ? 'Live Published' : 'In Draft'}
              </span>
            </div>
            
            {/* Live Autosave Indicator */}
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`w-1.5 h-1.5 rounded-full relative ${
                savingState === 'saving' ? 'bg-amber-500' :
                savingState === 'saved' ? 'bg-emerald-500' : 'bg-rose-500'
              }`}>
                {savingState === 'saving' && (
                  <span className="absolute inset-0 rounded-full bg-amber-500 animate-ping opacity-75" />
                )}
              </span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                {savingState === 'saving' ? 'Saving progress...' :
                 savingState === 'saved' ? 'SaaS autosaved' :
                 savingState === 'error' ? 'Connection lost' : 'Autosave pending'}
              </span>
            </div>
          </div>
        </div>

        {/* Center Toggle: Preview Mode Switcher */}
        <div className="hidden lg:flex items-center bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
          <button
            onClick={() => setIsPreviewMode(false)}
            className={`px-4.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              !isPreviewMode 
                ? 'bg-white text-slate-900 shadow-sm font-extrabold' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Studio Editor
          </button>
          <button
            onClick={() => {
              saveCourseDetails(true);
              setIsPreviewMode(true);
            }}
            className={`px-4.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              isPreviewMode 
                ? 'bg-white text-indigo-650 shadow-sm font-extrabold' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Student View Preview
          </button>
        </div>

        {/* Right Area Actions */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => saveCourseDetails(false)}
            className="px-4 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 hover:border-slate-350 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all active:scale-[0.98]"
          >
            <Save className="w-3.5 h-3.5" />
            Save Draft
          </button>
          
          {course?.isPublished ? (
            <button 
              onClick={handleUnpublishCourse}
              className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer transition-all active:scale-[0.98]"
            >
              Revert to Draft
            </button>
          ) : (
            <button 
              onClick={() => setIsPublishModalOpen(true)}
              className="px-4 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all active:scale-[0.98] shadow-sm hover:shadow-indigo-500/20"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Publish Studio
            </button>
          )}
        </div>
      </header>

      {/* Main Studio Body Workspace */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Collapsible Left Stepper Sidebar Panel */}
        <AnimatePresence initial={false}>
          <motion.aside 
            animate={{ width: workspaceSidebarCollapsed ? 68 : 260 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="bg-white border-r border-slate-200 flex flex-col justify-between hidden md:flex shrink-0 overflow-hidden relative"
          >
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between px-2">
                {!workspaceSidebarCollapsed && (
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Studio Sections</span>
                )}
                <button
                  onClick={() => setWorkspaceSidebarCollapsed(!workspaceSidebarCollapsed)}
                  className={`p-1.5 rounded-lg border border-slate-100 hover:border-slate-250 text-slate-400 hover:text-slate-700 transition-all cursor-pointer ${workspaceSidebarCollapsed ? 'mx-auto' : ''}`}
                  title={workspaceSidebarCollapsed ? 'Expand Navigation' : 'Collapse Navigation'}
                >
                  {workspaceSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                </button>
              </div>

              <div className="space-y-1.5">
                {steps.map((s) => {
                  const isActive = activeStep === s.number && !isPreviewMode;
                  const isCompleted = stepProgressMap[s.number] === 100;
                  return (
                    <button
                      key={s.number}
                      onClick={() => {
                        saveCourseDetails(true);
                        setIsPreviewMode(false);
                        setActiveStep(s.number);
                      }}
                      className={`w-full text-left p-3 rounded-xl flex items-center gap-3 transition-all cursor-pointer group border ${
                        isActive 
                          ? 'bg-indigo-50/40 border-indigo-150/70 text-indigo-950 font-bold' 
                          : 'hover:bg-slate-50 border-transparent text-slate-650'
                      }`}
                    >
                      {/* Circular Progress Ring or Step Number */}
                      <div className="relative flex items-center justify-center shrink-0">
                        <svg className="w-6.5 h-6.5 transform -rotate-90">
                          <circle cx="13" cy="13" r="10.5" stroke="#E2E8F0" strokeWidth="2.2" fill="transparent" />
                          <circle 
                            cx="13" 
                            cy="13" 
                            r="10.5" 
                            stroke={isActive ? '#4F46E5' : isCompleted ? '#10B981' : '#818CF8'} 
                            strokeWidth="2.2" 
                            fill="transparent" 
                            strokeDasharray={2 * Math.PI * 10.5}
                            strokeDashoffset={2 * Math.PI * 10.5 * (1 - (stepProgressMap[s.number] || 0) / 100)}
                            className="transition-all duration-500 ease-out"
                          />
                        </svg>
                        <span className={`absolute text-[9.5px] font-black ${
                          isActive ? 'text-indigo-750' : isCompleted ? 'text-emerald-600' : 'text-slate-550'
                        }`}>
                          {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[3px]" /> : s.number}
                        </span>
                      </div>

                      {/* Labels (Hidden when collapsed) */}
                      {!workspaceSidebarCollapsed && (
                        <div className="min-w-0 flex-1 flex items-center justify-between">
                          <div>
                            <p className={`text-xs ${isActive ? 'font-extrabold text-slate-900' : 'font-semibold text-slate-700'}`}>{s.label}</p>
                            <p className="text-[9px] text-slate-400 font-semibold truncate mt-0.5">{s.desc}</p>
                          </div>
                          
                          {/* Validation dot/badge */}
                          {stepProgressMap[s.number] > 0 && stepProgressMap[s.number] < 100 && (
                            <span className="w-2 h-2 rounded-full bg-amber-400" title="Step partially complete" />
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sidebar bottom stats info */}
            {!workspaceSidebarCollapsed && (
              <div className="p-4 border-t border-slate-100 bg-slate-50/50 m-4.5 rounded-2xl border border-slate-200/80 space-y-2 text-[10px] text-slate-500 font-bold">
                <div className="flex justify-between items-center">
                  <span>Modules Count:</span>
                  <span className="font-extrabold text-slate-800">{course?.chapters?.length || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Lectures Count:</span>
                  <span className="font-extrabold text-slate-800">{course?.chapters?.flatMap((c: any) => c.lessons || [])?.length || 0}</span>
                </div>
                
                {/* Visual Readiness Progress Meter */}
                <div className="pt-2 border-t border-slate-200/80">
                  <div className="flex justify-between items-center mb-1 text-[9px] uppercase tracking-wider text-slate-400">
                    <span>Quality Index</span>
                    <span className="font-black text-slate-650">{readinessScore}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${
                        readinessScore < 40 ? 'bg-rose-500' :
                        readinessScore < 80 ? 'bg-amber-400' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${readinessScore}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </motion.aside>
        </AnimatePresence>

        {/* Right Side Content Canvas / Simulator Frame */}
        <main className="flex-1 bg-[#F8FAFC] p-6 sm:p-8 overflow-y-auto relative">
          
          <AnimatePresence mode="wait">
            {!isPreviewMode ? (
              // Studio Editor View Panel
              <motion.div 
                key={activeStep}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="max-w-4xl mx-auto space-y-6 pb-20"
              >
                
                {/* STEP 1: Course Details */}
                {activeStep === 1 && (
                  <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                        <BookOpenCheck className="w-5.5 h-5.5 text-indigo-650" />
                        Step 1: Course Details
                      </h2>
                      <p className="text-xs text-slate-500 font-semibold mt-1">Configure your course metadata, categorisation, and thumbnail assets. All fields save automatically.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5.5">
                      <div className="col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-550 uppercase tracking-widest block">Course Title</label>
                        <input 
                          type="text" 
                          value={title}
                          onChange={(e) => { setTitle(e.target.value); triggerAutosave(); }}
                          placeholder="e.g. Master Next.js 15: The Complete Guide"
                          className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>

                      <div className="col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-550 uppercase tracking-widest block">Course Subtitle / Tagline</label>
                        <input 
                          type="text" 
                          value={subtitle}
                          onChange={(e) => { setSubtitle(e.target.value); triggerAutosave(); }}
                          placeholder="e.g. Build fast, production-ready React web apps using App Router and Server Actions."
                          className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-805 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>

                      <div className="col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-550 uppercase tracking-widest block">Full Description Outline</label>
                        <textarea 
                          rows={5}
                          value={descriptionText}
                          onChange={(e) => { setDescriptionText(e.target.value); triggerAutosave(); }}
                          placeholder="Explain what the students will learn, the target audience, and course structure..."
                          className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-805 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 leading-relaxed"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-550 uppercase tracking-widest block">Category</label>
                        <select 
                          value={category}
                          onChange={(e) => { setCategory(e.target.value); triggerAutosave(); }}
                          className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-hidden"
                        >
                          <option>Development</option>
                          <option>Design</option>
                          <option>Business</option>
                          <option>Marketing</option>
                          <option>Academic</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-550 uppercase tracking-widest block">Skill Level</label>
                        <select 
                          value={level}
                          onChange={(e) => { setLevel(e.target.value); triggerAutosave(); }}
                          className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-hidden"
                        >
                          <option>Beginner</option>
                          <option>Intermediate</option>
                          <option>Advanced</option>
                          <option>All Levels</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-550 uppercase tracking-widest block">Spoken Language</label>
                        <input 
                          type="text" 
                          value={language}
                          onChange={(e) => { setLanguage(e.target.value); triggerAutosave(); }}
                          placeholder="e.g. English"
                          className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-hidden"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-550 uppercase tracking-widest block">Estimated Duration</label>
                        <input 
                          type="text" 
                          value={duration}
                          onChange={(e) => { setDuration(e.target.value); triggerAutosave(); }}
                          placeholder="e.g. 14.5 hours"
                          className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-hidden"
                        />
                      </div>

                      <div className="space-y-1.5 col-span-2">
                        <label className="text-[10px] font-black text-slate-550 uppercase tracking-widest block">Prerequisites (Comma separated)</label>
                        <input 
                          type="text" 
                          value={prerequisites}
                          onChange={(e) => { setPrerequisites(e.target.value); triggerAutosave(); }}
                          placeholder="e.g. Basic Javascript knowledge, HTML fundamentals"
                          className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-850 focus:outline-hidden"
                        />
                      </div>

                      <div className="space-y-1.5 col-span-2">
                        <label className="text-[10px] font-black text-slate-550 uppercase tracking-widest block">Learning Outcomes (Comma separated)</label>
                        <textarea 
                          rows={2}
                          value={outcomes}
                          onChange={(e) => { setOutcomes(e.target.value); triggerAutosave(); }}
                          placeholder="e.g. Build Serverless web apps, understand SSR vs SSG, configure Tailwind"
                          className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-850 focus:outline-hidden leading-relaxed"
                        />
                      </div>

                      <div className="col-span-2 border-t border-slate-100 pt-6 grid grid-cols-1 md:grid-cols-2 gap-5.5">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-550 uppercase tracking-widest block">Course Thumbnail Image URL</label>
                          <input 
                            type="text" 
                            value={imageUrl}
                            onChange={(e) => { setImageUrl(e.target.value); triggerAutosave(); }}
                            placeholder="https://images.unsplash.com/..."
                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-hidden"
                          />
                          {imageUrl && (
                            <div className="mt-2.5 rounded-2xl overflow-hidden aspect-video relative border border-slate-200/80 shadow-xs">
                              <img src={imageUrl} alt="Thumbnail preview" className="w-full h-full object-cover" />
                            </div>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-550 uppercase tracking-widest block">Course Banner Image URL</label>
                          <input 
                            type="text" 
                            value={bannerUrl}
                            onChange={(e) => { setBannerUrl(e.target.value); triggerAutosave(); }}
                            placeholder="https://images.unsplash.com/..."
                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-hidden"
                          />
                          {bannerUrl && (
                            <div className="mt-2.5 rounded-2xl overflow-hidden aspect-video relative border border-slate-200/80 shadow-xs">
                              <img src={bannerUrl} alt="Banner preview" className="w-full h-full object-cover" />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-slate-100">
                      <button 
                        onClick={() => { saveCourseDetails(); setActiveStep(2); }}
                        className="px-6 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-all active:scale-98 shadow-sm"
                      >
                        Save & Next step
                        <ChevronRight className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: Curriculum Builder */}
                {activeStep === 2 && (
                  <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                          <FolderOpen className="w-5.5 h-5.5 text-indigo-655" />
                          Step 2: Curriculum Syllabus Builder
                        </h2>
                        <p className="text-xs text-slate-500 font-semibold mt-1">Structure your course into cohesive modules and subsequent lecture lessons.</p>
                      </div>
                      <button
                        onClick={addChapter}
                        className="px-4 py-2 border border-indigo-200 text-indigo-700 bg-indigo-50/50 hover:bg-indigo-50 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all active:scale-98"
                      >
                        <Plus className="w-4 h-4" />
                        New Module
                      </button>
                    </div>

                    <div className="space-y-5">
                      {!course?.chapters || course.chapters.length === 0 ? (
                        <div className="border border-dashed border-slate-200 rounded-2xl p-12 text-center space-y-3 bg-slate-50/30">
                          <FolderOpen className="w-8 h-8 text-slate-350 mx-auto" />
                          <div>
                            <p className="text-xs font-bold text-slate-700">No syllabus chapters defined yet</p>
                            <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Click "New Module" to start structuring your course outline.</p>
                          </div>
                        </div>
                      ) : (
                        course.chapters.map((ch: any, chIndex: number) => (
                          <div key={ch.id} className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/45">
                            
                            {/* Chapter Node Header */}
                            <div className="bg-white px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
                              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest shrink-0">Module {chIndex + 1}</span>
                                {editingNode?.type === 'chapter' && editingNode.id === ch.id ? (
                                  <input 
                                    type="text"
                                    value={editingNode.val}
                                    onChange={(e) => setEditingNode({ ...editingNode, val: e.target.value })}
                                    onBlur={() => renameChapter(ch.id, editingNode.val)}
                                    onKeyDown={(e) => e.key === 'Enter' && renameChapter(ch.id, editingNode.val)}
                                    className="px-2.5 py-1 bg-white border border-indigo-500 rounded-md text-xs font-bold text-slate-800 focus:outline-hidden"
                                    autoFocus
                                  />
                                ) : (
                                  <span 
                                    onClick={() => setEditingNode({ type: 'chapter', id: ch.id, val: ch.title })}
                                    className="font-extrabold text-slate-800 hover:text-indigo-650 cursor-pointer truncate text-xs"
                                  >
                                    {ch.title}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button 
                                  onClick={() => reorderChapter(ch.id, 'up')}
                                  disabled={chIndex === 0}
                                  className="p-1.5 text-slate-450 hover:text-slate-705 hover:bg-slate-50 disabled:opacity-30 rounded-lg cursor-pointer transition-colors"
                                >
                                  <MoveUp className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={() => reorderChapter(ch.id, 'down')}
                                  disabled={chIndex === course.chapters.length - 1}
                                  className="p-1.5 text-slate-450 hover:text-slate-705 hover:bg-slate-50 disabled:opacity-30 rounded-lg cursor-pointer transition-colors"
                                >
                                  <MoveDown className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={() => setEditingNode({ type: 'chapter', id: ch.id, val: ch.title })}
                                  className="p-1.5 text-[10px] font-bold text-slate-500 hover:text-indigo-650 hover:bg-slate-50 rounded-lg cursor-pointer"
                                >
                                  Rename
                                </button>
                                <button 
                                  onClick={() => deleteChapter(ch.id)}
                                  className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50/50 rounded-lg cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Lesson Nodes List */}
                            <div className="p-4 space-y-2.5">
                              {ch.lessons?.map((les: any, lesIndex: number) => (
                                <div key={les.id} className="bg-white border border-slate-150 rounded-xl p-3 flex items-center justify-between gap-4">
                                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                    <Video className="w-4 h-4 text-indigo-500 shrink-0" />
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest shrink-0">{chIndex + 1}.{lesIndex + 1}</span>
                                    {editingNode?.type === 'lesson' && editingNode.id === les.id ? (
                                      <input 
                                        type="text"
                                        value={editingNode.val}
                                        onChange={(e) => setEditingNode({ ...editingNode, val: e.target.value })}
                                        onBlur={() => renameLesson(les.id, editingNode.val)}
                                        onKeyDown={(e) => e.key === 'Enter' && renameLesson(les.id, editingNode.val)}
                                        className="px-2.5 py-1 bg-white border border-indigo-500 rounded-md text-xs font-bold text-slate-800 focus:outline-hidden"
                                        autoFocus
                                      />
                                    ) : (
                                      <span 
                                        onClick={() => setEditingNode({ type: 'lesson', id: les.id, val: les.title })}
                                        className="text-xs font-semibold text-slate-700 hover:text-indigo-650 cursor-pointer truncate"
                                      >
                                        {les.title}
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0">
                                    <button 
                                      onClick={() => reorderLesson(ch.id, les.id, 'up')}
                                      disabled={lesIndex === 0}
                                      className="p-1 text-slate-455 hover:text-slate-700 hover:bg-slate-50 disabled:opacity-30 rounded-lg cursor-pointer"
                                    >
                                      <MoveUp className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                      onClick={() => reorderLesson(ch.id, les.id, 'down')}
                                      disabled={lesIndex === ch.lessons.length - 1}
                                      className="p-1 text-slate-455 hover:text-slate-700 hover:bg-slate-50 disabled:opacity-30 rounded-lg cursor-pointer"
                                    >
                                      <MoveDown className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                      onClick={() => setEditingNode({ type: 'lesson', id: les.id, val: les.title })}
                                      className="p-1 text-[10px] font-bold text-slate-500 hover:text-indigo-650 hover:bg-slate-50 rounded-lg cursor-pointer"
                                    >
                                      Rename
                                    </button>
                                    <button 
                                      onClick={() => deleteLesson(les.id)}
                                      className="p-1 text-rose-600 hover:text-rose-800 hover:bg-rose-50/50 rounded-lg cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              ))}

                              <button 
                                onClick={() => addLesson(ch.id)}
                                className="w-full py-2.5 bg-white border border-dashed border-slate-200 hover:border-slate-350 rounded-xl text-[10.5px] font-bold text-slate-500 hover:text-slate-800 flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-99"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                Add Lecture Lesson
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="flex justify-end pt-4 border-t border-slate-100">
                      <button 
                        onClick={() => setActiveStep(3)}
                        className="px-6 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-all active:scale-98 shadow-sm"
                      >
                        Next: Video Uploads
                        <ChevronRight className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: Video Studio Upload */}
                {activeStep === 3 && (
                  <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                        <Video className="w-5.5 h-5.5 text-indigo-655" />
                        Step 3: Media & Video Studio
                      </h2>
                      <p className="text-xs text-slate-500 font-semibold mt-1">Select a lecture and upload a direct MP4 lesson video or input a remote media link.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="md:col-span-1 border border-slate-200/80 rounded-2xl bg-slate-50/45 p-4.5 space-y-3 max-h-[380px] overflow-y-auto">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Lesson Selector</span>
                        {course?.chapters?.map((ch: any) => (
                          <div key={ch.id} className="space-y-1.5">
                            <span className="text-[9px] font-black text-slate-450 uppercase tracking-wider block">{ch.title}</span>
                            {ch.lessons?.map((les: any) => (
                              <button
                                key={les.id}
                                onClick={() => selectLesson(les)}
                                className={`w-full text-left p-2.5 rounded-lg text-xs font-bold transition-all truncate block cursor-pointer ${
                                  selectedLessonId === les.id
                                    ? 'bg-indigo-650 text-white shadow-xs'
                                    : 'hover:bg-slate-100 text-slate-700'
                                }`}
                              >
                                {les.title}
                              </button>
                            ))}
                          </div>
                        ))}
                      </div>

                      <div className="md:col-span-2 space-y-5">
                        {selectedLessonId ? (
                          <div className="border border-slate-200/80 rounded-2xl p-5 bg-white space-y-4">
                            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                              <span className="text-xs font-black text-slate-800 uppercase tracking-wider">Uploading Lecture Media</span>
                              <span className="text-xs text-indigo-650 font-bold bg-indigo-50 px-2.5 py-1 rounded-full">Active Selection</span>
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-[10px] font-black text-slate-550 uppercase tracking-widest block">Video Lecture Summary / Content Notes</label>
                              <textarea 
                                rows={3}
                                value={lessonContent}
                                onChange={(e) => setLessonContent(e.target.value)}
                                placeholder="Provide details about what is taught in this video lecture..."
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-hidden"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-[10px] font-black text-slate-550 uppercase tracking-widest block">Remote Media URL (YouTube/Vimeo/S3 CDN)</label>
                              <input 
                                type="text" 
                                value={lessonVideoUrl}
                                onChange={(e) => setLessonVideoUrl(e.target.value)}
                                placeholder="https://example.com/lecture-video.mp4"
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-hidden"
                              />
                            </div>

                            <div className="border-t border-slate-100 pt-4">
                              <MediaUpload
                                onUploadSuccess={(url) => {
                                  setLessonVideoUrl(url);
                                  showToast('Video upload synced successfully.');
                                }}
                                onRemove={() => setLessonVideoUrl('')}
                                initialValue={lessonVideoUrl}
                                maxSizeMB={100}
                                label="Direct File Uploader"
                              />
                            </div>

                            <div className="flex justify-end pt-2">
                              <button 
                                onClick={saveLessonMedia}
                                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-850 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-98"
                              >
                                <Save className="w-3.5 h-3.5" />
                                Save Lesson Video
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="border border-dashed border-slate-200 rounded-2xl p-14 text-center space-y-3 bg-white">
                            <Video className="w-8 h-8 text-slate-300 mx-auto" />
                            <div>
                              <p className="text-xs font-bold text-slate-700">No active lecture selected</p>
                              <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Please select a lesson on the left to configure its video content.</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-slate-100">
                      <button 
                        onClick={() => setActiveStep(4)}
                        className="px-6 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-all active:scale-98 shadow-sm"
                      >
                        Next: Resources & Tasks
                        <ChevronRight className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 4: Notes & Companion Resources */}
                {activeStep === 4 && (
                  <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                        <FileText className="w-5.5 h-5.5 text-indigo-655" />
                        Step 4: Companion Resources & Course Projects
                      </h2>
                      <p className="text-xs text-slate-500 font-semibold mt-1">Upload companion files (PDFs, ZIPs, worksheets) for individual lessons and set class projects.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="md:col-span-1 border border-slate-200/80 rounded-2xl bg-slate-50/45 p-4.5 space-y-3 max-h-[380px] overflow-y-auto">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Lesson Selector</span>
                        {course?.chapters?.map((ch: any) => (
                          <div key={ch.id} className="space-y-1.5">
                            <span className="text-[9px] font-black text-slate-455 uppercase tracking-wider block">{ch.title}</span>
                            {ch.lessons?.map((les: any) => (
                              <button
                                key={les.id}
                                onClick={() => selectLesson(les)}
                                className={`w-full text-left p-2.5 rounded-lg text-xs font-bold transition-all truncate block cursor-pointer ${
                                  selectedLessonId === les.id
                                    ? 'bg-indigo-650 text-white shadow-xs'
                                    : 'hover:bg-slate-100 text-slate-700'
                                }`}
                              >
                                {les.title}
                              </button>
                            ))}
                          </div>
                        ))}
                      </div>

                      <div className="md:col-span-2 space-y-6">
                        {selectedLessonId ? (
                          <div className="border border-slate-200/80 rounded-2xl p-5 bg-white space-y-4">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest block border-b border-slate-100 pb-2">File Companion Resources</span>
                            
                            <div className="space-y-2">
                              {resources?.length === 0 ? (
                                <p className="text-[10.5px] text-slate-400 font-semibold italic text-center py-2">No attachments uploaded for this lecture yet.</p>
                              ) : (
                                resources.map((res) => (
                                  <div key={res.id} className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                      <span className="text-xs font-bold text-slate-705 truncate block">{res.title}</span>
                                      <span className="text-[9px] font-bold text-slate-450 tracking-wider block mt-0.5">{res.fileSize} • {res.fileUrl}</span>
                                    </div>
                                    <button
                                      onClick={() => handleDeleteResource(res.id)}
                                      className="p-1.5 text-rose-650 hover:text-rose-800 hover:bg-rose-50 rounded-lg cursor-pointer shrink-0"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))
                              )}
                            </div>

                            <div className="bg-slate-50/55 border border-slate-200 rounded-2xl p-4.5 space-y-3">
                              <span className="text-[9px] font-black text-slate-450 uppercase tracking-wider block">Add Companion Resource Link</span>
                              <div className="space-y-3">
                                <input 
                                  type="text"
                                  value={newResourceTitle}
                                  onChange={(e) => setNewResourceTitle(e.target.value)}
                                  placeholder="Resource Title (e.g. Starter Pack PDF)"
                                  className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-hidden"
                                />
                                <input 
                                  type="text"
                                  value={newResourceFileUrl}
                                  onChange={(e) => setNewResourceFileUrl(e.target.value)}
                                  placeholder="Download Link URL"
                                  className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-hidden"
                                />
                                <div className="flex justify-end">
                                  <button
                                    onClick={handleAddResource}
                                    className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-all active:scale-98"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                    Add Companion File
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="border border-dashed border-slate-200 rounded-2xl p-14 text-center space-y-3 bg-white">
                            <FileText className="w-8 h-8 text-slate-350 mx-auto" />
                            <div>
                              <p className="text-xs font-bold text-slate-700">No active lecture selected</p>
                              <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Please select a lesson on the left to attach companion resource documents.</p>
                            </div>
                          </div>
                        )}

                        {/* Course-level Projects/Assignments */}
                        <div className="border border-slate-200/80 rounded-2xl p-5 bg-white space-y-4">
                          <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest block border-b border-slate-100 pb-2">Course Assignments / Capstones</span>
                          
                          <div className="space-y-3">
                            {assignments.length === 0 ? (
                              <p className="text-[10.5px] text-slate-400 font-semibold italic text-center py-2">No projects or assignments defined for this course yet.</p>
                            ) : (
                              assignments.map((asg) => (
                                <div key={asg.id} className="bg-slate-50 border border-slate-200/85 rounded-xl p-4 flex items-start justify-between gap-4">
                                  <div className="min-w-0">
                                    <span className="text-xs font-bold text-slate-800 block">{asg.title}</span>
                                    <p className="text-[10.5px] text-slate-500 font-semibold block mt-1 leading-relaxed">{asg.description}</p>
                                    <span className="text-[9px] font-black text-indigo-700 bg-indigo-50 border border-indigo-150 px-2 py-0.5 rounded-md mt-2.5 inline-block">Max Score: {asg.maxScore} XP</span>
                                  </div>
                                  <button
                                    onClick={() => handleDeleteAssignment(asg.id)}
                                    className="p-1.5 text-rose-650 hover:text-rose-805 hover:bg-rose-50 rounded-lg cursor-pointer shrink-0"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))
                            )}
                          </div>

                          <div className="bg-slate-50/50 border border-slate-200 rounded-2xl p-4.5 space-y-3">
                            <span className="text-[9px] font-black text-slate-450 uppercase tracking-wider block">Create New Capstone Project</span>
                            <div className="space-y-3">
                              <input 
                                type="text"
                                value={newAssignmentTitle}
                                onChange={(e) => setNewAssignmentTitle(e.target.value)}
                                placeholder="Project Title (e.g. Build a Serverless Portfolio)"
                                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-805 focus:outline-hidden"
                              />
                              <textarea 
                                rows={2.5}
                                value={newAssignmentDesc}
                                onChange={(e) => setNewAssignmentDesc(e.target.value)}
                                placeholder="Describe the instructions and goals for this capstone project..."
                                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-805 focus:outline-hidden leading-relaxed"
                              />
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-black text-slate-450 uppercase tracking-wider">Points weight:</span>
                                  <input 
                                    type="number"
                                    value={newAssignmentMaxScore}
                                    onChange={(e) => setNewAssignmentMaxScore(Number(e.target.value))}
                                    className="w-20 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden"
                                  />
                                </div>
                                <button
                                  onClick={handleAddAssignment}
                                  className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-all active:scale-98"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  Add Project
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-slate-100">
                      <button 
                        onClick={() => setActiveStep(5)}
                        className="px-6 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-all active:scale-98 shadow-sm"
                      >
                        Next: Pricing & Distribution
                        <ChevronRight className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 5: Pricing & Monetization */}
                {activeStep === 5 && (
                  <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                        <Coins className="w-5.5 h-5.5 text-indigo-655" />
                        Step 5: Pricing, Visibility, & Distribution
                      </h2>
                      <p className="text-xs text-slate-500 font-semibold mt-1">Define your monetization tier model and publish schedules. All updates auto-save.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="border border-slate-250/70 rounded-2xl p-5 space-y-4.5 bg-white shadow-xs">
                        <div className="flex items-center gap-2">
                          <Coins className="w-5 h-5 text-emerald-600" />
                          <span className="text-xs font-black text-slate-850 uppercase tracking-widest">Monetisation Model</span>
                        </div>

                        <div className="space-y-4">
                          <div className="flex flex-col gap-3">
                            <label className="flex items-center gap-2.5 text-xs font-extrabold text-slate-700 cursor-pointer">
                              <input 
                                type="radio" 
                                name="tier"
                                checked={price === 0}
                                onChange={() => { setPrice(0); triggerAutosave(); }}
                                className="text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                              />
                              Free Course Tier
                            </label>
                            <label className="flex items-center gap-2.5 text-xs font-extrabold text-slate-705 cursor-pointer">
                              <input 
                                type="radio" 
                                name="tier"
                                checked={price > 0}
                                onChange={() => { setPrice(49.99); triggerAutosave(); }}
                                className="text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                              />
                              Paid/Premium Course Tier
                            </label>
                          </div>

                          {price > 0 && (
                            <div className="space-y-1.5 animate-fadeIn">
                              <label className="text-[10px] font-black text-slate-550 uppercase tracking-widest block">Price Value (USD)</label>
                              <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-slate-400">$</span>
                                <input 
                                  type="number"
                                  value={price}
                                  onChange={(e) => { setPrice(Number(e.target.value)); triggerAutosave(); }}
                                  step="0.01"
                                  placeholder="49.99"
                                  className="w-full pl-8 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-extrabold text-slate-800 focus:outline-hidden"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="border border-slate-250/70 rounded-2xl p-5 space-y-4.5 bg-white shadow-xs">
                        <div className="flex items-center gap-2">
                          <Eye className="w-5 h-5 text-indigo-600" />
                          <span className="text-xs font-black text-slate-850 uppercase tracking-widest">Visibility Status</span>
                        </div>

                        <div className="space-y-3.5">
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="text-xs font-bold text-slate-800 block">Current Status</span>
                              <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">Determine if visible to global catalog searches.</span>
                            </div>
                            <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-lg border ${
                              course?.isPublished 
                                ? 'bg-emerald-50 border-emerald-150 text-emerald-700' 
                                : 'bg-amber-50 border-amber-150 text-amber-700'
                            }`}>
                              {course?.isPublished ? 'Live Published' : 'In Draft'}
                            </span>
                          </div>

                          <div className="border-t border-slate-100 pt-3">
                            <span className="text-[9.5px] font-black text-slate-450 uppercase tracking-wider block">Commission Split Note</span>
                            <p className="text-[10.5px] text-slate-500 font-semibold mt-1.5 leading-relaxed">
                              DERSOO deducts a standardized 10-20% commission on course sales depending on the Pro Instructor plan active. Student checkouts are secured via SSL transactions.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-slate-100">
                      <button 
                        onClick={() => setActiveStep(6)}
                        className="px-6 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-all active:scale-98 shadow-sm"
                      >
                        Next: Review & Validation
                        <ChevronRight className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 6: Publish & Validation */}
                {activeStep === 6 && (
                  <div className="space-y-6">
                    
                    {/* Visual Meter / Quality Index */}
                    <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                            <BookCheck className="w-5.5 h-5.5 text-indigo-655" />
                            Step 6: Course Validation Checklist
                          </h2>
                          <p className="text-xs text-slate-550 font-semibold mt-1">Review the publish readiness before listing your course in the DERSOO marketplace.</p>
                        </div>
                        
                        {/* readiness meter */}
                        <div className="flex items-center gap-3 bg-slate-50 border border-slate-150 px-4.5 py-3 rounded-2xl shrink-0">
                          <div className="relative w-12 h-12 flex items-center justify-center">
                            <svg className="w-12 h-12 transform -rotate-90">
                              <circle cx="24" cy="24" r="20" stroke="#F1F5F9" strokeWidth="4" fill="transparent" />
                              <circle 
                                cx="24" 
                                cy="24" 
                                r="20" 
                                stroke={isReadyToPublish ? '#10B981' : '#6366F1'} 
                                strokeWidth="4" 
                                fill="transparent" 
                                strokeDasharray={2 * Math.PI * 20}
                                strokeDashoffset={2 * Math.PI * 20 * (1 - readinessScore / 100)}
                                className="transition-all duration-700 ease-out"
                              />
                            </svg>
                            <span className="absolute text-[10px] font-black text-slate-800">{readinessScore}%</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Readiness Score</span>
                            <span className="text-xs font-extrabold text-slate-805 block mt-0.5">
                              {isReadyToPublish ? 'Ready to launch!' : 'Action items pending'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Real-time Checklist divided by categories */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        
                        {/* Details & Metadata Box */}
                        <div className="border border-slate-200/80 rounded-2xl p-5 bg-slate-50/20 space-y-3.5">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Metadata & Outline Details</span>
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className={validateChecklist.hasTitle ? 'text-slate-805' : 'text-slate-450'}>Descriptive course title (min 5 chars)</span>
                              {validateChecklist.hasTitle ? <Check className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
                            </div>
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className={validateChecklist.hasSubtitle ? 'text-slate-805' : 'text-slate-450'}>Subtitle tagline description (min 10 chars)</span>
                              {validateChecklist.hasSubtitle ? <Check className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
                            </div>
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className={validateChecklist.hasDescription ? 'text-slate-805' : 'text-slate-450'}>Full outline syllabus text (min 20 chars)</span>
                              {validateChecklist.hasDescription ? <Check className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
                            </div>
                          </div>
                        </div>

                        {/* Course Assets Box */}
                        <div className="border border-slate-200/80 rounded-2xl p-5 bg-slate-50/20 space-y-3.5">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Course Media Assets</span>
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className={validateChecklist.hasThumbnail ? 'text-slate-805' : 'text-slate-450'}>Course listing square thumbnail url</span>
                              {validateChecklist.hasThumbnail ? <Check className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
                            </div>
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className={validateChecklist.hasBanner ? 'text-slate-805' : 'text-slate-450'}>Full-width landscape header banner image</span>
                              {validateChecklist.hasBanner ? <Check className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
                            </div>
                          </div>
                        </div>

                        {/* Chapters & Lessons Box */}
                        <div className="border border-slate-200/80 rounded-2xl p-5 bg-slate-50/20 space-y-3.5">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Syllabus Outline structure</span>
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className={validateChecklist.hasChapters ? 'text-slate-850' : 'text-slate-450'}>At least one curriculum chapter module</span>
                              {validateChecklist.hasChapters ? <Check className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
                            </div>
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className={validateChecklist.hasLessons ? 'text-slate-850' : 'text-slate-455'}>At least one lecture lesson outline</span>
                              {validateChecklist.hasLessons ? <Check className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
                            </div>
                          </div>
                        </div>

                        {/* Video & Monetization Box */}
                        <div className="border border-slate-200/80 rounded-2xl p-5 bg-slate-50/20 space-y-3.5">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Video Content & Pricing</span>
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className={validateChecklist.hasVideos ? 'text-slate-850' : 'text-slate-455'}>At least one lesson video upload</span>
                              {validateChecklist.hasVideos ? <Check className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
                            </div>
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className={validateChecklist.hasPricing ? 'text-slate-850' : 'text-slate-455'}>monetisation enrollment tier configured</span>
                              {validateChecklist.hasPricing ? <Check className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
                            </div>
                          </div>
                        </div>

                      </div>

                      {/* Missing Requirements recommendations panel */}
                      {!isReadyToPublish && (
                        <div className="p-5 bg-amber-50/60 border border-amber-150 rounded-2xl text-slate-800 text-xs font-bold space-y-3">
                          <div className="flex items-center gap-2">
                            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                            <span className="text-xs font-extrabold text-amber-900">Unresolved Publishing Blockers ({checklistItemsCount - completedChecklistCount})</span>
                          </div>
                          
                          <ul className="list-disc pl-5.5 space-y-1.5 font-semibold text-slate-650">
                            {!validateChecklist.hasTitle && <li>Add a descriptive course title (min 5 chars)</li>}
                            {!validateChecklist.hasSubtitle && <li>Specify a course subtitle description (min 10 chars)</li>}
                            {!validateChecklist.hasDescription && <li>Write a detailed course summary outline description (min 20 chars)</li>}
                            {!validateChecklist.hasThumbnail && <li>Provide a square thumbnail image URL to catch student eyes</li>}
                            {!validateChecklist.hasBanner && <li>Add a course header banner landscape image</li>}
                            {!validateChecklist.hasChapters && <li>Create at least one curriculum chapter module structure</li>}
                            {!validateChecklist.hasLessons && <li>Add at least one lecture lesson inside modules</li>}
                            {!validateChecklist.hasVideos && <li>Upload at least one lesson video media content</li>}
                          </ul>
                        </div>
                      )}

                      <div className="flex items-center justify-between border-t border-slate-100 pt-5">
                        <span className="text-xs text-slate-550 font-bold">Configure final publish distribution options</span>
                        {course?.isPublished ? (
                          <button
                            onClick={handleUnpublishCourse}
                            className="px-6 py-2.5 bg-slate-900 hover:bg-slate-850 text-white font-bold rounded-xl text-xs cursor-pointer shadow-xs transition-all hover:scale-98"
                          >
                            Unpublish Live Catalog
                          </button>
                        ) : (
                          <button
                            onClick={() => setIsPublishModalOpen(true)}
                            className={`px-6 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm transition-all active:scale-98 ${
                              isReadyToPublish 
                                ? 'bg-indigo-650 hover:bg-indigo-700 text-white'
                                : 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            <Sparkles className="w-4 h-4" />
                            Configure Publish Release
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              // Live Student Preview Simulator Mode
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="flex flex-col items-center gap-6 h-full pb-20"
              >
                {/* Simulator Device Frame Picker bar */}
                <div className="flex items-center gap-2.5 bg-white border border-slate-205 px-4 py-2 rounded-2xl shadow-xs">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">Simulator Device Viewport:</span>
                  <button
                    onClick={() => setPreviewDevice('desktop')}
                    className={`p-2 rounded-xl flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
                      previewDevice === 'desktop' ? 'bg-slate-100 text-slate-900 font-extrabold' : 'text-slate-450 hover:text-slate-700'
                    }`}
                  >
                    <Laptop className="w-4 h-4" />
                    Desktop
                  </button>
                  <button
                    onClick={() => setPreviewDevice('tablet')}
                    className={`p-2 rounded-xl flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
                      previewDevice === 'tablet' ? 'bg-slate-100 text-slate-900 font-extrabold' : 'text-slate-450 hover:text-slate-700'
                    }`}
                  >
                    <Tablet className="w-4 h-4" />
                    Tablet
                  </button>
                  <button
                    onClick={() => setPreviewDevice('mobile')}
                    className={`p-2 rounded-xl flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
                      previewDevice === 'mobile' ? 'bg-slate-100 text-slate-900 font-extrabold' : 'text-slate-450 hover:text-slate-700'
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                    Mobile Frame
                  </button>
                </div>

                {/* Simulated Viewport Frame container */}
                <div 
                  className={`bg-white border shadow-2xl relative transition-all duration-300 flex flex-col ${
                    previewDevice === 'desktop' ? 'w-full h-full min-h-[550px] rounded-3xl border-slate-200' :
                    previewDevice === 'tablet' ? 'w-[768px] h-[900px] rounded-3xl border-slate-300' :
                    'w-[380px] h-[760px] rounded-[40px] border-[12px] border-slate-900 shadow-xl overflow-hidden'
                  }`}
                >
                  
                  {/* Smartphone camera bezel slot */}
                  {previewDevice === 'mobile' && (
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-900 rounded-b-2xl z-30 flex items-center justify-center">
                      <div className="w-2.5 h-2.5 rounded-full bg-slate-800 mr-2" />
                      <div className="w-12 h-1 bg-slate-850 rounded-full" />
                    </div>
                  )}

                  {/* Browser simulated Header URL */}
                  <div className={`bg-slate-100 px-4 py-2 border-b border-slate-200 flex items-center justify-between text-[10px] text-slate-450 font-bold shrink-0 ${previewDevice === 'mobile' ? 'pt-8' : ''}`}>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    </div>
                    <div className="bg-white border border-slate-200 px-3 py-1 rounded-lg text-slate-500 font-medium truncate w-60 text-center">
                      https://dersoo.edu/courses/preview
                    </div>
                    <div className="w-8" />
                  </div>

                  {/* Student View Mockup Inner Canvas */}
                  <div className="flex-1 overflow-y-auto bg-white p-4.5 space-y-5">
                    
                    {/* Course Banner Hero banner */}
                    <div className="rounded-2xl overflow-hidden relative aspect-video border border-slate-100 shadow-xs bg-slate-900 flex items-center justify-center">
                      {simulatedLessonVideo ? (
                        // Mock Video Player controls
                        <div className="absolute inset-0 bg-slate-950 flex flex-col justify-between p-4">
                          <div className="flex justify-between items-center text-[10px] font-bold text-white/85 bg-slate-900/60 p-2 rounded-xl backdrop-blur-xs">
                            <span className="truncate">Now Playing: Lecture video</span>
                            <span className="bg-indigo-600 px-2 py-0.5 rounded text-[8px] uppercase tracking-wider">PREVIEW MODE</span>
                          </div>
                          
                          <div className="flex justify-center items-center">
                            <button 
                              onClick={() => setIsPlayingVideo(!isPlayingVideo)}
                              className="w-14 h-14 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center backdrop-blur-md transition-all scale-100 hover:scale-105 active:scale-95 border border-white/25 cursor-pointer shadow-lg"
                            >
                              {isPlayingVideo ? <RotateCcw className="w-6 h-6" /> : <Play className="w-6 h-6 fill-white ml-1" />}
                            </button>
                          </div>

                          <div className="space-y-2">
                            <div className="h-1 bg-white/20 rounded-full overflow-hidden">
                              <div className={`h-full bg-indigo-500 transition-all ${isPlayingVideo ? 'w-2/3 duration-1000' : 'w-0'}`} />
                            </div>
                            <div className="flex justify-between items-center text-[9px] font-bold text-white/70">
                              <span>{isPlayingVideo ? '01:24' : '00:00'}</span>
                              <span>02:45</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <>
                          <img src={imageUrl || '/placeholder.png'} alt="Course Thumbnail" className="absolute inset-0 w-full h-full object-cover opacity-60" />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                          <div className="relative z-10 text-center p-4">
                            <Play className="w-12 h-12 text-white/90 mx-auto drop-shadow-md cursor-pointer" />
                            <span className="text-[10px] font-bold text-white tracking-widest block mt-2 uppercase">Video outline placeholder</span>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Meta stats details */}
                    <div className="space-y-2">
                      <span className="text-[9.5px] font-black text-indigo-700 bg-indigo-50 border border-indigo-150 px-2.5 py-1 rounded-full uppercase tracking-wider w-fit inline-block">
                        {category} • {level}
                      </span>
                      <h3 className="font-heading font-extrabold text-base text-slate-900 leading-tight">{title}</h3>
                      <p className="text-xs text-slate-500 font-semibold leading-relaxed">{subtitle}</p>
                    </div>

                    {/* Enrollment CTA Block Card */}
                    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex items-center justify-between gap-4">
                      <div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Enrollment Price</span>
                        <span className="font-extrabold text-sm text-slate-905 block mt-0.5">
                          {price === 0 ? 'Free Enrollment' : `$${price.toFixed(2)} USD`}
                        </span>
                      </div>
                      <button className="px-5 py-2.5 bg-indigo-650 text-white rounded-xl text-xs font-bold cursor-not-allowed">
                        Mock Enrollment CTA
                      </button>
                    </div>

                    {/* Simulator content Tabs selectors */}
                    <div className="flex border-b border-slate-150 text-xs font-bold text-slate-450 shrink-0">
                      <button
                        onClick={() => setPreviewTab('syllabus')}
                        className={`flex-1 pb-2 border-b-2 transition-all ${
                          previewTab === 'syllabus' ? 'border-indigo-600 text-indigo-950 font-extrabold' : 'border-transparent hover:text-slate-700'
                        }`}
                      >
                        Syllabus
                      </button>
                      <button
                        onClick={() => setPreviewTab('info')}
                        className={`flex-1 pb-2 border-b-2 transition-all ${
                          previewTab === 'info' ? 'border-indigo-600 text-indigo-950 font-extrabold' : 'border-transparent hover:text-slate-700'
                        }`}
                      >
                        About Course
                      </button>
                      <button
                        onClick={() => setPreviewTab('quizzes')}
                        className={`flex-1 pb-2 border-b-2 transition-all ${
                          previewTab === 'quizzes' ? 'border-indigo-600 text-indigo-950 font-extrabold' : 'border-transparent hover:text-slate-700'
                        }`}
                      >
                        Projects & Tasks
                      </button>
                    </div>

                    {/* Tab panels inner renderer */}
                    <div className="text-slate-750">
                      
                      {previewTab === 'syllabus' && (
                        <div className="space-y-3">
                          {course?.chapters?.length === 0 ? (
                            <p className="text-xs text-slate-400 italic py-4 text-center font-semibold">No syllabus modules outline defined.</p>
                          ) : (
                            course?.chapters?.map((ch: any, idx: number) => (
                              <div key={ch.id} className="border border-slate-150 rounded-xl bg-slate-50/50 p-3 space-y-2.5">
                                <span className="text-[10px] font-black text-slate-800 block">Module {idx + 1}: {ch.title}</span>
                                <div className="space-y-1.5">
                                  {ch.lessons?.map((les: any, lesIdx: number) => {
                                    const isSimSelected = simulatedLessonId === les.id;
                                    return (
                                      <button
                                        key={les.id}
                                        onClick={() => {
                                          setSimulatedLessonId(les.id);
                                          setSimulatedLessonVideo(les.videoUrl || '');
                                          setSimulatedLessonNotes(les.content || '');
                                          setSimulatedLessonResources(les.resources || []);
                                          setIsPlayingVideo(false);
                                        }}
                                        className={`w-full text-left p-2.5 rounded-lg flex items-center justify-between text-[11px] font-bold transition-all border cursor-pointer ${
                                          isSimSelected 
                                            ? 'bg-indigo-600 border-indigo-700 text-white shadow-xs' 
                                            : 'bg-white border-slate-200/80 hover:bg-slate-50 text-slate-700'
                                        }`}
                                      >
                                        <div className="flex items-center gap-2 truncate">
                                          <Video className={`w-3.5 h-3.5 ${isSimSelected ? 'text-white' : 'text-indigo-500'}`} />
                                          <span className="truncate">{idx + 1}.{lesIdx + 1}: {les.title}</span>
                                        </div>
                                        {les.videoUrl && (
                                          <span className={`text-[8px] font-black uppercase tracking-widest px-1 py-0.5 rounded ${
                                            isSimSelected ? 'text-indigo-100 bg-indigo-700' : 'text-indigo-650 bg-indigo-50'
                                          }`}>
                                            Video
                                          </span>
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )}

                      {previewTab === 'info' && (
                        <div className="space-y-4.5 text-xs text-slate-700 leading-relaxed font-semibold">
                          <div>
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Learning Outcomes</span>
                            <div className="flex flex-wrap gap-1.5">
                              {outcomes ? outcomes.split(',').map((out, idx) => (
                                <span key={idx} className="bg-emerald-50 border border-emerald-100 text-emerald-805 px-2.5 py-1 rounded-lg font-bold flex items-center gap-1">
                                  <Check className="w-3 h-3 text-emerald-600 stroke-[3px]" />
                                  {out.trim()}
                                </span>
                              )) : <p className="text-slate-400 italic">No outcomes defined yet.</p>}
                            </div>
                          </div>

                          <div>
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Syllabus Overview Description</span>
                            <p className="text-slate-700 whitespace-pre-line leading-relaxed font-semibold">{descriptionText || 'Provide full description outline.'}</p>
                          </div>

                          <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-3">
                            <div>
                              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Prerequisites</span>
                              <p className="text-slate-700 font-bold">{prerequisites || 'None specified.'}</p>
                            </div>
                            <div>
                              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Duration</span>
                              <p className="text-slate-700 font-bold">{duration || 'Not specified.'}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {previewTab === 'quizzes' && (
                        <div className="space-y-3">
                          {assignments.length === 0 ? (
                            <p className="text-xs text-slate-400 italic py-4 text-center font-semibold">No active projects or assignments attached.</p>
                          ) : (
                            assignments.map((asg) => (
                              <div key={asg.id} className="border border-slate-150 rounded-xl p-3 bg-slate-50/50 flex items-start justify-between gap-3 text-xs font-semibold">
                                <div>
                                  <span className="font-extrabold text-slate-800 block">{asg.title}</span>
                                  <span className="text-slate-500 font-medium block mt-1 leading-relaxed">{asg.description}</span>
                                </div>
                                <span className="text-[8.5px] font-black text-indigo-700 bg-indigo-50 border border-indigo-150 px-1.5 py-0.5 rounded shrink-0">XP Weight: {asg.maxScore}</span>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </main>
      </div>

      {/* Interactive Publish Confirmation / Success Modal Overlay */}
      <AnimatePresence>
        {isPublishModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-55 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white border border-slate-200 rounded-[32px] w-full max-w-lg p-6 sm:p-8 shadow-2xl space-y-6 overflow-hidden relative"
            >
              
              {!isPublishSuccess ? (
                // Step A: Checklist Validation & Schedule Controls
                <div className="space-y-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="font-heading font-extrabold text-lg text-slate-900 tracking-tight">Distribution & Launch Settings</h2>
                      <p className="text-xs text-slate-550 font-semibold mt-1">Verify catalog criteria requirements and set release schedule configurations.</p>
                    </div>
                    <button 
                      onClick={() => setIsPublishModalOpen(false)}
                      className="p-1 rounded-lg text-slate-450 hover:text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <ArrowLeft className="w-4.5 h-4.5" />
                    </button>
                  </div>

                  <div className="h-px bg-slate-100" />

                  {/* Readiness check checklist summary */}
                  <div className="space-y-3 bg-slate-50 border border-slate-200 p-4.5 rounded-2xl">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Requirements status checklist</span>
                      <span className={`text-[9.5px] font-black px-2 py-0.5 rounded border ${
                        isReadyToPublish ? 'bg-emerald-50 border-emerald-150 text-emerald-805' : 'bg-rose-50 border-rose-150 text-rose-805'
                      }`}>
                        {isReadyToPublish ? 'VALIDATED' : 'INCOMPLETE'}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs font-bold text-slate-655">
                      <div className="flex items-center gap-2">
                        {validateChecklist.hasTitle && validateChecklist.hasDescription ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-500" />
                        )}
                        <span>Metadata Title & Taglines</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {validateChecklist.hasThumbnail && validateChecklist.hasBanner ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-500" />
                        )}
                        <span>Banner & Thumbnail assets</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {validateChecklist.hasChapters && validateChecklist.hasLessons ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-500" />
                        )}
                        <span>Syllabus Chapter modules outline</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {validateChecklist.hasVideos ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-500" />
                        )}
                        <span>Lecture video media uploads</span>
                      </div>
                    </div>
                  </div>

                  {/* Scheduled Release Date Picker */}
                  <div className="border border-slate-200/80 rounded-2xl p-5 bg-white space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="w-4.5 h-4.5 text-indigo-650" />
                        <span className="text-xs font-black text-slate-800 uppercase tracking-wider">Release Launch Schedule</span>
                      </div>
                    </div>

                    <div className="space-y-3.5">
                      <div className="flex items-center gap-6">
                        <label className="flex items-center gap-2 text-xs font-extrabold text-slate-705 cursor-pointer">
                          <input 
                            type="radio" 
                            name="scheduleMode"
                            checked={publishImmediately}
                            onChange={() => setPublishImmediately(true)}
                            className="text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                          />
                          Publish Immediately
                        </label>
                        <label className="flex items-center gap-2 text-xs font-extrabold text-slate-705 cursor-pointer">
                          <input 
                            type="radio" 
                            name="scheduleMode"
                            checked={!publishImmediately}
                            onChange={() => setPublishImmediately(false)}
                            className="text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                          />
                          Schedule Release Date
                        </label>
                      </div>

                      {!publishImmediately && (
                        <div className="grid grid-cols-2 gap-3 pt-2.5 animate-fadeIn">
                          <div className="space-y-1">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Date</label>
                            <input 
                              type="date"
                              value={publishDate}
                              onChange={(e) => setPublishDate(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-slate-205 rounded-xl text-xs font-bold text-slate-705 focus:outline-hidden"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Time</label>
                            <input 
                              type="time"
                              value={publishTime}
                              onChange={(e) => setPublishTime(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-slate-205 rounded-xl text-xs font-bold text-slate-755 focus:outline-hidden"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => setIsPublishModalOpen(false)}
                      className="px-5 py-2.5 border border-slate-200 hover:border-slate-350 text-slate-655 hover:text-slate-800 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handlePublishCourse}
                      disabled={!isReadyToPublish || isScheduling}
                      className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                        isReadyToPublish
                          ? 'bg-indigo-650 hover:bg-indigo-700 text-white shadow-sm'
                          : 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {isScheduling && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                      {publishImmediately ? 'Confirm & Go Live Now' : 'Schedule Launch Date'}
                    </button>
                  </div>
                </div>
              ) : (
                // Step B: Success View with Custom confetti-style SVG particles & mockup card
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-6 text-center"
                >
                  
                  {/* SVG Particles CONFETTI animation mockup */}
                  <div className="relative w-20 h-20 bg-indigo-50 border border-indigo-150 rounded-full flex items-center justify-center mx-auto shadow-sm overflow-visible">
                    <Award className="w-10 h-10 text-indigo-600 relative z-10" />
                    
                    {/* CONFETTI SVG particles */}
                    <div className="absolute inset-0 -m-8 pointer-events-none">
                      <Sparkle className="w-3.5 h-3.5 text-amber-500 absolute top-4 left-0 animate-bounce" />
                      <Sparkle className="w-4 h-4 text-emerald-450 absolute bottom-2 right-1 animate-ping" />
                      <Sparkle className="w-3 h-3 text-indigo-400 absolute top-2 right-3 animate-pulse" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h2 className="font-heading font-extrabold text-xl text-slate-900 tracking-tight">Your Course is officially Published!</h2>
                    <p className="text-xs text-slate-500 font-semibold leading-relaxed max-w-sm mx-auto">
                      Congratulations! Your course is now active and listed in the DERSOO Global Marketplace catalog.
                    </p>
                  </div>

                  {/* Mock Listing Card */}
                  <div className="bg-slate-50 border border-slate-200 rounded-3xl p-4.5 flex gap-4 text-left max-w-md mx-auto">
                    <div className="w-20.5 aspect-video shrink-0 rounded-xl overflow-hidden border border-slate-150 bg-slate-900 shadow-inner">
                      <img src={imageUrl || '/placeholder.png'} alt="Course Thumbnail" className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <span className="text-[8px] font-black text-indigo-700 bg-indigo-50 border border-indigo-150 px-2 py-0.5 rounded-md uppercase tracking-wider block w-fit">
                        {category}
                      </span>
                      <h4 className="font-heading font-black text-xs text-slate-900 truncate leading-snug">{title}</h4>
                      <p className="text-[10px] text-slate-450 font-bold">
                        {price === 0 ? 'Free Enrollment' : `$${price.toFixed(2)} USD`}
                      </p>
                    </div>
                  </div>

                  {/* Copy Link input mockup */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between text-xs font-bold text-slate-500">
                    <span className="truncate pr-4">https://dersoo.edu/courses/d-{course?.id || 'id'}</span>
                    <button 
                      onClick={() => showToast('Listing link copied to clipboard!')}
                      className="text-xs font-black text-indigo-650 hover:text-indigo-800 shrink-0 cursor-pointer"
                    >
                      Copy Link
                    </button>
                  </div>

                  <div className="flex gap-3 justify-center pt-2">
                    <button 
                      onClick={handleUnpublishCourse}
                      className="px-5 py-2.5 border border-slate-205 text-slate-655 hover:text-slate-800 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Unpublish / Revert Draft
                    </button>
                    <button 
                      onClick={() => {
                        setIsPublishModalOpen(false);
                        setIsPublishSuccess(false);
                      }}
                      className="px-6 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer shadow-sm"
                    >
                      Done Studio
                    </button>
                  </div>

                </motion.div>
              )}

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
