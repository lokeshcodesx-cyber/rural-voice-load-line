import { GoogleGenAI } from '@google/genai';

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

export interface VoiceParsedLoad {
  produceName: string;
  produceNameTamil?: string;
  quantityKg: number;
  pickupVillage: string;
  destinationMandi: string;
  destinationMandiTamil?: string;
  preferredTiming: string;
  notes: string;
}

export async function parseVoiceTranscriptToLoad(
  transcript: string,
  userLanguage: string = 'en'
): Promise<VoiceParsedLoad> {
  const ai = getAiClient();
  if (!ai) {
    // Fallback heuristic if API key is missing
    return {
      produceName: 'Country Tomato',
      produceNameTamil: 'Country Tomato',
      quantityKg: 500,
      pickupVillage: 'Alanganallur',
      destinationMandi: 'Oddanchatram Vegetable Market',
      destinationMandiTamil: 'Oddanchatram Vegetable Market',
      preferredTiming: 'Today Evening (06:00 PM)',
      notes: transcript || 'Recorded via Voice IVR hotline',
    };
  }

  try {
    const prompt = `You are the AI Voice Logistics Engine for "Rural Voice Load Line", an IVR hotline for rural farmers in agricultural clusters.
A farmer has spoken or keyed in their produce transport request.
Transcript/Voice Input: "${transcript}"

Extract the structured logistics data in JSON format:
{
  "produceName": "English name (e.g. Tomato, Onion, Jasmine Flower, Banana, Green Chilli, Coconut)",
  "quantityKg": number (approximate quantity in Kilograms),
  "pickupVillage": "Name of village or district",
  "destinationMandi": "Mandi or wholesale market name in English (e.g. Oddanchatram Vegetable Market, Madurai Paravai Central Market, Koyambedu Wholesale Complex, Pollachi Mandi, Salem Shevapet)",
  "preferredTiming": "Timing window (e.g. Today Evening 6 PM, Tomorrow Early Morning 4 AM)",
  "notes": "Any special packaging or perishability notes (e.g. 25 crates, roadside pickup)"
}

Respond ONLY with valid JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const text = response.text || '{}';
    const parsed = JSON.parse(text);
    return {
      produceName: parsed.produceName || 'Agricultural Produce',
      produceNameTamil: parsed.produceName || 'Agricultural Produce',
      quantityKg: Number(parsed.quantityKg) || 500,
      pickupVillage: parsed.pickupVillage || 'Alanganallur',
      destinationMandi: parsed.destinationMandi || 'Oddanchatram Vegetable Market',
      destinationMandiTamil: parsed.destinationMandi || 'Oddanchatram Vegetable Market',
      preferredTiming: parsed.preferredTiming || 'Today Evening (06:00 PM)',
      notes: parsed.notes || transcript,
    };
  } catch (error) {
    console.error('Error in parseVoiceTranscriptToLoad:', error);
    return {
      produceName: 'Tomato & Vegetables',
      produceNameTamil: 'Tomato & Vegetables',
      quantityKg: 600,
      pickupVillage: 'Alanganallur',
      destinationMandi: 'Oddanchatram Vegetable Market',
      destinationMandiTamil: 'Oddanchatram Vegetable Market',
      preferredTiming: 'Today 06:00 PM',
      notes: transcript,
    };
  }
}

export async function generateTamilMiniContractAudioScript(contractData: {
  farmerName: string;
  transporterName: string;
  vehicleNumber: string;
  vehicleType: string;
  produce: string;
  quantityKg: number;
  pickup: string;
  destination: string;
  totalPrice: number;
  ratePerKg: number;
  pickupTime: string;
}): Promise<{ tamilScript: string; englishScript: string; voiceNoteSummary: string }> {
  const ai = getAiClient();
  if (!ai) {
    return {
      tamilScript: `Hello ${contractData.farmerName}. Your rural voice load mini-contract is ready. Driver ${contractData.transporterName} with ${contractData.vehicleType} (${contractData.vehicleNumber}) will transport your ${contractData.quantityKg} kg ${contractData.produce} from ${contractData.pickup} to ${contractData.destination}. Agreed total fare is Rs ${contractData.totalPrice} at Rs ${contractData.ratePerKg} per kg. Loading is farmer responsibility. Press 1 to accept.`,
      englishScript: `Rural Voice Load Contract: Farmer ${contractData.farmerName} and Driver ${contractData.transporterName} (${contractData.vehicleNumber}). ${contractData.quantityKg} kg ${contractData.produce} from ${contractData.pickup} to ${contractData.destination}. Agreed fare: Rs ${contractData.totalPrice}. Press 1 to accept.`,
      voiceNoteSummary: `✅ Voice Load Confirmation: ${contractData.farmerName} - ${contractData.quantityKg} kg ${contractData.produce} ➔ ${contractData.destination} via ${contractData.transporterName} (${contractData.vehicleNumber}). Fare: ₹${contractData.totalPrice}`,
    };
  }

  try {
    const prompt = `You are a logistics and communications expert for rural agricultural supply chains.
Generate a standardized, extremely clear, trust-building audio mini-contract script in English for a voice IVR phone call and WhatsApp message.
Farmers and drivers listen to this over a 2G feature phone speaker or smartphone.

Contract Details:
- Farmer: ${contractData.farmerName}
- Transporter: ${contractData.transporterName}
- Vehicle: ${contractData.vehicleType} (${contractData.vehicleNumber})
- Produce: ${contractData.produce} (${contractData.quantityKg} kg)
- Pickup Location: ${contractData.pickup} at ${contractData.pickupTime}
- Destination Mandi: ${contractData.destination}
- Total Price: ₹${contractData.totalPrice} (Rate: ₹${contractData.ratePerKg} per kg)
- Responsibilities: Loading by Farmer, Unloading at Mandi, 45 min waiting grace time.

Return a JSON object:
{
  "tamilScript": "Clear, friendly spoken English script formatted for speech synthesis, unambiguous and polite",
  "englishScript": "Concise English contract wording",
  "voiceNoteSummary": "Short English WhatsApp text summary with clear emoji bullet points"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.3,
      },
    });

    const text = response.text || '{}';
    return JSON.parse(text);
  } catch (error) {
    console.error('Error generating audio script:', error);
    return {
      tamilScript: `Hello ${contractData.farmerName}. Your transport contract is confirmed with driver ${contractData.transporterName} (${contractData.vehicleNumber}) for ${contractData.quantityKg} kg to ${contractData.destination}. Total fare is Rs ${contractData.totalPrice}. Press 1 to confirm.`,
      englishScript: `Contract: ${contractData.farmerName} with ${contractData.transporterName}. ${contractData.quantityKg}kg to ${contractData.destination} for Rs ${contractData.totalPrice}.`,
      voiceNoteSummary: `Trip Contract: ₹${contractData.totalPrice} | ${contractData.quantityKg} kg ➔ ${contractData.destination}`,
    };
  }
}

