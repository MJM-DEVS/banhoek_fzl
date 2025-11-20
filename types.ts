export enum InputMode {
  PAUSCHAL = 'PAUSCHAL',
  DETAILLIERT = 'DETAILLIERT'
}

export interface PersonnelItem {
  id: string;
  wage: number;
  projectShare: number; // Percentage 0-100
}

export interface PersonnelData {
  mode: InputMode;
  // Pauschal
  employeeCount: number;
  avgWage: number;
  // Detailliert
  items: PersonnelItem[];
}

export interface ContractorItem {
  id: string;
  cost: number;
  name?: string;
}

export interface ContractorData {
  mode: InputMode;
  // Pauschal
  totalCost: number;
  // Detailliert
  items: ContractorItem[];
}

export interface EquipmentItem {
  id: string;
  cost: number;
  depreciationYears: number;
  name?: string;
}

export interface EquipmentData {
  mode: InputMode;
  // Pauschal
  count: number;
  avgCost: number;
  avgDepreciationYears: number;
  // Detailliert
  items: EquipmentItem[];
}

export interface YearConfig {
  id: string;
  year: number;
  personnel: PersonnelData;
  contractor: ContractorData;
  equipment: EquipmentData; // Only 2025+ (and 2024 partial)
}

export interface AppState {
  years: YearConfig[];
  isKMU: boolean; // Relevant for 2025+ logic
}

export interface YearResult {
  year: number;
  baseAmount: number; // Bemessungsgrundlage
  grantAmount: number; // Forschungszulage
  breakdown: {
    personnelBase: number;
    contractorBase: number;
    equipmentBase: number;
  };
}