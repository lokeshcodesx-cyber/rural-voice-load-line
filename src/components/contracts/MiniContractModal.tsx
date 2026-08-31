import React, { useState } from 'react';
import {
  X,
  Volume2,
  Printer,
  Share2,
  CheckCircle2,
  ShieldCheck,
  Truck,
  MapPin,
  Clock,
  IndianRupee,
  FileCheck,
} from 'lucide-react';
import { MiniContract } from '../../types';
import { speakText } from '../../utils/audioUtils';

interface MiniContractModalProps {
  contract: MiniContract | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmTrip?: (tripId: string) => void;
}

export const MiniContractModal: React.FC<MiniContractModalProps> = ({
  contract,
  isOpen,
  onClose,
  onConfirmTrip,
}) => {
  if (!isOpen || !contract) return null;

  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const handlePlayAudio = () => {
    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      speakText(contract.englishAudioScript || contract.tamilAudioScript, 'en', () => setIsPlayingAudio(false));
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm overflow-y-auto font-sans">
      <div className="relative w-full max-w-2xl bg-[#11141B] border border-[#1E293B] rounded-xl shadow-2xl overflow-hidden my-4">
        {/* Modal Top Bar */}
        <div className="bg-[#0A0B0E] px-4 py-3 border-b border-[#1E293B] flex items-center justify-between font-mono">
          <div className="flex items-center gap-2">
            <span className="p-1 bg-emerald-500/10 text-emerald-400 rounded border border-emerald-500/30">
              <FileCheck className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-bold text-xs text-white">Rural Logistics Mini-Contract Slip</h3>
              <div className="text-[10px] font-mono text-emerald-400">{contract.contractNumber}</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-[#1E293B] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Contract Paper Content */}
        <div className="p-4 space-y-3.5 text-slate-200 text-xs">
          {/* Audio Playback Bar */}
          <div className="bg-[#0e2a22] border border-emerald-500/40 rounded-lg p-2.5 flex items-center justify-between gap-2 shadow-sm font-mono">
            <div className="flex items-center gap-2.5">
              <button
                onClick={handlePlayAudio}
                className="w-8 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow transition-all active:scale-95 flex-shrink-0"
                title="Play Voice Contract Summary"
              >
                <Volume2 className="w-4 h-4" />
              </button>
              <div>
                <div className="text-[11px] font-bold text-white">
                  {isPlayingAudio ? '🔊 Playing Audio Contract...' : '▶ Listen to Audio Contract Readout'}
                </div>
                <div className="text-[10px] text-emerald-300/80">Clear audio readout for farmers and drivers</div>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 bg-emerald-950 text-emerald-200 rounded border border-emerald-700">
                OTP: {contract.confirmationOtp}
              </span>
            </div>
          </div>

          {/* Parties Involved */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono">
            {/* Farmer Card */}
            <div className="bg-[#0A0B0E] border border-[#1E293B] rounded-lg p-3 space-y-1">
              <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1">
                <span>🌾 FARMER DETAILS</span>
              </div>
              <div className="font-bold text-xs text-white">{contract.farmerName}</div>
              <div className="text-[11px] text-slate-300">Village: <strong>{contract.farmerVillage}</strong></div>
              <div className="text-[10px] text-slate-400">TEL: {contract.farmerPhone}</div>
              <div className="text-[10px] text-emerald-400 flex items-center gap-1 pt-0.5">
                <CheckCircle2 className="w-3 h-3" />
                <span>{contract.isConfirmedByFarmer ? 'CONFIRMED' : 'PENDING VOICE CONFIRM'}</span>
              </div>
            </div>

            {/* Transporter Card */}
            <div className="bg-[#0A0B0E] border border-[#1E293B] rounded-lg p-3 space-y-1">
              <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1">
                <span>🚚 TRANSPORTER DETAILS</span>
              </div>
              <div className="font-bold text-xs text-white">{contract.transporterName}</div>
              <div className="text-[11px] text-cyan-300 font-bold">VEH: {contract.vehicleNumber} ({contract.vehicleType})</div>
              <div className="text-[10px] text-slate-400">TEL: {contract.transporterPhone}</div>
              <div className="text-[10px] text-emerald-400 flex items-center gap-1 pt-0.5">
                <CheckCircle2 className="w-3 h-3" />
                <span>{contract.isConfirmedByTransporter ? 'CONFIRMED' : 'PENDING VOICE CONFIRM'}</span>
              </div>
            </div>
          </div>

          {/* Cargo, Route & Timing */}
          <div className="bg-[#0A0B0E] border border-[#1E293B] rounded-lg p-3 space-y-2 font-mono">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
              <div>
                <span className="text-slate-400 block text-[9px] uppercase">PRODUCE / CARGO</span>
                <span className="font-bold text-white">{contract.produceDetails}</span>
                <span className="text-emerald-400 font-bold ml-1">({contract.totalQuantityKg} kg)</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px] uppercase">PICKUP LOCATION</span>
                <span className="semibold text-slate-200">{contract.pickupLocation}</span>
                <span className="text-slate-400 block text-[9px]">TIME: {contract.pickupTime}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px] uppercase">DESTINATION MANDI</span>
                <span className="font-semibold text-amber-300">{contract.deliveryMandi}</span>
                <span className="text-slate-400 block text-[9px]">ETA: {contract.expectedDeliveryTime}</span>
              </div>
            </div>
          </div>

          {/* Financial Breakdown & Clear Terms */}
          <div className="bg-[#0A0B0E] border border-emerald-500/30 rounded-lg p-3 space-y-2 font-mono">
            <div className="flex justify-between items-center border-b border-[#1E293B] pb-1.5">
              <span className="text-[11px] font-bold text-white">FARE BREAKDOWN (TRANSPARENT TARIFF)</span>
              <span className="text-sm font-extrabold text-emerald-400">
                ₹{contract.costBreakdown.totalPrice.toLocaleString('en-IN')} (₹{contract.costBreakdown.ratePerKg}/kg)
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] text-slate-300">
              <div>
                <span className="text-slate-400 block text-[9px]">LOADING FEE:</span>
                <span>{contract.costBreakdown.loadingFee === 0 ? 'Free (Farmer Loading)' : `₹${contract.costBreakdown.loadingFee}`}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px]">UNLOADING FEE:</span>
                <span>₹{contract.costBreakdown.unloadingFee} (Mandi)</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px]">TOLL CHARGES:</span>
                <span className="text-emerald-400 font-semibold">INCLUDED</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px]">GRACE WAITING:</span>
                <span>{contract.responsibilities.graceWaitingTimeMinutes} mins</span>
              </div>
            </div>
          </div>

          {/* Full Standard Legal Summary */}
          <div className="text-[11px] bg-[#0A0B0E] p-3 rounded-lg border border-[#1E293B] leading-relaxed text-slate-300">
            <div className="text-[9px] uppercase font-bold text-slate-400 mb-1 font-mono">
              Standard Contract Terms:
            </div>
            {contract.englishContractText || contract.tamilContractText}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-[#0A0B0E] px-4 py-2.5 border-t border-[#1E293B] flex items-center justify-between flex-wrap gap-2 font-mono">
          <div className="text-[10px] text-slate-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Certified by Rural Voice Logistics Protocol</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-2.5 py-1.5 bg-[#161B26] hover:bg-[#1E293B] text-slate-200 text-[11px] font-semibold rounded-lg border border-[#1E293B] transition-all flex items-center gap-1"
            >
              <Printer className="w-3.5 h-3.5" />
              PRINT
            </button>
            <button
              onClick={() => {
                alert(`WhatsApp mini-contract summary sent to ${contract.farmerPhone} and ${contract.transporterPhone}!`);
              }}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold rounded-lg shadow active:scale-95 transition-all flex items-center gap-1"
            >
              <Share2 className="w-3.5 h-3.5" />
              WHATSAPP SHARE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
