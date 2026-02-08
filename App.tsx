import React, { useState, useRef, useEffect } from 'react';
import { VOICES, ACCENTS, STYLES, TAGS } from './constants';
import { AppState, HistoryItem, TagType } from './types';
import { generateSpeech } from './services/geminiService';
import { VoiceCard } from './components/VoiceCard';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    text: '',
    selectedVoiceId: 'f1', // Default to a female voice
    accent: 'España',
    style: 'natural',
    speed: 1.0,
    pitch: 0,
    isGenerating: false,
    history: [],
    error: null,
  });

  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize Audio Element
  useEffect(() => {
    const audio = new Audio();
    audio.onended = () => setIsPlaying(false);
    audio.onpause = () => setIsPlaying(false);
    audio.onplay = () => setIsPlaying(true);
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.src = '';
    };
  }, []);

  const handleGenerate = async () => {
    if (!state.text.trim()) {
      setState(prev => ({ ...prev, error: 'Por favor escribe algo de texto.' }));
      return;
    }

    setState(prev => ({ ...prev, isGenerating: true, error: null }));
    
    // Stop current audio if playing
    if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
    }

    try {
      const selectedVoice = VOICES.find(v => v.id === state.selectedVoiceId) || VOICES[0];
      
      const { blob } = await generateSpeech(
        state.text,
        selectedVoice,
        state.style,
        state.accent,
        state.speed,
        state.pitch
      );

      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      
      if (audioRef.current) {
        audioRef.current.src = url;
        audioRef.current.play().catch(e => console.error("Auto-play blocked", e));
      }

      // Add to history
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        text: state.text.length > 50 ? state.text.substring(0, 50) + '...' : state.text,
        timestamp: Date.now(),
        audioUrl: url,
        blob: blob,
        voiceName: selectedVoice.name,
      };

      setState(prev => ({
        ...prev,
        isGenerating: false,
        history: [newItem, ...prev.history].slice(0, 10) // Keep last 10
      }));

    } catch (err: any) {
      setState(prev => ({ ...prev, isGenerating: false, error: err.message }));
    }
  };

  const handleTagClick = (tag: TagType) => {
    if (textAreaRef.current) {
      const start = textAreaRef.current.selectionStart;
      const end = textAreaRef.current.selectionEnd;
      const newText = state.text.substring(0, start) + tag + state.text.substring(end);
      setState(prev => ({ ...prev, text: newText }));
      
      // Restore focus and cursor position after React render
      setTimeout(() => {
        if (textAreaRef.current) {
          textAreaRef.current.focus();
          textAreaRef.current.setSelectionRange(start + tag.length, start + tag.length);
        }
      }, 0);
    } else {
      setState(prev => ({ ...prev, text: prev.text + tag }));
    }
  };

  const handlePlayHistory = (item: HistoryItem) => {
    if (audioRef.current) {
      audioRef.current.src = item.audioUrl;
      audioRef.current.play();
      setAudioUrl(item.audioUrl);
    }
  };

  const selectedVoice = VOICES.find(v => v.id === state.selectedVoiceId) || VOICES[0];

  return (
    <div className="flex h-screen bg-gray-900 text-gray-200 overflow-hidden font-sans">
      
      {/* Sidebar - Controls */}
      <aside className="w-80 bg-gray-950 border-r border-gray-800 flex flex-col overflow-y-auto z-10 scrollbar-hide">
        <div className="p-6 border-b border-gray-800">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent flex items-center gap-2">
            <span className="text-3xl">🎙️</span> Voces IA
          </h1>
          <p className="text-xs text-gray-500 mt-1">Generador TTS Avanzado</p>
        </div>

        <div className="p-4 space-y-8 pb-20">
          
          {/* Voices Section */}
          <section>
            <h2 className="text-sm uppercase tracking-wider text-gray-500 font-semibold mb-3 px-1">Voces Disponibles</h2>
            <div className="space-y-2">
              {VOICES.map(voice => (
                <VoiceCard 
                  key={voice.id}
                  voice={voice}
                  isSelected={state.selectedVoiceId === voice.id}
                  onClick={() => setState(s => ({ ...s, selectedVoiceId: voice.id }))}
                />
              ))}
            </div>
          </section>

          {/* Configuration Section */}
          <section className="space-y-5">
            <h2 className="text-sm uppercase tracking-wider text-gray-500 font-semibold px-1">Configuración</h2>
            
            {/* Accent */}
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-2">Acento</label>
              <div className="grid grid-cols-3 gap-2">
                {ACCENTS.map(acc => (
                  <button
                    key={acc}
                    onClick={() => setState(s => ({ ...s, accent: acc }))}
                    className={`px-2 py-2 rounded text-xs font-medium transition-colors border ${
                      state.accent === acc 
                      ? 'bg-blue-600 border-blue-500 text-white' 
                      : 'bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700'
                    }`}
                  >
                    {acc}
                  </button>
                ))}
              </div>
            </div>

            {/* Style */}
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-2">Estilo</label>
              <select
                value={state.style}
                onChange={(e) => setState(s => ({ ...s, style: e.target.value as any }))}
                className="w-full bg-gray-800 border border-gray-700 rounded p-2.5 text-sm text-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                {STYLES.map(style => (
                  <option key={style.value} value={style.value}>{style.label}</option>
                ))}
              </select>
            </div>

            {/* Speed */}
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-xs font-medium text-gray-400">Velocidad</label>
                <span className="text-xs text-blue-400 font-mono">{state.speed.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={state.speed}
                onChange={(e) => setState(s => ({ ...s, speed: parseFloat(e.target.value) }))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <div className="flex justify-between text-[10px] text-gray-500 mt-1">
                <span>Lento</span>
                <span>Rápido</span>
              </div>
            </div>

            {/* Pitch */}
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-xs font-medium text-gray-400">Tono</label>
                <span className="text-xs text-blue-400 font-mono">{state.pitch > 0 ? `+${state.pitch}` : state.pitch}</span>
              </div>
              <input
                type="range"
                min="-10"
                max="10"
                step="1"
                value={state.pitch}
                onChange={(e) => setState(s => ({ ...s, pitch: parseInt(e.target.value) }))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <div className="flex justify-between text-[10px] text-gray-500 mt-1">
                <span>Grave</span>
                <span>Agudo</span>
              </div>
            </div>
          </section>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative bg-gray-900">
        
        {/* Header/Banner for Main Area */}
        <header className="h-16 border-b border-gray-800 flex items-center justify-between px-8 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-20">
           <div className="flex items-center gap-3">
             <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
             <span className="text-sm font-medium text-gray-300">Modelo: Gemini 2.5 Flash TTS</span>
           </div>
           
           {state.isGenerating && (
             <div className="flex items-center gap-2 text-blue-400 text-sm animate-pulse">
               <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
               </svg>
               Generando Audio...
             </div>
           )}
        </header>

        <div className="flex-1 overflow-y-auto p-8 max-w-5xl mx-auto w-full">
          
          {/* Error Message */}
          {state.error && (
            <div className="mb-6 p-4 bg-red-900/20 border border-red-700/50 rounded-lg flex items-center gap-3 text-red-200 text-sm">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {state.error}
            </div>
          )}

          {/* Text Input Area */}
          <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 shadow-xl relative group focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
             <div className="flex justify-between items-center mb-4">
               <label className="text-sm font-semibold text-gray-300">Texto a transformar</label>
               <div className="text-xs text-gray-500">{state.text.length} caracteres</div>
             </div>
             
             <textarea
               ref={textAreaRef}
               value={state.text}
               onChange={(e) => setState(s => ({ ...s, text: e.target.value }))}
               placeholder="Escribe aquí el texto que deseas convertir a voz..."
               className="w-full h-48 bg-transparent text-lg text-gray-100 placeholder-gray-600 outline-none resize-none leading-relaxed"
             />

             {/* Tags Toolbar */}
             <div className="mt-4 pt-4 border-t border-gray-700/50 flex flex-wrap gap-2">
               <span className="text-xs font-medium text-gray-500 uppercase tracking-wide py-1.5 mr-2">Etiquetas:</span>
               {TAGS.map(tag => (
                 <button
                   key={tag.tag}
                   onClick={() => handleTagClick(tag.tag)}
                   className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-200 text-xs rounded-full transition-colors border border-gray-600"
                   title={`Insertar ${tag.label}`}
                 >
                   <span>{tag.icon}</span>
                   <span>{tag.tag}</span>
                 </button>
               ))}
             </div>
          </div>

          {/* Generate Button */}
          <div className="mt-6 flex justify-end">
            <button
              onClick={handleGenerate}
              disabled={state.isGenerating || !state.text.trim()}
              className={`
                px-8 py-4 rounded-xl font-bold text-white shadow-lg transform transition-all flex items-center gap-3
                ${state.isGenerating || !state.text.trim()
                  ? 'bg-gray-700 cursor-not-allowed opacity-50' 
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 hover:shadow-blue-500/25 hover:-translate-y-1 active:translate-y-0'}
              `}
            >
              {state.isGenerating ? (
                <>
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Procesando...</span>
                </>
              ) : (
                <>
                  <span className="text-xl">✨</span>
                  <span>Generar Audio</span>
                </>
              )}
            </button>
          </div>

          {/* Current Audio Player */}
          {audioUrl && (
            <div className="mt-8 p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl border border-gray-700 shadow-2xl animate-fade-in">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Resultado</h3>
                <a 
                  href={audioUrl} 
                  download={`voces-ia-${Date.now()}.wav`}
                  className="text-sm flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                  Descargar WAV
                </a>
              </div>
              
              <div className="flex items-center gap-4 bg-gray-950/50 p-4 rounded-lg">
                <button 
                  onClick={() => {
                     if (audioRef.current) {
                        if (isPlaying) audioRef.current.pause();
                        else audioRef.current.play();
                        setIsPlaying(!isPlaying);
                     }
                  }}
                  className="w-12 h-12 rounded-full bg-blue-500 hover:bg-blue-400 flex items-center justify-center text-white transition-transform hover:scale-105 shadow-lg shadow-blue-500/30"
                >
                   {isPlaying ? (
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                       <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                     </svg>
                   ) : (
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-0.5" viewBox="0 0 20 20" fill="currentColor">
                       <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                     </svg>
                   )}
                </button>
                <div className="h-10 flex-1 flex items-center">
                   {/* Fake visualizer bars */}
                   <div className="flex gap-1 items-end h-full w-full opacity-60">
                      {[...Array(20)].map((_, i) => (
                        <div 
                           key={i} 
                           className={`flex-1 bg-blue-500 rounded-t-sm transition-all duration-300 ${isPlaying ? 'animate-pulse' : ''}`}
                           style={{ height: `${Math.max(20, Math.random() * 100)}%` }}
                        ></div>
                      ))}
                   </div>
                </div>
              </div>
            </div>
          )}

          {/* History Section */}
          {state.history.length > 0 && (
            <div className="mt-12 mb-20">
              <h3 className="text-xl font-bold text-gray-300 mb-6 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                Historial Reciente
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {state.history.map(item => (
                   <div key={item.id} className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition-colors flex flex-col">
                      <div className="flex justify-between items-start mb-2">
                        <div className="text-xs font-semibold text-blue-400 uppercase">{item.voiceName}</div>
                        <span className="text-xs text-gray-500">{new Date(item.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-gray-300 text-sm mb-4 line-clamp-2 flex-1">"{item.text}"</p>
                      <div className="flex items-center justify-between border-t border-gray-700 pt-3">
                         <button 
                           onClick={() => handlePlayHistory(item)}
                           className="text-xs font-medium text-white bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded flex items-center gap-1.5 transition-colors"
                         >
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                             <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                           </svg>
                           Reproducir
                         </button>
                         <a 
                           href={item.audioUrl} 
                           download={`history-${item.id}.wav`}
                           className="text-gray-400 hover:text-white transition-colors"
                           title="Descargar"
                         >
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                             <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                           </svg>
                         </a>
                      </div>
                   </div>
                 ))}
              </div>
          </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default App;
