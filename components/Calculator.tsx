import React, { useState, useMemo } from 'react';
import { AppState, YearConfig } from '../types';
import { DEFAULT_YEAR_CONFIG } from '../constants';
import { YearInput } from './YearInput';
import { Summary } from './Summary';
import { StickyMobileFooter } from './StickyMobileFooter';
import { calculateYearResult } from '../utils/calculation';
import { Plus, AlertCircle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export const Calculator: React.FC = () => {
  const [state, setState] = useState<AppState>({
    years: [{ ...DEFAULT_YEAR_CONFIG, id: 'init' }],
    isKMU: true
  });
  // Track the "active" year (usually the most recently added or modified)
  const [activeYearId, setActiveYearId] = useState<string>('init');
  const [error, setError] = useState<string | null>(null);

  // Ensure years are always processed/rendered in chronological order
  const sortedYears = useMemo(() => {
    return [...state.years].sort((a, b) => a.year - b.year);
  }, [state.years]);

  // Calculate total grant for the mobile footer
  const totalGrant = useMemo(() => {
    return state.years.reduce((sum, yearConfig) => {
      const result = calculateYearResult(yearConfig, state.isKMU);
      return sum + result.grantAmount;
    }, 0);
  }, [state.years, state.isKMU]);

  const handleAddYear = () => {
    if (state.years.length >= 8) {
      setError("Maximal 8 Einträge sind möglich.");
      setTimeout(() => setError(null), 4000);
      return;
    }
    setError(null);

    const maxYear = Math.max(...state.years.map(y => y.year));
    let nextYear = maxYear + 1;
    if (nextYear > 2028) nextYear = 2028;
    
    const newId = uuidv4();
    const newConfig: YearConfig = {
      ...DEFAULT_YEAR_CONFIG,
      year: nextYear,
      id: newId
    };
    
    setState(prev => ({ ...prev, years: [...prev.years, newConfig] }));
    setActiveYearId(newId);
  };

  const handleUpdateYear = (id: string, newConfig: YearConfig) => {
    setState(prev => ({
      ...prev,
      years: prev.years.map(y => y.id === id ? newConfig : y)
    }));
  };

  const handleRemoveYear = (id: string) => {
    setError(null);
    setState(prev => {
      const remaining = prev.years.filter(y => y.id !== id);
      return { ...prev, years: remaining };
    });
    
    if (activeYearId === id) {
        const remaining = state.years.filter(y => y.id !== id);
        if (remaining.length > 0) {
            const sorted = remaining.sort((a, b) => a.year - b.year);
            setActiveYearId(sorted[sorted.length - 1].id);
        }
    }
  };

  const handleKMUChange = (isKMU: boolean) => {
    setState(prev => ({ ...prev, isKMU }));
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-12 pb-32 md:pb-12">
      
      {/* Intro Text */}
      <div className="mb-12 max-w-3xl">
        <h1 className="text-4xl font-bold text-brand-dark mb-4 tracking-tight">
          Forschungszulagen-Rechner <br/>
          <span className="text-gray-500 font-normal">– schnell, einfach und gratis</span>
        </h1>
        <p className="text-gray-600 text-lg leading-relaxed">
          Nutzen Sie unseren kostenlosen Forschungszulagen-Rechner, um sofort herauszufinden, 
          wie hoch Ihre steuerliche Förderung für Forschung und Entwicklung (F&E) ausfallen kann.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Inputs */}
        <div className="lg:col-span-7">
          <h2 className="text-xl font-bold text-brand-dark mb-6">Eingabedaten</h2>
          
          <div className="space-y-6">
            {sortedYears.map((yearConfig) => (
              <YearInput 
                key={yearConfig.id}
                config={yearConfig}
                onChange={(newConfig) => handleUpdateYear(yearConfig.id, newConfig)}
                onRemove={() => handleRemoveYear(yearConfig.id)}
                isRemovable={state.years.length > 1}
                isActive={activeYearId === yearConfig.id}
              />
            ))}
          </div>

          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl flex items-center animate-in fade-in slide-in-from-top-2">
              <AlertCircle size={20} className="mr-2 flex-shrink-0" />
              <span className="text-sm font-medium">{error}</span>
            </div>
          )}

          <button 
            onClick={handleAddYear}
            className="mt-6 flex items-center justify-center w-full py-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-gray-400 hover:text-gray-700 transition-all font-medium bg-transparent"
          >
            <Plus size={20} className="mr-2" />
            Weiteres Jahr hinzufügen
          </button>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-5">
          <Summary 
            configs={sortedYears} 
            isKMU={state.isKMU}
            onKMUChange={handleKMUChange}
          />
        </div>
      </div>

      <StickyMobileFooter totalGrant={totalGrant} />
    </div>
  );
};