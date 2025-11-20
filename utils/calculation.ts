import { YearConfig, YearResult, InputMode } from '../types';

/**
 * Calculates the result for a specific year configuration.
 * Logic based on PDF "Berechnungslogik".
 */
export const calculateYearResult = (config: YearConfig, isKMU: boolean): YearResult => {
  const { year, personnel, contractor, equipment } = config;

  // 1. Calculate Raw Inputs
  let pCost = 0;
  if (personnel.mode === InputMode.PAUSCHAL) {
    pCost = personnel.employeeCount * personnel.avgWage;
  } else {
    pCost = personnel.items.reduce((sum, item) => sum + (item.wage * (item.projectShare / 100)), 0);
  }

  let cCost = 0;
  if (contractor.mode === InputMode.PAUSCHAL) {
    cCost = contractor.totalCost;
  } else {
    cCost = contractor.items.reduce((sum, item) => sum + item.cost, 0);
  }

  let eCost = 0; // Equipment Depreciation per year
  if (year >= 2024) {
    if (equipment.mode === InputMode.PAUSCHAL) {
        const years = Math.max(1, equipment.avgDepreciationYears);
        eCost = (equipment.count * equipment.avgCost) / years;
    } else {
        eCost = equipment.items.reduce((sum, item) => {
          const years = Math.max(1, item.depreciationYears);
          return sum + (item.cost / years);
        }, 0);
    }
  }

  // 2. Apply Logic based on Year
  let baseAmount = 0;
  let grantAmount = 0;
  
  // Components for charts (approximate distribution for display)
  let personnelBase = 0;
  let contractorBase = 0;
  let equipmentBase = 0;

  if (year <= 2023) {
    // Old Logic: Personnel * 1.2 + Contractor * 0.6
    personnelBase = pCost * 1.2;
    contractorBase = cCost * 0.6;
    equipmentBase = 0;
    
    baseAmount = personnelBase + contractorBase;
    grantAmount = baseAmount * 0.25;

  } else if (year === 2024) {
    // 2024 Mixed Logic
    // Q1 (25% of year): Old Logic (P*1.2 + C*0.6) @ 25% Rate
    // Q2-Q4 (75% of year): New Logic (P*1.2 + C*0.7 + E) @ New Rate (25% or 35% KMU)
    
    // Base parts unweighted
    const baseOld_P = pCost * 1.2;
    const baseOld_C = cCost * 0.6;
    const baseOld_Total = baseOld_P + baseOld_C;

    const baseNew_P = pCost * 1.2;
    const baseNew_C = cCost * 0.7;
    const baseNew_E = eCost; // Depreciation
    const baseNew_Total = baseNew_P + baseNew_C + baseNew_E;

    // Rate determination
    // PDF Page 1: "Wenn KMU: Bemessungsgrundlage * 35%..." applies to new schema.
    const rateNew = isKMU ? 0.35 : 0.25;
    const rateOld = 0.25;

    // Grant Calculation
    // 25% of costs fall under Old Logic -> BaseOld * 0.25 (time weight) * rateOld
    // 75% of costs fall under New Logic -> BaseNew * 0.75 (time weight) * rateNew
    // Wait, PDF says: "Aufteilung 25% alte Berechnung..., 75% neue Berechnung"
    // This implies the *costs* are split or the *time* is split. 
    // Interpretation: 
    // Grant = (BaseOld * 0.25 * 0.25) + (BaseNew * 0.75 * rateNew)
    
    grantAmount = (baseOld_Total * 0.25 * rateOld) + (baseNew_Total * 0.75 * rateNew);
    
    // For Base Amount display, we calculate a weighted average base
    baseAmount = (baseOld_Total * 0.25) + (baseNew_Total * 0.75);

    // Weighted breakdown for chart
    personnelBase = (baseOld_P * 0.25) + (baseNew_P * 0.75);
    contractorBase = (baseOld_C * 0.25) + (baseNew_C * 0.75);
    equipmentBase = baseNew_E * 0.75;

  } else {
    // 2025ff
    // New Logic: P*1.2 + C*0.7 + E
    personnelBase = pCost * 1.2;
    contractorBase = cCost * 0.7;
    equipmentBase = eCost;

    baseAmount = personnelBase + contractorBase + equipmentBase;
    const rate = isKMU ? 0.35 : 0.25;
    grantAmount = baseAmount * rate;
  }

  // Cap logic (Implicit professional requirement, though PDF just says max 999 inputs)
  // Current German Law caps Base at 10M EUR per year (since Growth Opp Act).
  const CAP = year >= 2024 ? 10000000 : 4000000;
  
  if (baseAmount > CAP) {
    const ratio = CAP / baseAmount;
    baseAmount = CAP;
    grantAmount = grantAmount * ratio;
    personnelBase *= ratio;
    contractorBase *= ratio;
    equipmentBase *= ratio;
  }

  return {
    year,
    baseAmount,
    grantAmount,
    breakdown: {
        personnelBase,
        contractorBase,
        equipmentBase
    }
  };
};

export const formatCurrency = (val: number) => {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(val);
};