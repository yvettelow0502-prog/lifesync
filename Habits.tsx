
import React, { useState, useEffect } from 'react';
import { Habit, HealthRecord } from '../types';
import { habitService, calculateStreak, healthService } from '../services/storageService';
import { getHabitMotivation } from '../services/geminiService';
import { CheckCircle, Circle, Plus, Zap, Trash2, Activity, Edit2, Save, X, Info, Gauge, Target, Table, RotateCcw } from 'lucide-react';
import { LineChart, XAxis, YAxis, Line, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';

export const Habits: React.FC = () => {
  const [tab, setTab] = useState<'tracker' | 'vitals'>('tracker');
  
  return (
     <div className="space-y-6 animate-fade-in">
        <div className="flex gap-8 border-b border-gray-300 pb-2 mb-8">
           <button onClick={() => setTab('tracker')} className={`font-heading text-2xl ${tab === 'tracker' ? 'text-ink underline decoration-wavy' : 'text-gray-400'}`}>Habit Ledger</button>
           <button onClick={() => setTab('vitals')} className={`font-heading text-2xl ${tab === 'vitals' ? 'text-ink underline decoration-wavy' : 'text-gray-400'}`}>Health Instruments</button>
        </div>
        {tab === 'tracker' ? <HabitTracker /> : <HealthModule />}
     </div>
  );
};

const HabitTracker: React.FC = () => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [motivation, setMotivation] = useState('');
  const [justStamped, setJustStamped] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Habit['category']>('health');
  const [frequency, setFrequency] = useState<Habit['frequency']>('daily');
  
  useEffect(() => {
    const data = habitService.getAll();
    setHabits(data);
    updateMotivation(data);
  }, []);

  const updateMotivation = async (currentHabits: Habit[]) => {
    const today = new Date().toLocaleDateString('en-CA');
    const completedToday = currentHabits.filter(h => h.completedDates.includes(today)).length;
    const maxStreak = Math.max(0, ...currentHabits.map(h => calculateStreak(h.completedDates)));
    if (completedToday > 0) {
      const msg = await getHabitMotivation(currentHabits, maxStreak);
      setMotivation(msg);
    }
  };

  const saveHabit = () => {
    if (!title.trim()) return;
    if (editingId) {
      const updated = habits.map(h => h.id === editingId ? { ...h, title, category, frequency } : h);
      setHabits(updated);
      habitService.save(updated);
      cancelEdit();
    } else {
      const h: Habit = { id: Date.now().toString(), title, category, frequency, completedDates: [] };
      const updated = [...habits, h];
      setHabits(updated);
      habitService.save(updated);
      setTitle('');
    }
  };

  const startEdit = (habit: Habit) => {
    setEditingId(habit.id);
    setTitle(habit.title);
    setCategory(habit.category);
    setFrequency(habit.frequency);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setTitle('');
    setCategory('health');
    setFrequency('daily');
  };

  const deleteHabit = (id: string) => {
    if (confirm("Delete this habit?")) {
      const updated = habits.filter(h => h.id !== id);
      setHabits(updated);
      habitService.save(updated);
      if (editingId === id) cancelEdit();
    }
  };

  const toggleHabit = (id: string) => {
    const today = new Date().toLocaleDateString('en-CA');
    const updated = habits.map(h => {
      if (h.id !== id) return h;
      const isDone = h.completedDates.includes(today);
      if (!isDone) { setJustStamped(id); setTimeout(() => setJustStamped(null), 500); }
      return { ...h, completedDates: isDone ? h.completedDates.filter(d => d !== today) : [...h.completedDates, today] };
    });
    setHabits(updated);
    habitService.save(updated);
    updateMotivation(updated);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {motivation && (
        <div className="bg-yellow-50 p-4 border-2 border-yellow-200 text-lg font-handwriting italic text-gray-800 flex items-center gap-3 shadow-sm transform -rotate-1">
          <Zap size={24} className="text-yellow-600 shrink-0"/> "{motivation}"
        </div>
      )}

      <div className={`bg-white p-6 shadow-lg border border-gray-200 flex flex-col md:flex-row gap-6 items-center ${editingId ? 'ring-4 ring-yellow-400' : ''} relative`}>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Enter a new habit..." className="w-full font-handwriting text-2xl border-b-2 border-dotted border-gray-300 focus:outline-none bg-transparent text-black" />
        <div className="flex gap-4 w-full md:w-auto">
          <select value={category} onChange={e => setCategory(e.target.value as any)} className="font-typewriter text-sm bg-gray-100 p-2 rounded-sm flex-1 text-black border border-gray-200"><option value="health">Health</option><option value="learning">Learn</option><option value="mindfulness">Mind</option><option value="other">Other</option></select>
          <select value={frequency} onChange={e => setFrequency(e.target.value as any)} className="font-typewriter text-sm bg-gray-100 p-2 rounded-sm flex-1 text-black border border-gray-200"><option value="daily">Daily</option><option value="weekly">Weekly</option></select>
        </div>
        <div className="flex gap-3">
          <button onClick={saveHabit} className={`${editingId ? 'bg-green-700' : 'bg-ink'} text-white p-3 rounded-full shadow-xl hover:scale-105 transition-transform`}>{editingId ? <Save size={24} /> : <Plus size={24} />}</button>
          {editingId && <button onClick={cancelEdit} className="bg-red-600 text-white p-3 rounded-full shadow-xl hover:scale-105 transition-transform"><X size={24} /></button>}
        </div>
      </div>

      <div className="bg-paper p-6 md:p-10 shadow-2xl border-4 border-double border-ink relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-airmail-red opacity-5 transform translate-x-1/2 -translate-y-1/2 rotate-45"></div>
        <div className="grid grid-cols-1 gap-6">
          {habits.length > 0 ? habits.map(h => {
             const isDone = h.completedDates.includes(new Date().toLocaleDateString('en-CA'));
             const streak = calculateStreak(h.completedDates);
             return (
               <div key={h.id} className={`flex items-center justify-between border-b border-gray-300 pb-5 group hover:bg-white/30 transition-colors px-2 ${editingId === h.id ? 'opacity-30' : ''}`}>
                 <div className="flex items-center gap-4 flex-1 min-w-0">
                   <button onClick={() => toggleHabit(h.id)} className="text-ink shrink-0 transition-transform active:scale-90">
                     {isDone ? <CheckCircle size={36} className={justStamped === h.id ? 'animate-stamp' : ''} /> : <Circle size={36} className="text-gray-300" />}
                   </button>
                   <div className="min-w-0 overflow-hidden">
                     <h4 className={`font-heading text-xl md:text-2xl text-black truncate ${isDone ? 'line-through text-gray-400' : ''}`}>{h.title}</h4>
                     <div className="flex gap-2 mt-1">
                       <span className="text-[10px] font-typewriter bg-gray-200 px-2 py-0.5 rounded-full text-black uppercase tracking-widest">{h.category}</span>
                       <span className="text-[10px] font-typewriter bg-ink text-white px-2 py-0.5 rounded-full uppercase">{h.frequency}</span>
                     </div>
                   </div>
                 </div>
                 <div className="flex items-center gap-4 shrink-0">
                   <div className="text-right"><div className="font-typewriter text-sm font-bold text-ink">{streak} <span className="text-[10px] text-gray-500">STREAK</span> 🔥</div></div>
                   <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => startEdit(h)} className="text-blue-500 p-1 hover:bg-blue-50 rounded"><Edit2 size={16} /></button>
                      <button onClick={() => deleteHabit(h.id)} className="text-red-400 p-1 hover:bg-red-50 rounded"><Trash2 size={16} /></button>
                   </div>
                 </div>
               </div>
             );
          }) : (
            <div className="py-20 text-center opacity-30 font-handwriting text-3xl">Your ledger is waiting for its first entry.</div>
          )}
        </div>
      </div>
    </div>
  );
};

