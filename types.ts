export interface VoiceOption {
  id: string;
  name: string;
  gender: 'male' | 'female';
  modelName: string; // The underlying Gemini voice name (Puck, Charon, etc.)
}

export interface HistoryItem {
  id: string;
  text: string;
  timestamp: number;
  audioUrl: string; // Blob URL
  blob: Blob;
  voiceName: string;
  duration?: number;
}

export type Accent = 'España' | 'México' | 'Perú';
export type Style = 'alegre' | 'triste' | 'susurrar' | 'storyteller' | 'natural';
export type TagType = '[pausa]' | '[risa]' | '[grito]' | '[llanto]';

export interface AppState {
  text: string;
  selectedVoiceId: string;
  accent: Accent;
  style: Style;
  speed: number; // 0.5 to 2.0
  pitch: number; // -10 to 10 arbitrary scale
  isGenerating: boolean;
  history: HistoryItem[];
  error: string | null;
}
