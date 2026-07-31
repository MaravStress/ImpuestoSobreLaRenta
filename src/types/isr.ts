export type CalculationFrequency = 'mensual' | 'quincenal' | 'anual';

export interface TSSConfig {
  afpRate: number;
  sfsRate: number;
  maxSalaryAfpMonthly: number;
  maxSalarySfsMonthly: number;
}

export interface TaxBracketConfig {
  id: string;
  name: string;
  min: number;
  max: number | null;
  rate: number;
  fixedTax: number;
  description: string;
}

export interface DGIIConfig {
  resolution: string;
  country: string;
  currency: string;
  currencySymbol: string;
  tssConfig: TSSConfig;
  taxBrackets: TaxBracketConfig[];
}

export interface CalculationInput {
  grossSalary: number; // Salario bruto / Renta
  frequency: CalculationFrequency;
  includeTSS: boolean; // Aplicar deducción de AFP (2.87%) y SFS (3.04%)
  otherTaxableIncome?: number; // Otras rentas gravables opcionales
  otherExemptIncome?: number; // Deducciones exentas opcionales
  customConfig?: DGIIConfig; // Configuración personalizada opcional
}

export interface TaxBracketDetail {
  bracketId: string;
  bracketName: string;
  minAmount: number;
  maxAmount: number | null; // null = sin límite superior
  ratePercent: number; // e.g. 0, 15, 20, 25
  baseFixedTax: number;
  taxableAmountInBracket: number;
  taxAmountForBracket: number;
}

export interface CalculationResult {
  grossSalary: number;
  frequency: CalculationFrequency;
  annualEquivalentGross: number;
  
  // TSS
  afpDeduction: number; // 2.87% por defecto
  sfsDeduction: number; // 3.04% por defecto
  totalTssDeduction: number; // 5.91% por defecto
  
  // Base Imponible
  taxableBasePeriod: number;
  taxableBaseAnnual: number;

  // ISR
  annualISR: number;
  periodISR: number;
  effectiveTaxRatePercent: number; // Tasa efectiva %

  // Sueldo Neto
  periodNetSalary: number;
  annualNetSalary: number;

  // Desglose por Escala
  bracketDetails: TaxBracketDetail[];
  activeBracketName: string;
  activeBracketId: string;
}
