
import React, { useEffect, useState } from 'react';
import { Resolution, MoodRecord, Habit, View, DiaryEntry, HealthRecord } from '../types';
import { miscService, moodService, habitService, diaryService, healthService } from '../services/storageService';
import { Calendar, Clock, Activity, Target, MessageSquare, List, Sparkles, TrendingUp, StickyNote as StickyIcon, Send } from 'lucide-react';

interface DashboardProps {
  onNavigate: (view: View) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [quote, setQuote] = useState<{en: string, zh: string}>({ en: "Loading...", zh: "..." });
  const [todayMood, setTodayMood] = useState<MoodRecord | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [pastMemory, setPastMemory] = useState<DiaryEntry | null>(null);
  const [resStats, setResStats] = useState({ total: 0, completed: 0 });
  const [healthInfo, setHealthInfo] = useState<{weight: number, bmi: string, status: string, color: string, ideal: number} | null>(null);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [focusNote, setFocusNote] = useState(() => localStorage.getItem('ls_focus_note') || '');

  useEffect(() => {
    const quotes = [
      { en: "The best way to predict the future is to create it.", zh: "预测未来的最好方式就是去创造它。" },
      { en: "Small steps every day.", zh: "每天进步一点点。" },
      { en: "Keep your face always toward the sunshine.", zh: "永远面朝阳光。" },
      { en: "Life is what happens when you're busy making other plans.", zh: "生活就是当你在忙着做其他计划时所发生的事。" }
    ];
    setQuote(quotes[new Date().getDate() % quotes.length]);

    const moods = moodService.getAll();
    const todayStr = new Date().toLocaleDateString('en-CA');
    setTodayMood(moods.find(m => m.date === todayStr) || null);
    
    const allHabits = habitService.getAll();
    setHabits(allHabits);

    const res = miscService.getResolutions();
    setResStats({ total: res.length, completed: res.filter(r => r.status === 'completed').length });

    const allDiaries = diaryService.getAll();
    const today = new Date();
    const foundMemory = allDiaries.find(entry => {
      const entryDate = new Date(entry.date);
      return entryDate.getMonth() === today.getMonth() && entryDate.getDate() === today.getDate() && entryDate.getFullYear() < today.getFullYear();
    });
    setPastMemory(foundMemory || null);

    const hRecords = healthService.getAll();
    if (hRecords.length > 0) {
      const latest = hRecords[hRecords.length - 1];
      const bmiVal = latest.weight / ((latest.height/100) ** 2);
      const ideal = 22 * ((latest.height/100) ** 2);
      let status = 'NORMAL';
      let color = 'text-green-700';
      if (bmiVal < 18.5) { status = 'THIN'; color = 'text-blue-600'; }
      else if (bmiVal >= 25 && bmiVal < 30) { status = 'OVERWEIGHT'; color = 'text-orange-600'; }
      else if (bmiVal >= 30) { status = 'OBESE'; color = 'text-red-700'; }
      setHealthInfo({ weight: latest.weight, bmi: bmiVal.toFixed(1), status, color, ideal });
    }

    const combined = [
      ...allDiaries.slice(0, 3).map(d => ({ type: 'diary', date: d.date, text: d.content, icon: <Clock size={12}/> })),
      ...moods.slice(0, 3).map(m => ({ type: 'mood', date: m.date, text: `Mood: ${['😢','😕','😐','🙂','😄'][m.level-1]} ${m.note}`, icon: <Sparkles size={12}/> }))
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 4);
    setRecentActivity(combined);
  }, []);

  useEffect(() => {
    localStorage.setItem('ls_focus_note', focusNote);
  }, [focusNote]);

  const completedHabitsToday = habits.filter(h => h.completedDates.includes(new Date().toLocaleDateString('en-CA'))).length;

