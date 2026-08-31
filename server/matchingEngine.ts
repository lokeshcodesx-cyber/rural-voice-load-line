import { LoadRequest, Vehicle, TripMatch, MiniContract, User } from '../src/types';

export interface MatchingResult {
  matchesCreated: TripMatch[];
  unmatchedLoads: LoadRequest[];
  updatedVehicles: Vehicle[];
  summaryLog: string[];
}

export function runAutomatedMatching(
  loads: LoadRequest[],
  vehicles: Vehicle[],
  users: User[]
): MatchingResult {
  const pendingLoads = loads.filter((l) => l.status === 'pending');
  const availableVehicles = vehicles.filter(
    (v) => (v.status === 'available' || v.status === 'partially_loaded') && v.availableCapacityKg > 100
  );

  const matchesCreated: TripMatch[] = [];
  const matchedLoadIds = new Set<string>();
  const logs: string[] = [];

  logs.push(`🔍 Initiating Matching Engine with ${pendingLoads.length} pending load requests and ${availableVehicles.length} available vehicles.`);

  // Group loads by destination mandi
  const loadsByDestination: { [mandi: string]: LoadRequest[] } = {};
  for (const load of pendingLoads) {
    if (!loadsByDestination[load.destinationMandi]) {
      loadsByDestination[load.destinationMandi] = [];
    }
    loadsByDestination[load.destinationMandi].push(load);
  }

  // Iterate over vehicles prioritizing backhauls (return trips) to eliminate empty return miles
  const sortedVehicles = [...availableVehicles].sort((a, b) => {
    if (a.isReturnTripBackhaul && !b.isReturnTripBackhaul) return -1;
    if (!a.isReturnTripBackhaul && b.isReturnTripBackhaul) return 1;
    return b.availableCapacityKg - a.availableCapacityKg;
  });

  const updatedVehiclesMap = new Map<string, Vehicle>(vehicles.map((v) => [v.id, { ...v }]));

  for (const vehicle of sortedVehicles) {
    const currentVeh = updatedVehiclesMap.get(vehicle.id);
    if (!currentVeh || currentVeh.availableCapacityKg <= 100) continue;

    const candidateLoads = loadsByDestination[currentVeh.destinationMandi] || [];
    const availableCandidates = candidateLoads.filter((l) => !matchedLoadIds.has(l.id));

    if (availableCandidates.length === 0) continue;

    // Pack loads into vehicle (Knapsack / Greedy aggregation)
    const bundledLoads: LoadRequest[] = [];
    let accumulatedWeight = 0;

    for (const cand of availableCandidates) {
      if (accumulatedWeight + cand.quantityKg <= currentVeh.availableCapacityKg) {
        bundledLoads.push(cand);
        accumulatedWeight += cand.quantityKg;
      }
    }

    if (bundledLoads.length > 0) {
      // Mark as matched
      for (const b of bundledLoads) {
        matchedLoadIds.add(b.id);
      }

      // Calculate fair split price
      const routeKm = currentVeh.isReturnTripBackhaul ? 64 : 75;
      const ratePerKg = Number(
        Math.max(1.2, (currentVeh.pricePerKgKm || 0.04) * routeKm).toFixed(2)
      );
      const totalPrice = Math.round(accumulatedWeight * ratePerKg);

      const farmerNames = bundledLoads.map((b) => b.farmerName).join(', ');
      const originVillages = Array.from(new Set(bundledLoads.map((b) => b.farmerVillage)));
      const produceSummary = bundledLoads.map((b) => b.produceName).join(' + ');

      const contractNo = `VOICE-LOAD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const tripId = `trip_auto_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

      const miniContract: MiniContract = {
        id: `contract_${Date.now()}`,
        tripId,
        contractNumber: contractNo,
        generatedAt: new Date().toISOString(),
        farmerName: farmerNames,
        farmerPhone: bundledLoads[0].farmerPhone,
        farmerVillage: originVillages.join(', '),
        transporterName: currentVeh.ownerName,
        transporterPhone: currentVeh.ownerPhone,
        vehicleNumber: currentVeh.vehicleNumber,
        vehicleType: currentVeh.typeName || currentVeh.typeNameTamil || 'Pickup Truck',
        produceDetails: produceSummary,
        totalQuantityKg: accumulatedWeight,
        pickupLocation: `${originVillages.join(', ')} Common Collection Point`,
        deliveryMandi: currentVeh.destinationMandi,
        pickupTime: bundledLoads[0].pickupTimeWindow || '06:00 PM',
        expectedDeliveryTime: '08:30 PM (Peak Mandi Auction)',
        costBreakdown: {
          totalPrice,
          farmerShare: totalPrice,
          ratePerKg,
          loadingFee: 0,
          unloadingFee: Math.round(accumulatedWeight * 0.1),
          tollFeeIncluded: true,
          dieselSurcharge: 0,
        },
        responsibilities: {
          loadingBy: 'farmer',
          unloadingBy: 'mandi_agent',
          graceWaitingTimeMinutes: 45,
          delayPenaltyPerHr: 120,
        },
        englishContractText: `Voice Load Mini-Contract #${contractNo}: ${farmerNames} with Transporter ${currentVeh.ownerName} (${currentVeh.vehicleNumber}). Total ${accumulatedWeight} kg (${produceSummary}) from ${originVillages.join(', ')} to ${currentVeh.destinationMandi}. Total Fare: ₹${totalPrice.toLocaleString('en-IN')} (₹${ratePerKg}/kg). Loading: Farmer, Unloading: Mandi agent. Grace waiting time: 45 min.`,
        englishAudioScript: `Hello, your Rural Voice Load mini-contract number ${contractNo} is ready. Driver ${currentVeh.ownerName} with vehicle ${currentVeh.vehicleNumber} will arrive at ${bundledLoads[0].pickupTimeWindow || 'six PM'} in your village. Total load is ${accumulatedWeight} kilograms. Total fare is ${totalPrice} rupees. To accept this contract, press 1 on your phone keypad.`,
        isConfirmedByFarmer: false,
        isConfirmedByTransporter: false,
        confirmationOtp: String(Math.floor(1000 + Math.random() * 9000)),
      };

      const utilization = Math.round(
        ((currentVeh.totalCapacityKg - (currentVeh.availableCapacityKg - accumulatedWeight)) /
          currentVeh.totalCapacityKg) *
          100
      );

      const emptyKmSaved = currentVeh.isReturnTripBackhaul ? routeKm : Math.round(routeKm * 0.5);

      const newMatch: TripMatch = {
        id: tripId,
        loadRequestIds: bundledLoads.map((b) => b.id),
        farmerIds: bundledLoads.map((b) => b.farmerId),
        vehicleId: currentVeh.id,
        transporterId: currentVeh.ownerId,
        totalLoadKg: accumulatedWeight,
        vehicleCapacityKg: currentVeh.totalCapacityKg,
        capacityUtilizationPct: utilization,
        originVillages,
        destinationMandi: currentVeh.destinationMandi,
        routeDistanceKm: routeKm,
        estimatedHours: Number((routeKm / 35).toFixed(1)),
        status: 'pending_confirmation',
        matchScore: Math.min(99, Math.round(utilization * 0.9 + (currentVeh.isReturnTripBackhaul ? 15 : 5))),
        emptyKmSaved,
        carbonEmissionSavedKg: Number((emptyKmSaved * 0.26).toFixed(1)),
        miniContract,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      matchesCreated.push(newMatch);

      // Update vehicle available capacity
      currentVeh.availableCapacityKg -= accumulatedWeight;
      currentVeh.status = currentVeh.availableCapacityKg <= 100 ? 'full' : 'partially_loaded';
      updatedVehiclesMap.set(currentVeh.id, currentVeh);

      logs.push(
        `✅ Matched ${bundledLoads.length} load(s) (${accumulatedWeight} kg) with ${currentVeh.ownerName} (${currentVeh.vehicleNumber}) heading to ${currentVeh.destinationMandi}. Capacity utilization: ${utilization}%. Backhaul saved: ${emptyKmSaved} km.`
      );
    }
  }

  const remainingUnmatched = loads.filter((l) => l.status === 'pending' && !matchedLoadIds.has(l.id));

  return {
    matchesCreated,
    unmatchedLoads: remainingUnmatched,
    updatedVehicles: Array.from(updatedVehiclesMap.values()),
    summaryLog: logs,
  };
}
