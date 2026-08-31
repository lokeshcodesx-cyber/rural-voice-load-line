import React, { useState } from 'react';
import { X, Plus, Package, MapPin } from 'lucide-react';
import { MandiMarket } from '../../types';

interface AddLoadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLoad: (loadData: any) => void;
  mandis: MandiMarket[];
}

export const AddLoadModal: React.FC<AddLoadModalProps> = ({
  isOpen,
  onClose,
  onAddLoad,
  mandis,
}) => {
  if (!isOpen) return null;

  const [farmerName, setFarmerName] = useState('Arumugam Farmer');
  const [farmerPhone, setFarmerPhone] = useState('9842145678');
  const [farmerVillage, setFarmerVillage] = useState('Alanganallur');
  const [district, setDistrict] = useState('Madurai');
  const [produceName, setProduceName] = useState('Country Tomato');
  const [quantityKg, setQuantityKg] = useState('600');
  const [destinationMandi, setDestinationMandi] = useState('Oddanchatram Vegetable Market');
  const [pickupTimeWindow, setPickupTimeWindow] = useState('Today Evening 06:00 PM');
  const [notes, setNotes] = useState('40 plastic crates, roadside loading point');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddLoad({
      farmerName,
      farmerPhone,
      farmerVillage,
      district,
      produceName,
      produceNameTamil: produceName,
      quantityKg: Number(quantityKg),
      destinationMandi,
      destinationMandiTamil: destinationMandi,
      pickupTimeWindow,
      suggestedPricePerKg: 1.45,
      notes,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm overflow-y-auto font-sans">
      <div className="relative w-full max-w-lg bg-[#11141B] border border-[#1E293B] rounded-xl shadow-2xl overflow-hidden my-4">
        <div className="bg-[#0A0B0E] px-4 py-3 border-b border-[#1E293B] flex items-center justify-between font-mono">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-emerald-400" />
            <h3 className="font-bold text-xs text-white">ADD FARMER LOAD</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-[#1E293B] transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3 text-xs text-slate-200 font-mono">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-slate-400 block mb-1 text-[11px]">FARMER NAME:</label>
              <input
                type="text"
                value={farmerName}
                onChange={(e) => setFarmerName(e.target.value)}
                required
                className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-emerald-500 font-sans"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1 text-[11px]">PHONE NUMBER:</label>
              <input
                type="text"
                value={farmerPhone}
                onChange={(e) => setFarmerPhone(e.target.value)}
                required
                className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-slate-400 block mb-1 text-[11px]">VILLAGE / PANCHAYAT:</label>
              <input
                type="text"
                value={farmerVillage}
                onChange={(e) => setFarmerVillage(e.target.value)}
                required
                className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-emerald-500 font-sans"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1 text-[11px]">DISTRICT:</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                required
                className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-emerald-500 font-sans"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-slate-400 block mb-1 text-[11px]">PRODUCE / COMMODITY:</label>
              <input
                type="text"
                value={produceName}
                onChange={(e) => setProduceName(e.target.value)}
                required
                className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-emerald-500 font-sans"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1 text-[11px]">WEIGHT (KG):</label>
              <input
                type="number"
                value={quantityKg}
                onChange={(e) => setQuantityKg(e.target.value)}
                required
                className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-400 block mb-1 text-[11px]">DESTINATION MANDI:</label>
            <select
              value={destinationMandi}
              onChange={(e) => setDestinationMandi(e.target.value)}
              className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-emerald-500 font-sans"
            >
              {mandis.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-slate-400 block mb-1 text-[11px]">PICKUP TIME WINDOW:</label>
            <input
              type="text"
              value={pickupTimeWindow}
              onChange={(e) => setPickupTimeWindow(e.target.value)}
              className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-emerald-500 font-sans"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1 text-[11px]">NOTES & INSTRUCTIONS:</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-emerald-500 font-sans"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2 border-t border-[#1E293B] font-mono">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 bg-[#161B26] hover:bg-[#1E293B] text-slate-300 rounded-lg text-xs font-semibold transition-all border border-[#1E293B]"
            >
              CANCEL
            </button>
            <button
              type="submit"
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow active:scale-95 transition-all"
            >
              + SUBMIT LOAD
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
