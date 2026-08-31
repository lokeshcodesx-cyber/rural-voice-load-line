import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import {
  SEED_USERS,
  SEED_VEHICLES,
  SEED_LOADS,
  SEED_MATCHED_TRIPS,
  SEED_DISPUTES,
  SEED_MANDIS,
  SEED_ANALYTICS,
} from './src/data/seedData';
import { User, Vehicle, LoadRequest, TripMatch, Dispute, SystemAnalytics } from './src/types';
import { runAutomatedMatching } from './server/matchingEngine';
import {
  parseVoiceTranscriptToLoad,
  generateTamilMiniContractAudioScript,
  mediateDisputeWithAi,
} from './server/geminiService';

dotenv.config();

// In-Memory Data Store (Initialized from seed)
let users: User[] = JSON.parse(JSON.stringify(SEED_USERS));
let vehicles: Vehicle[] = JSON.parse(JSON.stringify(SEED_VEHICLES));
let loads: LoadRequest[] = JSON.parse(JSON.stringify(SEED_LOADS));
let matchedTrips: TripMatch[] = JSON.parse(JSON.stringify(SEED_MATCHED_TRIPS));
let disputes: Dispute[] = JSON.parse(JSON.stringify(SEED_DISPUTES));
let analytics: SystemAnalytics = JSON.parse(JSON.stringify(SEED_ANALYTICS));

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Recalculate runtime stats
  function updateAnalytics() {
    analytics.totalFarmersCount = users.filter((u) => u.role === 'farmer').length + 144;
    analytics.totalTransportersCount = users.filter((u) => u.role === 'transporter').length + 49;
    analytics.activeLoadsCount = loads.filter((l) => l.status === 'pending').length;
    analytics.activeDisputesCount = disputes.filter((d) => d.status === 'open' || d.status === 'under_review').length;
    const completedTrips = matchedTrips.filter((t) => t.status === 'completed' || t.status === 'in_transit');
    analytics.totalTripsCompleted = 312 + completedTrips.length;
    analytics.totalProduceAggregatedTonnes = Number(
      (418.5 + matchedTrips.reduce((acc, t) => acc + t.totalLoadKg / 1000, 0)).toFixed(1)
    );
  }

  // --- API Endpoints ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Rural Voice Load Line', timestamp: new Date().toISOString() });
  });

  // Get full state
  app.get('/api/state', (req, res) => {
    updateAnalytics();
    res.json({
      users,
      vehicles,
      loads,
      matchedTrips,
      disputes,
      mandis: SEED_MANDIS,
      analytics,
    });
  });

  // Reset state to initial seed
  app.post('/api/state/reset', (req, res) => {
    users = JSON.parse(JSON.stringify(SEED_USERS));
    vehicles = JSON.parse(JSON.stringify(SEED_VEHICLES));
    loads = JSON.parse(JSON.stringify(SEED_LOADS));
    matchedTrips = JSON.parse(JSON.stringify(SEED_MATCHED_TRIPS));
    disputes = JSON.parse(JSON.stringify(SEED_DISPUTES));
    analytics = JSON.parse(JSON.stringify(SEED_ANALYTICS));
    res.json({ message: 'State successfully reset to seed data' });
  });

  // Create new Load Request (via voice IVR or web)
  app.post('/api/loads', (req, res) => {
    const {
      farmerName,
      farmerPhone,
      farmerVillage,
      panchayat,
      district,
      produceName,
      quantityKg,
      destinationMandi,
      pickupTimeWindow,
      suggestedPricePerKg,
      notes,
    } = req.body;

    const newLoad: LoadRequest = {
      id: `load_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      farmerId: `user_farmer_${Date.now()}`,
      farmerName: farmerName || 'Arumugam Farmer',
      farmerPhone: farmerPhone || '9842100000',
      farmerVillage: farmerVillage || 'Alanganallur',
      panchayat: panchayat || `${farmerVillage || 'Alanganallur'} Panchayat`,
      district: district || 'Madurai',
      produceName: produceName || 'Country Tomato',
      produceNameTamil: produceName || 'Country Tomato',
      quantityKg: Number(quantityKg) || 500,
      destinationMandi: destinationMandi || 'Oddanchatram Vegetable Market',
      destinationMandiTamil: destinationMandi || 'Oddanchatram Vegetable Market',
      targetDate: 'Today',
      pickupTimeWindow: pickupTimeWindow || '06:00 PM - 07:30 PM',
      suggestedPricePerKg: suggestedPricePerKg ? Number(suggestedPricePerKg) : 1.5,
      totalEstimatedValue: Number(quantityKg || 500) * 25,
      notes: notes || 'Announced via Voice IVR Hotline',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    loads.unshift(newLoad);
    updateAnalytics();
    res.status(201).json({ success: true, load: newLoad });
  });

  // Create new Vehicle Announcement / Backhaul
  app.post('/api/vehicles', (req, res) => {
    const {
      ownerName,
      ownerPhone,
      vehicleNumber,
      type,
      totalCapacityKg,
      currentLocation,
      destinationMandi,
      departureTimeWindow,
      isReturnTripBackhaul,
      baseRatePerKm,
    } = req.body;

    const newVeh: Vehicle = {
      id: `veh_${Date.now()}`,
      ownerId: `user_driver_${Date.now()}`,
      ownerName: ownerName || 'Periyasamy Driver',
      ownerPhone: ownerPhone || '9843300000',
      vehicleNumber: vehicleNumber || `TN-57-Z-${Math.floor(1000 + Math.random() * 9000)}`,
      type: type || 'pickup_bolero',
      typeName:
        type === 'tata_ace'
          ? 'Tata Ace Mini (750 kg)'
          : type === 'tempo_407'
          ? 'Tempo 407 Truck (2,500 kg)'
          : 'Bolero Pickup (1,250 kg)',
      typeNameTamil:
        type === 'tata_ace'
          ? 'Tata Ace Mini (750 kg)'
          : type === 'tempo_407'
          ? 'Tempo 407 Truck (2,500 kg)'
          : 'Bolero Pickup (1,250 kg)',
      totalCapacityKg: Number(totalCapacityKg) || 1250,
      availableCapacityKg: Number(totalCapacityKg) || 1250,
      currentLocation: currentLocation || 'Oddanchatram Highway',
      destinationMandi: destinationMandi || 'Madurai Paravai Central Market',
      departureTimeWindow: departureTimeWindow || 'Today Evening (07:00 PM)',
      isReturnTripBackhaul: isReturnTripBackhaul !== undefined ? Boolean(isReturnTripBackhaul) : true,
      baseRatePerKm: baseRatePerKm ? Number(baseRatePerKm) : 18,
      pricePerKgKm: 0.045,
      status: 'available',
    };

    vehicles.unshift(newVeh);
    updateAnalytics();
    res.status(201).json({ success: true, vehicle: newVeh });
  });

  // Run Automated Matching Engine
  app.post('/api/matches/run', (req, res) => {
    const result = runAutomatedMatching(loads, vehicles, users);

    // Update state with newly created matches
    if (result.matchesCreated.length > 0) {
      for (const newMatch of result.matchesCreated) {
        matchedTrips.unshift(newMatch);
        // Mark loads as matched
        for (const loadId of newMatch.loadRequestIds) {
          const l = loads.find((item) => item.id === loadId);
          if (l) {
            l.status = 'matched';
            l.matchedTripId = newMatch.id;
          }
        }
      }
      vehicles = result.updatedVehicles;
    }

    updateAnalytics();
    res.json({
      success: true,
      matchesCount: result.matchesCreated.length,
      matches: result.matchesCreated,
      logs: result.summaryLog,
    });
  });

  // Manual Match / Coordinator Force Pair
  app.post('/api/matches/manual', (req, res) => {
    const { loadId, vehicleId } = req.body;
    const targetLoad = loads.find((l) => l.id === loadId);
    const targetVehicle = vehicles.find((v) => v.id === vehicleId);

    if (!targetLoad || !targetVehicle) {
      return res.status(400).json({ error: 'Invalid load or vehicle ID' });
    }

    const tripId = `trip_manual_${Date.now()}`;
    const contractNo = `VOICE-LOAD-MAN-${Math.floor(1000 + Math.random() * 9000)}`;
    const ratePerKg = 1.45;
    const totalPrice = Math.round(targetLoad.quantityKg * ratePerKg);

    const miniContract = {
      id: `contract_${Date.now()}`,
      tripId,
      contractNumber: contractNo,
      generatedAt: new Date().toISOString(),
      farmerName: targetLoad.farmerName,
      farmerPhone: targetLoad.farmerPhone,
      farmerVillage: targetLoad.farmerVillage,
      transporterName: targetVehicle.ownerName,
      transporterPhone: targetVehicle.ownerPhone,
      vehicleNumber: targetVehicle.vehicleNumber,
      vehicleType: targetVehicle.typeName || targetVehicle.typeNameTamil || 'Pickup Truck',
      produceDetails: targetLoad.produceName,
      totalQuantityKg: targetLoad.quantityKg,
      pickupLocation: targetLoad.farmerVillage,
      deliveryMandi: targetVehicle.destinationMandi,
      pickupTime: targetLoad.pickupTimeWindow,
      expectedDeliveryTime: '08:00 PM',
      costBreakdown: {
        totalPrice,
        farmerShare: totalPrice,
        ratePerKg,
        loadingFee: 0,
        unloadingFee: 60,
        tollFeeIncluded: true,
        dieselSurcharge: 0,
      },
      responsibilities: {
        loadingBy: 'farmer' as const,
        unloadingBy: 'mandi_agent' as const,
        graceWaitingTimeMinutes: 45,
        delayPenaltyPerHr: 100,
      },
      englishContractText: `Coordinator-Matched Mini-Contract: ${targetLoad.farmerName} and ${targetVehicle.ownerName} (${targetVehicle.vehicleNumber}). ${targetLoad.quantityKg}kg from ${targetLoad.farmerVillage} to ${targetVehicle.destinationMandi}. Fare: ₹${totalPrice}.`,
      englishAudioScript: `Hello ${targetLoad.farmerName}. Your rural voice load contract has been confirmed by the coordinator. Driver ${targetVehicle.ownerName} (${targetVehicle.vehicleNumber}) will pickup your load this evening. Total fare is Rs ${totalPrice}. Press 1 on your phone to re-confirm.`,
      isConfirmedByFarmer: true,
      isConfirmedByTransporter: true,
      confirmationOtp: String(Math.floor(1000 + Math.random() * 9000)),
    };

    const newMatch: TripMatch = {
      id: tripId,
      loadRequestIds: [targetLoad.id],
      farmerIds: [targetLoad.farmerId],
      vehicleId: targetVehicle.id,
      transporterId: targetVehicle.ownerId,
      totalLoadKg: targetLoad.quantityKg,
      vehicleCapacityKg: targetVehicle.totalCapacityKg,
      capacityUtilizationPct: Math.round((targetLoad.quantityKg / targetVehicle.totalCapacityKg) * 100),
      originVillages: [targetLoad.farmerVillage],
      destinationMandi: targetVehicle.destinationMandi,
      routeDistanceKm: 62,
      estimatedHours: 2.0,
      status: 'confirmed',
      matchScore: 92,
      emptyKmSaved: targetVehicle.isReturnTripBackhaul ? 62 : 30,
      carbonEmissionSavedKg: 12.5,
      miniContract,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    targetLoad.status = 'matched';
    targetLoad.matchedTripId = tripId;
    targetVehicle.availableCapacityKg = Math.max(0, targetVehicle.availableCapacityKg - targetLoad.quantityKg);
    targetVehicle.status = targetVehicle.availableCapacityKg <= 100 ? 'full' : 'partially_loaded';

    matchedTrips.unshift(newMatch);
    updateAnalytics();
    res.status(201).json({ success: true, match: newMatch });
  });

  // Confirm Mini-Contract (Farmer / Transporter IVR Press 1)
  app.post('/api/matches/:id/confirm', (req, res) => {
    const { id } = req.params;
    const { confirmedBy } = req.body; // 'farmer' | 'transporter'
    const trip = matchedTrips.find((t) => t.id === id);

    if (!trip) {
      return res.status(404).json({ error: 'Trip match not found' });
    }

    if (confirmedBy === 'farmer') {
      trip.miniContract.isConfirmedByFarmer = true;
      trip.miniContract.farmerConfirmationTime = new Date().toISOString();
    } else if (confirmedBy === 'transporter') {
      trip.miniContract.isConfirmedByTransporter = true;
      trip.miniContract.transporterConfirmationTime = new Date().toISOString();
    } else {
      trip.miniContract.isConfirmedByFarmer = true;
      trip.miniContract.isConfirmedByTransporter = true;
      trip.miniContract.farmerConfirmationTime = new Date().toISOString();
      trip.miniContract.transporterConfirmationTime = new Date().toISOString();
    }

    if (trip.miniContract.isConfirmedByFarmer && trip.miniContract.isConfirmedByTransporter) {
      trip.status = 'confirmed';
    }

    trip.updatedAt = new Date().toISOString();
    updateAnalytics();
    res.json({ success: true, trip });
  });

  // Update Trip Status (in_transit, delivered, completed)
  app.post('/api/matches/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const trip = matchedTrips.find((t) => t.id === id);

    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    trip.status = status;
    trip.updatedAt = new Date().toISOString();

    if (status === 'completed') {
      for (const loadId of trip.loadRequestIds) {
        const l = loads.find((item) => item.id === loadId);
        if (l) l.status = 'completed';
      }
    }

    updateAnalytics();
    res.json({ success: true, trip });
  });

  // Create Dispute (IVR Press 4 or Web)
  app.post('/api/disputes', (req, res) => {
    const { tripId, createdByUserName, createdByUserRole, createdByPhone, issueType, descriptionText, disputedAmount } =
      req.body;

    const trip = matchedTrips.find((t) => t.id === tripId) || matchedTrips[0];

    const newDispute: Dispute = {
      id: `disp_${Date.now()}`,
      tripId: trip ? trip.id : 'general_inquiry',
      contractNumber: trip?.miniContract?.contractNumber || 'VOICE-LOAD-GEN',
      createdByUserId: `user_${Date.now()}`,
      createdByUserName: createdByUserName || 'Farmer Customer',
      createdByUserRole: createdByUserRole || 'farmer',
      createdByPhone: createdByPhone || '9842100000',
      issueType: issueType || 'delay_in_pickup',
      issueTitleTamil:
        issueType === 'delay_in_pickup'
          ? 'Delay in vehicle arrival'
          : issueType === 'price_disagreement'
          ? 'Extra fare demanded'
          : issueType === 'cargo_damage'
          ? 'Produce damaged in transit'
          : 'Service Dispute',
      issueTitleEnglish:
        issueType === 'delay_in_pickup'
          ? 'Delay in vehicle arrival'
          : issueType === 'price_disagreement'
          ? 'Extra fare demanded'
          : issueType === 'cargo_damage'
          ? 'Produce damaged in transit'
          : 'Service Dispute',
      descriptionText: descriptionText || 'Reported via IVR Option 4',
      disputedAmount: disputedAmount ? Number(disputedAmount) : 100,
      status: 'open',
      createdAt: new Date().toISOString(),
    };

    if (trip) {
      trip.status = 'disputed';
    }

    disputes.unshift(newDispute);
    updateAnalytics();
    res.status(201).json({ success: true, dispute: newDispute });
  });

  // Resolve Dispute
  app.post('/api/disputes/:id/resolve', (req, res) => {
    const { id } = req.params;
    const { resolutionNotes, settledAmount, resolvedByVolunteerName } = req.body;
    const dispute = disputes.find((d) => d.id === id);

    if (!dispute) {
      return res.status(404).json({ error: 'Dispute not found' });
    }

    dispute.status = 'resolved';
    dispute.resolutionNotes = resolutionNotes || 'Resolved amicably by Coordinator after phone mediation.';
    dispute.settledAmount = settledAmount !== undefined ? Number(settledAmount) : dispute.disputedAmount;
    dispute.resolvedByVolunteerName = resolvedByVolunteerName || 'Anbarasu Coordinator';
    dispute.resolvedAt = new Date().toISOString();

    const trip = matchedTrips.find((t) => t.id === dispute.tripId);
    if (trip && trip.status === 'disputed') {
      trip.status = 'completed';
    }

    updateAnalytics();
    res.json({ success: true, dispute });
  });

  // Gemini AI Endpoints
  app.post('/api/gemini/parse-voice', async (req, res) => {
    const { transcript, language } = req.body;
    try {
      const parsed = await parseVoiceTranscriptToLoad(transcript || '', language || 'ta');
      res.json({ success: true, parsed });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/gemini/generate-contract-audio', async (req, res) => {
    try {
      const result = await generateTamilMiniContractAudioScript(req.body);
      res.json({ success: true, ...result });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/gemini/ai-dispute-mediator', async (req, res) => {
    try {
      const result = await mediateDisputeWithAi(req.body);
      res.json({ success: true, ...result });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Vite Middleware (Development vs Production)
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Tamil Voice Load Line server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
