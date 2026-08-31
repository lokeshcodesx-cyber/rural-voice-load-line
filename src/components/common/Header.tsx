import React from 'react';
import {
  Phone,
  MessageSquare,
  LayoutDashboard,
  Globe2,
  Truck,
  Sparkles,
  Radio,
} from 'lucide-react';

interface HeaderProps {
  currentMode: 'phone' | 'whatsapp' | 'dashboard';
  setCurrentMode: (mode: 'phone' | 'whatsapp' | 'dashboard') => void;
  onOpenLangModal: () => void;
  activeLanguage: 'ta' | 'en';
  setActiveLanguage: (lang: 'ta' | 'en') => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentMode,
  setCurrentMode,
  onOpenLangModal,
  activeLanguage,
  setActiveLanguage,
}) => {
  return (
    <header className="bg-[#0A0B0E]/95 border-b border-[#1E293B] sticky top-0 z-40 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-5 py-2 flex flex-col md:flex-row items-center justify-between gap-3 font-sans">
        {/* Brand & Hotline Banner */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow border border-emerald-400/30">
            <Truck className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-extrabold text-white tracking-tight flex items-center gap-1.5 font-mono">
                RURAL VOICE LOAD LINE
                <span className="text-emerald-400 font-sans font-medium text-xs">Agri Logistics Service</span>
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-emerald-500/10 border border-emerald-500/30 text-[9px] font-mono font-bold text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                2G IVR LIVE
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
              <span className="flex items-center gap-1 text-emerald-400 font-bold">
                <Radio className="w-3 h-3" />
                1800-419-5623
              </span>
              <span>• Rural Logistics Voice Line</span>
            </div>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center bg-[#11141B] p-0.5 rounded-lg border border-[#1E293B]">
          <button
            id="tab-mode-phone"
            onClick={() => setCurrentMode('phone')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded text-[11px] font-mono font-bold transition-all ${
              currentMode === 'phone'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Phone className="w-3 h-3" />
            <span>1. 2G IVR PHONE</span>
          </button>

          <button
            id="tab-mode-whatsapp"
            onClick={() => setCurrentMode('whatsapp')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded text-[11px] font-mono font-bold transition-all ${
              currentMode === 'whatsapp'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-3 h-3" />
            <span>2. WHATSAPP BOT</span>
          </button>

          <button
            id="tab-mode-dashboard"
            onClick={() => setCurrentMode('dashboard')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded text-[11px] font-mono font-bold transition-all ${
              currentMode === 'dashboard'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LayoutDashboard className="w-3 h-3" />
            <span>3. COORDINATOR HUB</span>
          </button>
        </div>

        {/* Global Architecture & Language Switcher */}
        <div className="flex items-center gap-1.5 font-mono">
          <button
            id="btn-global-arch"
            onClick={onOpenLangModal}
            className="px-2.5 py-1 bg-[#161B26] hover:bg-[#1E293B] text-cyan-300 text-[11px] font-semibold rounded border border-[#1E293B] transition-all flex items-center gap-1 shadow-sm"
            title="Global Architecture & Multi-Language Extensibility"
          >
            <Globe2 className="w-3 h-3" />
            <span className="hidden sm:inline">GLOBAL ENGINE</span>
          </button>

          <button
            onClick={() => setActiveLanguage(activeLanguage === 'ta' ? 'en' : 'ta')}
            className="px-2.5 py-1 bg-[#161B26] hover:bg-[#1E293B] text-slate-200 text-[11px] font-bold rounded border border-[#1E293B] transition-all"
            title="Toggle UI Language"
          >
            {activeLanguage === 'ta' ? 'தமிழ்' : 'English'}
          </button>
        </div>
      </div>
    </header>
  );
};
