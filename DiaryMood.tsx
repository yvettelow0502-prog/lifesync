
import React, { useState, useEffect } from 'react';
import { DiaryEntry, MoodRecord } from '../types';
import { diaryService, moodService } from '../services/storageService';
import { analyzeDiaryEntry } from '../services/geminiService';
import { showToast } from './Toast';
import { Smile, Frown, Meh, Cloud, Sun, CloudRain, Snowflake, MapPin, Sparkles, Trash2, Edit2, X, Calendar, ChevronDown, Save } from 'lucide-react';

export const DiaryMood: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'diary' | 'mood'>('diary');
  
  // Diary State
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [visibleCount, setVisibleCount] = useState(5); 
  
  // Editor State
  const [entryDate, setEntryDate] = useState(new Date().toLocaleDateString('en-CA')); 
  const [content, setContent] = useState('');
  const [weather, setWeather] = useState<DiaryEntry['weather']>('sunny');
  const [location, setLocation] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Edit Mode State
  const [editId, setEditId] = useState<string | null>(null);

  // Read Mode State
  const [readingEntry, setReadingEntry] = useState<DiaryEntry | null>(null);

  // Mood State
  const [moods, setMoods] = useState<MoodRecord[]>([]);
  const [moodLevel, setMoodLevel] = useState<number>(3);
  const [moodNote, setMoodNote] = useState('');
  const [justStamped, setJustStamped] = useState(false);
  const [viewingMood, setViewingMood] = useState<MoodRecord | null>(null);

  useEffect(() => {
    setEntries(diaryService.getAll());
    setMoods(moodService.getAll());
  }, []);

  const loadMore = () => {
    setVisibleCount(prev => prev + 5);
  };

  const saveEntry = async () => {
    if (!content.trim()) return;
    
    setIsAnalyzing(true);
    let analysis;
    try {
       analysis = await analyzeDiaryEntry(content);
    } catch (e) {
       analysis = { sentiment: 'Neutral', tags: [] };
    }
    setIsAnalyzing(false);

    const isoDate = new Date(entryDate).toISOString();

    const entryData: DiaryEntry = {
      id: editId || Date.now().toString(),
      date: isoDate,
      content,
      weather,
      location,
      tags: analysis.tags,
      sentiment: analysis.sentiment
    };

    try {
        if (editId) {
          diaryService.update(entryData);
          setEntries(entries.map(e => e.id === editId ? entryData : e));
          setEditId(null);
          showToast('Memory updated! / 回忆已更新！', 'success');
        } else {
          diaryService.add(entryData);
          setEntries([entryData, ...entries]);
          showToast('Memory sealed! / 回忆已封存！', 'success');
        }

        setContent('');
        setLocation('');
        setEntryDate(new Date().toLocaleDateString('en-CA'));
    } catch (error: any) {
        if (error.message === 'STORAGE_FULL') {
           showToast('Storage Full! / 存储空间已满！', 'error');
        } else {
           showToast('Failed to save. / 保存失败。', 'error');
        }
    }
  };

  const handleEdit = (entry: DiaryEntry) => {
    setEditId(entry.id);
    setEntryDate(new Date(entry.date).toLocaleDateString('en-CA'));
    setContent(entry.content);
    setWeather(entry.weather);
    setLocation(entry.location);
    setReadingEntry(null); 
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this memory? / 删除这条回忆？')) {
      diaryService.delete(id);
      setEntries(entries.filter(e => e.id !== id));
      if (editId === id) setEditId(null); 
      if (readingEntry?.id === id) setReadingEntry(null);
      showToast('Memory discarded. / 回忆已丢弃。', 'info');
    }
  };

  // --- Mood Logic ---
  const saveMood = () => {
    const today = new Date().toLocaleDateString('en-CA');
    const newMood: MoodRecord = {
      id: Date.now().toString(),
      date: today,
      level: moodLevel as 1|2|3|4|5,
      note: moodNote
    };
    
    try {
        const updated = moods.filter(m => m.date !== today);
        const finalMoods = [...updated, newMood];
        moodService.save(finalMoods);
        setMoods(finalMoods);
        setMoodNote('');
        
        setJustStamped(true);
        setTimeout(() => setJustStamped(false), 800);
        showToast('Mood stamped! / 心情已记录！', 'success');
    } catch (e: any) {
        showToast('Failed to save mood.', 'error');
    }
  };

  const getWeatherIcon = (w: string) => {
    switch(w) {
      case 'sunny': return <Sun size={18} className="text-orange-500" />;
      case 'rainy': return <CloudRain size={18} className="text-blue-500" />;
      case 'snowy': return <Snowflake size={18} className="text-blue-300" />;
      default: return <Cloud size={18} className="text-gray-500" />;
    }
  };

  const displayedEntries = entries.slice(0, visibleCount);

  return (
    <div className="animate-page-enter">
      {/* Tabs */}
      <div className="flex gap-6 mb-6 border-b-2 border-dashed border-gray-300 pb-2 overflow-x-auto">
        <button onClick={() => setActiveTab('diary')} className={`font-heading text-xl md:text-2xl whitespace-nowrap transition-colors ${activeTab === 'diary' ? 'text-ink underline decoration-wavy decoration-ink' : 'text-gray-400 hover:text-gray-600'}`}>Memory Mailbox</button>
        <button onClick={() => setActiveTab('mood')} className={`font-heading text-xl md:text-2xl whitespace-nowrap transition-colors ${activeTab === 'mood' ? 'text-ink underline decoration-wavy decoration-ink' : 'text-gray-400 hover:text-gray-600'}`}>Mood Stamps</button>
      </div>

      {activeTab === 'diary' ? (
        <div className="space-y-8">
          {/* Editor Card */}
          <div className={`bg-white p-4 md:p-6 shadow-xl relative border border-gray-200 transition-all ${editId ? 'bg-yellow-50 border-yellow-300 ring-2 ring-yellow-200' : ''}`}>
            
            {editId && (
               <div className="absolute top-0 right-0 bg-yellow-400 text-black px-2 py-1 font-typewriter text-[10px] font-bold z-10">
                  EDITING MODE
               </div>
            )}
            
            {/* Metadata Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
               <div className="flex flex-wrap items-center gap-3 w-full">
                  <div className="flex items-center gap-2 border-b border-dotted border-gray-400 pb-1 flex-1 min-w-[140px]">
                    <Calendar size={14} className="text-gray-500" />
                    <input 
                      type="date" 
                      value={entryDate} 
                      onChange={e => setEntryDate(e.target.value)}
                      className="bg-transparent focus:outline-none font-typewriter text-sm text-black w-full"
                    />
                  </div>

                  <div className="flex items-center gap-2 border-b border-dotted border-gray-400 pb-1 flex-[2] min-w-[140px]">
                    <MapPin size={14} className="text-gray-500" />
                    <input 
                      type="text" 
                      placeholder="Location / 地点" 
                      value={location} 
                      onChange={e => setLocation(e.target.value)}
                      className="bg-transparent focus:outline-none font-typewriter text-sm text-black w-full placeholder-gray-400"
                    />
                  </div>
               </div>

               <div className="flex gap-1 justify-end">
                 {(['sunny', 'cloudy', 'rainy', 'snowy'] as const).map(w => (
                   <button key={w} onClick={() => setWeather(w)} className={`p-1.5 rounded hover:bg-gray-100 ${weather === w ? 'bg-yellow-100 ring-1 ring-yellow-400' : ''}`}>
                     {getWeatherIcon(w)}
                   </button>
                 ))}
               </div>
            </div>

            {/* Lined Text Area */}
            <div className="relative w-full">
              <textarea
                className="w-full min-h-[300px] font-handwriting text-xl bg-transparent border-none focus:ring-0 resize-y text-black placeholder-gray-400 p-0 leading-[30px]"
                style={{ 
                   backgroundImage: 'linear-gradient(transparent 29px, #e5e7eb 29px, #e5e7eb 30px, transparent 30px)', 
                   backgroundSize: '100% 30px', 
                   backgroundAttachment: 'local',
                   lineHeight: '30px'
                }}
                placeholder="Dear Diary... / 亲爱的日记..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>

            {/* Action Bar */}
            <div className="flex justify-between items-center mt-4 pt-4 border-t-2 border-dashed border-gray-200">
              <div>
                 {editId && (
                    <button onClick={() => { setEditId(null); setContent(''); setEntryDate(new Date().toLocaleDateString('en-CA')); }} className="text-red-500 text-xs font-typewriter hover:underline">
                       CANCEL EDIT
                    </button>
                 )}
              </div>
              <button 
                onClick={saveEntry}
                disabled={isAnalyzing}
                className="flex items-center gap-2 bg-ink text-white font-heading px-6 py-2.5 shadow-lg hover:bg-gray-800 transition-all disabled:opacity-70 disabled:cursor-not-allowed rounded-sm"
              >
                {isAnalyzing ? (
                  <span className="flex items-center gap-2">
                     <span className="animate-spin">⏳</span> Saving...
                  </span>
                ) : (
                  <>
                    <Sparkles size={16} />
                    {editId ? 'Update' : 'Seal & Send'}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Entries List */}
          <div className="space-y-6 pb-8">
            {displayedEntries.map(entry => (
              <div 
                key={entry.id} 
                onClick={() => setReadingEntry(entry)}
                className="bg-paper p-5 md:p-6 shadow-md border border-gray-200 relative group cursor-pointer hover:shadow-lg transition-all"
              >
                {/* Desktop Hover Actions */}
                <div className="absolute top-2 right-2 flex gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity z-10" onClick={e => e.stopPropagation()}>
                   <button onClick={() => handleEdit(entry)} className="p-2 bg-white text-ink rounded-full shadow border border-gray-300 hover:bg-gray-100">
                     <Edit2 size={14} />
                   </button>
                   <button onClick={() => handleDelete(entry.id)} className="p-2 bg-white text-red-500 rounded-full shadow border border-gray-300 hover:bg-red-50">
                     <Trash2 size={14} />
                   </button>
                </div>

                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-2 mb-3 border-b border-gray-200 pb-2">
                  <div>
                    <h3 className="font-heading text-lg text-black">{new Date(entry.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'})}</h3>
                    <div className="flex items-center gap-3 text-xs text-gray-600 font-typewriter mt-1">
                      <span className="flex items-center gap-1">{getWeatherIcon(entry.weather)} {entry.weather}</span>
                      {entry.location && <span className="flex items-center gap-1"><MapPin size={10} /> {entry.location}</span>}
                    </div>
                  </div>
                  {entry.sentiment && (
                     <span className="font-handwriting text-sm text-airmail-red transform -rotate-2 md:-rotate-6 px-2 border border-airmail-red rounded-lg self-start md:self-auto bg-white/50">
                       {entry.sentiment}
                     </span>
                  )}
                </div>

                <p className="font-handwriting text-lg text-black line-clamp-3 leading-relaxed opacity-90">{entry.content}</p>
              </div>
            ))}
            
            {visibleCount < entries.length && (
              <div className="text-center pt-2">
                <button onClick={loadMore} className="font-typewriter text-xs text-gray-500 underline flex items-center justify-center gap-1 mx-auto hover:text-ink">
                  <ChevronDown size={14} /> View Older Memories
                </button>
              </div>
            )}
            
            {entries.length === 0 && (
               <div className="text-center py-12 opacity-50 font-typewriter text-gray-600 border-2 border-dashed border-gray-300 rounded">
                 No memories yet. Write your first page today.
               </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Mood Check-in */}
          <div className="bg-white p-6 shadow-lg border-2 border-ink text-center max-w-lg mx-auto relative overflow-hidden">
            {justStamped && (
              <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none animate-stamp bg-white/50 backdrop-blur-sm">
                <div className="w-40 h-40 rounded-full border-8 border-airmail-red text-airmail-red flex items-center justify-center transform -rotate-12 bg-white">
                   <span className="font-heading text-3xl font-bold uppercase">STAMPED</span>
                </div>
              </div>
            )}

            <h3 className="font-heading text-xl mb-6 text-black">How are you today?</h3>
            <div className="flex justify-between md:justify-center gap-2 md:gap-6 mb-8">
               {[
                 { l: 1, i: <Frown />, c: 'text-red-500' },
                 { l: 2, i: <Meh className="rotate-45" />, c: 'text-orange-500' },
                 { l: 3, i: <Meh />, c: 'text-yellow-500' },
                 { l: 4, i: <Smile />, c: 'text-green-500' },
                 { l: 5, i: <Smile className="text-green-600" />, c: 'text-green-700' }
               ].map(opt => (
                 <button 
                   key={opt.l} 
                   onClick={() => setMoodLevel(opt.l)}
                   className={`p-2 md:p-3 rounded-full transition-all ${moodLevel === opt.l ? 'bg-gray-100 ring-2 ring-gray-300 scale-110' : 'hover:scale-110'} ${opt.c}`}
                 >
                   {React.cloneElement(opt.i as any, { size: 32 })}
                 </button>
               ))}
            </div>
            
            <div className="relative mb-6">
              <input
                value={moodNote}
                onChange={e => setMoodNote(e.target.value)}
                placeholder="One word or short phrase..."
                className="w-full font-handwriting text-xl border-b border-gray-300 focus:outline-none focus:border-ink text-center pb-2 text-black bg-transparent"
              />
            </div>

            <button onClick={saveMood} className="bg-ink text-white font-heading uppercase px-8 py-3 w-full md:w-auto hover:bg-gray-800 shadow-lg">
               Stamp Mood
            </button>
          </div>

          {/* Enlarge Pixels Grid for better interaction */}
          <div className="bg-white p-6 md:p-8 shadow-lg border border-gray-300">
            <h3 className="font-heading text-xl mb-6 text-center text-ink flex items-center justify-center gap-2 uppercase tracking-widest">
               <Calendar size={18} /> Year in Pixels Archive
            </h3>
            <div className="flex flex-wrap gap-1 md:gap-1.5 justify-center max-w-4xl mx-auto">
               {Array.from({ length: 365 }).map((_, i) => {
                  const date = new Date(new Date().getFullYear(), 0, i + 1);
                  const dateStr = date.toLocaleDateString('en-CA');
                  const mood = moods.find(m => m.date === dateStr);
                  const moodLevel = mood?.level || 0;
                  const colors = ['bg-gray-100', 'bg-red-200', 'bg-orange-200', 'bg-yellow-200', 'bg-green-200', 'bg-green-400'];

                  return (
                    <div 
                      key={i}
                      className={`w-3.5 h-3.5 md:w-5 md:h-5 ${colors[moodLevel]} border border-gray-100/50 rounded-sm cursor-pointer hover:ring-2 hover:ring-ink transition-all`}
                      onClick={() => mood ? setViewingMood(mood) : null}
                    ></div>
                  )
               })}
            </div>
            <p className="text-center font-typewriter text-[10px] text-gray-400 mt-6 uppercase tracking-widest">Tap a square to view the archive entry.</p>
          </div>
        </div>
      )}

      {/* READ MODAL */}
      {readingEntry && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 animate-page-enter backdrop-blur-sm" onClick={() => setReadingEntry(null)}>
            <div 
              className="bg-paper-dark w-full max-w-2xl max-h-[80vh] overflow-y-auto rounded shadow-2xl relative p-6 md:p-10 border-4 border-double border-ink"
              onClick={e => e.stopPropagation()}
            >
               <button onClick={() => setReadingEntry(null)} className="absolute top-4 right-4 text-gray-500 hover:text-black bg-white/50 rounded-full p-1"><X size={24} /></button>

               <div className="border-b-2 border-ink pb-4 mb-6">
                 <h2 className="font-heading text-2xl md:text-3xl text-black">{new Date(readingEntry.date).toLocaleDateString(undefined, { dateStyle: 'full'})}</h2>
                 <div className="flex flex-wrap gap-4 text-sm font-typewriter text-gray-700 mt-2">
                    <span className="flex items-center gap-1">{getWeatherIcon(readingEntry.weather)} {readingEntry.weather}</span>
                    <span className="flex items-center gap-1"><MapPin size={14}/> {readingEntry.location || 'Unknown Location'}</span>
                 </div>
               </div>

               <div className="font-handwriting text-xl md:text-2xl leading-loose whitespace-pre-wrap text-black min-h-[200px]">
                  {readingEntry.content}
               </div>

               <div className="mt-8 pt-6 border-t border-gray-400 flex justify-between items-center flex-wrap gap-4">
                  <div className="flex gap-2 flex-wrap">
                     {readingEntry.tags.map(t => (
                        <span key={t} className="bg-white border border-gray-300 px-2 py-1 rounded text-xs font-typewriter text-gray-600">#{t}</span>
                     ))}
                  </div>
                  <button onClick={() => handleEdit(readingEntry)} className="text-sm font-heading underline hover:text-blue-600 text-gray-600 flex items-center gap-1">
                     <Edit2 size={14}/> Edit Entry
                  </button>
               </div>
            </div>
         </div>
      )}

      {/* MOOD DETAIL MODAL */}
      {viewingMood && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 animate-page-enter" onClick={() => setViewingMood(null)}>
             <div className="bg-white p-8 rounded-lg shadow-2xl max-w-sm w-full text-center relative border-4 border-ink" onClick={e => e.stopPropagation()}>
                <button onClick={() => setViewingMood(null)} className="absolute top-2 right-2 text-gray-400 hover:text-black"><X size={20}/></button>
                <div className="font-typewriter text-gray-500 text-sm mb-4 uppercase tracking-widest">{new Date(viewingMood.date).toLocaleDateString(undefined, { dateStyle: 'long' })}</div>
                <div className={`text-7xl mb-6 inline-block transform hover:scale-110 transition-transform cursor-default ${['text-red-500','text-orange-500','text-yellow-500','text-green-500','text-green-700'][viewingMood.level-1]}`}>
                  {['😢','😕','😐','🙂','😄'][viewingMood.level-1]}
                </div>
                <div className="bg-gray-50 p-4 rounded border border-gray-100 min-h-[80px] flex items-center justify-center">
                    {viewingMood.note ? (
                      <p className="font-handwriting text-2xl text-black">"{viewingMood.note}"</p>
                    ) : (
                      <p className="font-typewriter text-gray-400 italic text-xs">No specific note recorded.</p>
                    )}
                </div>
             </div>
         </div>
      )}
    </div>
  );
};
