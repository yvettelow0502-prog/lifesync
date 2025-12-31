
import React, { useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { DiaryMood } from './components/DiaryMood';
import { Habits } from './components/Habits';
import { CalendarReport } from './components/CalendarReport';
import { Settings } from './components/Settings';
import { Resolutions } from './components/Resolutions';
import { SearchModal } from './components/SearchModal';
import { ToastContainer } from './components/Toast';
import { View } from './types';
import { BookOpen, Home, Activity, Calendar, Settings as SettingsIcon, Search, Target } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [showSearch, setShowSearch] = useState(false);

  const renderView = () => {
    switch(currentView) {
      case 'dashboard': return <Dashboard onNavigate={setCurrentView} />;
      case 'diary':
      case 'mood': 
        return <DiaryMood />;
      case 'habits': 
      case 'health': 
        return <Habits />;
      case 'calendar':
        return <CalendarReport defaultView="calendar" />;
      case 'report':
        return <CalendarReport defaultView="year" />;
      case 'resolutions':
        return <Resolutions />;
      case 'settings':
        return <Settings />;
      default: return <Dashboard onNavigate={setCurrentView} />;
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900 md:p-8 font-sans flex justify-center items-center overflow-hidden">
      <ToastContainer />
      <div className="w-full max-w-6xl bg-paper shadow-2xl relative h-full md:h-[95vh] flex flex-col md:flex-row md:rounded-r-lg overflow-hidden">
        <div className="no-print absolute top-0 left-0 w-full h-3 bg-airmail z-30 pointer-events-none"></div>
        <div className="no-print w-full md:w-20 bg-ink flex md:flex-col items-center justify-between md:justify-start py-3 px-4 md:py-8 md:gap-6 z-20 text-paper-dark border-b-4 md:border-b-0 md:border-r-4 border-gray-800 shrink-0 shadow-lg md:shadow-none overflow-x-auto no-scrollbar">
           <div className="hidden md:block font-heading text-2xl text-center mb-4 border-2 border-paper p-1 leading-none select-none">
             LS<br/>AI
           </div>
           <div className="flex md:flex-col gap-6 md:gap-6 w-full md:w-auto justify-between md:justify-start min-w-max px-2 md:px-0">
             <NavButton icon={<Home size={22} />} label="Home" active={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} />
             <NavButton icon={<Search size={22} />} label="Search" active={false} onClick={() => setShowSearch(true)} />
             <NavButton icon={<BookOpen size={22} />} label="Diary" active={currentView === 'diary' || currentView === 'mood'} onClick={() => setCurrentView('diary')} />
             <NavButton icon={<Activity size={22} />} label="Habits" active={currentView === 'habits' || currentView === 'health'} onClick={() => setCurrentView('habits')} />
             <NavButton icon={<Target size={22} />} label="Goals" active={currentView === 'resolutions'} onClick={() => setCurrentView('resolutions')} />
             <NavButton icon={<Calendar size={22} />} label="Report" active={currentView === 'calendar' || currentView === 'report'} onClick={() => setCurrentView('calendar')} />
             <div className="hidden md:block md:mt-auto"></div>
             <NavButton icon={<SettingsIcon size={22} />} label="Setup" active={currentView === 'settings'} onClick={() => setCurrentView('settings')} />
           </div>
        </div>
        <div 
          className="flex-1 overflow-y-auto bg-paper relative scroll-smooth" 
          style={{backgroundImage: 'radial-gradient(#d1d5db 1px, transparent 1px)', backgroundSize: '20px 20px'}}
        >
          <div className="max-w-4xl mx-auto p-4 md:p-12 pb-24 md:pb-12 w-full animate-page-enter min-h-full">
            {renderView()}
          </div>
        </div>
        <div className="no-print absolute bottom-0 left-0 w-full h-3 bg-airmail z-30 pointer-events-none md:block hidden"></div>
      </div>
      {showSearch && <SearchModal onClose={() => setShowSearch(false)} onNavigate={setCurrentView} />}
    </div>
  );
};

interface NavBtnProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}

const NavButton: React.FC<NavBtnProps> = ({ icon, label, active, onClick }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 transition-all duration-200 group relative p-1 ${active ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}>
    <div className={`p-2 rounded-xl transition-all ${active ? 'bg-gray-700 shadow-inner scale-110' : ''}`}>
      {icon}
    </div>
    <span className="text-[9px] font-typewriter uppercase hidden md:block opacity-0 group-hover:opacity-100 transition-opacity absolute top-full left-1/2 -translate-x-1/2 bg-black px-1 rounded text-white whitespace-nowrap z-50 pointer-events-none">
      {label}
    </span>
  </button>
);

export default App;
