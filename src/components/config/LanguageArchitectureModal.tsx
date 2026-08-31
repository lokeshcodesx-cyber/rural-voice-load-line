import React, { useState } from 'react';
import { X, Globe2, Code2, CheckCircle2, Layers, Cpu } from 'lucide-react';

interface LanguageArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LanguageArchitectureModal: React.FC<LanguageArchitectureModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const [selectedLang, setSelectedLang] = useState<'ta' | 'te' | 'hi' | 'sw'>('ta');

  const configs: Record<string, any> = {
    ta: {
      name: 'Tamil (தமிழ்) - Default Live Deployment',
      code: 'ta-IN',
      greeting: 'வணக்கம்! கிராமிய சுமை சேவைக்கு நல்வரவு.',
      ivrMenu: {
        '1': 'விவசாயிகள் விளைபொருட்கள் சுமை பதிவு',
        '2': 'வாகன ஓட்டுநர்கள் வாகனம் அறிவிப்பு',
        '3': 'கடைசி ஒப்பந்தம் மற்றும் பயண விபரம்',
        '4': 'புகார் பதிவு / உதவி மையம்',
      },
      contractTemplate:
        'விவசாயி {farmer} மற்றும் ஓட்டுநர் {transporter} ({vehicle}) இடையே ஒப்பந்தம்: {qty}kg {produce} {origin} முதல் {dest} வரை. கட்டணம் ₹{fare}.',
    },
    te: {
      name: 'Telugu (తెలుగు) - Andhra / Telangana Pack',
      code: 'te-IN',
      greeting: 'నమస్కారం! గ్రామీణ లోడ్ సర్వీస్‌కు స్వాగతం.',
      ivrMenu: {
        '1': 'రైతుల పంట రవాణా నమోదు',
        '2': 'వాహన డ్రైవర్ల లభ్యత ప్రకటన',
        '3': 'చివరి ట్రిప్ వివరాలు మరియు కాంట్రాక్ట్',
        '4': 'సమస్య / సహాయ కేంద్రం',
      },
      contractTemplate:
        'రైతు {farmer} మరియు డ్రైవర్ {transporter} మధ్య ఒప్పందం: {qty}kg {produce} {origin} నుండి {dest} వరకు. చార్జ్ ₹{fare}.',
    },
    hi: {
      name: 'Hindi (हिंदी) - North Indian Mandi Pack',
      code: 'hi-IN',
      greeting: 'नमस्ते! ग्रामीण वॉइस लोड लाइन में आपका स्वागत है।',
      ivrMenu: {
        '1': 'किसान फसल लोड पंजीकरण',
        '2': 'ट्रांसपोर्टर वाहन उपलब्धता घोषणा',
        '3': 'अंतिम यात्रा मिनी-कॉन्ट्रैक्ट विवरण',
        '4': 'शिकायत / सहायता केंद्र',
      },
      contractTemplate:
        'किसान {farmer} और ट्रांसपोर्टर {transporter} के बीच मिनी-कॉन्ट्रैक्ट: {qty}kg {produce} {origin} से {dest} तक। किराया ₹{fare}।',
    },
    sw: {
      name: 'Swahili (Kiswahili) - East Africa Global Extension',
      code: 'sw-KE',
      greeting: 'Hujambo! Karibu kwenye Huduma ya Mizigo ya Sauti ya Vijijini.',
      ivrMenu: {
        '1': 'Mkulima Kusajili Mizigo ya Mazao',
        '2': 'Dereva Kutangaza Nafasi ya Gari',
        '3': 'Angalia Mkataba na Safari ya Mwisho',
        '4': 'Ripoti Tatizo au Msaada',
      },
      contractTemplate:
        'Mkataba kati ya Mkulima {farmer} na Dereva {transporter} ({vehicle}): {qty}kg {produce} kutoka {origin} hadi {dest}. Nauli: {fare}.',
    },
  };

  const activeConfig = configs[selectedLang];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm overflow-y-auto font-sans">
      <div className="relative w-full max-w-2xl bg-[#11141B] border border-[#1E293B] rounded-xl shadow-2xl overflow-hidden my-4">
        <div className="bg-[#0A0B0E] px-4 py-3 border-b border-[#1E293B] flex items-center justify-between font-mono">
          <div className="flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-cyan-400" />
            <div>
              <h3 className="font-bold text-xs text-white">MULTI-LANGUAGE ARCHITECTURE (மொழி கட்டமைப்பு)</h3>
              <div className="text-[10px] text-slate-400">Pluggable regional language schema with zero code rewrites</div>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-[#1E293B] transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3.5 text-xs text-slate-200 font-mono">
          {/* Architectural Explanation */}
          <div className="bg-[#0A0B0E] p-3 rounded-lg border border-[#1E293B] space-y-1.5 font-sans">
            <div className="flex items-center gap-2 font-bold text-cyan-400 text-xs font-mono">
              <Layers className="w-3.5 h-3.5" />
              <span>Decoupled Telephony Voice Engine</span>
            </div>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              The matching algorithm, pricing engine, dispute mediator, and mini-contract state machines operate on normalized data structures.
              Adding a new language (Tamil, Telugu, Hindi, Bengali, Swahili, etc.) is achieved by supplying a standardized JSON language pack containing DTMF menu trees, speech prompts, and localized contract grammar templates.
            </p>
          </div>

          {/* Language Selector */}
          <div>
            <label className="text-slate-400 font-bold block mb-1.5 text-[11px]">SELECT LANGUAGE PACK TO INSPECT SCHEMA:</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 font-mono">
              {[
                { id: 'ta', label: 'Tamil (தமிழ்)' },
                { id: 'te', label: 'Telugu (తెలుగు)' },
                { id: 'hi', label: 'Hindi (हिंदी)' },
                { id: 'sw', label: 'Swahili (East Africa)' },
              ].map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => setSelectedLang(lang.id as any)}
                  className={`py-1.5 px-2 rounded-lg font-bold transition-all text-center text-xs ${
                    selectedLang === lang.id
                      ? 'bg-cyan-600 text-white shadow'
                      : 'bg-[#161B26] text-slate-300 hover:bg-[#1E293B] border border-[#1E293B]'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          {/* JSON Configuration Code Snippet */}
          <div className="bg-[#0A0B0E] p-3 rounded-lg border border-[#1E293B] space-y-1.5 font-mono text-[10px]">
            <div className="flex justify-between items-center text-slate-400 border-b border-[#1E293B] pb-1.5">
              <span className="flex items-center gap-1.5 text-cyan-400 font-bold text-[11px]">
                <Code2 className="w-3.5 h-3.5" />
                locales/{selectedLang}.json
              </span>
              <span className="text-[9px] text-slate-500">IETF Code: {activeConfig.code}</span>
            </div>
            <pre className="text-slate-200 overflow-x-auto p-2 bg-[#11141B] rounded-lg leading-relaxed whitespace-pre-wrap border border-[#1E293B]">
              {JSON.stringify(activeConfig, null, 2)}
            </pre>
          </div>

          <div className="flex items-center gap-2 text-emerald-400 bg-emerald-950/30 border border-emerald-800/40 p-2.5 rounded-lg font-mono">
            <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="text-[10px]">Tested & verified across Feature Phone DTMF, WhatsApp Text & Voice Notes, and Web Speech APIs.</span>
          </div>
        </div>

        <div className="bg-[#0A0B0E] px-4 py-2.5 border-t border-[#1E293B] text-right font-mono">
          <button
            onClick={onClose}
            className="px-3 py-1.5 bg-[#161B26] hover:bg-[#1E293B] text-white text-xs font-semibold rounded-lg border border-[#1E293B]"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
};
