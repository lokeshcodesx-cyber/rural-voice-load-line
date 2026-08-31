import React, { useState, useEffect, useRef } from 'react';
import {
  Phone,
  PhoneCall,
  PhoneOff,
  Mic,
  Volume2,
  VolumeX,
  Radio,
  FileCheck,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Truck,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { playDtmfTone, playRingTone, speakText } from '../../utils/audioUtils';
import { TripMatch } from '../../types';

interface PhoneSimulatorProps {
  onNewLoadAnnounced: (loadData: any) => void;
  onNewVehicleAnnounced: (vehicleData: any) => void;
  onMatchConfirmed: (tripId: string) => void;
  onDisputeReported: (disputeData: any) => void;
  activeMatches: TripMatch[];
  onOpenContractModal: (contract: any) => void;
}

type CallState =
  | 'idle'
  | 'ringing'
  | 'connected'
  | 'lang_select'
  | 'main_menu'
  | 'farmer_produce'
  | 'farmer_qty'
  | 'farmer_mandi'
  | 'farmer_confirm'
  | 'farmer_success'
  | 'driver_vehicle_type'
  | 'driver_capacity'
  | 'driver_route'
  | 'driver_confirm'
  | 'driver_success'
  | 'match_offer_review'
  | 'dispute_recording'
  | 'dispute_success';

export const PhoneSimulator: React.FC<PhoneSimulatorProps> = ({
  onNewLoadAnnounced,
  onNewVehicleAnnounced,
  onMatchConfirmed,
  onDisputeReported,
  activeMatches,
  onOpenContractModal,
}) => {
  const [callState, setCallState] = useState<CallState>('idle');
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [callDuration, setCallDuration] = useState(0);
  const [screenText, setScreenText] = useState('கிராமிய சுமை சேவை\nஅழைக்க பச்சைப் பொத்தானை அழுத்தவும்');
  const [screenSubtext, setScreenSubtext] = useState('Hotline: 1800-419-5623');
  const [isSpeakingAudio, setIsSpeakingAudio] = useState(false);

  // Form states during IVR flow
  const [selectedLanguage, setSelectedLanguage] = useState<'ta' | 'en' | 'hi'>('en');
  const [callerName, setCallerName] = useState('Murugan Farmer');
  const [callerPhone, setCallerPhone] = useState('9842178901');
  const [farmerProduce, setFarmerProduce] = useState('Country Tomato');
  const [farmerQty, setFarmerQty] = useState('500');
  const [farmerMandi, setFarmerMandi] = useState('Oddanchatram Vegetable Market');
  const [driverVehType, setDriverVehType] = useState('pickup_bolero');
  const [driverCapacity, setDriverCapacity] = useState('1250');
  const [driverRoute, setDriverRoute] = useState('Oddanchatram to Madurai Backhaul');
  const [selectedMatchForReview, setSelectedMatchForReview] = useState<TripMatch | null>(null);

  const stopRingRef = useRef<(() => void) | null>(null);
  const stopAudioRef = useRef<(() => void) | null>(null);
  const recognitionRef = useRef<any>(null);

  // Call duration timer
  useEffect(() => {
    let interval: any = null;
    if (callState !== 'idle' && callState !== 'ringing') {
      interval = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(interval);
  }, [callState]);

  // Audio prompt voice trigger helper
  const playPromptAudio = (text: string, lang: 'ta' | 'en' | 'hi' = selectedLanguage) => {
    if (!isSpeakerOn) return;
    if (stopAudioRef.current) stopAudioRef.current();

    setIsSpeakingAudio(true);
    stopAudioRef.current = speakText(text, lang, () => {
      setIsSpeakingAudio(false);
    });
  };

  // Handle incoming call simulation for match notification
  const triggerIncomingMatchCall = (match: TripMatch) => {
    setSelectedMatchForReview(match);
    setCallState('ringing');
    setScreenText(`📞 New Voice Load Contract Call!\n${match.miniContract.contractNumber}`);
    setScreenSubtext(`Transporter: ${match.miniContract.transporterName}`);
    if (stopRingRef.current) stopRingRef.current();
    stopRingRef.current = playRingTone();
  };

  // Start outgoing call
  const handleStartCall = () => {
    if (stopRingRef.current) stopRingRef.current();
    setCallState('connected');
    setScreenText('Connecting...\nWelcome to Rural Voice Load Line!');
    setScreenSubtext('1800-419-5623 (Toll-Free)');

    setTimeout(() => {
      setCallState('lang_select');
      setScreenText('Language Selection:\n1: English\n2: Hindi\n3: Regional');
      setScreenSubtext('Press 1, 2, or 3 on Keypad');
      playPromptAudio(
        'Welcome to Rural Voice Load Line. For English, press 1. For Hindi, press 2. For regional language, press 3.',
        'en'
      );
    }, 1200);
  };

  // Hangup call
  const handleHangup = () => {
    if (stopRingRef.current) stopRingRef.current();
    if (stopAudioRef.current) stopAudioRef.current();
    if (recognitionRef.current) recognitionRef.current.stop();
    setCallState('idle');
    setCallDuration(0);
    setIsSpeakingAudio(false);
    setIsRecordingVoice(false);
    setScreenText('Call Disconnected.\nThank you!');
    setScreenSubtext('Hotline: 1800-419-5623');
    setTimeout(() => {
      setScreenText('Rural Voice Load Line\nPress green button to dial');
      setScreenSubtext('Hotline: 1800-419-5623');
    }, 2500);
  };

  // Keypad DTMF Input handler
  const handleKeyPress = (key: string) => {
    playDtmfTone(key);

    if (callState === 'idle') {
      return;
    }

    if (callState === 'ringing') {
      if (key === '1' || key === '#') {
        // Accept incoming call
        if (stopRingRef.current) stopRingRef.current();
        setCallState('match_offer_review');
        if (selectedMatchForReview) {
          const contract = selectedMatchForReview.miniContract;
          setScreenText(
            `Load Contract: ${contract.contractNumber}\n${contract.transporterName} (${contract.vehicleNumber})\nTotal Fare: ₹${contract.costBreakdown.totalPrice}\nAccept: Press 1 | Reject: Press 2`
          );
          setScreenSubtext(`Load: ${contract.totalQuantityKg}kg ➔ ${contract.deliveryMandi}`);
          playPromptAudio(
            contract.englishAudioScript ||
              `Your mini contract is ready with driver ${contract.transporterName}. Total fare is rupees ${contract.costBreakdown.totalPrice}. Press 1 to accept.`,
            'en'
          );
        }
      }
      return;
    }

    if (callState === 'lang_select') {
      if (key === '1') {
        setSelectedLanguage('en');
        goToMainMenu('en');
      } else if (key === '2') {
        setSelectedLanguage('hi');
        goToMainMenu('hi');
      } else if (key === '3') {
        setSelectedLanguage('ta');
        goToMainMenu('en');
      }
      return;
    }

    if (callState === 'main_menu') {
      if (key === '1') {
        // Farmer Load
        setCallState('farmer_produce');
        setScreenText('Select Produce:\n1: Country Tomato\n2: Jasmine Flower\n3: Small Onion\n4: Speak via Voice Mic');
        setScreenSubtext('Press 1, 2, 3, or 4');
        playPromptAudio(
          'What produce are you transporting? Press 1 for Tomato, 2 for Jasmine, 3 for Onion, or 4 to speak by voice.',
          'en'
        );
      } else if (key === '2') {
        // Driver Announce
        setCallState('driver_vehicle_type');
        setScreenText('Select Vehicle Type:\n1: Bolero Pickup (1,250 kg)\n2: Tata Ace Mini (750 kg)\n3: Tempo 407 Truck (2,500 kg)');
        setScreenSubtext('Select vehicle capacity option');
        playPromptAudio(
          'Select your vehicle type. Press 1 for Bolero Pickup, 2 for Tata Ace, 3 for Tempo 407.',
          'en'
        );
      } else if (key === '3') {
        // Check Last Trip Contract
        const latestMatch = activeMatches[0];
        if (latestMatch) {
          setSelectedMatchForReview(latestMatch);
          setCallState('match_offer_review');
          setScreenText(`Latest Contract: ${latestMatch.miniContract.contractNumber}\nStatus: ${latestMatch.status.toUpperCase()}\nFare: ₹${latestMatch.miniContract.costBreakdown.totalPrice}`);
          setScreenSubtext('Press 1 to hear audio summary');
          playPromptAudio(
            latestMatch.miniContract.englishAudioScript ||
              `Your contract status is ${latestMatch.status}. Fare is rupees ${latestMatch.miniContract.costBreakdown.totalPrice}.`,
            'en'
          );
        } else {
          setScreenText('No pending contracts at this time.');
          playPromptAudio('You have no active load contracts at this moment.', 'en');
        }
      } else if (key === '4') {
        // Dispute / Complaint
        setCallState('dispute_recording');
        setScreenText('Dispute & Support Desk:\n1: Vehicle Delay\n2: Fare / Price Issue\n3: Cargo Damage / Help');
        setScreenSubtext('Select issue category');
        playPromptAudio('To report an issue: press 1 for delay, 2 for fare discrepancy, 3 for damage.', 'en');
      }
      return;
    }

    if (callState === 'farmer_produce') {
      if (key === '1') setFarmerProduce('Country Tomato');
      else if (key === '2') setFarmerProduce('Jasmine Flower');
      else if (key === '3') setFarmerProduce('Small Onion');
      else if (key === '4') {
        startVoiceRecognition();
        return;
      }

      setCallState('farmer_qty');
      setScreenText('Load Weight (Kilograms):\n1: 300 kg\n2: 500 kg\n3: 800 kg\n4: 1,200 kg');
      setScreenSubtext('Select load weight');
      playPromptAudio('Select load quantity. Press 1 for 300 kg, 2 for 500 kg, 3 for 800 kg, 4 for 1200 kg.', 'en');
      return;
    }

    if (callState === 'farmer_qty') {
      if (key === '1') setFarmerQty('300');
      else if (key === '2') setFarmerQty('500');
      else if (key === '3') setFarmerQty('800');
      else if (key === '4') setFarmerQty('1200');

      setCallState('farmer_mandi');
      setScreenText('Destination Wholesale Mandi:\n1: Oddanchatram Vegetable Market\n2: Madurai Paravai Central Market\n3: Koyambedu Wholesale Complex\n4: Pollachi Mandi');
      setScreenSubtext('Select destination market');
      playPromptAudio('Select destination market. Press 1 for Oddanchatram, 2 for Madurai Paravai, 3 for Koyambedu, 4 for Pollachi.', 'en');
      return;
    }

    if (callState === 'farmer_mandi') {
      let targetMandi = 'Oddanchatram Vegetable Market';
      if (key === '1') {
        targetMandi = 'Oddanchatram Vegetable Market';
      } else if (key === '2') {
        targetMandi = 'Madurai Paravai Central Market';
      } else if (key === '3') {
        targetMandi = 'Koyambedu Wholesale Complex, Chennai';
      } else if (key === '4') {
        targetMandi = 'Pollachi Coconut & Veg Mandi';
      }
      setFarmerMandi(targetMandi);

      setCallState('farmer_confirm');
      setScreenText(`Load Summary:\nProduce: ${farmerProduce}\nWeight: ${farmerQty} kg\nDestination: ${targetMandi}\nPress 1 to Confirm.`);
      setScreenSubtext('Press 2 to cancel');
      playPromptAudio(`Your load request: ${farmerProduce}, ${farmerQty} kilograms, destination ${targetMandi}. Press 1 to confirm this announcement.`, 'en');
      return;
    }

    if (callState === 'farmer_confirm') {
      if (key === '1') {
        // Finalize load announcement
        const newLoad = {
          farmerName: callerName,
          farmerPhone: callerPhone,
          farmerVillage: 'Alanganallur',
          panchayat: 'Alanganallur South',
          district: 'Madurai',
          produceName: farmerProduce,
          produceNameTamil: farmerProduce,
          quantityKg: Number(farmerQty) || 500,
          destinationMandi: farmerMandi,
          destinationMandiTamil: farmerMandi,
          pickupTimeWindow: 'Today Evening 06:30 PM',
          suggestedPricePerKg: 1.45,
          notes: 'Announced via Voice IVR Feature Phone',
        };
        onNewLoadAnnounced(newLoad);

        setCallState('farmer_success');
        setScreenText('✅ Load Announcement Saved!\nYou will receive an automated call once a driver is matched.\nThank you!');
        setScreenSubtext('SMS & WhatsApp confirmation sent');
        playPromptAudio('Your load request has been registered. You will receive an automated call once a matching backhaul driver is found. Thank you.', 'en');
      } else {
        goToMainMenu(selectedLanguage);
      }
      return;
    }

    if (callState === 'driver_vehicle_type') {
      if (key === '1') {
        setDriverVehType('pickup_bolero');
        setDriverCapacity('1250');
      } else if (key === '2') {
        setDriverVehType('tata_ace');
        setDriverCapacity('750');
      } else if (key === '3') {
        setDriverVehType('tempo_407');
        setDriverCapacity('2500');
      }

      setCallState('driver_route');
      setScreenText('Return Route (Backhaul):\n1: Alanganallur ➔ Oddanchatram\n2: Nilakottai ➔ Madurai Paravai\n3: Theni ➔ Chennai Koyambedu');
      setScreenSubtext('Select return route');
      playPromptAudio('Select your return trip route. Press 1 for Oddanchatram, 2 for Madurai, 3 for Chennai.', 'en');
      return;
    }

    if (callState === 'driver_route') {
      let dest = 'Oddanchatram Vegetable Market';
      if (key === '1') dest = 'Oddanchatram Vegetable Market';
      else if (key === '2') dest = 'Madurai Paravai Central Market';
      else if (key === '3') dest = 'Koyambedu Wholesale Complex, Chennai';

      setDriverRoute(dest);
      setCallState('driver_confirm');
      setScreenText(`Vehicle Announcement:\nType: ${driverVehType}\nCapacity: ${driverCapacity} kg\nDestination: ${dest}\nPress 1 to Confirm.`);
      setScreenSubtext('Press 2 to cancel');
      playPromptAudio(`Your vehicle ${driverVehType}, capacity ${driverCapacity} kilograms, route to ${dest}. Press 1 to confirm.`, 'en');
      return;
    }

    if (callState === 'driver_confirm') {
      if (key === '1') {
        const newVehicle = {
          ownerName: 'Senthil Velan Driver',
          ownerPhone: '9843398765',
          vehicleNumber: `TN-57-Z-${Math.floor(1000 + Math.random() * 9000)}`,
          type: driverVehType,
          totalCapacityKg: Number(driverCapacity) || 1250,
          currentLocation: 'Alanganallur Highway',
          destinationMandi: driverRoute,
          departureTimeWindow: 'Today Evening 07:00 PM',
          isReturnTripBackhaul: true,
          baseRatePerKm: 18,
        };
        onNewVehicleAnnounced(newVehicle);

        setCallState('driver_success');
        setScreenText('✅ Vehicle Availability Registered!\nSMS & voice call will notify you when farmer loads are bundled.\nSuccess!');
        setScreenSubtext('Vehicle registered successfully');
        playPromptAudio('Your vehicle availability has been registered. We will call you as soon as farmer loads are bundled on your route. Thank you.', 'en');
      } else {
        goToMainMenu(selectedLanguage);
      }
      return;
    }

    if (callState === 'match_offer_review') {
      if (key === '1') {
        if (selectedMatchForReview) {
          onMatchConfirmed(selectedMatchForReview.id);
          setScreenText(`🎉 Contract Confirmed!\nContract No: ${selectedMatchForReview.miniContract.contractNumber}\nAgreed Fare: ₹${selectedMatchForReview.miniContract.costBreakdown.totalPrice}\nSMS & WhatsApp Sent.`);
          setScreenSubtext('Confirmed for Farmer & Transporter');
          playPromptAudio('Your mini-contract is confirmed. Driver contact details and pickup schedule have been dispatched to your mobile. Thank you.', 'en');
        }
      } else if (key === '2') {
        setScreenText('Contract Offer Declined.');
        playPromptAudio('Contract offer declined.', 'en');
        setTimeout(() => goToMainMenu(selectedLanguage), 2000);
      }
      return;
    }

    if (callState === 'dispute_recording') {
      let issueType = 'delay_in_pickup';
      let issueDesc = 'Vehicle delay reported in pickup.';
      if (key === '1') {
        issueType = 'delay_in_pickup';
        issueDesc = 'Vehicle did not arrive at scheduled window. Waiting for over 1 hour.';
      } else if (key === '2') {
        issueType = 'price_disagreement';
        issueDesc = 'Extra fare demanded above agreed mini-contract price.';
      } else if (key === '3') {
        issueType = 'cargo_damage';
        issueDesc = 'Produce damaged during transit or unloading issue.';
      }

      onDisputeReported({
        createdByUserName: callerName,
        createdByUserRole: 'farmer',
        createdByPhone: callerPhone,
        issueType,
        descriptionText: issueDesc,
        disputedAmount: 150,
      });

      setCallState('dispute_success');
      setScreenText('⚠️ Dispute Ticket Logged!\nThe Village Coordinator will contact both parties shortly.\nThank you.');
      setScreenSubtext('Dispute Ticket Logged #DISP-99');
      playPromptAudio('Your dispute ticket has been registered. The Village Coordinator will call you shortly to mediate. Thank you.', 'en');
      return;
    }
  };

  const goToMainMenu = (lang: 'ta' | 'en' | 'hi') => {
    setCallState('main_menu');
    setScreenText('Main Menu:\n1: Farmer Load Request\n2: Transporter Availability\n3: Check Last Contract\n4: Dispute / Help');
    setScreenSubtext('Press 1, 2, 3 or 4');
    playPromptAudio(
      'Press 1 for Farmer Load Request, Press 2 for Transporter Availability, Press 3 for last contract status, Press 4 for Dispute assistance.',
      'en'
    );
  };

  // Browser Web Speech Recognition
  const startVoiceRecognition = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported in this browser. Please use keypad numbers or voice sample buttons below.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = false;

      setIsRecordingVoice(true);
      setScreenText('🎙️ Recording your voice...\n"Speak: 40 crates of tomato to Oddanchatram"');
      setScreenSubtext('Recording audio...');

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setVoiceTranscript(transcript);
        setIsRecordingVoice(false);
        setScreenText(`Detected Voice Transcript:\n"${transcript}"\nProcessing with AI...`);
        
        // Auto parse via AI backend
        fetch('/api/gemini/parse-voice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transcript, language: 'en' }),
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.parsed) {
              setFarmerProduce(data.parsed.produceName);
              setFarmerQty(String(data.parsed.quantityKg));
              setFarmerMandi(data.parsed.destinationMandi);
              setCallState('farmer_confirm');
              setScreenText(`Parsed Voice Load:\nProduce: ${data.parsed.produceName} (${data.parsed.quantityKg} kg)\n➔ ${data.parsed.destinationMandi}\nPress 1 to Confirm`);
              setScreenSubtext('Press 2 to cancel');
              playPromptAudio(`Extracted load: ${data.parsed.produceName}, ${data.parsed.quantityKg} kilograms to ${data.parsed.destinationMandi}. Press 1 to confirm.`, 'en');
            }
          })
          .catch((err) => {
            console.error(err);
            setCallState('farmer_confirm');
          });
      };

      recognition.onerror = () => {
        setIsRecordingVoice(false);
        setScreenText('Voice capture failed. Please use keypad numbers.');
      };

      recognition.onend = () => {
        setIsRecordingVoice(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      setIsRecordingVoice(false);
    }
  };

  // Quick English Voice Samples for easy 1-click testing
  const handleQuickVoiceSample = (sampleText: string) => {
    if (callState === 'idle') {
      handleStartCall();
    }
    setVoiceTranscript(sampleText);
    setScreenText(`🎤 Voice Request Received:\n"${sampleText}"\nAI Engine Processing...`);
    setIsRecordingVoice(true);

    fetch('/api/gemini/parse-voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript: sampleText, language: 'en' }),
    })
      .then((res) => res.json())
      .then((data) => {
        setIsRecordingVoice(false);
        if (data.parsed) {
          setFarmerProduce(data.parsed.produceName);
          setFarmerQty(String(data.parsed.quantityKg));
          setFarmerMandi(data.parsed.destinationMandi);
          setCallState('farmer_confirm');
          setScreenText(`AI Parsed Load:\nProduce: ${data.parsed.produceName}\nWeight: ${data.parsed.quantityKg} kg\nDestination: ${data.parsed.destinationMandi}\nPress 1 to Confirm`);
          setScreenSubtext('Press 2 to cancel');
          playPromptAudio(`AI recognized your request: ${data.parsed.produceName}, ${data.parsed.quantityKg} kg to ${data.parsed.destinationMandi}. Press 1 to register.`, 'en');
        }
      })
      .catch((err) => {
        setIsRecordingVoice(false);
        console.error(err);
      });
  };

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="flex flex-col lg:flex-row gap-5 items-center lg:items-start justify-center max-w-5xl mx-auto py-2 font-sans">
      {/* 2G Feature Phone Hardware Chassis (High Density Terminal Style) */}
      <div className="relative w-80 sm:w-84 bg-[#11141B] rounded-[32px] p-4 shadow-2xl border-2 border-[#1E293B] ring-1 ring-white/5 flex flex-col items-center">
        {/* Top Speaker Grille */}
        <div className="flex items-center gap-1.5 mb-2.5">
          <div className="w-8 h-1 bg-[#1E293B] rounded-full"></div>
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
        </div>

        {/* Brand Stamp */}
        <div className="text-[10px] font-mono font-bold tracking-widest text-slate-400 uppercase mb-2 flex items-center gap-1">
          <Radio className="w-2.5 h-2.5 text-emerald-400" /> BHARAT VOICE LOAD • 2G IVR
        </div>

        {/* Retro Backlit LCD Display */}
        <div className="w-full bg-[#051A14] border-2 border-[#0A3D2C] rounded-xl p-3 mb-3 shadow-inner relative overflow-hidden font-mono min-h-[160px] flex flex-col justify-between">
          {/* LCD scanlines effect */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] pointer-events-none opacity-30"></div>

          {/* Status bar */}
          <div className="flex justify-between items-center text-[9px] text-emerald-400 font-bold border-b border-emerald-900/60 pb-1 z-10">
            <span className="flex items-center gap-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              2G BSNL • VOLTE
            </span>
            <span>{callState !== 'idle' ? `⏱ ${formatTimer(callDuration)}` : 'READY'}</span>
          </div>

          {/* Main LCD screen content */}
          <div className="my-auto py-1.5 z-10">
            <pre className="text-emerald-300 font-mono text-[11px] sm:text-xs font-semibold whitespace-pre-wrap leading-snug">
              {screenText}
            </pre>
          </div>

          {/* Subtext and audio waveform */}
          <div className="flex justify-between items-center text-[9px] text-emerald-500/90 border-t border-emerald-900/60 pt-1 z-10">
            <span className="truncate max-w-[160px] font-mono">{screenSubtext}</span>
            {isSpeakingAudio && (
              <span className="flex items-center gap-0.5 text-emerald-300 animate-pulse font-mono">
                <span className="h-2 w-0.5 bg-emerald-400 animate-bounce"></span>
                <span className="h-3 w-0.5 bg-emerald-400 animate-bounce delay-75"></span>
                <span className="h-1.5 w-0.5 bg-emerald-400 animate-bounce delay-150"></span>
                <span className="text-[8px] ml-1">VOICE ON</span>
              </span>
            )}
          </div>
        </div>

        {/* Action Controls: Call, Hangup, Speaker, Mic */}
        <div className="grid grid-cols-4 gap-1.5 w-full mb-3 px-0.5 font-mono">
          {/* Call / Accept Button */}
          <button
            id="phone-btn-call"
            onClick={callState === 'idle' ? handleStartCall : () => handleKeyPress('1')}
            className="flex flex-col items-center justify-center h-10 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white rounded-lg shadow transition-all border-b-2 border-emerald-800"
            title="Call Hotline / Accept"
          >
            <PhoneCall className="w-4 h-4" />
            <span className="text-[8px] font-bold mt-0.5">DIAL</span>
          </button>

          {/* End Call / Hangup Button */}
          <button
            id="phone-btn-hangup"
            onClick={handleHangup}
            className="flex flex-col items-center justify-center h-10 bg-rose-600 hover:bg-rose-500 active:scale-95 text-white rounded-lg shadow transition-all border-b-2 border-rose-800"
            title="Hangup"
          >
            <PhoneOff className="w-4 h-4" />
            <span className="text-[8px] font-bold mt-0.5">END</span>
          </button>

          {/* Speakerphone Toggle */}
          <button
            id="phone-btn-speaker"
            onClick={() => setIsSpeakerOn(!isSpeakerOn)}
            className={`flex flex-col items-center justify-center h-10 rounded-lg active:scale-95 transition-all border-b-2 ${
              isSpeakerOn
                ? 'bg-amber-600 hover:bg-amber-500 text-white border-amber-800'
                : 'bg-[#161B26] text-slate-300 border-[#1E293B]'
            }`}
            title="Toggle Speaker / TTS"
          >
            {isSpeakerOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="text-[8px] font-bold mt-0.5">{isSpeakerOn ? 'SPK ON' : 'MUTE'}</span>
          </button>

          {/* Voice Input Mic */}
          <button
            id="phone-btn-mic"
            onClick={startVoiceRecognition}
            className={`flex flex-col items-center justify-center h-10 rounded-lg active:scale-95 transition-all border-b-2 ${
              isRecordingVoice
                ? 'bg-red-600 text-white animate-pulse border-red-800'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-800'
            }`}
            title="Speak via Microphone"
          >
            <Mic className="w-4 h-4" />
            <span className="text-[8px] font-bold mt-0.5">{isRecordingVoice ? 'REC...' : 'VOICE'}</span>
          </button>
        </div>

        {/* 3x4 Tactile Keypad */}
        <div className="grid grid-cols-3 gap-1.5 w-full px-0.5 mb-1 font-mono">
          {[
            { key: '1', sub: '.@ / ABC' },
            { key: '2', sub: 'DEF' },
            { key: '3', sub: 'GHI' },
            { key: '4', sub: 'JKL' },
            { key: '5', sub: 'MNO' },
            { key: '6', sub: 'PQR' },
            { key: '7', sub: 'STU' },
            { key: '8', sub: 'VWX' },
            { key: '9', sub: 'YZ' },
            { key: '*', sub: 'VOICE' },
            { key: '0', sub: 'SPACE' },
            { key: '#', sub: 'CONFIRM' },
          ].map((btn) => (
            <button
              key={btn.key}
              id={`keypad-${btn.key}`}
              onClick={() => handleKeyPress(btn.key)}
              className="h-10 bg-[#161B26] hover:bg-[#1E293B] active:bg-[#26334D] active:translate-y-0.5 text-slate-100 rounded-lg shadow-sm border border-[#1E293B] flex flex-col items-center justify-center transition-all group"
            >
              <span className="text-sm font-extrabold text-white group-hover:text-emerald-400">{btn.key}</span>
              <span className="text-[7px] font-medium text-slate-400 -mt-0.5">{btn.sub}</span>
            </button>
          ))}
        </div>

        {/* Bottom Mic hole */}
        <div className="w-1.5 h-1.5 bg-[#1E293B] rounded-full mt-1.5 border border-slate-700"></div>
      </div>

      {/* Voice Prompt Guidance & Quick Simulation Actions */}
      <div className="flex-1 w-full space-y-3 font-sans">
        {/* Hotline Hero Banner */}
        <div className="bg-[#11141B] border border-[#1E293B] rounded-xl p-4 shadow-md">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded text-[10px] font-mono font-bold">
                  VOICE IVR LIVE LINE
                </span>
                <span className="text-[11px] text-slate-400 font-mono">100% Feature Phone Ready</span>
              </div>
              <h2 className="text-base font-bold text-white mt-1">Rural Voice Load Line</h2>
            </div>
            <div className="text-right font-mono">
              <div className="text-[10px] text-slate-400">TOLL-FREE HOTLINE</div>
              <div className="text-base font-bold text-emerald-400">1800-419-5623</div>
            </div>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
            No internet, no smartphone, and no app literacy needed. Farmers and drivers simply call the hotline to speak or key in loads and vehicles.
            Our algorithm auto-matches empty return backhauls and generates legally-clear voice & SMS mini-contracts.
          </p>
        </div>

        {/* Quick Voice Demo Presets (1-Click Voice Announcements) */}
        <div className="bg-[#11141B] border border-[#1E293B] rounded-xl p-4 shadow-md">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5 font-mono">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              1-CLICK VOICE INPUT PRESETS (Simulate Spoken Phone Announcements)
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">Click to test AI parsing</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <button
              id="voice-sample-tomato"
              onClick={() =>
                handleQuickVoiceSample(
                  'Need to transport 40 crates of fresh Country Tomato from Alanganallur to Oddanchatram vegetable mandi this evening'
                )
              }
              className="text-left p-2.5 rounded-lg bg-[#161B26] hover:bg-[#1E293B] border border-[#1E293B] hover:border-emerald-500/50 transition-all group"
            >
              <div className="flex items-center justify-between text-[11px] font-bold text-emerald-400 mb-0.5 font-mono">
                <span>🍅 Country Tomato (600 kg)</span>
                <span className="text-[9px] text-slate-400">Alanganallur ➔ Oddanchatram</span>
              </div>
              <p className="text-[11px] text-slate-300 font-sans italic">
                "Need to transport 40 crates of fresh Country Tomato from Alanganallur to Oddanchatram vegetable mandi this evening"
              </p>
            </button>

            <button
              id="voice-sample-jasmine"
              onClick={() =>
                handleQuickVoiceSample(
                  'Need to send 280 kg of Jasmine flowers from Nilakottai to Madurai Paravai Central Market by 7 PM'
                )
              }
              className="text-left p-2.5 rounded-lg bg-[#161B26] hover:bg-[#1E293B] border border-[#1E293B] hover:border-emerald-500/50 transition-all group"
            >
              <div className="flex items-center justify-between text-[11px] font-bold text-pink-400 mb-0.5 font-mono">
                <span>🌸 Jasmine Flower (280 kg)</span>
                <span className="text-[9px] text-slate-400">Nilakottai ➔ Madurai Paravai</span>
              </div>
              <p className="text-[11px] text-slate-300 font-sans italic">
                "Need to send 280 kg of Jasmine flowers from Nilakottai to Madurai Paravai Central Market by 7 PM"
              </p>
            </button>

            <button
              id="voice-sample-chilli"
              onClick={() =>
                handleQuickVoiceSample(
                  '15 bags of green chillies weighing 450 kg from Usilampatti to Oddanchatram market'
                )
              }
              className="text-left p-2.5 rounded-lg bg-[#161B26] hover:bg-[#1E293B] border border-[#1E293B] hover:border-emerald-500/50 transition-all group"
            >
              <div className="flex items-center justify-between text-[11px] font-bold text-amber-400 mb-0.5 font-mono">
                <span>🌶️ Green Chilli (450 kg)</span>
                <span className="text-[9px] text-slate-400">Usilampatti ➔ Oddanchatram</span>
              </div>
              <p className="text-[11px] text-slate-300 font-sans italic">
                "15 bags of green chillies weighing 450 kg from Usilampatti to Oddanchatram market"
              </p>
            </button>

            <button
              id="voice-sample-coconut"
              onClick={() =>
                handleQuickVoiceSample(
                  '800 tender coconuts weighing 1200 kg from Pollachi to Koyambedu Wholesale Complex Chennai'
                )
              }
              className="text-left p-2.5 rounded-lg bg-[#161B26] hover:bg-[#1E293B] border border-[#1E293B] hover:border-emerald-500/50 transition-all group"
            >
              <div className="flex items-center justify-between text-[11px] font-bold text-cyan-400 mb-0.5 font-mono">
                <span>🥥 Tender Coconut (1,200 kg)</span>
                <span className="text-[9px] text-slate-400">Pollachi ➔ Koyambedu</span>
              </div>
              <p className="text-[11px] text-slate-300 font-sans italic">
                "800 tender coconuts weighing 1200 kg from Pollachi to Koyambedu Wholesale Complex Chennai"
              </p>
            </button>
          </div>
        </div>

        {/* Incoming Match Call Auto-Notification Trigger */}
        {activeMatches.length > 0 && (
          <div className="bg-[#11141B] border border-emerald-500/40 rounded-xl p-3.5 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 border border-emerald-500/30">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white font-mono">ACTIVE MATCH READY FOR AUDIO REVIEW</h4>
                <p className="text-[11px] text-slate-400 font-mono">
                  {activeMatches[0].miniContract.contractNumber} • {activeMatches[0].miniContract.transporterName} ({activeMatches[0].miniContract.vehicleNumber})
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto font-mono">
              <button
                id="btn-trigger-match-call"
                onClick={() => triggerIncomingMatchCall(activeMatches[0])}
                className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[11px] font-bold shadow transition-all flex items-center gap-1 active:scale-95"
              >
                <PhoneCall className="w-3 h-3" />
                SIMULATE AUDIO CALL
              </button>
              <button
                id="btn-view-contract-modal"
                onClick={() => onOpenContractModal(activeMatches[0].miniContract)}
                className="px-2.5 py-1.5 bg-[#161B26] hover:bg-[#1E293B] text-slate-200 rounded text-[11px] font-semibold border border-[#1E293B] transition-all flex items-center gap-1"
              >
                <FileCheck className="w-3 h-3" />
                VIEW CONTRACT
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
