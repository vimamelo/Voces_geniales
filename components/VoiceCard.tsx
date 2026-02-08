import React from 'react';
import { VoiceOption } from '../types';

interface VoiceCardProps {
  voice: VoiceOption;
  isSelected: boolean;
  onClick: () => void;
}

export const VoiceCard: React.FC<VoiceCardProps> = ({ voice, isSelected, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center p-3 rounded-lg border transition-all duration-200 w-full text-left
        ${isSelected 
          ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/50' 
          : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-750 hover:border-gray-600'}
      `}
    >
      <div className={`
        w-10 h-10 rounded-full flex items-center justify-center mr-3 text-lg font-bold shrink-0
        ${voice.gender === 'male' ? 'bg-indigo-900/50 text-indigo-300' : 'bg-pink-900/50 text-pink-300'}
      `}>
        {voice.gender === 'male' ? 'H' : 'M'}
      </div>
      <div>
        <div className="font-medium text-sm">{voice.name}</div>
        <div className="text-xs opacity-70 mt-0.5">{voice.modelName} Based</div>
      </div>
      {isSelected && (
        <div className="ml-auto text-blue-200">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        </div>
      )}
    </button>
  );
};
