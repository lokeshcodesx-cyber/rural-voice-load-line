import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  PhoneCall,
  Volume2,
  RefreshCw,
} from 'lucide-react';
import { Dispute } from '../../types';
import { speakText } from '../../utils/audioUtils';

interface DisputeModalProps {
  dispute: Dispute | null;
  isOpen: boolean;
  onClose: () => void;
  onResolveDispute: (disputeId: string, resolutionData: any) => void;
}

export const DisputeModal: React.FC<DisputeModalProps> = ({
  dispute,
  isOpen,
  onClose,
  onResolveDispute,
}) => {
  if (!isOpen || !dispute) return null;

  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState<any>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [settledAmount, setSettledAmount] = useState(String(dispute.disputedAmount || 100));

  const handleFetchAiMediation = async () => {
    setIsLoadingAi(true);
    try {
      const res = await fetch('/api/gemini/ai-dispute-mediator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractNumber: dispute.contractNumber,
          farmerName: dispute.createdByUserName,
          transporterName: 'Assigned Driver',
          produce: 'Vegetables',
          agreedPrice: 1330,
          issueType: dispute.issueType,
          description: dispute.descriptionText,
          disputedAmount: dispute.disputedAmount,
        }),
      });
      const data = await res.json();
      setAiRecommendation(data);
      if (data.recommendedResolutionTamil) {
        setResolutionNotes(data.recommendedResolutionTamil);
      }
      if (data.recommendedAdjustmentInr) {
        setSettledAmount(String(data.recommendedAdjustmentInr));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleResolve = () => {
    onResolveDispute(dispute.id, {
      resolutionNotes: resolutionNotes || 'Resolved amicably by coordinator after mediation.',
      settledAmount: Number(settledAmount) || 0,
      resolvedByVolunteerName: 'Anbarasu (Village Coordinator)',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm overflow-y-auto font-sans">
      <div className="relative w-full max-w-lg bg-[#11141B] border border-[#1E293B] rounded-xl shadow-2xl overflow-hidden my-4">
        {/* Header */}
        <div className="bg-[#1f1118] px-4 py-3 border-b border-rose-900/30 flex items-center justify-between font-mono">
          <div className="flex items-center gap-2">
            <span className="p-1 bg-rose-500/10 text-rose-400 rounded border border-rose-500/30">
              <AlertTriangle className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-bold text-xs text-white">DISPUTE MEDIATION CENTER</h3>
              <div className="text-[10px] font-mono text-rose-300">Contract #{dispute.contractNumber}</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-[#1E293B] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dispute Details */}
        <div className="p-4 space-y-3 text-xs text-slate-200 font-mono">
          <div className="bg-[#0A0B0E] p-3 rounded-lg border border-[#1E293B] space-y-1">
            <div className="text-slate-400 text-[9px] uppercase font-bold">REPORTED PROBLEM:</div>
            <div className="font-bold text-white text-xs font-sans">{dispute.issueTitleEnglish || dispute.issueTitleTamil}</div>
            <p className="text-slate-300 text-[11px] leading-relaxed font-sans">{dispute.descriptionText}</p>
            <div className="flex justify-between items-center text-slate-400 pt-1.5 border-t border-[#1E293B] text-[10px]">
              <span>Reported by: <strong className="text-slate-200 font-sans">{dispute.createdByUserName}</strong> ({dispute.createdByPhone})</span>
              <span className="text-rose-400 font-bold">Claim: ₹{dispute.disputedAmount}</span>
            </div>
          </div>

          {/* AI Mediator Suggestion Button */}
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400 font-semibold text-[11px]">Gemini AI Mediation Assistant:</span>
            <button
              onClick={handleFetchAiMediation}
              disabled={isLoadingAi}
              className="px-2.5 py-1.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold rounded-lg shadow active:scale-95 transition-all flex items-center gap-1.5 text-[11px]"
            >
              {isLoadingAi ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ANALYZING...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  GET AI ADVICE
                </>
              )}
            </button>
          </div>

          {/* AI Recommendation Box */}
          {aiRecommendation && (
            <div className="bg-[#19140e] border border-amber-500/40 p-3 rounded-lg space-y-1.5">
              <div className="flex items-center justify-between text-amber-300 font-bold text-[10px]">
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  RECOMMENDED COMPROMISE:
                </span>
                <span>₹{aiRecommendation.recommendedAdjustmentInr} Adjustment</span>
              </div>
              <p className="text-slate-200 text-[11px] font-sans leading-relaxed">
                {aiRecommendation.recommendedResolutionEnglish || aiRecommendation.recommendedResolutionTamil}
              </p>
              <div className="text-[9px] text-slate-400 pt-1 border-t border-amber-900/40 font-mono">
                Rationale: {aiRecommendation.reasoning}
              </div>
            </div>
          )}

          {/* Settle Adjustment Form */}
          <div className="space-y-2.5 pt-1">
            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1">SETTLEMENT COMPENSATION (₹):</label>
              <input
                type="number"
                value={settledAmount}
                onChange={(e) => setSettledAmount(e.target.value)}
                className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-white font-bold focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1">COORDINATOR RESOLUTION NOTES:</label>
              <textarea
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Enter mediation terms agreed by both farmer and driver..."
                rows={3}
                className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500 text-xs font-sans"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-[#0A0B0E] px-4 py-2.5 border-t border-[#1E293B] flex items-center justify-between font-mono">
          <button
            onClick={() => alert(`Connecting volunteer call to ${dispute.createdByPhone}...`)}
            className="px-2.5 py-1.5 bg-[#161B26] hover:bg-[#1E293B] text-slate-200 text-xs font-semibold rounded-lg border border-[#1E293B] transition-all flex items-center gap-1.5"
          >
            <PhoneCall className="w-3.5 h-3.5 text-cyan-400" />
            CALL USER
          </button>

          <button
            onClick={handleResolve}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow active:scale-95 transition-all flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            RESOLVE & CLOSE
          </button>
        </div>
      </div>
    </div>
  );
};
