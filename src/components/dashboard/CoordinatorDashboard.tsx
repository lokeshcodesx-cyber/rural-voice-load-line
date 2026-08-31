import React, { useState } from 'react';
import {
  Truck,
  Users,
  Package,
  TrendingUp,
  AlertTriangle,
  Play,
  RotateCcw,
  Sparkles,
  FileCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Plus,
  RefreshCw,
  Search,
  Filter,
  MapPin,
  Volume2,
  PhoneCall,
  Download,
} from 'lucide-react';
import {
  LoadRequest,
  Vehicle,
  TripMatch,
  Dispute,
  SystemAnalytics,
  MandiMarket,
  MiniContract,
} from '../../types';
import { speakText } from '../../utils/audioUtils';

interface CoordinatorDashboardProps {
  loads: LoadRequest[];
  vehicles: Vehicle[];
  matches: TripMatch[];
  disputes: Dispute[];
  analytics: SystemAnalytics;
  mandis: MandiMarket[];
  onRunMatching: () => void;
  onManualMatch: (loadId: string, vehicleId: string) => void;
  onUpdateTripStatus: (tripId: string, status: any) => void;
  onOpenContractModal: (contract: MiniContract) => void;
  onOpenDisputeModal: (dispute: Dispute) => void;
  onResetState: () => void;
  isMatchingRunning: boolean;
  onAddNewLoad: () => void;
  onAddNewVehicle: () => void;
}

