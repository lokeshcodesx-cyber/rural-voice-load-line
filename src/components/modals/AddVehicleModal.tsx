import React, { useState } from 'react';
import { X, Truck } from 'lucide-react';
import { MandiMarket } from '../../types';

interface AddVehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddVehicle: (vehicleData: any) => void;
  mandis: MandiMarket[];
}

export const AddVehicleModal: React.FC<AddVehicleModalProps> = ({
  isOpen,
  onClose,
  onAddVehicle,
  mandis,
}) => {
  if (!isOpen) return null;

  const [ownerName, setOwnerName] = useState('Dharmaraj Driver');
  const [ownerPhone, setOwnerPhone] = useState('9843312345');
  const [vehicleNumber, setVehicleNumber] = useState('TN-57-C-7711');
  const [type, setType] = useState('pickup_bolero');
  const [totalCapacityKg, setTotalCapacityKg] = useState('1250');
  const [currentLocation, setCurrentLocation] = useState('Oddanchatram / Dindigul Highway');
  const [destinationMandi, setDestinationMandi] = useState('Oddanchatram Vegetable Market');
  const [departureTimeWindow, setDepartureTimeWindow] = useState('Today 07:00 PM');
  const [isReturnTripBackhaul, setIsReturnTripBackhaul] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddVehicle({
      ownerName,
      ownerPhone,
      vehicleNumber,
      type,
      totalCapacityKg: Number(totalCapacityKg),
      currentLocation,
      destinationMandi,
      departureTimeWindow,
      isReturnTripBackhaul,
      baseRatePerKm: 18,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm overflow-y-auto font-sans">
      <div className="relative w-full max-w-lg bg-[#11141B] border border-[#1E293B] rounded-xl shadow-2xl overflow-hidden my-4">
        <div className="bg-[#0A0B0E] px-4 py-3 border-b border-[#1E293B] flex items-center justify-between font-mono">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-cyan-400" />
            <h3 className="font-bold text-xs text-white">ADD TRANSPORTER / BACKHAUL VEHICLE</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-[#1E293B] transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3 text-xs text-slate-200 font-mono">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-slate-400 block mb-1 text-[11px]">DRIVER / OWNER NAME:</label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                required
                className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-cyan-500 font-sans"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1 text-[11px]">PHONE NUMBER:</label>
              <input
                type="text"
                value={ownerPhone}
                onChange={(e) => setOwnerPhone(e.target.value)}
                required
                className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-slate-400 block mb-1 text-[11px]">VEHICLE REG NUMBER:</label>
              <input
                type="text"
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value)}
                required
                className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-white font-mono focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1 text-[11px]">VEHICLE TYPE:</label>
              <select
                value={type}
                onChange={(e) => {
                  setType(e.target.value);
                  if (e.target.value === 'tata_ace') setTotalCapacityKg('750');
                  else if (e.target.value === 'pickup_bolero') setTotalCapacityKg('1250');
                  else if (e.target.value === 'tempo_407') setTotalCapacityKg('2500');
                }}
                className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-cyan-500 font-sans"
              >
                <option value="pickup_bolero">Bolero Pickup (1250 kg)</option>
                <option value="tata_ace">Tata Ace / Mini Truck (750 kg)</option>
                <option value="tempo_407">Tempo 407 (2500 kg)</option>
                <option value="lorry_eicher">Eicher Truck (5000 kg)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-slate-400 block mb-1 text-[11px]">TOTAL CAPACITY (KG):</label>
              <input
                type="number"
                value={totalCapacityKg}
                onChange={(e) => setTotalCapacityKg(e.target.value)}
                required
                className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1 text-[11px]">CURRENT LOCATION:</label>
              <input
                type="text"
                value={currentLocation}
                onChange={(e) => setCurrentLocation(e.target.value)}
                required
                className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-cyan-500 font-sans"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-400 block mb-1 text-[11px]">DESTINATION MANDI:</label>
            <select
              value={destinationMandi}
              onChange={(e) => setDestinationMandi(e.target.value)}
              className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-cyan-500 font-sans"
            >
              {mandis.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-slate-400 block mb-1 text-[11px]">DEPARTURE TIME:</label>
            <input
              type="text"
              value={departureTimeWindow}
              onChange={(e) => setDepartureTimeWindow(e.target.value)}
              className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-cyan-500 font-sans"
            />
          </div>

          <div className="flex items-center gap-2 pt-1 font-mono">
            <input
              type="checkbox"
              id="backhaul-check"
              checked={isReturnTripBackhaul}
              onChange={(e) => setIsReturnTripBackhaul(e.target.checked)}
              className="w-3.5 h-3.5 rounded text-cyan-600 focus:ring-cyan-500 bg-[#0A0B0E] border-[#1E293B]"
            />
            <label htmlFor="backhaul-check" className="text-slate-300 text-[11px] font-semibold cursor-pointer">
              Empty Return Backhaul Trip (Prioritize for aggregated farmer loads)
            </label>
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
              className="px-3.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-bold shadow active:scale-95 transition-all"
            >
              + SUBMIT VEHICLE
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
