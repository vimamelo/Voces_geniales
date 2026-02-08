import { VoiceOption, Accent, Style, TagType } from './types';

export const VOICES: VoiceOption[] = [
  // Male Voices (using Puck, Fenrir, Charon)
  { id: 'm1', name: 'Carlos (Clásico)', gender: 'male', modelName: 'Puck' },
  { id: 'm2', name: 'Miguel (Profundo)', gender: 'male', modelName: 'Fenrir' },
  { id: 'm3', name: 'Pedro (Narrador)', gender: 'male', modelName: 'Charon' },
  { id: 'm4', name: 'Juan (Suave)', gender: 'male', modelName: 'Fenrir' },
  { id: 'm5', name: 'Luis (Enérgico)', gender: 'male', modelName: 'Puck' },
  
  // Female Voices (using Kore, Zephyr)
  { id: 'f1', name: 'Ana (Clásica)', gender: 'female', modelName: 'Kore' },
  { id: 'f2', name: 'Sofia (Suave)', gender: 'female', modelName: 'Zephyr' },
  { id: 'f3', name: 'Lucia (Narradora)', gender: 'female', modelName: 'Kore' },
  { id: 'f4', name: 'Maria (Alegre)', gender: 'female', modelName: 'Zephyr' },
  { id: 'f5', name: 'Elena (Ejecutiva)', gender: 'female', modelName: 'Kore' },
];

export const ACCENTS: Accent[] = ['España', 'México', 'Perú'];

export const STYLES: { value: Style; label: string }[] = [
  { value: 'natural', label: 'Natural' },
  { value: 'alegre', label: 'Alegre' },
  { value: 'triste', label: 'Triste' },
  { value: 'susurrar', label: 'Susurrar' },
  { value: 'storyteller', label: 'Storyteller' },
];

export const TAGS: { tag: TagType; label: string; icon: string; replacement: string }[] = [
  { tag: '[pausa]', label: 'Pausa (2s)', icon: '⏸️', replacement: ' (haz una pausa de 2 segundos) ' },
  { tag: '[risa]', label: 'Risa', icon: '😄', replacement: ' (ríete) ' },
  { tag: '[grito]', label: 'Grito', icon: '📢', replacement: ' (grita con energía) ' },
  { tag: '[llanto]', label: 'Llanto', icon: '😢', replacement: ' (llora brevemente) ' },
];

export const SAMPLE_RATE = 24000;
