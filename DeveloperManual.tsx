
import React from 'react';
import { Rocket, Github, Cloud, Globe, X, Terminal, FileCode, FolderOpen, MousePointer2, Copy, Save, CheckCircle2, Globe2, Settings as SettingsIcon } from 'lucide-react';

export const DeveloperManual: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/95 p-2 md:p-4 backdrop-blur-lg" onClick={onClose}>
      <div 
        className="bg-[#fdf6e3] w-full max-w-5xl max-h-[95vh] overflow-y-auto shadow-2xl border-4 border-ink p-4 md:p-10 relative font-typewriter"
        onClick={e => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-black transition-colors z-10">
          <X size={32} />
        </button>

        {/* Header */}
        <div className="text-center mb-10 border-b-4 border-double border-ink pb-6">
           <div className="inline-block p-4 bg-ink text-white rounded-full mb-4 shadow-xl">
              <Rocket size={48} />
           </div>
           <h2 className="font-heading text-3xl md:text-5xl text-black uppercase tracking-tighter italic">点火升空：让 App 上线</h2>
           <p className="text-xs text-gray-500 uppercase tracking-[0.3em] mt-2">Final Phase: Your LifeSync is going public / 最终章：全球发布</p>
        </div>

        <div className="space-y-12">
           {/* Step 3 Instructions */}
           <section className="bg-white p-6 md:p-8 border-4 border-ink shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <h3 className="font-heading text-2xl mb-8 flex items-center gap-2">
                 <Github size={28} /> 第三阶段：GitHub 部署 3 步走
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 {/* Step A */}
                 <div className="flex flex-col gap-4">
                    <div className="w-10 h-10 bg-ink text-white flex items-center justify-center rounded-full font-bold">1</div>
                    <div className="font-bold text-sm">上传所有文件</div>
                    <p className="text-[11px] text-gray-500">
                       在 GitHub 仓库点 <b>Add file -> Upload files</b>。
                       <br/><br/>
                       <b>关键：</b>把你桌面上 <code>LifeSync-AI</code> 文件夹里的【所有东西】全部拖进去。包括那 2 个子文件夹！
                    </p>
                 </div>

                 {/* Step B */}
                 <div className="flex flex-col gap-4">
                    <div className="w-10 h-10 bg-ink text-white flex items-center justify-center rounded-full font-bold">2</div>
                    <div className="font-bold text-sm">开启 Pages 按钮</div>
                    <p className="text-[11px] text-gray-500">
                       1. 在仓库顶栏点 <SettingsIcon size={12} className="inline"/> <b>Settings</b>。
                       <br/>
                       2. 左侧栏选 <b>Pages</b>。
                       <br/>
                       3. 在 Branch 处把 <b>None</b> 改成 <b>main</b>，点 <b>Save</b>。
                    </p>
                 </div>

                 {/* Step C */}
                 <div className="flex flex-col gap-4">
                    <div className="w-10 h-10 bg-airmail-red text-white flex items-center justify-center rounded-full font-bold">3</div>
                    <div className="font-bold text-sm">见证奇迹</div>
                    <p className="text-[11px] text-gray-500">
                       等待 1 分钟，页面上方会出现一行字：
                       <br/>
                       <span className="text-airmail-red font-bold">Your site is live at...</span>
                       <br/>
                       点击那个链接，这就是你专属的 LifeSync AI！
                    </p>
                 </div>
              </div>
           </section>

           {/* Final Checklist */}
           <div className="p-6 bg-paper-dark border-2 border-ink border-dashed">
              <h4 className="font-heading text-lg mb-4 flex items-center gap-2">
                 <CheckCircle2 size={20}/> 检查清单 (确保你没漏掉)
              </h4>
              <ul className="text-xs space-y-2">
                 <li className="flex items-start gap-2">
                    <input type="checkbox" className="mt-1" defaultChecked />
                    <span>根目录有 📄 <code>index.html</code> (包含启动脚本)</span>
                 </li>
                 <li className="flex items-start gap-2">
                    <input type="checkbox" className="mt-1" defaultChecked />
                    <span>📂 <code>components/</code> 文件夹里有 11 个 .tsx 文件</span>
                 </li>
                 <li className="flex items-start gap-2">
                    <input type="checkbox" className="mt-1" defaultChecked />
                    <span>📂 <code>services/</code> 文件夹里有 2 个 .ts 文件</span>
                 </li>
              </ul>
           </div>
        </div>

        <div className="mt-12 text-center pb-8">
           <button onClick={onClose} className="border-4 border-ink px-12 py-5 font-heading text-2xl hover:bg-ink hover:text-paper transition-all uppercase shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              全军出击！去部署！
           </button>
           <p className="text-[10px] text-gray-400 mt-4 uppercase">Mission Accomplished. You are now a creator.</p>
        </div>
      </div>
    </div>
  );
};
