
import { GoogleGenAI, Modality } from "@google/genai";
import { VoiceName, AudioGenerationResult } from "../types";
import { decodeBase64, createWavBlob } from "../utils/audioUtils";

const API_KEY = process.env.API_KEY;

export async function generateSpeech(text: string, voice: VoiceName): Promise<AudioGenerationResult> {
  if (!API_KEY) {
    throw new Error("API Key not found. Please ensure process.env.API_KEY is configured.");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Read the following article naturally: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      throw new Error("No audio data received from Gemini API.");
    }

    const pcmData = decodeBase64(base64Audio);
    const wavBlob = createWavBlob(pcmData, 24000);
    const url = URL.createObjectURL(wavBlob);
    
    // Estimate duration: 16-bit PCM = 2 bytes per sample. 24000 samples per sec.
    const duration = pcmData.length / (24000 * 2);

    return {
      blob: wavBlob,
      url,
      duration
    };
  } catch (error) {
    console.error("Gemini TTS Error:", error);
    throw error;
  }
}
