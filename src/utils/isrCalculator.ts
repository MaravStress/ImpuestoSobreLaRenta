import defaultDgiiConfig from '../data/dgiiConfig.json';
import type { CalculationInput, CalculationResult, DGIIConfig, TaxBracketDetail } from '../types/isr';

export const DGII_CONFIG: DGIIConfig = defaultDgiiConfig as DGIIConfig;

/**
 * Calcula las deducciones de Seguridad Social (TSS) basándose en la configuración del JSON
 */
export function calculateTSS(
  grossSalary: number,
  frequency: 'mensual' | 'quincenal' | 'anual',
  config: DGIIConfig = DGII_CONFIG
) {
  if (grossSalary <= 0) {
    return { afp: 0, sfs: 0, total: 0 };
  }

  const { afpRate, sfsRate, maxSalaryAfpMonthly, maxSalarySfsMonthly } = config.tssConfig;

  // Convertir salario al equivalente mensual para aplicar los topes de ley
  let monthlySalary = grossSalary;
  if (frequency === 'quincenal') monthlySalary = grossSalary * 2;
  if (frequency === 'anual') monthlySalary = grossSalary / 12;

  // Aplicar topes salariales mensuales para TSS
  const salaryForAFP = Math.min(monthlySalary, maxSalaryAfpMonthly);
  const salaryForSFS = Math.min(monthlySalary, maxSalarySfsMonthly);

  const afpMonthly = salaryForAFP * afpRate;
  const sfsMonthly = salaryForSFS * sfsRate;

  // Factor de frecuencia
  let factor = 1;
  if (frequency === 'quincenal') factor = 0.5;
  if (frequency === 'anual') factor = 12;

  const afp = afpMonthly * factor;
  const sfs = sfsMonthly * factor;

  return {
    afp: Math.round(afp * 100) / 100,
    sfs: Math.round(sfs * 100) / 100,
    total: Math.round((afp + sfs) * 100) / 100,
  };
}

/**
 * Motor Dinámico de Cálculo de Impuesto Sobre la Renta (Consume N tramos desde el JSON)
 */
export function calculateISR(input: CalculationInput): CalculationResult {
  const config = input.customConfig || DGII_CONFIG;
  const { grossSalary, frequency, includeTSS, otherTaxableIncome = 0, otherExemptIncome = 0 } = input;

  const safeGross = Math.max(0, grossSalary || 0);

  // 1. Calcular TSS si está activado
  const tss = includeTSS ? calculateTSS(safeGross, frequency, config) : { afp: 0, sfs: 0, total: 0 };

  // 2. Base imponible en el período
  const periodTaxableBase = Math.max(0, safeGross - tss.total + otherTaxableIncome - otherExemptIncome);

  // 3. Proyección a Renta Neta Anual
  let annualTaxableBase = periodTaxableBase;
  if (frequency === 'mensual') annualTaxableBase = periodTaxableBase * 12;
  if (frequency === 'quincenal') annualTaxableBase = periodTaxableBase * 24;

  // 4. Cálculo dinámico iterando sobre N escalas definidas en config.taxBrackets
  const sortedBrackets = [...config.taxBrackets].sort((a, b) => a.min - b.min);

  let activeBracket = sortedBrackets[0];
  let annualISR = 0;
  const bracketDetails: TaxBracketDetail[] = [];

  // Encontrar el tramo activo para la renta imponible anual
  for (let i = 0; i < sortedBrackets.length; i++) {
    const bracket = sortedBrackets[i];
    const isLastBracket = bracket.max === null || i === sortedBrackets.length - 1;

    if (annualTaxableBase >= bracket.min && (isLastBracket || annualTaxableBase <= (bracket.max as number))) {
      activeBracket = bracket;
      break;
    }
  }

  // Calcular el impuesto según la escala activa
  if (activeBracket.rate === 0) {
    annualISR = 0;
  } else {
    // Umbral de exceso (límite superior del tramo anterior o min - 0.01)
    const activeIndex = sortedBrackets.findIndex((b) => b.id === activeBracket.id);
    const prevBracket = activeIndex > 0 ? sortedBrackets[activeIndex - 1] : null;
    const thresholdToSubtract = prevBracket && prevBracket.max !== null ? prevBracket.max : Math.max(0, activeBracket.min - 0.01);

    const excess = Math.max(0, annualTaxableBase - thresholdToSubtract);
    const excessTax = excess * activeBracket.rate;
    annualISR = activeBracket.fixedTax + excessTax;
  }

  // Construir desglose de todas las escalas definidas en el JSON
  sortedBrackets.forEach((bracket) => {
    const isActive = bracket.id === activeBracket.id;
    let taxableAmountInBracket = 0;
    let taxAmountForBracket = 0;

    if (isActive) {
      if (bracket.rate === 0) {
        taxableAmountInBracket = annualTaxableBase;
        taxAmountForBracket = 0;
      } else {
        const idx = sortedBrackets.findIndex((b) => b.id === bracket.id);
        const prevBracket = idx > 0 ? sortedBrackets[idx - 1] : null;
        const thresholdToSubtract = prevBracket && prevBracket.max !== null ? prevBracket.max : Math.max(0, bracket.min - 0.01);
        taxableAmountInBracket = Math.max(0, annualTaxableBase - thresholdToSubtract);
        taxAmountForBracket = annualISR - bracket.fixedTax;
      }
    }

    bracketDetails.push({
      bracketId: bracket.id,
      bracketName: bracket.name,
      minAmount: bracket.min,
      maxAmount: bracket.max,
      ratePercent: Math.round(bracket.rate * 10000) / 100,
      baseFixedTax: bracket.fixedTax,
      taxableAmountInBracket: Math.round(taxableAmountInBracket * 100) / 100,
      taxAmountForBracket: Math.round(taxAmountForBracket * 100) / 100,
    });
  });

  annualISR = Math.round(annualISR * 100) / 100;

  // 5. Convertir ISR Anual al Período Solicitado
  let periodISR = annualISR;
  if (frequency === 'mensual') periodISR = annualISR / 12;
  if (frequency === 'quincenal') periodISR = annualISR / 24;
  periodISR = Math.round(periodISR * 100) / 100;

  // 6. Sueldo Neto
  const periodNetSalary = Math.round((safeGross - tss.total - periodISR) * 100) / 100;
  const annualNetSalary = Math.round((annualTaxableBase - annualISR) * 100) / 100;

  // 7. Tasa Efectiva
  const effectiveTaxRatePercent = safeGross > 0 ? Math.round((periodISR / safeGross) * 10000) / 100 : 0;

  let annualEquivalentGross = safeGross;
  if (frequency === 'mensual') annualEquivalentGross = safeGross * 12;
  if (frequency === 'quincenal') annualEquivalentGross = safeGross * 24;

  return {
    grossSalary: safeGross,
    frequency,
    annualEquivalentGross,

    afpDeduction: tss.afp,
    sfsDeduction: tss.sfs,
    totalTssDeduction: tss.total,

    taxableBasePeriod: Math.round(periodTaxableBase * 100) / 100,
    taxableBaseAnnual: Math.round(annualTaxableBase * 100) / 100,

    annualISR,
    periodISR,
    effectiveTaxRatePercent,

    periodNetSalary,
    annualNetSalary,

    bracketDetails,
    activeBracketName: activeBracket.name,
    activeBracketId: activeBracket.id,
  };
}

/**
 * Formateador de moneda dinámico según configuración
 */
export function formatCurrency(amount: number, symbol: string = 'RD$'): string {
  return new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount).replace('DOP', symbol);
}
