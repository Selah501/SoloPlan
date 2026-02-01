
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Plus, 
  Settings, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Calendar as CalendarIcon, 
  Check,
  Trash2,
  Bell,
  Search,
  Sparkles,
  // Add Target icon import
  Target
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, isToday, startOfWeek, endOfWeek, isSameMonth } from 'date-fns';
import { ko } from 'date-fns/locale';

import { Schedule, Category, ViewMode } from './types';
import { ONBOARDING_SLIDES, CATEGORY_STYLES, REMINDER_OPTIONS } from './constants';
import { loadSchedules, saveSchedules } from './services/storage';
import ScheduleItem from './components/ScheduleItem';
import Toast from './components/Toast';
import { GoogleGenAI, Type } from "@google/genai";

const App: React.FC = () => {
  // --- State ---
  const [view, setView] = useState<ViewMode>('onboarding');
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [onboardingStep, setOnboardingStep] = useState(0);
  const [activeScheduleId, setActiveScheduleId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({ message: '', visible: false });
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Form states
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState<Category>(Category.MEETING);
  const [formStartTime, setFormStartTime] = useState('14:00');
  const [formEndTime, setFormEndTime] = useState('15:00');
  const [formReminder, setFormReminder] = useState('30min');
  const [formNotes, setFormNotes] = useState('');

  // --- Effects ---
  useEffect(() => {
    const data = loadSchedules();
    setSchedules(data);
    
    const hasOnboarded = localStorage.getItem('soloplan_onboarded');
    if (hasOnboarded) {
      setView('dashboard');
    }
  }, []);

  useEffect(() => {
    saveSchedules(schedules);
  }, [schedules]);

  // --- Helpers ---
  const showToast = (message: string) => {
    setToast({ message, visible: true });
  };

  const currentMonthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth));
    const end = endOfWeek(endOfMonth(currentMonth));
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const selectedDateSchedules = useMemo(() => {
    return schedules.filter(s => isSameDay(new Date(s.date), selectedDate))
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [schedules, selectedDate]);

  // --- Actions ---
  const handleOnboardingNext = () => {
    if (onboardingStep < ONBOARDING_SLIDES.length - 1) {
      setOnboardingStep(onboardingStep + 1);
    } else {
      localStorage.setItem('soloplan_onboarded', 'true');
      setView('dashboard');
    }
  };

  const handleOpenForm = (id?: string) => {
    if (id) {
      const s = schedules.find(item => item.id === id);
      if (s) {
        setFormTitle(s.title);
        setFormCategory(s.category);
        setFormStartTime(s.startTime);
        setFormEndTime(s.endTime);
        setFormReminder(s.reminder);
        setFormNotes(s.notes || '');
        setActiveScheduleId(id);
      }
    } else {
      setFormTitle('');
      setFormCategory(Category.MEETING);
      setFormStartTime('14:00');
      setFormEndTime('15:00');
      setFormReminder('30min');
      setFormNotes('');
      setActiveScheduleId(null);
    }
    setView('form');
  };

  const handleSaveSchedule = () => {
    if (!formTitle.trim()) return alert('일정 제목을 입력해주세요.');

    if (activeScheduleId) {
      setSchedules(prev => prev.map(s => s.id === activeScheduleId ? {
        ...s,
        title: formTitle,
        category: formCategory,
        startTime: formStartTime,
        endTime: formEndTime,
        reminder: formReminder,
        notes: formNotes
      } : s));
      showToast('일정이 수정되었습니다');
    } else {
      const newSchedule: Schedule = {
        id: Date.now().toString(),
        title: formTitle,
        date: selectedDate.toISOString(),
        startTime: formStartTime,
        endTime: formEndTime,
        category: formCategory,
        reminder: formReminder,
        notes: formNotes,
        isCompleted: false
      };
      setSchedules(prev => [...prev, newSchedule]);
      showToast('일정이 등록되었습니다');
    }
    setView('dashboard');
  };

  const handleDeleteSchedule = (id: string) => {
    setSchedules(prev => prev.filter(s => s.id !== id));
    setView('dashboard');
    showToast('일정이 삭제되었습니다');
  };

  const handleToggleComplete = (id: string) => {
    setSchedules(prev => prev.map(s => s.id === id ? { ...s, isCompleted: !s.isCompleted } : s));
    showToast('상태가 업데이트되었습니다');
  };

  const handleAiSuggest = async () => {
    // API key check remains but logic follows strict @google/genai guidelines
    if (!process.env.API_KEY) return;
    setIsAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `1인 기업가를 위한 오늘의 일정 3개를 추천해줘. JSON 형식으로 제목(title), 시작시간(startTime, HH:mm), 종료시간(endTime, HH:mm), 카테고리(category: 미팅, 작업, 개인 중 선택)를 포함해줘.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                startTime: { type: Type.STRING },
                endTime: { type: Type.STRING },
                category: { type: Type.STRING }
              }
            }
          }
        }
      });
      // Correctly access .text property from response
      const suggestions = JSON.parse(response.text || '[]');
      if (Array.isArray(suggestions)) {
        const newItems = suggestions.map((s, idx) => ({
          id: `ai-${Date.now()}-${idx}`,
          title: s.title,
          date: selectedDate.toISOString(),
          startTime: s.startTime,
          endTime: s.endTime,
          category: (Object.values(Category).includes(s.category as Category) ? s.category : Category.WORK) as Category,
          reminder: '30min',
          isCompleted: false
        }));
        setSchedules(prev => [...prev, ...newItems]);
        showToast('AI가 추천 일정을 등록했습니다');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsAiLoading(false);
    }
  };

  // --- Renders ---
  
  // Onboarding Screen
  if (view === 'onboarding') {
    const slide = ONBOARDING_SLIDES[onboardingStep];
    return (
      <div className="flex flex-col h-screen bg-white">
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
          <div className="mb-12 p-8 bg-background rounded-full animate-pulse">
            {slide.icon}
          </div>
          <h1 className="text-3xl font-bold text-primary mb-4">{slide.title}</h1>
          <p className="text-medText leading-relaxed break-keep">{slide.description}</p>
          <div className="mt-12 flex gap-2">
            {ONBOARDING_SLIDES.map((_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full transition-all duration-300 ${i === onboardingStep ? 'bg-primary w-6' : 'bg-gray-200'}`} />
            ))}
          </div>
        </div>
        <div className="p-8 pb-12 flex flex-col gap-4">
          <button 
            onClick={handleOnboardingNext}
            className="w-full h-14 bg-primary text-white rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition-transform"
          >
            {onboardingStep === ONBOARDING_SLIDES.length - 1 ? '시작하기' : '다음'}
          </button>
          <button 
            onClick={() => { localStorage.setItem('soloplan_onboarded', 'true'); setView('dashboard'); }}
            className="text-medText font-medium text-sm hover:text-primary transition-colors"
          >
            건너뛰기
          </button>
        </div>
      </div>
    );
  }

  // Schedule Form (Add/Edit)
  if (view === 'form') {
    return (
      <div className="flex flex-col h-screen bg-background">
        <header className="bg-white px-6 pt-12 pb-4 flex items-center justify-between shadow-sm sticky top-0 z-50">
          <button onClick={() => setView('dashboard')} className="p-2 -ml-2 text-darkText hover:bg-gray-100 rounded-full transition-colors">
            <ChevronLeft size={24} />
          </button>
          <h2 className="text-lg font-bold text-darkText">{activeScheduleId ? '일정 수정' : '새 일정 추가'}</h2>
          <div className="w-10" />
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Title Input */}
          <section className="space-y-2">
            <label className="text-xs font-bold text-medText uppercase tracking-widest ml-1">일정 제목</label>
            <input 
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="예: 고객 미팅, 시장 조사 등"
              className="w-full h-14 bg-white px-5 rounded-2xl border-none shadow-sm focus:ring-2 focus:ring-primary text-lg font-medium"
            />
          </section>

          {/* Category Picker */}
          <section className="space-y-3">
            <label className="text-xs font-bold text-medText uppercase tracking-widest ml-1">카테고리</label>
            <div className="grid grid-cols-2 gap-3">
              {Object.values(Category).map(cat => {
                const isSelected = formCategory === cat;
                const style = CATEGORY_STYLES[cat];
                return (
                  <button
                    key={cat}
                    onClick={() => setFormCategory(cat)}
                    className={`flex items-center gap-3 p-4 rounded-2xl transition-all border-2 ${
                      isSelected ? `${style.color} border-transparent text-white shadow-lg` : 'bg-white border-gray-100 text-darkText'
                    }`}
                  >
                    <div className={isSelected ? 'text-white' : style.textColor}>{style.icon}</div>
                    <span className="font-bold">{cat}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Time Picker */}
          <section className="space-y-3">
            <label className="text-xs font-bold text-medText uppercase tracking-widest ml-1">시간 설정</label>
            <div className="bg-white rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-darkText">시작 시간</span>
                <input type="time" value={formStartTime} onChange={(e) => setFormStartTime(e.target.value)} className="border-none bg-background rounded-lg px-3 py-1 font-bold" />
              </div>
              <div className="h-px bg-gray-50" />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-darkText">종료 시간</span>
                <input type="time" value={formEndTime} onChange={(e) => setFormEndTime(e.target.value)} className="border-none bg-background rounded-lg px-3 py-1 font-bold" />
              </div>
            </div>
          </section>

          {/* Reminder */}
          <section className="space-y-3">
            <label className="text-xs font-bold text-medText uppercase tracking-widest ml-1">알림</label>
            <div className="flex flex-wrap gap-2">
              {REMINDER_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setFormReminder(opt.value)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    formReminder === opt.value ? 'bg-secondary text-white shadow-md' : 'bg-white text-medText border border-gray-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          {/* Notes */}
          <section className="space-y-2">
            <label className="text-xs font-bold text-medText uppercase tracking-widest ml-1">메모 (선택)</label>
            <textarea 
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              rows={4}
              placeholder="상세 내용을 입력하세요..."
              className="w-full bg-white p-5 rounded-2xl border-none shadow-sm focus:ring-2 focus:ring-primary text-base"
            />
          </section>
        </div>

        <footer className="p-6 bg-white shadow-[0_-4px_10px_rgba(0,0,0,0.03)] flex gap-3">
          {activeScheduleId && (
            <button 
              onClick={() => handleDeleteSchedule(activeScheduleId)}
              className="w-14 h-14 bg-danger/10 text-danger rounded-2xl flex items-center justify-center active:scale-95 transition-transform"
            >
              <Trash2 size={24} />
            </button>
          )}
          <button 
            onClick={handleSaveSchedule}
            className="flex-1 h-14 bg-primary text-white rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition-transform"
          >
            저장하기
          </button>
        </footer>
      </div>
    );
  }

  // Schedule Detail View
  if (view === 'detail' && activeScheduleId) {
    const s = schedules.find(item => item.id === activeScheduleId);
    if (!s) return null;
    const style = CATEGORY_STYLES[s.category];

    return (
      <div className="flex flex-col h-screen bg-background">
        <header className="bg-white px-6 pt-12 pb-4 flex items-center justify-between shadow-sm sticky top-0 z-50">
          <button onClick={() => setView('dashboard')} className="p-2 -ml-2 text-darkText hover:bg-gray-100 rounded-full transition-colors">
            <ChevronLeft size={24} />
          </button>
          <h2 className="text-lg font-bold text-darkText">상세 일정</h2>
          <button onClick={() => handleOpenForm(s.id)} className="text-primary font-bold">수정</button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl ${style.color} flex items-center justify-center text-white shadow-lg`}>
              {React.cloneElement(style.icon as React.ReactElement, { size: 32 })}
            </div>
            <div>
              <div className={`text-xs font-bold ${style.textColor} px-2 py-0.5 rounded-full bg-primary/10 w-max mb-1 inline-block`}>
                {s.category}
              </div>
              <h1 className="text-2xl font-bold text-darkText leading-tight">{s.title}</h1>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center text-primary">
                <CalendarIcon size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-medText uppercase tracking-wider mb-0.5">날짜</p>
                <p className="text-base font-bold text-darkText">{format(new Date(s.date), 'yyyy년 MM월 dd일 (EEEE)', { locale: ko })}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center text-secondary">
                <Plus size={20} className="rotate-45" />
              </div>
              <div>
                <p className="text-xs font-bold text-medText uppercase tracking-wider mb-0.5">시간</p>
                <p className="text-base font-bold text-darkText">{s.startTime} - {s.endTime}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center text-warning">
                <Bell size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-medText uppercase tracking-wider mb-0.5">알림</p>
                <p className="text-base font-bold text-darkText">{REMINDER_OPTIONS.find(o => o.value === s.reminder)?.label}</p>
              </div>
            </div>
          </div>

          {s.notes && (
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <p className="text-xs font-bold text-medText uppercase tracking-wider mb-3">메모</p>
              <p className="text-base text-darkText leading-relaxed whitespace-pre-wrap">{s.notes}</p>
            </div>
          )}
        </div>

        <footer className="p-6 bg-white flex gap-3">
          <button 
            onClick={() => handleToggleComplete(s.id)}
            className={`flex-1 h-14 rounded-2xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-transform ${
              s.isCompleted ? 'bg-success/10 text-success' : 'bg-primary text-white'
            }`}
          >
            {s.isCompleted ? <Check size={24} /> : null}
            {s.isCompleted ? '완료됨' : '완료 처리하기'}
          </button>
          <button 
            onClick={() => handleDeleteSchedule(s.id)}
            className="w-14 h-14 bg-danger/10 text-danger rounded-2xl flex items-center justify-center active:scale-95 transition-transform"
          >
            <Trash2 size={24} />
          </button>
        </footer>
      </div>
    );
  }

  // Main Dashboard
  return (
    <div className="flex flex-col h-screen bg-background relative overflow-hidden">
      {/* Header */}
      <header className="bg-white px-6 pt-12 pb-4 flex items-center justify-between shadow-sm sticky top-0 z-40">
        <div className="flex flex-col">
          <h1 className="text-xl font-bold text-primary">{format(new Date(), 'M월 d일 (E)', { locale: ko })}</h1>
          <p className="text-[10px] font-bold text-medText uppercase tracking-tighter">오늘의 스케줄</p>
        </div>
        <div className="flex items-center gap-2">
           <button 
            disabled={isAiLoading}
            onClick={handleAiSuggest}
            className={`p-2 rounded-full transition-all ${isAiLoading ? 'bg-gray-100' : 'bg-primary/5 text-primary hover:bg-primary/10'}`}
          >
            <Sparkles size={20} className={isAiLoading ? 'animate-spin' : ''} />
          </button>
          <button className="p-2 bg-background rounded-full text-darkText hover:bg-gray-100 transition-colors">
            <Search size={20} />
          </button>
          <button className="p-2 bg-background rounded-full text-darkText hover:bg-gray-100 transition-colors">
            <Settings size={20} />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto hide-scrollbar pb-32">
        {/* Calendar View */}
        <div className="p-6 bg-white rounded-b-[40px] shadow-sm mb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-darkText">{format(currentMonth, 'yyyy년 M월')}</h2>
            <div className="flex gap-2">
              <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-1.5 hover:bg-gray-100 rounded-full">
                <ChevronLeft size={20} />
              </button>
              <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-1.5 hover:bg-gray-100 rounded-full">
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-7 gap-y-4">
            {['일', '월', '화', '수', '목', '금', '토'].map(d => (
              <div key={d} className="text-center text-[10px] font-bold text-medText">{d}</div>
            ))}
            {currentMonthDays.map((day, i) => {
              const isSel = isSameDay(day, selectedDate);
              const isTodayDay = isToday(day);
              const isSameMonthDay = isSameMonth(day, currentMonth);
              const daySchedules = schedules.filter(s => isSameDay(new Date(s.date), day));
              
              return (
                <button 
                  key={i}
                  onClick={() => setSelectedDate(day)}
                  className="flex flex-col items-center gap-1 relative py-1"
                >
                  <div className={`w-10 h-10 flex items-center justify-center rounded-2xl text-sm font-bold transition-all ${
                    isSel ? 'bg-primary text-white shadow-lg' : 
                    isTodayDay ? 'text-secondary bg-secondary/10' : 
                    isSameMonthDay ? 'text-darkText' : 'text-gray-200'
                  }`}>
                    {format(day, 'd')}
                  </div>
                  {daySchedules.length > 0 && (
                    <div className="flex gap-0.5">
                      {daySchedules.slice(0, 3).map((s, idx) => (
                        <div key={idx} className={`w-1 h-1 rounded-full ${CATEGORY_STYLES[s.category].color}`} />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Schedule List */}
        <div className="px-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-darkText">일정 리스트</h3>
            <span className="text-xs font-medium text-medText bg-gray-100 px-2 py-0.5 rounded-full">
              {selectedDateSchedules.length}개
            </span>
          </div>
          
          {selectedDateSchedules.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-300 mb-4">
                <CalendarIcon size={32} />
              </div>
              <p className="text-medText text-sm font-medium">아직 등록된 일정이 없습니다</p>
              <button 
                onClick={() => handleOpenForm()}
                className="mt-4 text-primary font-bold text-sm"
              >
                첫 일정 등록하기
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedDateSchedules.map(s => (
                <ScheduleItem 
                  key={s.id} 
                  schedule={s} 
                  onClick={(id) => { setActiveScheduleId(id); setView('detail'); }} 
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* FAB */}
      <button 
        onClick={() => handleOpenForm()}
        className="fixed bottom-10 right-6 w-16 h-16 bg-secondary text-white rounded-[24px] flex items-center justify-center shadow-2xl shadow-secondary/40 active:scale-90 active:rotate-12 transition-all z-50"
      >
        <Plus size={32} />
      </button>

      {/* Navigation Simulation (Bottom Bar) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md px-8 py-4 flex items-center justify-between border-t border-gray-100 z-40">
        <button className="flex flex-col items-center gap-1 text-primary">
          <CalendarIcon size={24} />
          <span className="text-[10px] font-bold">홈</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-medText opacity-40">
          <Check size={24} />
          <span className="text-[10px] font-bold">할 일</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-medText opacity-40">
          <Target size={24} />
          <span className="text-[10px] font-bold">목표</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-medText opacity-40">
          <Settings size={24} />
          <span className="text-[10px] font-bold">내 정보</span>
        </button>
      </nav>

      <Toast 
        message={toast.message} 
        isVisible={toast.visible} 
        onClose={() => setToast({ ...toast, visible: false })} 
      />
    </div>
  );
};

export default App;
