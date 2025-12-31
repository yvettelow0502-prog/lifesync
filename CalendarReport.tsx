
import React, { useState, useEffect } from 'react';
import { diaryService, moodService, habitService, healthService, weeklyReportService, miscService } from '../services/storageService';
import { generateWeeklyReport } from '../services/geminiService';
import { showToast } from './Toast';
import { ChevronLeft, ChevronRight, X, Calendar, Newspaper } from 'lucide-react';
import { WeeklyReport, Resolution } from '../types';

interface CalendarReportProps {
  defaultView?: 'calendar' | 'year' | 'gazette';
}

export const CalendarReport: React.FC<CalendarReportProps> = ({ defaultView = 'calendar' }) => {
  const [view, setView] = useState<'calendar' | 'year' | 'gazette'>(defaultView);
  const [date, setDate] = useState(new Date());
  const [events, setEvents] = useState<any[]>([]);
  const [selectedDayData, setSelectedDayData] = useState<any>(null);
  const [gazetteData, setGazetteData] = useState<{headline: string, article: string} | null>(null);
  const [loadingGazette, setLoadingGazette] = useState(false);
  const [reportHistory, setReportHistory] = useState<WeeklyReport[]>([]);

  useEffect(() => {
    fetchData();
    setReportHistory(weeklyReportService.getAll());
  }, []);

  useEffect(() => {
    if (defaultView) setView(defaultView);
  }, [defaultView]);

  const fetchData = () => {
    const d = diaryService.getAll();
    const m = moodService.getAll();
    const h = habitService.getAll();
    
    const map = new Map();
    const getOrInit = (key: string) => {
      if (!map.has(key)) map.set(key, { date: key, diary: [], mood: null, habits: 0 });
      return map.get(key);
    };

    d.forEach(item => { getOrInit(item.date.split('T')[0]).diary.push(item); });
    m.forEach(item => { getOrInit(item.date).mood = item; });
    h.forEach(habit => { habit.completedDates.forEach(dateStr => { getOrInit(dateStr).habits += 1; }); });

    const evs = [];
    for (const [k, v] of map.entries()) { evs.push(v); }
    setEvents(evs);
  };

  const handleGazetteGen = async () => {
    setLoadingGazette(true);
    const today = new Date();
    let totalHabits = 0;
    const moodNotes = [];
    const diarySummaries = [];
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - 7);

    for(let i=0; i<7; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const dateStr = d.toLocaleDateString('en-CA');
        const dayData = events.find(e => e.date === dateStr);
        if (dayData) {
            totalHabits += (dayData.habits || 0);
            if (dayData.mood?.note) moodNotes.push(dayData.mood.note);
            if (dayData.diary.length > 0) diarySummaries.push(dayData.diary.map((entry: any) => entry.content).join(" "));
        }
    }

    const allRes = miscService.getResolutions() as Resolution[];
    const recentRes = allRes.filter(r => {
      if (r.status !== 'completed' || !r.completedAt) return false;
      const cDate = new Date(r.completedAt);
      return cDate >= startDate && cDate <= today;
    }).map(r => r.title);

    const reportData = { habits: totalHabits, moods: moodNotes, diaries: diarySummaries, resolutions: recentRes };
    const result = await generateWeeklyReport(reportData);

    setGazetteData(result);
    
    const newReport: WeeklyReport = {
        id: Date.now().toString(),
        generatedDate: new Date().toISOString(),
        startDate: startDate.toLocaleDateString('en-CA'),
        endDate: today.toLocaleDateString('en-CA'),
        headline: result.headline,
        article: result.article
    };

    const updatedHistory = [newReport, ...reportHistory];
    weeklyReportService.save(updatedHistory);
    setReportHistory(updatedHistory);
    setLoadingGazette(false);
    showToast('Extra! Extra!', 'success');
  };

  const renderCalendar = () => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const TOTAL_SLOTS = 42;
    const days = [];
    for (let i=0; i<firstDay; i++) days.push(null);
    for (let i=1; i<=daysInMonth; i++) days.push(i);
    while (days.length < TOTAL_SLOTS) days.push(null);

    return (
      <div className="bg-white p-2 md:p-6 shadow-xl border border-gray-300 animate-page-enter">
         <div className="flex justify-between items-center mb-4 font-heading text-xl">
           <button onClick={() => setDate(new Date(year, month - 1, 1))}><ChevronLeft /></button>
           <h2 className="uppercase tracking-widest text-black text-lg md:text-xl">{date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2>
           <button onClick={() => setDate(new Date(year, month + 1, 1))}><ChevronRight /></button>
         </div>
         <div className="grid grid-cols-7 gap-1 mb-2 font-typewriter font-bold text-center text-gray-500 text-[10px] md:text-sm">
            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => <div key={d}>{d}</div>)}
         </div>
         <div className="grid grid-cols-7 gap-[2px] md:gap-2 auto-rows-fr">
            {days.map((d, idx) => {
              if (!d) return <div key={idx} className="bg-transparent min-h-[50px] md:h-24"></div>;
              const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
              const data = events.find(e => e.date === dateStr);
              return (
                <div 
                  key={idx} 
                  onClick={() => data ? setSelectedDayData(data) : null}
                  className={`min-h-[50px] md:h-24 border border-dotted border-gray-300 relative p-1 transition-colors flex flex-col justify-between ${data ? 'cursor-pointer hover:bg-yellow-50 bg-gray-50' : 'bg-white'}`}
                >
                  <span className="font-typewriter text-[10px] md:text-xs font-bold text-gray-600 self-start">{d}</span>
                  {data && (
                    <div className="flex flex-wrap gap-1 content-end justify-end mt-1">
                      {data.mood && <div className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ${['bg-red-400','bg-orange-400','bg-yellow-400','bg-green-400','bg-green-600'][data.mood.level-1]}`}></div>}
                      {data.diary.length > 0 && <span className="text-[8px] md:text-[10px]">📖</span>}
                    </div>
                  )}
                </div>
              );
            })}
         </div>
      </div>
    );
  };

  const renderYearReport = () => {
    const dCount = diaryService.getAll().length;
    const mData = moodService.getAll();
    const avgMood = mData.length ? (mData.reduce((a,b) => a + b.level, 0) / mData.length).toFixed(1) : '0.0';
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    return (
      <div className="space-y-8 animate-page-enter">
        <div className="bg-paper-dark p-6 shadow-2xl border-4 border-double border-ink max-w-xl mx-auto transform md:rotate-1">
          <h2 className="font-heading text-2xl md:text-3xl text-center mb-6 border-b-2 border-ink pb-4 text-black uppercase tracking-widest font-bold">ANNUAL SUMMARY</h2>
          <div className="space-y-4 font-typewriter text-black text-sm md:text-base">
            <div className="flex justify-between items-end border-b border-gray-500 pb-1"><span>Memories Recorded:</span><span className="font-bold">{dCount}</span></div>
            <div className="flex justify-between items-end border-b border-gray-500 pb-1"><span>Average Happiness:</span><span className="font-bold">{avgMood}/5.0</span></div>
          </div>
        </div>

        <div className="bg-white p-6 md:p-10 shadow-xl border border-gray-300">
           <h3 className="font-heading text-xl mb-8 text-center text-black uppercase tracking-[0.2em] border-b-2 border-gray-100 pb-4">Year in Pixels Archives</h3>
           
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-10">
              {months.map((monthName, mIdx) => {
                 const daysInMonth = new Date(new Date().getFullYear(), mIdx + 1, 0).getDate();
                 return (
                    <div key={monthName} className="space-y-3">
                       <h4 className="font-heading text-sm text-ink border-l-4 border-ink pl-2 uppercase tracking-tighter">{monthName}</h4>
                       <div className="grid grid-cols-7 gap-1.5">
                          {Array.from({ length: daysInMonth }).map((_, dIdx) => {
                             const day = dIdx + 1;
                             const dateStr = `${new Date().getFullYear()}-${String(mIdx+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
                             const data = events.find(e => e.date === dateStr);
                             const colors = ['bg-gray-100', 'bg-red-200', 'bg-orange-200', 'bg-yellow-200', 'bg-green-200', 'bg-green-400'];
                             return (
                                <div 
                                  key={dIdx} 
                                  onClick={() => data ? setSelectedDayData(data) : null}
                                  className={`aspect-square w-full min-w-[1.2rem] ${data?.mood ? colors[data.mood.level] : 'bg-gray-50 border border-gray-100'} rounded-sm cursor-pointer hover:ring-2 hover:ring-ink transition-all flex items-center justify-center text-[8px] font-typewriter text-gray-300 group`}
                                  title={dateStr}
                                >
                                   <span className="opacity-0 group-hover:opacity-100 text-ink font-bold">{day}</span>
                                </div>
                             )
                          })}
                       </div>
                    </div>
                 );
              })}
           </div>

           <div className="mt-12 flex justify-center flex-wrap gap-4 pt-6 border-t border-gray-100">
              {[1, 2, 3, 4, 5].map(lvl => (
                 <div key={lvl} className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-sm ${['bg-red-200','bg-orange-200','bg-yellow-200','bg-green-200','bg-green-400'][lvl-1]}`}></div>
                    <span className="font-typewriter text-[10px] uppercase text-gray-500">{['Bad','Meh','OK','Good','Great'][lvl-1]}</span>
                 </div>
              ))}
           </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="no-print flex justify-end gap-2 mb-4">
        {['calendar', 'year', 'gazette'].map(v => (
            <button key={v} onClick={() => setView(v as any)} className={`px-4 py-1 font-typewriter text-[10px] md:text-xs uppercase border border-ink ${view === v ? 'bg-ink text-white' : 'bg-white text-ink hover:bg-gray-100'}`}>{v}</button>
        ))}
      </div>
      {view === 'calendar' ? renderCalendar() : view === 'year' ? renderYearReport() : (
          <div className="bg-paper-dark p-6 md:p-10 shadow-2xl min-h-[500px] border-4 border-ink animate-page-enter relative">
              <div className="absolute top-4 left-4 text-gray-400 opacity-20"><Newspaper size={80} /></div>
              <div className="text-center mb-10 border-b-4 border-double border-ink pb-4">
                <h1 className="font-heading text-4xl md:text-5xl text-ink uppercase tracking-tighter">The Weekly Sync</h1>
                <div className="font-typewriter text-[10px] text-gray-600 mt-2 uppercase tracking-[0.3em]">AI-Generated Weekly Gazette Edition</div>
              </div>
              {!gazetteData ? (
                  <div className="text-center py-20 bg-white/30 border-2 border-dashed border-gray-400">
                    <button onClick={handleGazetteGen} disabled={loadingGazette} className="bg-ink text-white px-10 py-4 font-heading text-xl shadow-xl hover:bg-gray-800 transition-all active:scale-95">
                      {loadingGazette ? 'PRINTING GAZETTE...' : 'PRINT NEW EDITION'}
                    </button>
                  </div>
              ) : (
                  <div className="animate-page-enter">
                    <h2 className="font-heading text-2xl md:text-3xl text-center mb-8 text-black border-b border-gray-400 pb-4 italic tracking-tight">{gazetteData.headline}</h2>
                    <div className="font-typewriter text-ink whitespace-pre-wrap leading-loose text-base md:text-lg max-w-2xl mx-auto selection:bg-yellow-200">
                      {gazetteData.article}
                    </div>
                  </div>
              )}
          </div>
      )}

      {selectedDayData && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setSelectedDayData(null)}>
           <div className="bg-paper w-full max-w-sm p-6 rounded shadow-2xl relative border-4 border-ink flex flex-col max-h-[80vh]" onClick={e => e.stopPropagation()}>
              <button onClick={() => setSelectedDayData(null)} className="absolute top-2 right-2 text-gray-500 hover:text-red-500"><X /></button>
              <h3 className="font-heading text-xl border-b-2 border-gray-300 pb-2 mb-4 text-center text-black uppercase">{new Date(selectedDayData.date).toLocaleDateString(undefined, {dateStyle: 'full'})}</h3>
              <div className="space-y-4 font-typewriter overflow-y-auto flex-1 text-black">
                 {selectedDayData.mood && (
                   <div className="text-center p-4 bg-gray-50 border border-gray-200">
                      <div className="text-5xl mb-2">{['😢','😕','😐','🙂','😄'][selectedDayData.mood.level-1]}</div>
                      <p className="text-sm font-handwriting italic text-gray-700">"{selectedDayData.mood.note}"</p>
                   </div>
                 )}
                 {selectedDayData.diary.map((d: any) => (
                    <div key={d.id} className="bg-white p-3 border-l-4 border-ink shadow-sm">
                       <p className="font-handwriting text-lg text-black leading-tight italic">"{d.content}"</p>
                    </div>
                 ))}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
