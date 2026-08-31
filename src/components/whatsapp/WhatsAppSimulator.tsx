import React, { useState } from 'react';
import {
  Send,
  Mic,
  Play,
  Pause,
  CheckCheck,
  MapPin,
  FileText,
  AlertTriangle,
  PhoneCall,
  CheckCircle,
  Truck,
  Sparkles,
  ExternalLink,
  Download,
} from 'lucide-react';
import { MiniContract, TripMatch } from '../../types';
import { speakText } from '../../utils/audioUtils';

interface WhatsAppSimulatorProps {
  activeMatches: TripMatch[];
  onOpenContractModal: (contract: MiniContract) => void;
  onMatchConfirmed: (tripId: string) => void;
  onDisputeReported: (disputeData: any) => void;
}

export const WhatsAppSimulator: React.FC<WhatsAppSimulatorProps> = ({
  activeMatches,
  onOpenContractModal,
  onMatchConfirmed,
  onDisputeReported,
}) => {
  const [messages, setMessages] = useState<any[]>([
    {
      id: 'msg_1',
      sender: 'bot',
      type: 'text',
      text: 'Hello! 🙏 Welcome to the official Rural Voice Load Line WhatsApp Assistant.\n\nType "LOAD" to announce farm produce, or "VEHICLE" to announce an empty backhaul truck.',
      time: '04:30 PM',
    },
    {
      id: 'msg_2',
      sender: 'user',
      type: 'text',
      text: 'LOAD: 600 kg Country Tomato from Alanganallur to Oddanchatram Mandi.',
      time: '04:32 PM',
    },
    {
      id: 'msg_3',
      sender: 'bot',
      type: 'contract_card',
      matchId: activeMatches[0]?.id || 'trip_active_101',
      contract: activeMatches[0]?.miniContract,
      time: '04:33 PM',
    },
  ]);

  const [inputText, setInputText] = useState('');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const handlePlayVoiceNote = (script: string) => {
    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      speakText(script, 'en', () => setIsPlayingAudio(false));
    }
  };

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    const userMsg = {
      id: `msg_${Date.now()}`,
      sender: 'user',
      type: 'text',
      text: inputText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    const query = inputText.trim().toUpperCase();
    setInputText('');

    // Simulate Bot response
    setTimeout(() => {
      let botResponse: any = null;
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      if (query.includes('LOAD') || query.includes('TOMATO') || query.includes('PRODUCE')) {
        const latestMatch = activeMatches[0];
        botResponse = {
          id: `msg_${Date.now() + 1}`,
          sender: 'bot',
          type: 'contract_card',
          matchId: latestMatch?.id || 'trip_active_101',
          contract: latestMatch?.miniContract,
          time: timeStr,
        };
      } else if (query.includes('STATUS') || query.includes('TRACK')) {
        botResponse = {
          id: `msg_${Date.now() + 1}`,
          sender: 'bot',
          type: 'text',
          text: '📍 Load Status Update:\nVehicle: TN-57-AB-4412 (Bolero Pickup)\nDriver: Senthil Velan (9843398765)\nCurrent Location: Alanganallur - Oddanchatram Highway\nEstimated Delivery: Today 07:45 PM.',
          time: timeStr,
        };
      } else if (query.includes('HELP') || query.includes('DISPUTE')) {
        botResponse = {
          id: `msg_${Date.now() + 1}`,
          sender: 'bot',
          type: 'text',
          text: '⚠️ Rural Coordinator Support Desk:\nFor immediate live assistance, call toll-free 1800-419-5623 or describe your issue here.',
          time: timeStr,
        };
      } else {
        botResponse = {
          id: `msg_${Date.now() + 1}`,
          sender: 'bot',
          type: 'text',
          text: `Your request was received: "${query}". Matching empty return vehicles are being identified to form a mini-contract.`,
          time: timeStr,
        };
      }

      setMessages((prev) => [...prev, botResponse]);
    }, 800);
  };

  return (
    <div className="max-w-2xl mx-auto py-2">
      {/* WhatsApp Chassis Frame */}
      <div className="bg-[#11141B] border border-[#1E293B] rounded-2xl overflow-hidden shadow-xl flex flex-col h-[620px]">
        {/* WhatsApp Top Header Bar */}
        <div className="bg-[#0e2a22] border-b border-[#1E293B] text-white px-3.5 py-2.5 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-[#134e3f] border border-emerald-400/50 flex items-center justify-center font-bold text-white shadow-sm">
                <Truck className="w-4 h-4 text-emerald-300" />
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#0e2a22] rounded-full"></span>
            </div>
            <div>
              <div className="flex items-center gap-1.5 font-bold text-xs">
                <span>Rural Voice Load Line Bot</span>
                <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px] font-extrabold" title="Verified Business">
                  ✓
                </span>
              </div>
              <div className="text-[10px] text-emerald-300/80 font-mono">Official Rural Logistics Bot • Online</div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-emerald-100 font-mono">
            <button
              onClick={() => alert('Dialing Toll-Free Hotline: 1800-419-5623')}
              className="p-1.5 hover:bg-[#134e3f] rounded-lg transition-all border border-transparent hover:border-[#1E293B]"
              title="Call Hotline"
            >
              <PhoneCall className="w-3.5 h-3.5 text-emerald-300" />
            </button>
          </div>
        </div>

        {/* WhatsApp Chat Messages Feed */}
        <div className="flex-1 p-3 overflow-y-auto space-y-3 bg-[#0A0B0E] bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:12px_12px]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.type === 'text' && (
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-xl px-3 py-2 shadow-sm text-xs leading-relaxed whitespace-pre-wrap ${
                    msg.sender === 'user'
                      ? 'bg-emerald-700/90 text-white rounded-tr-none border border-emerald-600/50'
                      : 'bg-[#161B26] text-slate-200 border border-[#1E293B] rounded-tl-none'
                  }`}
                >
                  {msg.text}
                  <div className="text-[9px] text-right mt-1 text-slate-400 font-mono flex items-center justify-end gap-1">
                    <span>{msg.time}</span>
                    {msg.sender === 'user' && <CheckCheck className="w-3 h-3 text-cyan-300" />}
                  </div>
                </div>
              )}

              {msg.type === 'contract_card' && msg.contract && (
                <div className="max-w-[92%] sm:max-w-[82%] bg-[#11141B] border border-emerald-500/40 rounded-xl rounded-tl-none p-3 shadow-md text-xs text-slate-100 space-y-2">
                  {/* Card Header */}
                  <div className="flex items-center justify-between border-b border-[#1E293B] pb-1.5 font-mono">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-400 text-[11px]">
                      <FileText className="w-3.5 h-3.5" />
                      <span>Rural Voice Mini-Contract</span>
                    </div>
                    <span className="text-[9px] font-mono bg-emerald-950 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-800">
                      {msg.contract.contractNumber}
                    </span>
                  </div>

                  {/* Audio Voice Note Player */}
                  <div className="bg-[#0A0B0E] border border-[#1E293B] rounded-lg p-2 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handlePlayVoiceNote(msg.contract.englishAudioScript || msg.contract.tamilAudioScript)}
                      className="w-7 h-7 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 shadow transition-all active:scale-95"
                      title="Play Voice Contract Summary"
                    >
                      {isPlayingAudio ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                    </button>
                    <div className="flex-1">
                      <div className="text-[10px] font-semibold text-slate-200">
                        {isPlayingAudio ? '🔊 Playing Audio Contract...' : '▶ Listen to Spoken Contract'}
                      </div>
                      <div className="flex items-center gap-1 mt-1 font-mono">
                        <div className="h-1 flex-1 bg-slate-800 rounded-full overflow-hidden">
                          <div className={`h-full bg-emerald-400 ${isPlayingAudio ? 'animate-[pulse_1s_infinite] w-3/4' : 'w-1/3'}`}></div>
                        </div>
                        <span className="text-[8px] text-slate-400">0:38</span>
                      </div>
                    </div>
                  </div>

                  {/* Contract Details Breakdown */}
                  <div className="space-y-1 text-[10px] bg-[#0A0B0E] p-2 rounded-lg border border-[#1E293B]">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Farmer:</span>
                      <span className="font-semibold text-white">{msg.contract.farmerName} ({msg.contract.farmerVillage})</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Transporter / Vehicle:</span>
                      <span className="font-semibold text-emerald-300 font-mono">{msg.contract.transporterName} • {msg.contract.vehicleNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Produce:</span>
                      <span className="font-semibold text-white">{msg.contract.produceDetails} ({msg.contract.totalQuantityKg} kg)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Destination:</span>
                      <span className="font-semibold text-amber-300">{msg.contract.deliveryMandi}</span>
                    </div>
                    <div className="flex justify-between border-t border-[#1E293B] pt-1 mt-1 text-[11px] font-mono">
                      <span className="text-slate-300 font-bold">Total Agreed Fare:</span>
                      <span className="font-bold text-emerald-400">₹{msg.contract.costBreakdown.totalPrice.toLocaleString('en-IN')} (₹{msg.contract.costBreakdown.ratePerKg}/kg)</span>
                    </div>
                  </div>

                  {/* WhatsApp Interactive Action Buttons */}
                  <div className="grid grid-cols-2 gap-1.5 pt-0.5 font-mono">
                    <button
                      onClick={() => onMatchConfirmed(msg.matchId)}
                      className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold text-[10px] flex items-center justify-center gap-1 shadow active:scale-95 transition-all"
                    >
                      <CheckCircle className="w-3 h-3" />
                      Accept Contract
                    </button>
                    <button
                      onClick={() => onOpenContractModal(msg.contract)}
                      className="px-2 py-1 bg-[#161B26] hover:bg-[#1E293B] text-slate-200 rounded font-medium text-[10px] flex items-center justify-center gap-1 border border-[#1E293B] transition-all"
                    >
                      <Download className="w-3 h-3" />
                      View Full PDF
                    </button>
                  </div>
                  <div className="text-[8px] text-right text-slate-400 font-mono flex items-center justify-end gap-1">
                    <span>{msg.time}</span>
                    <CheckCheck className="w-3 h-3 text-emerald-400" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* WhatsApp Chat Input Box */}
        <div className="bg-[#11141B] border-t border-[#1E293B] p-2.5 flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder='Type a command... (e.g. "LOAD", "STATUS", "HELP")'
            className="flex-1 bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
          />
          <button
            onClick={handleSendMessage}
            className="w-8 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 shadow transition-all active:scale-95"
            title="Send Message"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
