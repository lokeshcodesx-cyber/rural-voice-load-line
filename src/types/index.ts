export type Role = 'farmer' | 'transporter' | 'coordinator' | 'volunteer';

export type LanguageCode = 'en' | 'ta' | 'hi' | 'te' | 'kn' | 'sw';

export type VehicleType = 
  | 'tata_ace'          // 750 kg
  | 'pickup_bolero'      // 1,250 kg
  | 'tempo_407'          // 2,500 kg
  | 'lorry_eicher'       // 5,000 kg
  | 'tractor_trailer';   // 3,000 kg

export type LoadStatus = 'pending' | 'matched' | 'in_transit' | 'completed' | 'cancelled';

export type TripStatus = 'pending_confirmation' | 'confirmed' | 'in_transit' | 'delivered' | 'completed' | 'disputed' | 'cancelled';

export type DisputeStatus = 'open' | 'under_review' | 'resolved' | 'escalated';

export type DisputeType = 'no_show' | 'delay_in_pickup' | 'price_disagreement' | 'cargo_damage' | 'unloading_refusal' | 'other';

export interface User {
  id: string;
  name: string;
  nameTamil?: string;
  phone: string;
  role: Role;
  village: string;
  panchayat: string;
  district: string;
  language: LanguageCode;
  prefersWhatsapp: boolean;
  rating: number;
  totalTrips: number;
}

export interface Vehicle {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  vehicleNumber: string;
  type: VehicleType;
  typeName: string;
  typeNameTamil?: string;
  totalCapacityKg: number;
  availableCapacityKg: number;
  currentLocation: string;
  destinationMandi: string;
  departureTimeWindow: string;
  isReturnTripBackhaul: boolean;
  baseRatePerKm: number;
  pricePerKgKm: number;
  status: 'available' | 'partially_loaded' | 'full' | 'in_transit' | 'inactive';
}

export interface LoadRequest {
  id: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  farmerVillage: string;
  panchayat: string;
  district: string;
  produceName: string;
  produceNameTamil?: string;
  quantityKg: number;
  destinationMandi: string;
  destinationMandiTamil?: string;
  targetDate: string;
  pickupTimeWindow: string;
  suggestedPricePerKg?: number;
  totalEstimatedValue: number;
  notes?: string;
  status: LoadStatus;
  matchedTripId?: string;
  createdAt: string;
}

export interface CostBreakdown {
  totalPrice: number;
  farmerShare: number;
  ratePerKg: number;
  loadingFee: number;
  unloadingFee: number;
  tollFeeIncluded: boolean;
  dieselSurcharge: number;
}

export interface MiniContract {
  id: string;
  tripId: string;
  contractNumber: string;
  generatedAt: string;
  farmerName: string;
  farmerPhone: string;
  farmerVillage: string;
  transporterName: string;
  transporterPhone: string;
  vehicleNumber: string;
  vehicleType: string;
  produceDetails: string;
  totalQuantityKg: number;
  pickupLocation: string;
  deliveryMandi: string;
  pickupTime: string;
  expectedDeliveryTime: string;
  costBreakdown: CostBreakdown;
  responsibilities: {
    loadingBy: 'farmer' | 'transporter' | 'shared';
    unloadingBy: 'mandi_agent' | 'transporter' | 'farmer';
    graceWaitingTimeMinutes: number;
    delayPenaltyPerHr: number;
  };
  englishContractText: string;
  englishAudioScript: string;
  tamilContractText?: string;
  tamilAudioScript?: string;
  audioUrl?: string;
  isConfirmedByFarmer: boolean;
  isConfirmedByTransporter: boolean;
  farmerConfirmationTime?: string;
  transporterConfirmationTime?: string;
  confirmationOtp: string;
}

export interface TripMatch {
  id: string;
  loadRequestIds: string[];
  farmerIds: string[];
  vehicleId: string;
  transporterId: string;
  totalLoadKg: number;
  vehicleCapacityKg: number;
  capacityUtilizationPct: number;
  originVillages: string[];
  destinationMandi: string;
  routeDistanceKm: number;
  estimatedHours: number;
  status: TripStatus;
  matchScore: number;
  emptyKmSaved: number;
  carbonEmissionSavedKg: number;
  miniContract: MiniContract;
  createdAt: string;
  updatedAt: string;
}

export interface Dispute {
  id: string;
  tripId: string;
  contractNumber: string;
  createdByUserId: string;
  createdByUserName: string;
  createdByUserRole: Role;
  createdByPhone: string;
  issueType: DisputeType;
  issueTitleEnglish: string;
  issueTitleTamil?: string;
  descriptionText: string;
  audioVoiceNoteUrl?: string;
  disputedAmount?: number;
  status: DisputeStatus;
  resolutionNotes?: string;
  settledAmount?: number;
  resolvedByVolunteerName?: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface MandiMarket {
  id: string;
  name: string;
  nameTamil?: string;
  district: string;
  latitude: number;
  longitude: number;
  majorCommodities: string[];
  peakArrivalHours: string;
  avgDailyVolumeTonnes: number;
}

export interface SystemAnalytics {
  totalFarmersCount: number;
  totalTransportersCount: number;
  activeLoadsCount: number;
  totalTripsCompleted: number;
  totalProduceAggregatedTonnes: number;
  avgVehicleUtilizationPct: number;
  estimatedFarmerSavingsInr: number;
  emptyReturnTripsEliminated: number;
  activeDisputesCount: number;
  ivrCallVolumeToday: number;
}

export interface IVRPromptStep {
  stepId: string;
  title: string;
  englishAudioText: string;
  tamilAudioText?: string;
  expectedInput: 'dtmf' | 'voice_recording' | 'number_entry' | 'confirmation';
  options?: { key: string; labelEnglish: string; labelTamil?: string; nextStep: string }[];
}