export const CoordinatorDashboard: React.FC<CoordinatorDashboardProps> = ({
  loads,
  vehicles,
  matches,
  disputes,
  analytics,
  mandis,
  onRunMatching,
  onManualMatch,
  onUpdateTripStatus,
  onOpenContractModal,
  onOpenDisputeModal,
  onResetState,
  isMatchingRunning,
  onAddNewLoad,
  onAddNewVehicle,
}) => {
  const [activeTab, setActiveTab] = useState<'matches' | 'loads' | 'vehicles' | 'disputes' | 'map'>('matches');
  const [selectedLoadId, setSelectedLoadId] = useState<string>('');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const pendingLoads = loads.filter((l) => l.status === 'pending');
  const availableVehicles = vehicles.filter(
    (v) => (v.status === 'available' || v.status === 'partially_loaded') && v.availableCapacityKg > 100
  );

  const filteredMatches = matches.filter((m) => {
    if (statusFilter !== 'all' && m.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        m.miniContract.contractNumber.toLowerCase().includes(q) ||
        m.miniContract.farmerName.toLowerCase().includes(q) ||
        m.miniContract.transporterName.toLowerCase().includes(q) ||
        m.destinationMandi.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handlePlayContractAudio = (script: string) => {
    speakText(script, 'en');
  };

  return (
    <div className="space-y-4 font-sans">
      {/* Top Operations Bar */}
      <div className="bg-[#11141B] border border-[#1E293B] rounded-xl p-4 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded text-[10px] font-mono font-bold">
              VILLAGE LOGISTICS CELL (FPO / SHG COMMAND)
            </span>
            <span className="text-[11px] text-slate-400 font-mono">Oddanchatram & Dindigul Cluster</span>
          </div>
          <h1 className="text-lg font-bold text-white mt-1">Rural Voice Logistics - Coordinator Command Hub</h1>
          <p className="text-[11px] text-slate-400">
            Real-time monitoring of farmer loads, empty return backhauls, automated aggregation matches, and dispute resolutions.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2 w-full md:w-auto font-mono">
          <button
            id="btn-run-matching"
            onClick={onRunMatching}
            disabled={isMatchingRunning}
            className={`px-3 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-[11px] rounded-lg shadow flex items-center gap-1.5 active:scale-95 transition-all ${
              isMatchingRunning ? 'opacity-60 cursor-not-allowed' : ''
            }`}
          >
            {isMatchingRunning ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                MATCHING...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                RUN AUTO MATCH
              </>
            )}
          </button>

          <button
            onClick={onAddNewLoad}
            className="px-2.5 py-2 bg-[#161B26] hover:bg-[#1E293B] text-slate-200 text-[11px] font-semibold rounded-lg border border-[#1E293B] flex items-center gap-1 transition-all"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-400" />
            + LOAD
          </button>

          <button
            onClick={onAddNewVehicle}
            className="px-2.5 py-2 bg-[#161B26] hover:bg-[#1E293B] text-slate-200 text-[11px] font-semibold rounded-lg border border-[#1E293B] flex items-center gap-1 transition-all"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-400" />
            + VEHICLE
          </button>

          <button
            onClick={onResetState}
            className="p-2 bg-[#161B26] hover:bg-[#1E293B] text-slate-400 hover:text-white rounded-lg border border-[#1E293B] transition-all"
            title="Reset Data to Seed"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* KPI Metric Summary Cards (High Density Compact Grid) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 font-mono">
        <div className="bg-[#11141B] border border-[#1E293B] p-3 rounded-xl shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-bold mb-1">
            <span>Pending Loads</span>
            <Package className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-lg font-bold text-amber-400">{pendingLoads.length}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">{pendingLoads.reduce((a, b) => a + b.quantityKg, 0)} kg volume</div>
        </div>

        <div className="bg-[#11141B] border border-[#1E293B] p-3 rounded-xl shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-bold mb-1">
            <span>Free Capacity</span>
            <Truck className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-lg font-bold text-cyan-400">{availableVehicles.length}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">{availableVehicles.reduce((a, b) => a + b.availableCapacityKg, 0)} kg space</div>
        </div>

        <div className="bg-[#11141B] border border-[#1E293B] p-3 rounded-xl shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-bold mb-1">
            <span>Aggregated</span>
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-lg font-bold text-emerald-400">{analytics.totalProduceAggregatedTonnes} T</div>
          <div className="text-[10px] text-slate-400 mt-0.5">{analytics.totalTripsCompleted} trips done</div>
        </div>

        <div className="bg-[#11141B] border border-[#1E293B] p-3 rounded-xl shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-bold mb-1">
            <span>Backhaul Saved</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
          </div>
          <div className="text-lg font-bold text-teal-400">{analytics.emptyReturnTripsEliminated} Trips</div>
          <div className="text-[10px] text-slate-400 mt-0.5">~12.4k km saved</div>
        </div>

        <div className="bg-[#11141B] border border-[#1E293B] p-3 rounded-xl shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-bold mb-1">
            <span>Farmer Savings</span>
            <span className="text-emerald-400 font-bold">₹</span>
          </div>
          <div className="text-lg font-bold text-emerald-400">₹{(analytics.estimatedFarmerSavingsInr / 1000).toFixed(1)}k</div>
          <div className="text-[10px] text-slate-400 mt-0.5">28% cost reduction</div>
        </div>

        <div className="bg-[#11141B] border border-[#1E293B] p-3 rounded-xl shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-bold mb-1">
            <span>Disputes</span>
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="text-lg font-bold text-rose-400">{disputes.filter((d) => d.status !== 'resolved').length}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">AI/Arbitration</div>
        </div>
      </div>

      {/* Manual Match Overrider Bar */}
      {pendingLoads.length > 0 && availableVehicles.length > 0 && (
        <div className="bg-[#11141B] border border-dashed border-emerald-500/40 rounded-xl p-3 shadow-md">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
            <h3 className="text-[11px] font-mono font-bold text-emerald-400 flex items-center gap-1.5 uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              MANUAL MATCH OVERRIDE WORKBENCH
            </h3>
            <span className="text-[10px] font-mono text-slate-400">Pair any farmer load with open transporter capacity</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center font-mono">
            <div className="sm:col-span-5">
              <label className="text-[9px] text-slate-400 font-semibold block mb-0.5 uppercase">1. Farmer Load Request:</label>
              <select
                value={selectedLoadId}
                onChange={(e) => setSelectedLoadId(e.target.value)}
                className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-[11px] text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="">-- Choose Pending Load --</option>
                {pendingLoads.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.farmerName} • {l.produceName} ({l.quantityKg}kg) ➔ {l.destinationMandi}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-1 text-center font-bold text-emerald-400 text-sm hidden sm:block">
              ➔
            </div>

            <div className="sm:col-span-4">
              <label className="text-[9px] text-slate-400 font-semibold block mb-0.5 uppercase">2. Vehicle / Backhaul:</label>
              <select
                value={selectedVehicleId}
                onChange={(e) => setSelectedVehicleId(e.target.value)}
                className="w-full bg-[#0A0B0E] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-[11px] text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="">-- Choose Transporter --</option>
                {availableVehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.ownerName} ({v.vehicleNumber}) • {v.availableCapacityKg}kg free ➔ {v.destinationMandi}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <button
                id="btn-force-pair"
                onClick={() => {
                  if (selectedLoadId && selectedVehicleId) {
                    onManualMatch(selectedLoadId, selectedVehicleId);
                    setSelectedLoadId('');
                    setSelectedVehicleId('');
                  } else {
                    alert('Please select both a load and a vehicle first.');
                  }
                }}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold rounded-lg shadow active:scale-95 transition-all mt-2 sm:mt-4"
              >
                FORCE PAIR & CONTRACT
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Tabs Navigation */}
      <div className="flex items-center justify-between border-b border-[#1E293B] pb-2 flex-wrap gap-2 font-mono">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'matches', label: `TRIPS & CONTRACTS (${matches.length})` },
            { id: 'loads', label: `FARMER LOADS (${loads.length})` },
            { id: 'vehicles', label: `TRANSPORTERS (${vehicles.length})` },
            { id: 'disputes', label: `DISPUTES (${disputes.length})` },
            { id: 'map', label: 'CORRIDOR FLOW MAP' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all ${
                activeTab === tab.id
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-[#161B26] text-slate-400 hover:text-white border border-[#1E293B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'matches' && (
          <div className="flex items-center gap-1.5 font-mono">
            <div className="relative">
              <Search className="w-3 h-3 absolute left-2.5 top-2 text-slate-500" />
              <input
                type="text"
                placeholder="Search contract, farmer, mandi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#11141B] border border-[#1E293B] rounded-lg pl-7 pr-2.5 py-1 text-[11px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 w-48"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#11141B] border border-[#1E293B] rounded-lg px-2 py-1 text-[11px] text-slate-200 focus:outline-none"
            >
              <option value="all">ALL STATUSES</option>
              <option value="pending_confirmation">PENDING CONFIRMATION</option>
              <option value="confirmed">CONFIRMED</option>
              <option value="in_transit">IN TRANSIT</option>
              <option value="delivered">DELIVERED</option>
              <option value="completed">COMPLETED</option>
              <option value="disputed">DISPUTED</option>
            </select>
          </div>
        )}
      </div>

      {/* Tab 1: Active Trips & Mini-Contracts Table */}
      {activeTab === 'matches' && (
        <div className="space-y-3">
          {filteredMatches.length === 0 ? (
            <div className="bg-[#11141B] border border-[#1E293B] rounded-xl p-6 text-center text-slate-400 font-mono">
              <Package className="w-6 h-6 mx-auto text-slate-600 mb-2" />
              <p className="text-xs font-semibold">No trip matches matching filter.</p>
              <p className="text-[10px] text-slate-500 mt-1">Click "RUN AUTO MATCH" to aggregate pending loads.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {filteredMatches.map((trip) => {
                const contract = trip.miniContract;
                return (
                  <div
                    key={trip.id}
                    className="bg-[#11141B] border border-[#1E293B] hover:border-slate-700 rounded-xl p-3.5 shadow-sm transition-all"
                  >
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3">
                      {/* Trip Contract Info */}
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2 flex-wrap font-mono">
                          <span className="font-bold text-[11px] bg-[#161B26] text-emerald-400 border border-[#1E293B] px-1.5 py-0.2 rounded">
                            {contract.contractNumber}
                          </span>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase ${
                              trip.status === 'confirmed'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : trip.status === 'in_transit'
                                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                                : trip.status === 'completed'
                                ? 'bg-teal-500/20 text-teal-400 border border-teal-500/30'
                                : trip.status === 'disputed'
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            }`}
                          >
                            ● {trip.status.replace('_', ' ')}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Match: <strong className="text-emerald-400">{trip.matchScore}%</strong> • Cap: <strong>{trip.capacityUtilizationPct}%</strong>
                          </span>
                        </div>

                        {/* Route Corridor */}
                        <div className="text-xs font-bold text-white flex items-center gap-1.5 flex-wrap">
                          <span>{contract.farmerVillage}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                          <span className="text-emerald-400">{trip.destinationMandi}</span>
                          <span className="text-[11px] font-normal text-slate-400 font-mono">({trip.routeDistanceKm} km • ~{trip.estimatedHours} hrs)</span>
                        </div>

                        {/* Farmer & Transporter details */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[11px] text-slate-300 pt-0.5">
                          <div>
                            <span className="text-slate-400">Farmer:</span>{' '}
                            <strong>{contract.farmerName}</strong> ({contract.farmerPhone})
                          </div>
                          <div>
                            <span className="text-slate-400">Driver:</span>{' '}
                            <strong className="text-cyan-300">{contract.transporterName}</strong> ({contract.vehicleNumber})
                          </div>
                          <div>
                            <span className="text-slate-400">Produce:</span>{' '}
                            <strong>{contract.produceDetails}</strong> ({contract.totalQuantityKg} kg)
                          </div>
                        </div>
                      </div>

                      {/* Financial & Status Actions */}
                      <div className="flex flex-col sm:flex-row lg:flex-col items-end gap-1.5 w-full lg:w-auto border-t lg:border-t-0 border-[#1E293B] pt-2 lg:pt-0 font-mono">
                        <div className="text-right">
                          <div className="text-[10px] text-slate-400">Agreed Fare (₹{contract.costBreakdown.ratePerKg}/kg)</div>
                          <div className="text-sm font-bold text-emerald-400">₹{contract.costBreakdown.totalPrice.toLocaleString('en-IN')}</div>
                        </div>

                        <div className="flex items-center gap-1 flex-wrap">
                          {/* Audio Listen */}
                          <button
                            onClick={() => handlePlayContractAudio(contract.englishAudioScript || contract.tamilAudioScript)}
                            className="p-1.5 bg-[#161B26] hover:bg-[#1E293B] text-emerald-400 rounded border border-[#1E293B] transition-all"
                            title="Play Voice Contract Audio"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>

                          {/* View Contract Modal */}
                          <button
                            onClick={() => onOpenContractModal(contract)}
                            className="px-2 py-1 bg-[#161B26] hover:bg-[#1E293B] text-slate-200 text-[11px] font-medium rounded border border-[#1E293B] transition-all flex items-center gap-1"
                          >
                            <FileCheck className="w-3 h-3 text-emerald-400" />
                            SLIP
                          </button>

                          {/* Status cycle button */}
                          {trip.status === 'pending_confirmation' && (
                            <button
                              onClick={() => onUpdateTripStatus(trip.id, 'confirmed')}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold rounded shadow active:scale-95 transition-all"
                            >
                              CONFIRM
                            </button>
                          )}

                          {trip.status === 'confirmed' && (
                            <button
                              onClick={() => onUpdateTripStatus(trip.id, 'in_transit')}
                              className="px-2.5 py-1 bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-bold rounded shadow active:scale-95 transition-all flex items-center gap-1"
                            >
                              <Truck className="w-3 h-3" />
                              START TRIP
                            </button>
                          )}

                          {trip.status === 'in_transit' && (
                            <button
                              onClick={() => onUpdateTripStatus(trip.id, 'completed')}
                              className="px-2.5 py-1 bg-teal-600 hover:bg-teal-500 text-white text-[11px] font-bold rounded shadow active:scale-95 transition-all flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              DELIVERED
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Farmer Loads Pool */}
      {activeTab === 'loads' && (
        <div className="bg-[#11141B] border border-[#1E293B] rounded-xl overflow-hidden shadow-sm">
          <div className="p-3 border-b border-[#1E293B] flex justify-between items-center font-mono">
            <h3 className="font-bold text-xs text-white">FARMER PRODUCE REQUESTS ({loads.length})</h3>
            <button
              onClick={onAddNewLoad}
              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold rounded transition-all"
            >
              + ADD LOAD
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px] text-slate-300">
              <thead className="bg-[#0A0B0E] text-slate-400 uppercase text-[9px] font-mono font-semibold border-b border-[#1E293B]">
                <tr>
                  <th className="p-2.5">Farmer</th>
                  <th className="p-2.5">Village / District</th>
                  <th className="p-2.5">Produce & Qty</th>
                  <th className="p-2.5">Destination Mandi</th>
                  <th className="p-2.5">Timing</th>
                  <th className="p-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B]">
                {loads.map((load) => (
                  <tr key={load.id} className="hover:bg-[#161B26]/60 transition-colors">
                    <td className="p-2.5 font-semibold text-white">
                      {load.farmerName}
                      <div className="text-[10px] text-slate-400 font-mono">{load.farmerPhone}</div>
                    </td>
                    <td className="p-2.5">
                      {load.farmerVillage}
                      <div className="text-[10px] text-slate-400">{load.district}</div>
                    </td>
                    <td className="p-2.5">
                      <span className="font-bold text-emerald-400">{load.produceName}</span>
                      <div className="text-[10px] text-slate-300 font-mono font-bold">{load.quantityKg} kg</div>
                    </td>
                    <td className="p-2.5 text-slate-200">{load.destinationMandi}</td>
                    <td className="p-2.5 text-slate-400 font-mono">{load.pickupTimeWindow}</td>
                    <td className="p-2.5">
                      <span
                        className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold uppercase ${
                          load.status === 'pending'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : load.status === 'matched'
                            ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}
                      >
                        {load.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Transporter Vehicles Pool */}
      {activeTab === 'vehicles' && (
        <div className="bg-[#11141B] border border-[#1E293B] rounded-xl overflow-hidden shadow-sm">
          <div className="p-3 border-b border-[#1E293B] flex justify-between items-center font-mono">
            <h3 className="font-bold text-xs text-white">TRANSPORTERS & BACKHAUL POOL ({vehicles.length})</h3>
            <button
              onClick={onAddNewVehicle}
              className="px-2.5 py-1 bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-bold rounded transition-all"
            >
              + ADD VEHICLE
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px] text-slate-300">
              <thead className="bg-[#0A0B0E] text-slate-400 uppercase text-[9px] font-mono font-semibold border-b border-[#1E293B]">
                <tr>
                  <th className="p-2.5">Transporter</th>
                  <th className="p-2.5">Vehicle No & Type</th>
                  <th className="p-2.5">Available / Total Cap</th>
                  <th className="p-2.5">Route / Backhaul</th>
                  <th className="p-2.5">Timing</th>
                  <th className="p-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B]">
                {vehicles.map((veh) => (
                  <tr key={veh.id} className="hover:bg-[#161B26]/60 transition-colors">
                    <td className="p-2.5 font-semibold text-white">
                      {veh.ownerName}
                      <div className="text-[10px] text-slate-400 font-mono">{veh.ownerPhone}</div>
                    </td>
                    <td className="p-2.5 font-mono">
                      <span className="font-bold text-emerald-400">{veh.vehicleNumber}</span>
                      <div className="text-[10px] text-slate-400">{veh.typeNameEnglish || veh.vehicleType}</div>
                    </td>
                    <td className="p-2.5 font-mono">
                      <span className="font-bold text-cyan-300">{veh.availableCapacityKg} kg</span> / {veh.totalCapacityKg} kg
                    </td>
                    <td className="p-2.5">
                      <div>➔ {veh.destinationMandi}</div>
                      {veh.isReturnTripBackhaul && (
                        <span className="text-[8px] font-mono bg-emerald-950 text-emerald-300 px-1 py-0.2 rounded border border-emerald-800">
                          BACKHAUL SAVED
                        </span>
                      )}
                    </td>
                    <td className="p-2.5 text-slate-400 font-mono">{veh.departureTimeWindow}</td>
                    <td className="p-2.5">
                      <span
                        className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold uppercase ${
                          veh.status === 'available'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : veh.status === 'partially_loaded'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {veh.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Dispute Resolution Center */}
      {activeTab === 'disputes' && (
        <div className="space-y-3 font-sans">
          <div className="flex justify-between items-center font-mono">
            <h3 className="font-bold text-xs text-white">DISPUTE RESOLUTION QUEUE (VOLUNTEER ARBITRATION)</h3>
          </div>
          {disputes.length === 0 ? (
            <div className="bg-[#11141B] border border-[#1E293B] rounded-xl p-5 text-center text-slate-400 font-mono">
              <CheckCircle2 className="w-6 h-6 mx-auto text-emerald-400 mb-2" />
              <p className="text-xs font-semibold">All trips clear. Zero open disputes.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {disputes.map((disp) => (
                <div
                  key={disp.id}
                  className={`bg-[#11141B] border rounded-xl p-3.5 shadow-sm transition-all ${
                    disp.status === 'resolved' ? 'border-[#1E293B] opacity-80' : 'border-rose-500/40 bg-rose-950/10'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2.5">
                    <div>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-[11px] text-slate-400 font-bold">{disp.contractNumber}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase ${
                            disp.status === 'resolved'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {disp.status}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-white mt-1">{disp.issueTitleEnglish || disp.issueTitleTamil}</h4>
                      <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{disp.descriptionText}</p>
                      <div className="text-[10px] text-slate-400 mt-1.5 font-mono">
                        Reported by: <strong>{disp.createdByUserName}</strong> ({disp.createdByPhone} • {disp.createdByUserRole})
                        {disp.disputedAmount && <span className="ml-2 text-rose-400 font-bold">Claim: ₹{disp.disputedAmount}</span>}
                      </div>
                      {disp.resolutionNotes && (
                        <div className="mt-2 text-[11px] bg-emerald-950/40 border border-emerald-800/80 p-2 rounded text-emerald-200">
                          <strong>Resolution:</strong> {disp.resolutionNotes} (Settled: ₹{disp.settledAmount} by {disp.resolvedByVolunteerName})
                        </div>
                      )}
                    </div>
                    {disp.status !== 'resolved' && (
                      <button
                        onClick={() => onOpenDisputeModal(disp)}
                        className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-mono font-bold rounded shadow active:scale-95 transition-all flex items-center gap-1"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        AI MEDIATION
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Agricultural Logistics Corridor Map */}
      {activeTab === 'map' && (
        <div className="bg-[#11141B] border border-[#1E293B] rounded-xl p-4 shadow-sm space-y-3 font-sans">
          <div className="flex justify-between items-center flex-wrap gap-2 font-mono">
            <div>
              <h3 className="font-bold text-xs text-white">RURAL LOGISTICS CORRIDOR NETWORK</h3>
              <p className="text-[10px] text-slate-400">Visualizing origin agricultural panchayats and destination APMC Mandis</p>
            </div>
            <div className="flex items-center gap-3 text-[10px]">
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Active Corridors
              </span>
              <span className="flex items-center gap-1 text-cyan-400">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-500"></span> Return Backhauls
              </span>
            </div>
          </div>

          {/* SVG Map of Logistics Hubs */}
          <div className="w-full bg-[#0A0B0E] rounded-xl p-3 border border-[#1E293B] relative overflow-hidden flex items-center justify-center min-h-[400px]">
            <svg viewBox="0 0 800 500" className="w-full h-auto max-h-[440px]">
              {/* Regional Contour / Boundaries */}
              <path
                d="M 280,40 L 480,30 L 620,80 L 710,180 L 680,320 L 590,440 L 460,480 L 320,440 L 220,340 L 210,220 Z"
                fill="#0e131d"
                stroke="#1E293B"
                strokeWidth="2"
                strokeDasharray="4 4"
              />

              {/* Highway Corridor Routes */}
              {/* Route 1: Alanganallur -> Oddanchatram */}
              <line x1="380" y1="310" x2="340" y2="230" stroke="#10b981" strokeWidth="4" strokeLinecap="round" />
              <line x1="380" y1="310" x2="340" y2="230" stroke="#34d399" strokeWidth="2" strokeDasharray="6 4" className="animate-pulse" />

              {/* Route 2: Theni -> Koyambedu Chennai */}
              <line x1="300" y1="340" x2="650" y2="90" stroke="#06b6d4" strokeWidth="3" strokeLinecap="round" />

              {/* Route 3: Nilakottai -> Madurai Paravai */}
              <line x1="360" y1="280" x2="410" y2="330" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />

              {/* Route 4: Pollachi -> Koyambedu */}
              <line x1="260" y1="250" x2="650" y2="90" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 4" />

              {/* Mandi Nodes */}
              {/* Koyambedu Chennai */}
              <g transform="translate(650, 90)">
                <circle r="12" fill="#047857" className="animate-ping opacity-30" />
                <circle r="8" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
                <text x="14" y="4" fill="#ffffff" fontSize="11" fontWeight="bold" fontFamily="monospace">Koyambedu Mandi</text>
                <text x="14" y="16" fill="#94a3b8" fontSize="9" fontFamily="monospace">3,200 T/day</text>
              </g>

              {/* Oddanchatram */}
              <g transform="translate(340, 230)">
                <circle r="14" fill="#047857" className="animate-ping opacity-40" />
                <circle r="9" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
                <text x="14" y="4" fill="#34d399" fontSize="12" fontWeight="bold" fontFamily="monospace">Oddanchatram Hub</text>
                <text x="14" y="16" fill="#94a3b8" fontSize="9" fontFamily="monospace">1,450 T/day • Vegetable Hub</text>
              </g>

              {/* Madurai Paravai */}
              <g transform="translate(410, 330)">
                <circle r="10" fill="#047857" className="animate-ping opacity-30" />
                <circle r="7" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
                <text x="14" y="4" fill="#ffffff" fontSize="11" fontWeight="bold" fontFamily="monospace">Madurai Paravai</text>
                <text x="14" y="16" fill="#94a3b8" fontSize="9" fontFamily="monospace">Flower & Veg Market</text>
              </g>

              {/* Pollachi */}
              <g transform="translate(260, 250)">
                <circle r="6" fill="#06b6d4" stroke="#ffffff" strokeWidth="2" />
                <text x="-95" y="4" fill="#38bdf8" fontSize="10" fontWeight="bold" fontFamily="monospace">Pollachi</text>
              </g>

              {/* Salem */}
              <g transform="translate(450, 180)">
                <circle r="7" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
                <text x="14" y="4" fill="#ffffff" fontSize="10" fontWeight="bold" fontFamily="monospace">Salem</text>
              </g>

              {/* Village Nodes */}
              <g transform="translate(380, 310)">
                <circle r="4" fill="#f59e0b" />
                <text x="8" y="3" fill="#fde68a" fontSize="9" fontFamily="monospace">Alanganallur Village</text>
              </g>

              <g transform="translate(360, 280)">
                <circle r="4" fill="#f59e0b" />
                <text x="8" y="3" fill="#fde68a" fontSize="9" fontFamily="monospace">Nilakottai Town</text>
              </g>

              <g transform="translate(300, 340)">
                <circle r="4" fill="#f59e0b" />
                <text x="-75" y="3" fill="#fde68a" fontSize="9" fontFamily="monospace">Theni Belt</text>
              </g>
            </svg>
          </div>
        </div>
      )}
    </div>
  );
};
