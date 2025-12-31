
import React, { useState, useEffect } from 'react';
import { Mail, Check, AlertTriangle, XCircle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
}

// Simple Event Bus for Toasts
let toastId = 0;
const listeners: ((toast: ToastMessage) => void)[] = [];

export const showToast = (message: string, type: ToastType = 'info') => {
  const t = { id: ++toastId, message, type };
  listeners.forEach(l => l(t));
};

export const ToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const handler = (t: ToastMessage) => {
      setToasts(prev => [...prev, t]);
      // Auto dismiss after 4 seconds
      setTimeout(() => {
        setToasts(prev => prev.filter(item => item.id !== t.id));
      }, 4000);
    };
    listeners.push(handler);
    return () => {
      const idx = listeners.indexOf(handler);
      if (idx > -1) listeners.splice(idx, 1);
    };
  }, []);

  const getIcon = (type: ToastType) => {
    switch (type) {
      case 'success': return <Check className="text-green-700" size={18} />;
      case 'error': return <XCircle className="text-red-700" size={18} />;
      case 'warning': return <AlertTriangle className="text-orange-700" size={18} />;
      default: return <Mail className="text-blue-700" size={18} />;
    }
  };

  const getBgColor = (type: ToastType) => {
    switch (type) {
      case 'success': return 'bg-[#e8f5e9] border-green-700';
      case 'error': return 'bg-[#ffebee] border-red-700';
      case 'warning': return 'bg-[#fff3e0] border-orange-700';
      default: return 'bg-[#e3f2fd] border-blue-700';
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
      {toasts.map(t => (
        <div 
          key={t.id} 
          className={`animate-toast-slide pointer-events-auto min-w-[280px] max-w-sm p-3 shadow-xl border-l-4 ${getBgColor(t.type)} bg-paper flex items-start gap-3 relative`}
          style={{ backgroundImage: 'linear-gradient(#00000005 1px, transparent 1px)', backgroundSize: '100% 4px' }}
        >
          {/* Decorative Corner Fold */}
          <div className="absolute top-0 right-0 w-3 h-3 bg-gray-400/20" style={{ clipPath: 'polygon(0 0, 100% 100%, 0 100%)', transform: 'rotate(180deg)' }}></div>
          
          <div className="mt-0.5 shrink-0">{getIcon(t.type)}</div>
          <div>
            <div className="font-typewriter text-[10px] text-gray-500 uppercase tracking-widest mb-1">
              TELEGRAM • {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            </div>
            <div className="font-heading text-sm text-ink leading-tight">
              {t.message}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
