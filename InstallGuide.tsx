
import React from 'react';
import { Smartphone, Monitor, Globe, Share, PlusSquare, ArrowUp, Info, MoreVertical } from 'lucide-react';

export const InstallGuide: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="bg-paper w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border-4 border-ink p-6 md:p-10 relative"
        onClick={e => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-black bg-white/50 rounded-full p-1">✕</button>

        <div className="text-center mb-10 border-b-2 border-ink pb-6">
           <h2 className="font-heading text-3xl text-black uppercase tracking-tighter mb-2">Operation: Install App</h2>
           <p className="font-typewriter text-xs text-gray-500 uppercase tracking-widest">Converting Web Archive to Device Application</p>
        </div>

        <div className="space-y-12">
           {/* iOS Instruction */}
           <div className="flex flex-col md:flex-row gap-6 items-start">
              <div className="w-12 h-12 bg-ink text-white rounded-full flex items-center justify-center shrink-0 shadow-lg">
                 <Smartphone size={24} />
              </div>
              <div className="flex-1">
                 <h3 className="font-heading text-xl text-black mb-3">iPhone & iPad (Safari)</h3>
                 <div className="space-y-3 font-typewriter text-sm text-gray-800">
                    <div className="flex items-center gap-3 bg-white p-3 border-l-4 border-airmail-blue">
                       <span className="font-bold">1.</span> Open this site in <span className="font-bold underline">Safari</span>.
                    </div>
                    <div className="flex items-center gap-3 bg-white p-3 border-l-4 border-airmail-blue">
                       <span className="font-bold">2.</span> Tap the <span className="p-1 bg-gray-100 border rounded"><Share size={14} className="inline"/> Share</span> button.
                    </div>
                    <div className="flex items-center gap-3 bg-white p-3 border-l-4 border-airmail-blue">
                       <span className="font-bold">3.</span> Scroll down and tap <span className="p-1 bg-gray-100 border rounded"><PlusSquare size={14} className="inline"/> Add to Home Screen</span>.
                    </div>
                 </div>
              </div>
           </div>

           {/* Android Instruction */}
           <div className="flex flex-col md:flex-row gap-6 items-start">
              <div className="w-12 h-12 bg-ink text-white rounded-full flex items-center justify-center shrink-0 shadow-lg">
                 <Smartphone size={24} className="rotate-90"/>
              </div>
              <div className="flex-1">
                 <h3 className="font-heading text-xl text-black mb-3">Android (Chrome)</h3>
                 <div className="space-y-3 font-typewriter text-sm text-gray-800">
                    <div className="flex items-center gap-3 bg-white p-3 border-l-4 border-green-700">
                       <span className="font-bold">1.</span> Open this site in <span className="font-bold underline">Chrome</span>.
                    </div>
                    <div className="flex items-center gap-3 bg-white p-3 border-l-4 border-green-700">
                       <span className="font-bold">2.</span> Tap the <span className="p-1 bg-gray-100 border rounded"><MoreVertical size={14} className="inline"/> Menu</span> (top-right).
                    </div>
                    <div className="flex items-center gap-3 bg-white p-3 border-l-4 border-green-700">
                       <span className="font-bold">3.</span> Select <span className="font-bold underline">Install App</span> or <span className="font-bold underline">Add to Home Screen</span>.
                    </div>
                 </div>
              </div>
           </div>

           {/* Desktop Instruction */}
           <div className="flex flex-col md:flex-row gap-6 items-start">
              <div className="w-12 h-12 bg-ink text-white rounded-full flex items-center justify-center shrink-0 shadow-lg">
                 <Monitor size={24} />
              </div>
              <div className="flex-1">
                 <h3 className="font-heading text-xl text-black mb-3">Mac, Windows & Linux</h3>
                 <div className="space-y-3 font-typewriter text-sm text-gray-800">
                    <div className="flex items-center gap-3 bg-white p-3 border-l-4 border-gray-400">
                       <span className="font-bold">1.</span> Use Chrome or Edge browser.
                    </div>
                    <div className="flex items-center gap-3 bg-white p-3 border-l-4 border-gray-400">
                       <span className="font-bold">2.</span> Click the <span className="p-1 bg-gray-100 border rounded"><ArrowUp size={14} className="inline rotate-180"/> Install Icon</span> in the address bar.
                    </div>
                    <div className="flex items-center gap-3 bg-white p-3 border-l-4 border-gray-400">
                       <span className="font-bold">3.</span> Follow the prompt to install to your dock or taskbar.
                    </div>
                 </div>
              </div>
           </div>
        </div>

        <div className="mt-12 p-6 bg-yellow-50 border-2 border-dashed border-yellow-300">
           <h4 className="font-heading text-lg text-yellow-800 flex items-center gap-2 mb-2">
              <Info size={18}/> Why do this? / 为什么要这样做？
           </h4>
           <ul className="font-typewriter text-xs text-yellow-900 list-disc pl-5 space-y-1">
              <li>Launch instantly from your home screen just like a native app. / 像原生 App 一样从主屏幕即时启动。</li>
              <li>Increased screen space: Addresses and toolbars disappear. / 视野更开阔：地址栏和工具栏将消失。</li>
              <li>Works offline in many cases (data stays locally). / 大多数情况下可离线使用（数据保存在本地）。</li>
           </ul>
        </div>

        <div className="mt-10 text-center">
           <button onClick={onClose} className="bg-ink text-white font-heading px-10 py-3 shadow-xl hover:scale-105 transition-transform uppercase">Understood / 明白</button>
        </div>
      </div>
    </div>
  );
};
