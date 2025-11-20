import React, { useState, useEffect } from 'react';
import { YearConfig, InputMode, PersonnelItem, ContractorItem, EquipmentItem } from '../types';
import { LIMITS, AVAILABLE_YEARS } from '../constants';
import { Slider } from './ui/Slider';
import { Toggle } from './ui/Toggle';
import { Trash2, Plus, Users, Briefcase, Monitor, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface YearInputProps {
  config: YearConfig;
  onChange: (newConfig: YearConfig) => void;
  onRemove: () => void;
  isRemovable: boolean;
  isActive: boolean;
}

const InfoTooltip = ({ text }: { text: string }) => (
  <div className="relative group ml-2 inline-flex items-center" onClick={(e) => e.stopPropagation()}>
    <Info size={16} className="text-gray-400 cursor-help hover:text-brand-blueText transition-colors" />
    <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-64 bg-brand-dark text-white text-xs p-3 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none leading-relaxed">
      {text}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-2 h-2 bg-brand-dark rotate-45"></div>
    </div>
  </div>
);

export const YearInput: React.FC<YearInputProps> = ({ 
  config, 
  onChange, 
  onRemove, 
  isRemovable,
  isActive
}) => {
  // Outer card state (can be manually collapsed, but defaults to open)
  const [isCardExpanded, setCardExpanded] = useState(true);

  // Inner section states
  const [isPersonnelOpen, setPersonnelOpen] = useState(true);
  const [isContractorOpen, setContractorOpen] = useState(true);
  const [isEquipmentOpen, setEquipmentOpen] = useState(false);

  // Auto-collapse/expand logic based on "isActive" (when a new year is added)
  useEffect(() => {
    if (isActive) {
      // If this year just became active (newly added), open default sections
      setCardExpanded(true);
      setPersonnelOpen(true);
      setContractorOpen(true);
      setEquipmentOpen(config.year >= 2024);
    } else {
      // If this year became inactive (user added a new one), collapse inner sections but keep card open
      // This satisfies: "dont collapse it entirely just collapse personalkosten..."
      setCardExpanded(true);
      setPersonnelOpen(false);
      setContractorOpen(false);
      setEquipmentOpen(false);
    }
  }, [isActive, config.year]);

  const updatePersonnel = (updates: Partial<typeof config.personnel>) => {
    onChange({ ...config, personnel: { ...config.personnel, ...updates } });
  };

  const updateContractor = (updates: Partial<typeof config.contractor>) => {
    onChange({ ...config, contractor: { ...config.contractor, ...updates } });
  };

  const updateEquipment = (updates: Partial<typeof config.equipment>) => {
    onChange({ ...config, equipment: { ...config.equipment, ...updates } });
  };

  // -- Personnel Detailed Helpers --
  const addPersonnelItem = () => {
    if (config.personnel.items.length >= LIMITS.personnel.maxItemsDetailed) return;
    const newItem: PersonnelItem = { id: uuidv4(), wage: 60000, projectShare: 100 };
    updatePersonnel({ items: [...config.personnel.items, newItem] });
  };
  const removePersonnelItem = (id: string) => {
    updatePersonnel({ items: config.personnel.items.filter(i => i.id !== id) });
  };
  const updatePersonnelItem = (id: string, updates: Partial<PersonnelItem>) => {
    updatePersonnel({ items: config.personnel.items.map(i => i.id === id ? { ...i, ...updates } : i) });
  };

  // -- Contractor Detailed Helpers --
  const addContractorItem = () => {
    if (config.contractor.items.length >= LIMITS.contractor.maxItemsDetailed) return;
    const newItem: ContractorItem = { id: uuidv4(), cost: 10000, name: `Dienstleister ${config.contractor.items.length + 1}` };
    updateContractor({ items: [...config.contractor.items, newItem] });
  };
  const removeContractorItem = (id: string) => {
    updateContractor({ items: config.contractor.items.filter(i => i.id !== id) });
  };
  const updateContractorItem = (id: string, updates: Partial<ContractorItem>) => {
    updateContractor({ items: config.contractor.items.map(i => i.id === id ? { ...i, ...updates } : i) });
  };

  // -- Equipment Detailed Helpers --
  const addEquipmentItem = () => {
    if (config.equipment.items.length >= LIMITS.equipment.maxItemsDetailed) return;
    const newItem: EquipmentItem = { id: uuidv4(), cost: 5000, depreciationYears: 3, name: `Investitionsgut ${config.equipment.items.length + 1}` };
    updateEquipment({ items: [...config.equipment.items, newItem] });
  };
  const removeEquipmentItem = (id: string) => {
    updateEquipment({ items: config.equipment.items.filter(i => i.id !== id) });
  };
  const updateEquipmentItem = (id: string, updates: Partial<EquipmentItem>) => {
    updateEquipment({ items: config.equipment.items.map(i => i.id === id ? { ...i, ...updates } : i) });
  };

  const showEquipment = config.year >= 2024;

  return (
    <div className={`bg-white rounded-2xl shadow-sm border transition-all duration-300 ${isCardExpanded ? 'border-gray-200 shadow-md p-8' : 'border-gray-100 p-6 hover:border-gray-300'}`}>
      {/* Header */}
      <div 
        className={`flex justify-between items-center cursor-pointer ${isCardExpanded ? 'mb-8 pb-4 border-b border-gray-100' : ''}`}
        onClick={() => setCardExpanded(!isCardExpanded)}
      >
        <div className="flex items-center gap-4">
            <div className={`transition-transform duration-300 ${isCardExpanded ? 'rotate-180' : ''}`}>
                <ChevronDown size={20} className="text-gray-400" />
            </div>
            <div onClick={(e) => e.stopPropagation()}>
                <label className="block text-xs uppercase tracking-widest text-gray-500 font-semibold mb-1">
                    Zeitraum
                </label>
                <div className="relative inline-block">
                    <select 
                    value={config.year}
                    onChange={(e) => onChange({ ...config, year: Number(e.target.value) })}
                    className="appearance-none bg-gray-50 border border-gray-200 text-gray-900 text-xl font-bold py-2 px-4 pr-10 rounded-lg leading-tight focus:outline-none focus:ring-2 focus:ring-black/5 hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                    {AVAILABLE_YEARS.map(y => (
                        <option key={y} value={y}>Jahr {y}</option>
                    ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                    </div>
                </div>
            </div>
        </div>
        {isRemovable && (
          <button 
            onClick={(e) => { e.stopPropagation(); onRemove(); }}
            className="group p-2 rounded-full hover:bg-red-50 transition-colors"
            title="Jahr entfernen"
          >
            <Trash2 size={20} className="text-gray-300 group-hover:text-red-500 transition-colors" />
          </button>
        )}
      </div>

      {/* Collapsible Content */}
      {isCardExpanded && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-300">
            {/* Personnel Section */}
            <div className="mb-6 border border-gray-100 rounded-2xl">
                <div 
                className={`flex items-center justify-between p-4 bg-white cursor-pointer hover:bg-gray-50 transition-colors rounded-t-2xl ${!isPersonnelOpen ? 'rounded-b-2xl' : ''}`}
                onClick={() => setPersonnelOpen(!isPersonnelOpen)}
                >
                <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-blue-50 text-brand-blueText flex items-center justify-center mr-3">
                        <Users size={16} />
                    </div>
                    <div className="flex items-center">
                    <h3 className="text-lg font-bold text-gray-900">Personalkosten</h3>
                    <InfoTooltip text="Förderfähig sind Bruttolöhne von Mitarbeitern im F&E-Projekt sowie steuerfreie Sozialversicherungsbeiträge des Arbeitgebers." />
                    </div>
                </div>
                <div className="text-gray-400">
                    {isPersonnelOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </div>
                </div>
                
                {isPersonnelOpen && (
                <div className="p-6 pt-2 bg-white animate-in fade-in slide-in-from-top-1 duration-200 rounded-b-2xl">
                    <div className="pl-11">
                        <Toggle 
                        value={config.personnel.mode} 
                        onChange={(mode) => updatePersonnel({ mode })} 
                        name={`personnel-mode-${config.id}`}
                        />

                        <div className="mt-6 space-y-6">
                        {config.personnel.mode === InputMode.PAUSCHAL ? (
                            <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Anzahl Projekt-Mitarbeiter</label>
                                    <input 
                                        type="number"
                                        min={0}
                                        max={LIMITS.personnel.maxEmployees}
                                        value={config.personnel.employeeCount}
                                        onChange={(e) => updatePersonnel({ employeeCount: Number(e.target.value) })}
                                        className="w-full p-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-black/5 outline-none"
                                    />
                                    <div className="mt-2">
                                        <Slider 
                                            min={0} max={LIMITS.personnel.maxEmployees} 
                                            value={config.personnel.employeeCount}
                                            onChange={(val) => updatePersonnel({ employeeCount: val })}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <div className="flex justify-between mb-2">
                                        <label className="text-sm font-medium text-gray-700">Durchschnittlicher Brutto-Arbeitslohn</label>
                                    </div>
                                    <div className="relative mb-3">
                                        <input 
                                            type="number"
                                            value={config.personnel.avgWage}
                                            onChange={(e) => updatePersonnel({ avgWage: Number(e.target.value) })}
                                            className="w-full pl-3 pr-8 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-black/5 outline-none"
                                        />
                                        <span className="absolute right-3 top-2 text-gray-400 text-xs">€</span>
                                    </div>
                                    <Slider 
                                        min={0} max={LIMITS.personnel.maxWage} step={1000}
                                        value={config.personnel.avgWage}
                                        onChange={(val) => updatePersonnel({ avgWage: val })}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {config.personnel.items.map((item, index) => (
                                    <div key={item.id} className="bg-gray-50 p-4 rounded-xl border border-gray-100 relative group">
                                        <div className="flex justify-between items-center mb-3">
                                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">Mitarbeiter {index + 1}</span>
                                            {config.personnel.items.length > 1 && (
                                                <button onClick={() => removePersonnelItem(item.id)} className="text-gray-300 hover:text-red-500">
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-xs text-gray-500 block mb-1.5">Brutto-Arbeitslohn</label>
                                                <div className="relative">
                                                    <input 
                                                        type="number"
                                                        value={item.wage}
                                                        onChange={(e) => updatePersonnelItem(item.id, { wage: Number(e.target.value) })}
                                                        className="w-full pl-3 pr-8 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-black/5 outline-none"
                                                    />
                                                    <span className="absolute right-3 top-2 text-gray-400 text-xs">€</span>
                                                </div>
                                            </div>
                                            <div>
                                                <div className="flex justify-between mb-1.5">
                                                    <label className="text-xs text-gray-500">Anteil Innovation</label>
                                                    <span className="text-xs font-semibold">{item.projectShare}%</span>
                                                </div>
                                                <Slider 
                                                    min={0} max={100} 
                                                    value={item.projectShare}
                                                    onChange={(val) => updatePersonnelItem(item.id, { projectShare: val })}
                                                    className="mt-2"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {config.personnel.items.length < LIMITS.personnel.maxItemsDetailed && (
                                    <button onClick={addPersonnelItem} className="w-full py-3 border border-dashed border-gray-300 rounded-xl text-gray-500 hover:bg-gray-50 hover:text-gray-900 hover:border-gray-400 transition-all text-sm font-medium flex items-center justify-center">
                                        <Plus size={16} className="mr-2"/> Mitarbeiter hinzufügen
                                    </button>
                                )}
                            </div>
                        )}
                        </div>
                    </div>
                </div>
                )}
            </div>

            {/* Contractor Section */}
            <div className="mb-6 border border-gray-100 rounded-2xl">
                <div 
                className={`flex items-center justify-between p-4 bg-white cursor-pointer hover:bg-gray-50 transition-colors rounded-t-2xl ${!isContractorOpen ? 'rounded-b-2xl' : ''}`}
                onClick={() => setContractorOpen(!isContractorOpen)}
                >
                <div className="flex items-center">
                        <div className="w-8 h-8 rounded-full bg-green-50 text-green-700 flex items-center justify-center mr-3">
                            <Briefcase size={16} />
                        </div>
                        <div className="flex items-center">
                        <h3 className="text-lg font-bold text-gray-900">Dienstleisterkosten</h3>
                        <InfoTooltip text="Kosten für externe F&E-Aufträge an Unternehmen oder Forschungseinrichtungen innerhalb des EWR. 70% dieser Kosten sind förderfähig." />
                        </div>
                    </div>
                    <div className="text-gray-400">
                    {isContractorOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </div>
                </div>

                {isContractorOpen && (
                <div className="p-6 pt-2 bg-white animate-in fade-in slide-in-from-top-1 duration-200 rounded-b-2xl">
                    <div className="pl-11">
                        <Toggle 
                        value={config.contractor.mode} 
                        onChange={(mode) => updateContractor({ mode })} 
                        name={`contractor-mode-${config.id}`}
                        />

                        <div className="mt-6">
                        {config.contractor.mode === InputMode.PAUSCHAL ? (
                            <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                                <div className="mb-2">
                                    <label className="text-sm font-medium text-gray-700 block mb-2">Dienstleisterkosten gesamt</label>
                                    <div className="relative">
                                        <input 
                                            type="number"
                                            value={config.contractor.totalCost}
                                            onChange={(e) => updateContractor({ totalCost: Number(e.target.value) })}
                                            className="w-full pl-3 pr-8 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-black/5 outline-none"
                                            placeholder="Betrag eingeben..."
                                        />
                                        <span className="absolute right-3 top-2 text-gray-400 text-xs">€</span>
                                    </div>
                                </div>
                                <Slider 
                                    min={0} max={LIMITS.contractor.maxCost} step={1000}
                                    value={config.contractor.totalCost}
                                    onChange={(val) => updateContractor({ totalCost: val })}
                                    className="mt-3"
                                />
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {config.contractor.items.map((item, index) => (
                                    <div key={item.id} className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-end gap-4">
                                        <div className="flex-grow">
                                            <label className="text-xs text-gray-500 block mb-1.5">Kosten {item.name || `Dienstleister ${index+1}`}</label>
                                            <div className="relative">
                                                <input 
                                                    type="number"
                                                    value={item.cost}
                                                    onChange={(e) => updateContractorItem(item.id, { cost: Number(e.target.value) })}
                                                    className="w-full pl-3 pr-8 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-black/5 outline-none"
                                                />
                                                <span className="absolute right-3 top-2 text-gray-400 text-xs">€</span>
                                            </div>
                                        </div>
                                        {config.contractor.items.length > 1 && (
                                            <button onClick={() => removeContractorItem(item.id)} className="p-2 mb-0.5 text-gray-300 hover:text-red-500 bg-white border border-gray-200 rounded-lg hover:border-red-200">
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                                {config.contractor.items.length < LIMITS.contractor.maxItemsDetailed && (
                                    <button onClick={addContractorItem} className="w-full py-3 border border-dashed border-gray-300 rounded-xl text-gray-500 hover:bg-gray-50 hover:text-gray-900 hover:border-gray-400 transition-all text-sm font-medium flex items-center justify-center">
                                        <Plus size={16} className="mr-2"/> Dienstleister hinzufügen
                                    </button>
                                )}
                            </div>
                        )}
                        </div>
                    </div>
                </div>
                )}
            </div>

            {/* Equipment Section - Conditional */}
            {showEquipment && (
                <div className="mb-0 border border-gray-100 rounded-2xl">
                <div 
                    className={`flex items-center justify-between p-4 bg-white cursor-pointer hover:bg-gray-50 transition-colors rounded-t-2xl ${!isEquipmentOpen ? 'rounded-b-2xl' : ''}`}
                    onClick={() => setEquipmentOpen(!isEquipmentOpen)}
                >
                        <div className="flex items-center">
                            <div className="w-8 h-8 rounded-full bg-orange-50 text-orange-700 flex items-center justify-center mr-3">
                                <Monitor size={16} />
                            </div>
                            <div className="flex items-center">
                                <h3 className="text-lg font-bold text-gray-900 mr-2">Sachkosten</h3>
                                <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded font-medium uppercase tracking-wide mr-2">Ab 2024</span>
                                <InfoTooltip text="Abschreibungskosten für abnutzbare bewegliche Wirtschaftsgüter des Anlagevermögens, die für das F&E-Projekt erforderlich sind." />
                            </div>
                        </div>
                        <div className="text-gray-400">
                            {isEquipmentOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </div>
                </div>
                
                {isEquipmentOpen && (
                    <div className="p-6 pt-2 bg-white animate-in fade-in slide-in-from-top-1 duration-200 rounded-b-2xl">
                        <div className="pl-11">
                            <Toggle 
                                value={config.equipment.mode} 
                                onChange={(mode) => updateEquipment({ mode })} 
                                name={`equipment-mode-${config.id}`}
                            />

                            <div className="mt-6">
                                {config.equipment.mode === InputMode.PAUSCHAL ? (
                                <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 space-y-6">
                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <label className="text-sm font-medium text-gray-700">Anzahl Sachinvestitionsgüter</label>
                                        </div>
                                        <select 
                                            value={config.equipment.count}
                                            onChange={(e) => updateEquipment({ count: Number(e.target.value) })}
                                            className="w-full p-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-black/5 outline-none cursor-pointer"
                                        >
                                            {Array.from({length: LIMITS.equipment.maxCountPauschal}, (_, i) => i + 1).map(num => (
                                                <option key={num} value={num}>{num}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 block mb-2">Durchschnittliche Anschaffungskosten</label>
                                        <div className="relative">
                                            <input 
                                                type="number"
                                                value={config.equipment.avgCost}
                                                onChange={(e) => updateEquipment({ avgCost: Number(e.target.value) })}
                                                className="w-full pl-3 pr-8 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-black/5 outline-none"
                                            />
                                            <span className="absolute right-3 top-2 text-gray-400 text-xs">€</span>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <label className="text-sm font-medium text-gray-700">Durchschnittliche Abschreibungsdauer</label>
                                            <span className="text-sm font-bold bg-white px-2 py-0.5 rounded border border-gray-200 shadow-sm">{config.equipment.avgDepreciationYears} Jahre</span>
                                        </div>
                                        <Slider 
                                            min={LIMITS.equipment.minYears} max={LIMITS.equipment.maxYears} 
                                            value={config.equipment.avgDepreciationYears}
                                            onChange={(val) => updateEquipment({ avgDepreciationYears: val })}
                                        />
                                    </div>
                                </div>
                                ) : (
                                <div className="space-y-4">
                                    {config.equipment.items.map((item, index) => (
                                        <div key={item.id} className="bg-gray-50 p-4 rounded-xl border border-gray-100 relative">
                                            <div className="flex justify-between items-center mb-3">
                                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">Investitionsgut {index + 1}</span>
                                                {config.equipment.items.length > 1 && (
                                                    <button onClick={() => removeEquipmentItem(item.id)} className="text-gray-300 hover:text-red-500">
                                                        <Trash2 size={14} />
                                                    </button>
                                                )}
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-xs text-gray-500 block mb-1.5">Anschaffungskosten</label>
                                                    <div className="relative">
                                                        <input 
                                                            type="number"
                                                            value={item.cost}
                                                            onChange={(e) => updateEquipmentItem(item.id, { cost: Number(e.target.value) })}
                                                            className="w-full pl-3 pr-8 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-black/5 outline-none"
                                                        />
                                                        <span className="absolute right-3 top-2 text-gray-400 text-xs">€</span>
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="flex justify-between mb-1.5">
                                                        <label className="text-xs text-gray-500">Abschreibung</label>
                                                        <span className="text-xs font-semibold">{item.depreciationYears} Jahre</span>
                                                    </div>
                                                    <Slider 
                                                        min={LIMITS.equipment.minYears} max={LIMITS.equipment.maxYears} 
                                                        value={item.depreciationYears}
                                                        onChange={(val) => updateEquipmentItem(item.id, { depreciationYears: val })}
                                                        className="mt-2"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {config.equipment.items.length < LIMITS.equipment.maxItemsDetailed && (
                                        <button onClick={addEquipmentItem} className="w-full py-3 border border-dashed border-gray-300 rounded-xl text-gray-500 hover:bg-gray-50 hover:text-gray-900 hover:border-gray-400 transition-all text-sm font-medium flex items-center justify-center">
                                            <Plus size={16} className="mr-2"/> Investitionsgut hinzufügen
                                        </button>
                                    )}
                                </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
                </div>
            )}
        </div>
      )}
    </div>
  );
};