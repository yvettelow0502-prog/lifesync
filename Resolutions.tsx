import React, { useState, useEffect } from 'react';
import { Resolution, ResolutionCategory, ResolutionStatus } from '../types';
import { miscService } from '../services/storageService';
import { showToast } from './Toast';
import { Plus, Search, Filter, CheckCircle, Circle, Edit2, Trash2, X, Trophy, BookOpen, Calendar } from 'lucide-react';

export const Resolutions: React.FC = () => {
  const [resolutions, setResolutions] = useState<Resolution[]>([]);
  const [filterStatus, setFilterStatus] = useState<'all' | ResolutionStatus>('all');
  const [filterCategory, setFilterCategory] = useState<'all' | ResolutionCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Pagination / Load More
  const [visibleCount, setVisibleCount] = useState(12);

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState<ResolutionCategory>('other');

  // Reflection Modal State
  const [reflectionId, setReflectionId] = useState<string | null>(null);
  const [reflectionText, setReflectionText] = useState('');
  const [viewingId, setViewingId] = useState<string | null>(null); // For viewing completed details

  useEffect(() => {
    // Migration: ensure old resolutions have new fields if necessary, or just load
    const data = miscService.getResolutions();
    
    const patched = data.map(r => ({
      ...r,
      description: r.description || '',
      category: r.category || 'other',
      createdAt: r.createdAt || new Date().toISOString(),
      // FIX: Check r.status first. If it exists, use it. Only fallback to legacy 'completed' boolean if status is missing.
      status: r.status || ((r as any).completed ? 'completed' : 'active'),
      completedAt: r.completedAt || ((r as any).completed ? new Date().toISOString() : undefined)
    })) as Resolution[];
    
    setResolutions(patched);
  }, []);

  const saveResolution = () => {
    if (!title.trim()) return;

    if (editingId) {
      const updated = resolutions.map(r => r.id === editingId ? { ...r, title, description: desc, category } : r);
      setResolutions(updated);
      miscService.saveResolutions(updated);
      showToast('Goal updated! / 目标已更新！', 'success');
    } else {
      const newRes: Resolution = {
        id: Date.now().toString(),
        title,
        description: desc,
        category,
        createdAt: new Date().toISOString(),
        status: 'active'
      };
      const updated = [newRes, ...resolutions];
      setResolutions(updated);
      miscService.saveResolutions(updated);
      showToast('New goal set! / 新目标已设定！', 'success');
    }
    closeForm();
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setTitle('');
    setDesc('');
    setCategory('other');
  };

  const openEdit = (res: Resolution) => {
    setEditingId(res.id);
    setTitle(res.title);
    setDesc(res.description || '');
    setCategory(res.category);
    setIsFormOpen(true);
  };

  const deleteRes = (id: string) => {
    if (confirm('Delete this goal? / 删除此目标？')) {
      const updated = resolutions.filter(r => r.id !== id);
      setResolutions(updated);
      miscService.saveResolutions(updated);
      showToast('Goal removed. / 目标已移除。', 'info');
    }
  };

  // --- Completion Logic ---
  const handleToggle = (res: Resolution) => {
    if (res.status === 'completed') {
      // Revert to active
      if (confirm('Mark as incomplete? / 标记为未完成？')) {
        const updated = resolutions.map(r => r.id === res.id ? { ...r, status: 'active' as ResolutionStatus, completedAt: undefined } : r);
        setResolutions(updated);
        miscService.saveResolutions(updated);
      }
    } else {
      // Mark as complete -> Trigger Reflection
      setReflectionId(res.id);
      setReflectionText('');
    }
  };

  const saveReflection = () => {
    if (!reflectionId) return;
    const updated = resolutions.map(r => r.id === reflectionId ? { 
      ...r, 
      status: 'completed' as ResolutionStatus, 
      completedAt: new Date().toISOString(),
      reflection: reflectionText
    } : r);
    setResolutions(updated);
    miscService.saveResolutions(updated);
    setReflectionId(null);
    showToast('Goal achieved! Reflection saved. / 目标达成！心得已保存。', 'success');
  };

  // --- Filtering ---
  const filtered = resolutions.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (r.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || r.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || r.category === filterCategory;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const stats = {
    total: resolutions.length,
    completed: resolutions.filter(r => r.status === 'completed').length
  };
  const progress = stats.total > 0 ? (stats.completed / stats.total) * 100 : 0;

  const getCatIcon = (cat: ResolutionCategory) => {
    switch(cat) {
      case 'finance': return '💰';
      case 'health': return '💪';
      case 'learning': return '📚';
      case 'travel': return '✈️';
      case 'relationships': return '❤️';
      case 'career': return '💼';
      default: return '✨';
    }
  };

  return (
    <div className="space-y-6 animate-page-enter max-w-5xl mx-auto">
      
      {/* Header Board */}
      <div className="bg-paper-dark p-6 border-b-4 border-ink shadow-md">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
          <div>
            <h2 className="font-heading text-3xl text-ink uppercase tracking-widest">Resolutions {new Date().getFullYear()}</h2>
            <p className="font-typewriter text-gray-700 text-sm mt-1">Make it happen. / 让梦想成真。</p>
          </div>
          <button 
            onClick={() => setIsFormOpen(true)}
            className="bg-ink text-white font-heading px-6 py-3 shadow hover:bg-gray-800 flex items-center gap-2"
          >
            <Plus size={18} /> Add Resolution
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-300 h-6 rounded-none border border-black relative mb-6">
          <div 
            className="h-full bg-airmail-blue transition-all duration-1000"
            style={{ width: `${progress}%` }}
          ></div>
          <div className="absolute inset-0 flex items-center justify-center text-xs text-white mix-blend-difference font-bold font-typewriter uppercase">
            Progress: {stats.completed} / {stats.total} ({progress.toFixed(0)}%)
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-wrap gap-4 items-center bg-white p-3 border border-gray-300 shadow-inner">
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <Search size={18} className="text-gray-500" />
            <input 
              type="text" 
              placeholder="Search goals... / 搜索目标..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="bg-transparent focus:outline-none font-typewriter w-full text-black"
            />
          </div>
          
          <div className="flex gap-2 items-center overflow-x-auto max-w-full">
            <Filter size={16} className="text-gray-500 shrink-0" />
            <select 
              value={filterStatus} 
              onChange={e => setFilterStatus(e.target.value as any)}
              className="font-typewriter text-xs bg-gray-100 border border-gray-300 p-2 rounded text-black"
            >
              <option value="all">Status: All</option>
              <option value="active">Active / 进行中</option>
              <option value="completed">Completed / 已完成</option>
            </select>
            <select 
              value={filterCategory} 
              onChange={e => setFilterCategory(e.target.value as any)}
              className="font-typewriter text-xs bg-gray-100 border border-gray-300 p-2 rounded text-black"
            >
              <option value="all">Category: All</option>
              <option value="health">Health / 健康</option>
              <option value="finance">Finance / 财务</option>
              <option value="learning">Learning / 学习</option>
              <option value="travel">Travel / 旅行</option>
              <option value="career">Career / 事业</option>
              <option value="relationships">Relationship / 关系</option>
              <option value="other">Other / 其他</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.slice(0, visibleCount).map(res => (
          <div 
            key={res.id} 
            className={`bg-white p-6 shadow-lg border border-gray-200 relative group flex flex-col justify-between min-h-[200px] transition-transform hover:-translate-y-1 ${res.status === 'completed' ? 'bg-gray-50' : ''}`}
          >
            {/* Top Pattern (Index Card Lines) */}
            <div className="absolute top-0 left-0 w-full h-2 bg-red-800 opacity-80"></div>
            
            <div>
              <div className="flex justify-between items-start mt-2 mb-2">
                <span className="font-typewriter text-[10px] uppercase tracking-wider text-gray-600 border border-gray-300 px-1 rounded">
                   {getCatIcon(res.category)} {res.category}
                </span>
                <span className="font-typewriter text-[10px] text-gray-500">
                  {new Date(res.createdAt).toLocaleDateString()}
                </span>
              </div>
              
              <h3 className={`font-heading text-xl leading-tight mb-2 ${res.status === 'completed' ? 'line-through text-gray-500' : 'text-black'}`}>
                {res.title}
              </h3>
              
              {res.description && (
                <p className="font-handwriting text-gray-800 line-clamp-3 mb-4 text-lg">
                  {res.description}
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-dashed border-gray-300 flex justify-between items-center mt-auto">
               {/* Checkbox Action */}
               <button onClick={() => handleToggle(res)} className="text-gray-400 hover:text-green-600 transition-colors">
                  {res.status === 'completed' ? <CheckCircle className="text-green-600" size={24} /> : <Circle size={24} />}
               </button>

               {/* Action Buttons */}
               <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  {res.status === 'completed' && (
                    <button onClick={() => setViewingId(res.id)} className="text-blue-500 p-1 hover:bg-blue-50 rounded" title="View Reflection">
                      <BookOpen size={16} />
                    </button>
                  )}
                  <button onClick={() => openEdit(res)} className="text-gray-500 p-1 hover:bg-gray-100 rounded">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => deleteRes(res.id)} className="text-red-400 p-1 hover:bg-red-50 rounded">
                    <Trash2 size={16} />
                  </button>
               </div>
            </div>

            {/* Completed Stamp */}
            {res.status === 'completed' && (
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 border-4 border-green-700 text-green-700 font-heading text-3xl font-bold p-2 rotate-[-15deg] opacity-30 pointer-events-none whitespace-nowrap">
                GOAL MET
              </div>
            )}
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20 opacity-50 font-typewriter text-gray-600">
          No resolutions found. Add one to start your journey. <br/> 没有找到目标，添加一个开始旅程吧。
        </div>
      )}

      {visibleCount < filtered.length && (
         <div className="text-center">
            <button onClick={() => setVisibleCount(p => p + 12)} className="font-typewriter text-xs underline text-gray-600">Load More...</button>
         </div>
      )}

      {/* ADD / EDIT MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-page-enter">
           <div className="bg-paper w-full max-w-md p-6 shadow-2xl border-4 border-ink relative">
             <button onClick={closeForm} className="absolute top-2 right-2 text-gray-500 hover:text-red-500"><X /></button>
             <h3 className="font-heading text-xl mb-4 border-b border-gray-300 pb-2 text-black">
               {editingId ? 'Edit Goal' : 'New Resolution'}
             </h3>
             
             <div className="space-y-4">
               <div>
                 <label className="block text-xs font-typewriter mb-1 text-black">Title / 标题</label>
                 <input 
                   value={title}
                   onChange={e => setTitle(e.target.value)}
                   className="w-full font-handwriting text-xl border-b border-gray-300 bg-transparent focus:outline-none p-1 text-black"
                   placeholder="e.g., Read 12 Books"
                   autoFocus
                 />
               </div>
               
               <div>
                  <label className="block text-xs font-typewriter mb-1 text-black">Category / 分类</label>
                  <select 
                    value={category}
                    onChange={e => setCategory(e.target.value as any)}
                    className="w-full font-typewriter text-sm border p-2 bg-white text-black"
                  >
                    <option value="health">Health / 健康</option>
                    <option value="finance">Finance / 财务</option>
                    <option value="learning">Learning / 学习</option>
                    <option value="career">Career / 事业</option>
                    <option value="travel">Travel / 旅行</option>
                    <option value="relationships">Relationship / 关系</option>
                    <option value="other">Other / 其他</option>
                  </select>
               </div>

               <div>
                 <label className="block text-xs font-typewriter mb-1 text-black">Description / 描述 (Optional)</label>
                 <textarea 
                   value={desc}
                   onChange={e => setDesc(e.target.value)}
                   className="w-full font-handwriting text-lg border border-gray-300 bg-white p-2 h-24 focus:outline-none text-black"
                   placeholder="Details about this goal..."
                 />
               </div>

               <button onClick={saveResolution} className="w-full bg-ink text-white font-heading py-3 hover:bg-gray-800">
                 {editingId ? 'Update Resolution' : 'Commit to Goal'}
               </button>
             </div>
           </div>
        </div>
      )}

      {/* REFLECTION MODAL (On Complete) */}
      {reflectionId && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-page-enter">
           <div className="bg-[#fdf6e3] w-full max-w-lg p-8 shadow-2xl border border-gray-300 relative" style={{ backgroundImage: 'linear-gradient(#e5e7eb 1px, transparent 1px)', backgroundSize: '100% 2em', lineHeight: '2em' }}>
             <div className="text-center mb-6">
               <Trophy size={48} className="mx-auto text-yellow-600 mb-2" />
               <h3 className="font-heading text-2xl text-ink">Goal Achieved!</h3>
               <p className="font-typewriter text-sm text-gray-600">Take a moment to reflect. / 写下你的心得。</p>
             </div>
             
             <textarea 
               value={reflectionText}
               onChange={e => setReflectionText(e.target.value)}
               className="w-full h-40 bg-transparent font-handwriting text-xl focus:outline-none resize-none leading-[2em] text-black"
               placeholder="How did you do it? How do you feel? / 你是怎么做到的？感觉如何？"
               autoFocus
             />

             <div className="flex justify-end gap-4 mt-6">
                <button onClick={() => setReflectionId(null)} className="font-typewriter text-xs text-gray-500 hover:text-red-500">Skip Reflection</button>
                <button onClick={saveReflection} className="bg-ink text-white font-heading px-6 py-2 shadow-lg hover:translate-y-px transition-all">
                   Save & Complete
                </button>
             </div>
           </div>
        </div>
      )}

      {/* VIEW COMPLETED DETAILS MODAL */}
      {viewingId && (() => {
         const res = resolutions.find(r => r.id === viewingId);
         if (!res) return null;
         return (
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-page-enter" onClick={() => setViewingId(null)}>
               <div className="bg-white w-full max-w-lg p-8 shadow-2xl border-4 border-double border-ink relative transform rotate-1" onClick={e => e.stopPropagation()}>
                  <button onClick={() => setViewingId(null)} className="absolute top-2 right-2 text-gray-400 hover:text-black"><X /></button>
                  
                  <div className="border-b-2 border-ink pb-4 mb-4">
                     <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 rounded font-typewriter">COMPLETED ON {new Date(res.completedAt!).toLocaleDateString()}</span>
                     <h2 className="font-heading text-3xl mt-2 text-black">{res.title}</h2>
                  </div>
                  
                  <div className="space-y-4">
                     <div>
                        <h4 className="font-typewriter text-xs text-gray-500 uppercase">Description</h4>
                        <p className="font-handwriting text-lg text-gray-800">{res.description || "No description provided."}</p>
                     </div>
                     
                     <div className="bg-yellow-50 p-4 border border-yellow-200 shadow-inner">
                        <h4 className="font-typewriter text-xs text-yellow-800 uppercase mb-2 flex items-center gap-1"><BookOpen size={12}/> Reflection / 心得</h4>
                        <p className="font-handwriting text-xl text-black leading-relaxed">
                           "{res.reflection || "I did it! (No reflection written)"}"
                        </p>
                     </div>
                  </div>
               </div>
            </div>
         );
      })()}

    </div>
  );
};