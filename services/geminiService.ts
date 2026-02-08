import { GoogleGenAI, Modality } from "@google/genai";
import { TAGS, SAMPLE_RATE } from "../constants";
import { pcmToWav, base64ToBytes } from "../utils/audioUtils";
import { VoiceOption, Style, Accent } from "../types";

export const generateSpeech = async (
  text: string,
  voice: VoiceOption,
  style: Style,
  accent: Accent,
  speed: number,
  pitch: number
): Promise<{ blob: Blob; text: string }> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY is missing from environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Pre-process text to replace tags with instructions
  let processedText = text;
  TAGS.forEach(t => {
    // Replace all occurrences
    processedText = processedText.split(t.tag).join(t.replacement);
  });

  // Construct a prompt that guides the model on style, accent, etc.
  // Note: Since we are using the TTS model, we combine the instructions into the prompt text
  // but rely on the `voiceConfig` for the base timbre.
  
  // Mapping pitch/speed numerical values to natural language descriptions for the prompt
  // Pitch: -10 (Very Deep) to 10 (Very High)
  let pitchDesc = "normal";
  if (pitch < -5) pitchDesc = "muy grave";
  else if (pitch < -2) pitchDesc = "grave";
  else if (pitch > 5) pitchDesc = "muy agudo";
  else if (pitch > 2) pitchDesc = "agudo";

  // Speed: 0.5 (Very Slow) to 2.0 (Very Fast)
  let speedDesc = "normal";
  if (speed < 0.8) speedDesc = "lenta";
  else if (speed < 0.9) speedDesc = "pausada";
  else if (speed > 1.5) speedDesc = "muy rápida";
  else if (speed > 1.1) speedDesc = "rápida";

  // Instruction prompt
  const fullPrompt = `
    Por favor, lee el siguiente texto en español.
    Acento: ${accent}.
    Estilo de voz: ${style}.
    Velocidad de lectura: ${speedDesc}.
    Tono de voz: ${pitchDesc}.
    
    Importante: Interpreta las instrucciones entre paréntesis (como risas, gritos, pausas) de forma natural durante la lectura.

    Texto a leer: "${processedText}"
  `.trim();

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: fullPrompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice.modelName },
          },
        },
      },
    });

    const candidate = response.candidates?.[0];
    const audioPart = candidate?.content?.parts?.find(p => p.inlineData && p.inlineData.mimeType.startsWith('audio'));
    
    if (!audioPart || !audioPart.inlineData || !audioPart.inlineData.data) {
       throw new Error("No se generó audio. Por favor intenta de nuevo.");
    }

    const base64Audio = audioPart.inlineData.data;
    const pcmBytes = base64ToBytes(base64Audio);
    const wavBlob = pcmToWav(pcmBytes, SAMPLE_RATE);

    return { blob: wavBlob, text: processedText };

  } catch (error: any) {
    console.error("Gemini TTS Error:", error);
    throw new Error(error.message || "Error al generar el audio.");
  }
};