const HealthModule: React.FC = () => {
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('170');
  const [date, setDate] = useState(new Date().toLocaleDateString('en-CA'));
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  
  useEffect(() => { 
    const savedRecords = healthService.getAll();
    setRecords(savedRecords);
    if (savedRecords.length > 0) {
      setHeight(savedRecords[savedRecords.length - 1].height.toString());
    }
  }, []);

  const saveRecord = () => {
    if (!weight || !height) return;
    
    if (editingRecordId) {
      const updated = records.map(r => r.id === editingRecordId ? { 
        ...r, 
        weight: parseFloat(weight), 
        height: parseFloat(height),
        date: new Date(date).toISOString()
      } : r).sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      
      setRecords(updated);
      healthService.save(updated);
      cancelEdit();
    } else {
      const newRec: HealthRecord = { 
        id: Date.now().toString(), 
        date: new Date(date).toISOString(), 
        weight: parseFloat(weight) || 0, 
        height: parseFloat(height) || 0 
      };
      const updated = [...records, newRec].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      setRecords(updated);
      healthService.save(updated);
      setWeight('');
    }
  };

  const startEdit = (record: HealthRecord) => {
    setEditingRecordId(record.id);
    setWeight(record.weight.toString());
    setHeight(record.height.toString());
    setDate(new Date(record.date).toLocaleDateString('en-CA'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingRecordId(null);
    setWeight('');
  };

  const getBMIData = (w: number, h: number) => {
    if (!w || !h) return null;
    const bmi = w / ((h/100) ** 2);
    const idealWeight = 22 * ((h/100)**2);
    let status = 'NORMAL';
    let color = 'text-green-700 border-green-700';
    let needleRotation = -90 + ((bmi - 15) * 10); // Simple linear map for visual
    needleRotation = Math.max(-135, Math.min(135, needleRotation));

    if (bmi < 18.5) { status = 'UNDER'; color = 'text-blue-600 border-blue-600'; }
    else if (bmi >= 25 && bmi < 30) { status = 'OVER'; color = 'text-orange-600 border-orange-600'; }
    else if (bmi >= 30) { status = 'OBESE'; color = 'text-red-700 border-red-700'; }
    return { bmi: bmi.toFixed(1), status, color, idealWeight, needleRotation };
  };

  const latest = records.length > 0 ? records[records.length - 1] : null;
  const bmiInfo = latest ? getBMIData(latest.weight, latest.height) : null;

  const deleteRecord = (id: string) => {
    if(confirm("Discard this record?")) {
      const updated = records.filter(r => r.id !== id);
      setRecords(updated);
      healthService.save(updated);
      if (editingRecordId === id) cancelEdit();
    }
  };

  return (
    <div className="space-y-10 animate-page-enter max-w-5xl mx-auto">
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Input Panel */}
          <div className={`p-8 shadow-xl border relative lg:col-span-1 transition-all ${editingRecordId ? 'bg-yellow-50 border-yellow-400 ring-4 ring-yellow-100' : 'bg-white border-gray-200'}`}>
              <h3 className="font-heading text-xl mb-6 text-black uppercase tracking-widest border-b border-gray-100 pb-2 flex items-center gap-2">
                {editingRecordId ? <Edit2 size={20} className="text-yellow-600" /> : <Plus size={20}/>} 
                {editingRecordId ? 'Editing Archive' : 'Log Entry'}
              </h3>
              <div className="space-y-8">
                 <div className="flex flex-wrap gap-6 items-end">
                    <div className="flex-1 min-w-[120px]">
                      <label className="text-[10px] font-typewriter text-gray-500 block uppercase tracking-tighter">Stature (cm)</label>
                      <input type="number" value={height} onChange={e=>setHeight(e.target.value)} className="block border-b-2 border-gray-300 bg-transparent w-full text-3xl text-black font-heading focus:outline-none focus:border-ink transition-colors" />
                    </div>
                    <div className="flex-1 min-w-[120px]">
                      <label className="text-[10px] font-typewriter text-gray-500 block uppercase tracking-tighter">Mass (kg)</label>
                      <input type="number" value={weight} onChange={e=>setWeight(e.target.value)} className="block border-b-2 border-gray-300 bg-transparent w-full text-3xl text-black font-heading focus:outline-none focus:border-ink transition-colors" />
                    </div>
                 </div>
                 <div className="flex items-center justify-between gap-6">
                    <div className="flex-1">
                       <label className="text-[10px] font-typewriter text-gray-500 block uppercase mb-1">Archived Date</label>
                       <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="block border-b border-gray-200 bg-transparent text-sm text-black w-full focus:outline-none" />
                    </div>
                    <div className="flex gap-2">
                      {editingRecordId && (
                        <button onClick={cancelEdit} className="bg-red-500 text-white rounded-full p-4 hover:bg-red-600 transition-all shadow-lg active:scale-95 shrink-0">
                          <X size={24}/>
                        </button>
                      )}
                      <button onClick={saveRecord} className="bg-ink text-white rounded-full p-5 hover:bg-gray-800 transition-all shadow-2xl hover:scale-110 active:scale-95 shrink-0">
                        {editingRecordId ? <Save size={32} /> : <Plus size={32}/>}
                      </button>
                    </div>
                 </div>
              </div>
          </div>

          {/* BMI Visual Instrument */}
          <div className="bg-paper-dark p-8 shadow-xl border-4 border-double border-ink flex flex-col items-center justify-center relative transform rotate-1 overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-1 bg-ink opacity-20"></div>
             <h3 className="font-heading text-sm text-black mb-6 uppercase tracking-widest bg-white px-3 py-0.5 border border-ink">BMI Gauge</h3>
             
             <div className="relative w-48 h-48 mb-6">
                {/* Gauge Background */}
                <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                  <circle cx="50" cy="50" r="45" stroke="#ccc" strokeWidth="8" fill="transparent" strokeDasharray="141.3" strokeDashoffset="0" />
                  <circle cx="50" cy="50" r="45" stroke="#3b82f6" strokeWidth="8" fill="transparent" strokeDasharray="141.3" strokeDashoffset="110" />
                  <circle cx="50" cy="50" r="45" stroke="#10b981" strokeWidth="8" fill="transparent" strokeDasharray="141.3" strokeDashoffset="70" />
                  <circle cx="50" cy="50" r="45" stroke="#f59e0b" strokeWidth="8" fill="transparent" strokeDasharray="141.3" strokeDashoffset="40" />
                  <circle cx="50" cy="50" r="45" stroke="#ef4444" strokeWidth="8" fill="transparent" strokeDasharray="141.3" strokeDashoffset="0" />
                </svg>
                {/* Needle */}
                <div 
                  className="absolute top-1/2 left-1/2 w-1 h-20 bg-ink origin-bottom -translate-x-1/2 -translate-y-full transition-transform duration-1000 ease-out"
                  style={{ transform: `translate(-50%, -100%) rotate(${bmiInfo?.needleRotation || -90}deg)` }}
                >
                  <div className="w-3 h-3 bg-ink rounded-full absolute bottom-[-5px] left-[-4px]"></div>
                </div>
                {/* Display */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
                  <div className="font-heading text-5xl text-black leading-none">{bmiInfo?.bmi || '--'}</div>
                  <div className={`font-typewriter text-[10px] font-bold mt-2 px-2 py-1 border-2 border-current transform -rotate-3 bg-white/50 ${bmiInfo?.color || 'text-gray-400'}`}>
                    {bmiInfo?.status || 'NO DATA'}
                  </div>
                </div>
             </div>
             <p className="font-typewriter text-[8px] text-gray-500 text-center uppercase tracking-widest">Digital-Analog Hybird Instrument</p>
          </div>

          {/* Goal Insight */}
          <div className="bg-white p-8 shadow-xl border-2 border-dotted border-gray-400 flex flex-col justify-between relative transform -rotate-1">
             <div>
                <h3 className="font-heading text-xl text-black uppercase mb-4 flex items-center gap-2">
                  <Target size={20} className="text-red-700"/> Target Analysis
                </h3>
                {latest && bmiInfo ? (
                   <div className="space-y-4">
                      <div className="flex justify-between items-end border-b border-gray-100 pb-2">
                        <span className="font-typewriter text-xs text-gray-500">OPTIMAL WEIGHT</span>
                        <span className="font-heading text-2xl text-ink">{bmiInfo.idealWeight.toFixed(1)} <span className="text-[10px]">KG</span></span>
                      </div>
                      <div className="flex justify-between items-end border-b border-gray-100 pb-2">
                        <span className="font-typewriter text-xs text-gray-500">DISTANCE</span>
                        <span className={`font-heading text-2xl ${latest.weight > bmiInfo.idealWeight ? 'text-red-600' : 'text-green-600'}`}>
                          {latest.weight > bmiInfo.idealWeight ? '-' : '+'}{Math.abs(latest.weight - bmiInfo.idealWeight).toFixed(1)} <span className="text-[10px]">KG</span>
                        </span>
                      </div>
                      <div className="pt-4">
                         <div className="w-full bg-gray-100 h-3 border border-gray-200">
                           <div 
                              className="bg-ink h-full transition-all duration-1000" 
                              style={{ width: `${Math.min(100, (bmiInfo.idealWeight / latest.weight) * 100)}%` }}
                           ></div>
                         </div>
                         <p className="font-handwriting text-xl text-ink/70 mt-3 text-center leading-tight">
                            {latest.weight > bmiInfo.idealWeight 
                              ? "A little more focus on the plate! / 离轻盈更近一步，管住嘴迈开腿。" 
                              : "Perfectly balanced as all things should be. / 状态极佳，请继续维持。"}
                         </p>
                      </div>
                   </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center opacity-30 font-handwriting text-2xl text-center py-10">Record data to unlock target insights.</div>
                )}
             </div>
          </div>
       </div>

       {/* Archives Section */}
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Trend Chart */}
          <div className="bg-white p-6 shadow-xl border border-gray-300">
            <h3 className="font-heading text-lg text-ink mb-8 flex items-center gap-2 uppercase tracking-widest border-b border-gray-50 pb-2">
              <Activity size={18}/> Weight Archives / 走势图
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer>
                <LineChart data={records}>
                  <XAxis dataKey="date" hide />
                  <YAxis domain={['dataMin - 5', 'dataMax + 5']} tick={{fontSize: 10, fontFamily: 'Courier Prime'}} axisLine={{stroke: '#2c2c2c'}} />
                  <RechartsTooltip contentStyle={{fontFamily: 'Courier Prime', fontSize: '12px', border: '2px solid #2c2c2c', borderRadius: 0}} />
                  <Line type="monotone" dataKey="weight" stroke="#2c2c2c" strokeWidth={3} dot={{r:5, fill: '#2c2c2c', strokeWidth: 0}} activeDot={{r:8, fill: '#d32f2f'}} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Records Ledger */}
          <div className="bg-white p-6 shadow-xl border border-gray-300 overflow-hidden flex flex-col">
            <h3 className="font-heading text-lg text-ink mb-6 flex items-center gap-2 uppercase tracking-widest border-b border-gray-50 pb-2">
              <Table size={18}/> Record Ledger / 流水账
            </h3>
            <div className="flex-1 overflow-y-auto max-h-[300px] scroll-smooth">
               <table className="w-full font-typewriter text-xs text-left border-collapse">
                  <thead className="sticky top-0 bg-white border-b border-gray-300">
                    <tr>
                      <th className="py-2 px-1 text-gray-400">DATE</th>
                      <th className="py-2 px-1 text-gray-400">KG</th>
                      <th className="py-2 px-1 text-gray-400">BMI</th>
                      <th className="py-2 px-1 text-gray-400 text-right">ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...records].reverse().map(r => {
                      const b = (r.weight / ((r.height/100)**2)).toFixed(1);
                      return (
                        <tr key={r.id} className="border-b border-dotted border-gray-100 hover:bg-gray-50 transition-colors group text-black">
                          <td className="py-3 px-1">{new Date(r.date).toLocaleDateString()}</td>
                          <td className="py-3 px-1 font-bold">{r.weight}</td>
                          <td className="py-3 px-1">{b}</td>
                          <td className="py-3 px-1 text-right">
                             <div className="flex justify-end gap-2">
                                <button onClick={() => startEdit(r)} className="text-blue-400 hover:text-blue-600 transition-colors"><Edit2 size={14}/></button>
                                <button onClick={() => deleteRecord(r.id)} className="text-red-300 hover:text-red-600 transition-colors"><Trash2 size={14}/></button>
                             </div>
                          </td>
                        </tr>
                      )
                    })}
                    {records.length === 0 && (
                       <tr><td colSpan={4} className="py-10 text-center opacity-30 italic">No entries in the ledger.</td></tr>
                    )}
                  </tbody>
               </table>
            </div>
          </div>
       </div>
    </div>
  );
};
