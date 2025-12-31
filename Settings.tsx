
import React, { useState } from 'react';
import { Download, Upload, Save, Database, FileText, PenTool, Printer, Smartphone, Rocket, ChevronRight } from 'lucide-react';
import { dataService, getStorageUsage } from '../services/storageService';
import { showToast } from './Toast';
import { InstallGuide } from './InstallGuide';
import { DeveloperManual } from './DeveloperManual';

export const Settings: React.FC = () => {
  const storage = getStorageUsage();
  const [printTemplate, setPrintTemplate] = useState<'none' | 'daily' | 'grid'>('none');
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [showDevManual, setShowDevManual] = useState(false);

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (confirm('This will overwrite current data. Continue? / 这将覆盖现有数据，确定吗？')) {
        dataService.importData(file).then(() => {
          showToast('Data imported successfully! / 数据导入成功！', 'success');
          setTimeout(() => window.location.reload(), 1500);
        }).catch(() => showToast('Invalid or corrupt file. / 文件无效或损坏。', 'error'));
      }
    }
  };

  const handlePrintTemplate = (type: 'daily' | 'grid') => {
    setPrintTemplate(type);
    setTimeout(() => {
      window.print();
      setPrintTemplate('none');
    }, 500);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto animate-fade-in relative">
      {showInstallGuide && <InstallGuide onClose={() => setShowInstallGuide(false)} />}
      {showDevManual && <DeveloperManual onClose={() => setShowDevManual(false)} />}

      {printTemplate !== 'none' && (
        <div className="printable-wrapper bg-white min-h-screen text-black hidden">
          {printTemplate === 'daily' && (
             <div className="p-8 h-full flex flex-col">
                <div className="flex justify-between items-end border-b-4 border-black pb-4 mb-6">
                   <div>
                      <h1 className="font-heading text-4xl">Daily Log</h1>
                      <div className="flex gap-4 mt-2 font-typewriter text-sm text-gray-400">
                         <span>Date: _____________</span>
                         <span>Day: M T W T F S S</span>
                      </div>
                   </div>
                   <div className="flex gap-4 opacity-50">
                      <div className="border border-black rounded-full w-8 h-8 flex items-center justify-center">☀</div>
                      <div className="border border-black rounded-full w-8 h-8 flex items-center justify-center">☁</div>
                      <div className="border border-black rounded-full w-8 h-8 flex items-center justify-center">☂</div>
                   </div>
                </div>
                <div className="mb-6">
                   <span className="font-typewriter text-xs uppercase tracking-widest border border-black px-1">Mood</span>
                   <div className="flex gap-2 mt-2">
                      {[1,2,3,4,5].map(i => (
                        <div key={i} className="w-8 h-8 border-2 border-black rounded-full"></div>
                      ))}
                   </div>
                </div>
                <div className="flex-1 pattern-lines border-t border-b border-black"></div>
             </div>
          )}
          {printTemplate === 'grid' && (
             <div className="w-full h-full pattern-dots relative">
                <div className="absolute top-8 left-8 border-b-2 border-black w-64 h-12"></div>
             </div>
          )}
        </div>
      )}

      {/* Deployment & Guide Hub */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Mobile Install Section */}
        <div className="bg-[#2c2c2c] p-6 shadow-xl border-4 border-double border-white relative overflow-hidden group">
           <div className="absolute -right-4 -bottom-4 text-white opacity-10 group-hover:scale-110 transition-transform">
              <Smartphone size={100} />
           </div>
           <h3 className="font-heading text-xl mb-4 flex items-center gap-2 text-white">
              <Smartphone size={20} /> App Installation
           </h3>
           <p className="font-typewriter text-[10px] text-gray-400 mb-6 uppercase tracking-widest">Install to your home screen</p>
           <button 
             onClick={() => setShowInstallGuide(true)}
             className="bg-white text-ink font-heading px-6 py-3 shadow-lg hover:bg-gray-100 transition-all flex items-center gap-2 group/btn"
           >
              MOBILE GUIDE <ChevronRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
           </button>
        </div>

        {/* Developer / Deployment Section */}
        <div className="bg-airmail-red p-6 shadow-xl border-4 border-double border-white relative overflow-hidden group">
           <div className="absolute -right-4 -bottom-4 text-white opacity-10 group-hover:scale-110 transition-transform">
              <Rocket size={100} />
           </div>
           <h3 className="font-heading text-xl mb-4 flex items-center gap-2 text-white">
              <Rocket size={20} /> Deployment Hub
           </h3>
           <p className="font-typewriter text-[10px] text-white/70 mb-6 uppercase tracking-widest">Host your own version online</p>
           <button 
             onClick={() => setShowDevManual(true)}
             className="bg-ink text-white font-heading px-6 py-3 shadow-lg hover:bg-black transition-all flex items-center gap-2 group/btn"
           >
              LEARN TO DEPLOY <ChevronRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
           </button>
        </div>
      </div>

      <div className="bg-white p-6 shadow-lg border border-gray-300 relative overflow-hidden">
         <h3 className="font-heading text-xl mb-6 flex items-center gap-2 text-ink">
            <Database size={20} /> Memory Tank / 记忆容量
         </h3>
         <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="relative w-32 h-32 shrink-0">
               <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                  <circle cx="50" cy="50" r="40" stroke="#eee" strokeWidth="10" fill="transparent" />
                  <circle 
                    cx="50" cy="50" r="40" 
                    stroke={storage.isFull ? '#d32f2f' : '#2c2c2c'} 
                    strokeWidth="10" 
                    fill="transparent" 
                    strokeDasharray={251.2}
                    strokeDashoffset={251.2 * (1 - parseFloat(storage.percent)/100)}
                    className="transition-all duration-1000"
                  />
               </svg>
               <div className="absolute inset-0 flex flex-col items-center justify-center font-typewriter">
                  <span className="text-2xl font-bold text-ink">{storage.percent}%</span>
                  <span className="text-[10px] text-gray-500">FULL</span>
               </div>
            </div>
            <div className="flex-1 text-sm font-typewriter text-gray-700 space-y-2">
               <p>Used: <strong>{storage.used} MB</strong> (Approx. Limit: 5MB)</p>
               {storage.isFull && (
                 <div className="text-red-600 font-bold animate-pulse">WARNING: STORAGE CRITICAL.</div>
               )}
            </div>
         </div>
      </div>

      <div className="bg-[#f0e6d2] p-6 shadow-lg border-2 border-ink border-dashed">
         <h3 className="font-heading text-xl mb-4 flex items-center gap-2 text-ink">
            <Printer size={20} /> Template Factory / 模板工厂
         </h3>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button onClick={() => handlePrintTemplate('daily')} className="bg-white p-4 border border-gray-300 shadow hover:shadow-md transition flex flex-col items-center gap-2 group">
               <FileText className="text-gray-400 group-hover:text-ink" size={32} />
               <span className="font-heading text-ink">Daily Journal</span>
               <span className="text-[10px] font-typewriter text-gray-500 text-black">Lined + Icons</span>
            </button>
            <button onClick={() => handlePrintTemplate('grid')} className="bg-white p-4 border border-gray-300 shadow hover:shadow-md transition flex flex-col items-center gap-2 group">
               <PenTool className="text-gray-400 group-hover:text-ink" size={32} />
               <span className="font-heading text-ink">Dot Grid</span>
               <span className="text-[10px] font-typewriter text-gray-500 text-black">5mm Spacing</span>
            </button>
         </div>
      </div>

      <div className="bg-paper p-6 shadow-lg border border-gray-300 relative">
        <h3 className="font-heading text-xl mb-6 flex items-center gap-2 text-ink"><Save /> Data Backup / 数据备份</h3>
        <div className="flex flex-col md:flex-row gap-4">
          <button onClick={dataService.exportData} className="flex-1 bg-green-700 text-white p-4 rounded shadow hover:bg-green-800 transition flex flex-col items-center justify-center gap-2">
            <Download size={24} />
            <span className="font-heading">Export Data / 导出数据</span>
          </button>
          <label className="flex-1 bg-blue-700 text-white p-4 rounded shadow hover:bg-blue-800 transition flex flex-col items-center justify-center gap-2 cursor-pointer">
            <Upload size={24} />
            <span className="font-heading">Import Data / 导入数据</span>
            <input type="file" className="hidden" accept=".json" onChange={handleImport} />
          </label>
        </div>
      </div>
    </div>
  );
};
