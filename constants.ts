import { YearConfig, InputMode } from './types';
import { v4 as uuidv4 } from 'uuid';

export const DEFAULT_YEAR_CONFIG: YearConfig = {
  id: 'init',
  year: 2025,
  personnel: {
    mode: InputMode.PAUSCHAL,
    employeeCount: 1,
    avgWage: 60000,
    items: [
      { id: '1', wage: 60000, projectShare: 100 }
    ],
  },
  contractor: {
    mode: InputMode.PAUSCHAL,
    totalCost: 0,
    items: [
      { id: '1', cost: 0, name: 'Dienstleister 1' }
    ],
  },
  equipment: {
    mode: InputMode.PAUSCHAL,
    count: 1,
    avgCost: 10000,
    avgDepreciationYears: 3,
    items: [
      { id: '1', cost: 10000, depreciationYears: 3, name: 'Investitionsgut 1' }
    ],
  }
};

export const AVAILABLE_YEARS = [2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028];

export const LIMITS = {
  personnel: {
    minWage: 0,
    maxWage: 250000, // PDF Page 3
    maxEmployees: 50, // PDF Page 5 Standard hint
    maxItemsDetailed: 50,
  },
  contractor: {
    maxCost: 500000,
    maxItemsDetailed: 20, // PDF Page 5
  },
  equipment: {
    maxCost: 250000, // PDF Page 3 (0-250.000)
    maxYears: 15, // PDF Page 3 (3-15 Years)
    minYears: 3,
    maxItemsDetailed: 10, // PDF Page 5
    maxCountPauschal: 10, // PDF Page 3 "max. 10"
  }
};