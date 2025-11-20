import React from 'react';
import { InputMode } from '../../types';

interface ToggleProps {
  value: InputMode;
  onChange: (mode: InputMode) => void;
  name: string;
}

export const Toggle: React.FC<ToggleProps> = ({ value, onChange, name }) => {
  return (
    <div className="flex items-center space-x-4 my-2">
      <label className="flex items-center cursor-pointer group">
        <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${value === InputMode.PAUSCHAL ? 'border-black' : 'border-gray-300 group-hover:border-gray-400'}`}>
          {value === InputMode.PAUSCHAL && <div className="w-2.5 h-2.5 rounded-full bg-black" />}
        </div>
        <span className="ml-2 text-sm font-medium text-gray-700">Pauschal</span>
        <input 
          type="radio" 
          name={name} 
          className="hidden" 
          checked={value === InputMode.PAUSCHAL} 
          onChange={() => onChange(InputMode.PAUSCHAL)} 
        />
      </label>

      <label className="flex items-center cursor-pointer group">
        <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${value === InputMode.DETAILLIERT ? 'border-black' : 'border-gray-300 group-hover:border-gray-400'}`}>
          {value === InputMode.DETAILLIERT && <div className="w-2.5 h-2.5 rounded-full bg-black" />}
        </div>
        <span className="ml-2 text-sm font-medium text-gray-700">Detailliert</span>
        <input 
          type="radio" 
          name={name} 
          className="hidden" 
          checked={value === InputMode.DETAILLIERT} 
          onChange={() => onChange(InputMode.DETAILLIERT)} 
        />
      </label>
    </div>
  );
};