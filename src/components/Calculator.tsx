import React, { useState, useMemo } from 'react';
import type { CalculationFrequency, CalculationInput } from '../types/isr';
import { calculateISR, formatCurrency, DGII_CONFIG } from '../utils/isrCalculator';

export const Calculator: React.FC = () => {
  const [grossSalary, setGrossSalary] = useState<number>(45000);
  const [frequency, setFrequency] = useState<CalculationFrequency>('mensual');
  const [includeTSS, setIncludeTSS] = useState<boolean>(true);
  const [otherTaxable, setOtherTaxable] = useState<number>(0);
  const [otherExempt, setOtherExempt] = useState<number>(0);

  const input: CalculationInput = useMemo(
    () => ({
      grossSalary,
      frequency,
      includeTSS,
      otherTaxableIncome: otherTaxable,
      otherExemptIncome: otherExempt,
    }),
    [grossSalary, frequency, includeTSS, otherTaxable, otherExempt]
  );

  const result = useMemo(() => calculateISR(input), [input]);

  // Presets rápidos de prueba
  const handlePreset = (amount: number, freq: CalculationFrequency, tss: boolean) => {
    setGrossSalary(amount);
    setFrequency(freq);
    setIncludeTSS(tss);
    setOtherTaxable(0);
    setOtherExempt(0);
  };

  // Porcentajes para la barra visual
  const grossForBar = Math.max(1, result.grossSalary);
  const netPercent = Math.max(0, Math.min(100, (result.periodNetSalary / grossForBar) * 100));
  const tssPercent = Math.max(0, Math.min(100, (result.totalTssDeduction / grossForBar) * 100));
  const isrPercent = Math.max(0, Math.min(100, (result.periodISR / grossForBar) * 100));

  const totalTssPercentText = ((DGII_CONFIG.tssConfig.afpRate + DGII_CONFIG.tssConfig.sfsRate) * 100).toFixed(2);

  return (
    <div className="calc-grid">
      {/* Panel Izquierdo: Formulario de Entrada */}
      <div className="glass-panel section-card">
        <div className="card-header">
          <div className="card-title-group">
            <span className="material-symbols-outlined card-icon">tune</span>
            <h2 className="card-title">Parámetros de Ingreso</h2>
          </div>
          <span className="tag-badge" style={{ background: 'var(--color-primary-light)', color: 'var(--color-primary)' }}>
            {DGII_CONFIG.resolution}
          </span>
        </div>

        {/* Presets de Prueba Rápida */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label className="form-label">Escenarios Rápidos de Prueba:</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            <button
              className="btn btn-secondary"
              style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
              onClick={() => handlePreset(25000, 'mensual', true)}
            >
              25k Mensual (Exento)
            </button>

            <button
              className="btn btn-secondary"
              style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
              onClick={() => handlePreset(45000, 'mensual', true)}
            >
              45k Mensual (15%)
            </button>

            <button
              className="btn btn-secondary"
              style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
              onClick={() => handlePreset(65000, 'mensual', true)}
            >
              65k Mensual (20%)
            </button>

            <button
              className="btn btn-secondary"
              style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
              onClick={() => handlePreset(120000, 'mensual', true)}
            >
              120k Mensual (25%)
            </button>
          </div>
        </div>

        {/* Input Salario Bruto */}
        <div className="form-group">
          <label className="form-label" htmlFor="grossSalaryInput">
            Salario / Renta Bruta ({DGII_CONFIG.currencySymbol})
            <span className="form-label-hint">({frequency})</span>
          </label>
          <div className="input-wrapper">
            <span className="input-prefix">{DGII_CONFIG.currencySymbol}</span>
            <input
              id="grossSalaryInput"
              type="number"
              min="0"
              step="500"
              className="form-input"
              value={grossSalary === 0 ? '' : grossSalary}
              onChange={(e) => setGrossSalary(parseFloat(e.target.value) || 0)}
              placeholder="0.00"
            />
          </div>
        </div>

        {/* Frecuencia de Cobro */}
        <div className="form-group">
          <label className="form-label" htmlFor="frequencySelect">Frecuencia de Cálculo</label>
          <select
            id="frequencySelect"
            className="form-select"
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as CalculationFrequency)}
          >
            <option value="mensual">Mensual (12 pagos/año)</option>
            <option value="quincenal">Quincenal (24 pagos/año)</option>
            <option value="anual">Anual (1 pago/año)</option>
          </select>
        </div>

        {/* Toggle TSS */}
        <div className="toggle-card">
          <div className="toggle-info">
            <span className="toggle-title">Aplicar Deducción TSS ({totalTssPercentText}%)</span>
            <span className="toggle-desc">
              AFP ({(DGII_CONFIG.tssConfig.afpRate * 100).toFixed(2)}%) + SFS ({(DGII_CONFIG.tssConfig.sfsRate * 100).toFixed(2)}%) exentos de ISR
            </span>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={includeTSS}
              onChange={(e) => setIncludeTSS(e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>

        {/* Campos adicionales opcionales */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="otherTaxableInput" style={{ fontSize: '0.78rem' }}>
              Otros Ingresos Gravables
            </label>
            <div className="input-wrapper">
              <span className="input-prefix" style={{ fontSize: '0.85rem' }}>{DGII_CONFIG.currencySymbol}</span>
              <input
                id="otherTaxableInput"
                type="number"
                min="0"
                className="form-input"
                style={{ fontSize: '0.9rem', paddingLeft: '2.5rem' }}
                value={otherTaxable === 0 ? '' : otherTaxable}
                onChange={(e) => setOtherTaxable(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="otherExemptInput" style={{ fontSize: '0.78rem' }}>
              Otras Deducciones Exentas
            </label>
            <div className="input-wrapper">
              <span className="input-prefix" style={{ fontSize: '0.85rem' }}>{DGII_CONFIG.currencySymbol}</span>
              <input
                id="otherExemptInput"
                type="number"
                min="0"
                className="form-input"
                style={{ fontSize: '0.9rem', paddingLeft: '2.5rem' }}
                value={otherExempt === 0 ? '' : otherExempt}
                onChange={(e) => setOtherExempt(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Panel Derecho: Resultados y Desglose Visual */}
      <div>
        {/* Card Principal: Sueldo Neto */}
        <div className="result-hero-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
            <div>
              <span className="stat-label">SUELDO NETO A RECIBIR ({frequency.toUpperCase()})</span>
              <div className="hero-net-salary">{formatCurrency(result.periodNetSalary)}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className="stat-label">TASA EFECTIVA ISR</span>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                {result.effectiveTaxRatePercent}%
              </div>
            </div>
          </div>

          {/* Barra de Distribución Salarial Visual */}
          <div className="breakdown-bar-container">
            <div className="breakdown-bar-label">
              <span>Distribución del Salario Bruto</span>
              <span>100% ({formatCurrency(result.grossSalary)})</span>
            </div>
            <div className="progress-track" title={`Neto: ${netPercent.toFixed(1)}%, TSS: ${tssPercent.toFixed(1)}%, ISR: ${isrPercent.toFixed(1)}%`}>
              <div className="progress-segment net" style={{ width: `${netPercent}%` }}></div>
              {includeTSS && <div className="progress-segment tss" style={{ width: `${tssPercent}%` }}></div>}
              <div className="progress-segment isr" style={{ width: `${isrPercent}%` }}></div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.6rem', fontSize: '0.75rem', fontWeight: 600 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-success)' }}></span>
                <span>Neto: {formatCurrency(result.periodNetSalary)} ({netPercent.toFixed(1)}%)</span>
              </div>

              {includeTSS && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-warning)' }}></span>
                  <span>TSS: {formatCurrency(result.totalTssDeduction)} ({tssPercent.toFixed(1)}%)</span>
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-danger)' }}></span>
                <span>ISR: {formatCurrency(result.periodISR)} ({isrPercent.toFixed(1)}%)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tarjetas de Estadísticas Clave */}
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-label">RETENCIÓN ISR ({frequency})</div>
            <div className="stat-value danger">{formatCurrency(result.periodISR)}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', marginTop: '0.2rem' }}>
              Anual: {formatCurrency(result.annualISR)}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label">DEDUCCIÓN TSS ({totalTssPercentText}%)</div>
            <div className="stat-value primary">{formatCurrency(result.totalTssDeduction)}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', marginTop: '0.2rem' }}>
              AFP: {formatCurrency(result.afpDeduction)} | SFS: {formatCurrency(result.sfsDeduction)}
            </div>
          </div>
        </div>

        {/* Desglose por Escala Impositiva (Iteración Dinámica del JSON) */}
        <div className="glass-panel section-card">
          <div className="card-header" style={{ marginBottom: '1rem' }}>
            <div className="card-title-group">
              <span className="material-symbols-outlined card-icon">account_tree</span>
              <h3 className="card-title" style={{ fontSize: '1rem' }}>Escalas Impositivas (Proyección Anual)</h3>
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Base Anual: <strong>{formatCurrency(result.taxableBaseAnnual)}</strong>
            </span>
          </div>

          <div>
            {DGII_CONFIG.taxBrackets.map((bracket) => {
              const isActive = result.activeBracketId === bracket.id;
              return (
                <div key={bracket.id} className={`bracket-item ${isActive ? 'active' : ''}`}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span
                      className="material-symbols-outlined"
                      style={{ fontSize: '18px', color: isActive ? 'var(--color-primary)' : 'var(--text-subtle)' }}
                    >
                      {isActive ? 'check_circle' : 'radio_button_unchecked'}
                    </span>
                    <div>
                      <div>{bracket.name}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 400 }}>
                        {bracket.description}
                      </div>
                    </div>
                  </div>
                  <div>
                    {isActive ? (
                      <span className="tag-badge" style={{ background: 'var(--color-primary)', color: '#ffffff', fontWeight: 600 }}>
                        Escala Activa
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>
                        {bracket.rate * 100}%
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
