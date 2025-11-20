import React from 'react';

interface SliderProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (val: number) => void;
  className?: string;
}

export const Slider: React.FC<SliderProps> = ({ value, min, max, step = 1, onChange, className }) => {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className={`relative w-full h-6 flex items-center ${className}`}>
      <div className="absolute w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className="h-full bg-black" 
          style={{ width: `${percentage}%` }}
        />
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="absolute w-full h-full opacity-0 cursor-pointer"
      />
      <div 
        className="pointer-events-none absolute w-4 h-4 bg-white border-2 border-black rounded-full shadow transform -translate-x-1/2 transition-transform"
        style={{ left: `${percentage}%` }}
      />
    </div>
  );
};