export async function mediateDisputeWithAi(disputeContext: {
  contractNumber: string;
  farmerName: string;
  transporterName: string;
  produce: string;
  agreedPrice: number;
  issueType: string;
  description: string;
  disputedAmount?: number;
}): Promise<{
  recommendedResolution: string;
  recommendedResolutionTamil: string;
  recommendedAdjustmentInr: number;
  reasoning: string;
}> {
  const ai = getAiClient();
  if (!ai) {
    return {
      recommendedResolution: 'Standard compromise: Allow a ₹100 goodwill adjustment to cover delay compensation, splitting the variance equally between farmer and transporter.',
      recommendedResolutionTamil: 'Standard compromise: Allow a ₹100 goodwill adjustment to cover delay compensation, splitting the variance equally between farmer and transporter.',
      recommendedAdjustmentInr: 100,
      reasoning: 'Based on customary agricultural logistics norms, delays under 90 minutes are compensated with a minor waiting adjustment to preserve ongoing trust.',
    };
  }

  try {
    const prompt = `You are a trusted neutral Agricultural Logistics Arbitrator for rural wholesale markets.
A dispute has arisen between a farmer and a transporter over a completed or delayed trip.

Trip Context:
- Contract #${disputeContext.contractNumber}
- Farmer: ${disputeContext.farmerName}
- Transporter: ${disputeContext.transporterName}
- Produce: ${disputeContext.produce}
- Agreed Price: ₹${disputeContext.agreedPrice}
- Issue Category: ${disputeContext.issueType}
- Description: "${disputeContext.description}"
- Disputed Claim Amount: ₹${disputeContext.disputedAmount || 150}

Recommend a fair, equitable resolution in English for the Coordinator to implement.
Return JSON:
{
  "recommendedResolution": "Actionable English resolution steps",
  "recommendedResolutionTamil": "Actionable English resolution steps in respectful mediator tone",
  "recommendedAdjustmentInr": number (suggested final financial adjustment/compensation),
  "reasoning": "Brief justification referencing fair contract terms and mandi conventions"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.3,
      },
    });

    const text = response.text || '{}';
    return JSON.parse(text);
  } catch (error) {
    console.error('Error mediating dispute:', error);
    return {
      recommendedResolution: 'Suggest mutual compromise of ₹100 adjustment to settle promptly.',
      recommendedResolutionTamil: 'Suggest mutual compromise of ₹100 adjustment to settle promptly.',
      recommendedAdjustmentInr: 100,
      reasoning: 'Equitable standard arbitration settlement.',
    };
  }
}

