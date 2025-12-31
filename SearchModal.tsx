
import React, { useState, useEffect } from 'react';
import { Search, X, Smile, BookOpen } from 'lucide-react';
import { diaryService, moodService } from '../services/storageService';
import { DiaryEntry, MoodRecord } from '../types';

interface SearchModalProps {
  onClose: () => void;
  onNavigate: (view: any, data?: any) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{
    diaries: DiaryEntry[];
    moods: MoodRecord[];
  }>({ diaries: [], moods: [] });

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults({ diaries: [], moods: [] });
      return;
    }
    const lowerQ = query.toLowerCase();
    const allDiaries = diaryService.getAll();
    const allMoods = moodService.getAll();
    const diaries = allDiaries.filter(d => 
      d.content.toLowerCase().includes(lowerQ) || 
      d.location.toLowerCase().includes(lowerQ) ||
      d.tags.some(t => t.toLowerCase().includes(lowerQ))
    );
    const moods = allMoods.filter(m => 
      m.note.toLowerCase().includes(lowerQ)
    );
    setResults({ diaries, moods });
  }, [query]);

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-start justify-center pt-20" onClick={onClose}>
      <div className="bg-paper w-full max-w-2xl rounded-lg shadow-2xl overflow-hidden border-4 border-ink flex flex-col max-h-[80vh]" onClick={e => e.stopPropagation()}>
        <div className="bg-ink p-4 flex items-center gap-3">
          <Search className="text-paper" />
          <input 
            autoFocus
            type="text" 
            placeholder="Search your memories... / 搜索记忆..." 
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="flex-1 bg-transparent border-b border-paper text-paper font-typewriter focus:outline-none text-lg placeholder-gray-500"
          />
          <button onClick={onClose} className="text-paper hover:text-red-400"><X /></button>
        </div>
        <div className="overflow-y-auto p-4 space-y-6">
          {query.length < 2 && (
             <div className="text-center text-gray-500 font-typewriter py-10">
               Type at least 2 characters to start detecting...
             </div>
          )}
          {results.diaries.length > 0 && (
            <div>
              <h4 className="font-heading text-lg border-b border-gray-300 mb-2 flex items-center gap-2 text-black"><BookOpen size={16}/> Diaries</h4>
              <div className="space-y-2">
                {results.diaries.map(d => (
                  <div key={d.id} className="bg-white p-3 border border-gray-200 cursor-pointer hover:bg-yellow-50" onClick={() => { onNavigate('diary'); onClose(); }}>
                    <div className="flex justify-between text-xs font-typewriter text-gray-500">
                      <span>{new Date(d.date).toLocaleDateString()}</span>
                      <span>{d.location}</span>
                    </div>
                    <p className="font-handwriting text-ink line-clamp-2">{d.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {results.moods.length > 0 && (
            <div>
              <h4 className="font-heading text-lg border-b border-gray-300 mb-2 flex items-center gap-2 text-black"><Smile size={16}/> Mood Notes</h4>
              <div className="space-y-2">
                {results.moods.map(m => (
                  <div key={m.id} className="bg-white p-3 border border-gray-200 cursor-pointer hover:bg-yellow-50" onClick={() => { onNavigate('calendar'); onClose(); }}>
                     <div className="text-xs font-typewriter text-gray-500">{new Date(m.date).toLocaleDateString()}</div>
                     <p className="font-handwriting text-black">"{m.note}"</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {query.length >= 2 && results.diaries.length === 0 && results.moods.length === 0 && (
             <div className="text-center font-typewriter text-gray-400">No records found. / 查无此记录。</div>
          )}
        </div>
      </div>
    </div>
  );
};