  return (
    <div className="space-y-6 md:space-y-10 animate-fade-in max-w-5xl mx-auto pb-12">
      
      {/* Top Banner: AI Butler & Focus Note */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-paper-dark p-8 shadow-xl border-l-[6px] border-ink relative transform md:rotate-1">
          <div className="washi-tape"></div>
          <h2 className="font-typewriter text-[10px] text-ink font-bold mb-4 uppercase tracking-[0.3em] flex items-center gap-2">
            <Send size={12}/> Telegram from Butler / 管家电报
          </h2>
          <div className="space-y-4">
            <p className="font-typewriter text-xl md:text-2xl italic text-black leading-tight">"{quote.en}"</p>
            <p className="font-handwriting text-3xl text-sepia-ink leading-none">{quote.zh}</p>
            
            <div className="pt-4 mt-4 border-t border-gray-400 border-dotted flex items-start gap-3">
              <div className="shrink-0 text-airmail-red mt-1"><Sparkles size={18}/></div>
              <p className="font-handwriting text-xl text-ink leading-snug">
                {healthInfo && healthInfo.weight > healthInfo.ideal + 1.5
                   ? `Master, you're just ${Math.abs(healthInfo.weight - healthInfo.ideal).toFixed(1)}kg from your ideal self. A walk today? / 距离理想体态仅剩最后一段路程，今日散个步？`
                   : habits.length > 0 && completedHabitsToday < habits.length
                   ? `There are ${habits.length - completedHabitsToday} habits left on your ledger. Shall we stamp them? / 账本上还有 ${habits.length - completedHabitsToday} 个习惯待完成，去盖个章吧？`
                   : "Everything is in perfect sync. A beautiful day! / 一切都在完美同步中。愉快的一天！"}
              </p>
            </div>
          </div>
        </div>

        {/* Sticky Note: Daily Focus */}
        <div className="sticky-note p-6 flex flex-col relative transform -rotate-2 min-h-[220px]">
           <div className="absolute top-[-10px] left-1/2 -translate-x-1/2 w-16 h-4 bg-gray-400/20 backdrop-blur-sm shadow-sm"></div>
           <h3 className="font-heading text-lg text-ink/70 mb-3 flex items-center gap-2">
             <StickyIcon size={18}/> Daily Focus
           </h3>
           <textarea 
             value={focusNote}
             onChange={e => setFocusNote(e.target.value)}
             placeholder="Write today's main focus here... / 记录今日焦点..."
             className="bg-transparent font-handwriting text-2xl text-ink placeholder-gray-400 border-none focus:ring-0 resize-none flex-1 leading-snug"
           />
           <div className="text-right text-[10px] font-typewriter text-gray-400 mt-2 uppercase">Self-Adhesive</div>
        </div>
      </div>

      {/* Main Grid: Status, Vitals, Goals */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* SNAPSHOT */}
        <div className="bg-white p-6 shadow-lg border border-gray-200 relative group cursor-pointer hover:bg-paper-dark transition-all" onClick={() => onNavigate('diary')}>
          <div className="washi-tape washi-tape-blue"></div>
          <h3 className="font-heading text-lg mb-8 text-airmail-blue flex items-center gap-2 uppercase tracking-tighter">
            <Activity size={18}/> Today's Sync
          </h3>
          <div className="flex justify-around items-center">
            <div className="text-center">
              <span className="block text-6xl mb-2">{todayMood ? ['😢','😕','😐','🙂','😄'][todayMood.level-1] : '❓'}</span>
              <span className="text-[10px] font-typewriter uppercase text-gray-400">Mood</span>
            </div>
            <div className="text-center">
              <span className="block text-5xl font-heading text-ink mb-1">{completedHabitsToday}<span className="text-gray-200 text-2xl mx-1">/</span>{habits.length}</span>
              <span className="text-[10px] font-typewriter uppercase text-gray-400">Habits</span>
            </div>
          </div>
        </div>

        {/* VITALS */}
        <div className="bg-white p-6 shadow-lg border border-gray-200 relative group cursor-pointer hover:bg-paper-dark transition-all" onClick={() => onNavigate('health')}>
           <div className="washi-tape washi-tape-yellow"></div>
           <h3 className="font-heading text-lg mb-6 text-green-800 flex items-center gap-2 uppercase tracking-tighter">
             <TrendingUp size={18}/> Vital Stats
           </h3>
           {healthInfo ? (
             <div className="flex items-center justify-between h-full pb-4">
                <div>
                  <div className="text-5xl font-heading text-black leading-none">{healthInfo.weight}<span className="text-xs ml-1 uppercase">kg</span></div>
                  <div className="text-[10px] font-typewriter text-gray-400 uppercase mt-2 tracking-widest">Weight</div>
                  <div className="text-[10px] font-typewriter text-green-600 uppercase mt-1">Goal: {healthInfo.ideal.toFixed(1)}kg</div>
                </div>
                <div className="text-right flex flex-col items-end">
                  <div className={`text-4xl font-heading leading-none ${healthInfo.color}`}>{healthInfo.bmi}</div>
                  <div className={`text-[10px] font-typewriter uppercase font-bold mt-2 px-2 border-2 border-current ${healthInfo.color} transform -rotate-3 bg-white/40`}>
                    {healthInfo.status}
                  </div>
                </div>
             </div>
           ) : (
             <div className="flex flex-col items-center justify-center h-full pb-10 opacity-40 italic font-handwriting text-lg">No records found.</div>
           )}
        </div>

        {/* GOALS */}
        <div onClick={() => onNavigate('resolutions')} className="bg-[#2c2c2c] p-6 shadow-xl border-4 border-double border-white cursor-pointer relative overflow-hidden group hover:brightness-110 transition-all">
          <div className="flex justify-between items-center relative z-10">
            <div>
              <h3 className="font-heading text-xl text-white mb-2 flex items-center gap-2 uppercase tracking-widest"><Target className="text-airmail-red" /> Commitments</h3>
            </div>
            <div className="text-right">
               <div className="text-5xl font-bold font-heading text-white">{resStats.completed} <span className="text-sm text-gray-600">/ {resStats.total}</span></div>
            </div>
          </div>
          <div className="w-full bg-white/10 h-3 mt-8 rounded-none overflow-hidden border border-white/20">
             <div className="bg-airmail-red h-full transition-all duration-1000" style={{width: `${resStats.total > 0 ? (resStats.completed/resStats.total)*100 : 0}%`}}></div>
          </div>
          <p className="font-typewriter text-[9px] text-gray-500 uppercase mt-3 tracking-widest text-center">Achieve the impossible</p>
        </div>
      </div>

      {/* Highlights & Archives */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 shadow-lg border border-gray-300 relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-1 bg-ink opacity-20"></div>
           <h3 className="font-heading text-xl mb-6 text-black flex items-center gap-2 border-b border-gray-100 pb-4 uppercase">
             <List size={20} className="text-gray-400"/> Recent Activity Ticker
           </h3>
           <div className="space-y-6">
              {recentActivity.length > 0 ? recentActivity.map((act, i) => (
                <div key={i} className="flex gap-4 items-start border-l-2 border-gray-100 hover:border-ink pl-5 transition-colors group/item">
                   <span className="text-gray-400 group-hover/item:text-ink mt-1.5">{act.icon}</span>
                   <div className="flex-1">
                      <div className="text-[10px] font-typewriter text-gray-400 uppercase tracking-widest">{new Date(act.date).toLocaleDateString()}</div>
                      <p className="font-handwriting text-2xl text-black line-clamp-1 leading-tight mt-1">{act.text}</p>
                   </div>
                </div>
              )) : (
                <div className="py-14 text-center opacity-30">
                   <Sparkles className="mx-auto mb-2" size={32}/>
                   <p className="font-handwriting text-2xl uppercase">Archives Empty</p>
                </div>
              )}
           </div>
        </div>

        <div className="bg-[#fdf3e6] p-8 shadow-xl border-4 border-white transform md:-rotate-1 relative cursor-pointer hover:scale-[1.02] transition-all h-full flex flex-col" onClick={() => onNavigate('diary')}>
           <div className="absolute top-4 right-4 text-gray-400 opacity-20"><Calendar size={56}/></div>
           <h3 className="font-heading text-xl mb-6 text-sepia-ink border-b border-gray-300/30 pb-4 uppercase tracking-tighter font-bold">Time Capsule / 那年的今天</h3>
           {pastMemory ? (
              <div className="bg-white p-6 shadow-inner border border-gray-200 flex-1 flex flex-col justify-center">
                <div className="flex justify-between items-center text-[10px] font-typewriter text-gray-500 mb-4 border-b border-dotted border-gray-200 pb-2">
                   <span className="bg-ink text-white px-3 py-1">{new Date(pastMemory.date).getFullYear()}</span>
                   <span className="uppercase tracking-widest">{pastMemory.location || 'Unknown'}</span>
                </div>
                <div className="font-handwriting text-3xl text-gray-800 line-clamp-3 leading-relaxed italic">"{pastMemory.content}"</div>
             </div>
           ) : (
             <div className="flex-1 flex flex-col items-center justify-center text-center opacity-20 p-10">
                <Clock size={48} className="mb-4"/>
                <p className="font-typewriter text-xs uppercase tracking-widest">No previous archives for this date.</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};
