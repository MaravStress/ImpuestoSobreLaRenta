import React from 'react';
import { formatCurrency, DGII_CONFIG } from '../utils/isrCalculator';

interface ScaleInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ScaleInfoModal: React.FC<ScaleInfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const { resolution, tssConfig, taxBrackets, currencySymbol } = DGII_CONFIG;
  const totalTssPercent = (tssConfig.afpRate + tssConfig.sfsRate) * 100;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)', fontSize: '28px' }}>
              policy
            </span>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', fontWeight: 700 }}>
              Escala Impositiva ({resolution})
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>close</span>
          </button>
        </div>

        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
          Configuración parametrizada desde <code>dgiiConfig.json</code> basada en la retención del Impuesto Sobre la Renta (ISR) para personas físicas y asalariados:
        </p>

        <div className="table-responsive" style={{ marginBottom: '1.5rem' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Escala</th>
                <th>Renta Anual ({currencySymbol})</th>
                <th>Tasa Excedente</th>
                <th>Impuesto Base Fijo</th>
              </tr>
            </thead>
            <tbody>
              {taxBrackets.map((bracket) => (
                <tr key={bracket.id}>
                  <td style={{ fontWeight: 600 }}>{bracket.name}</td>
                  <td>
                    {bracket.max !== null
                      ? `${formatCurrency(bracket.min, currencySymbol)} a ${formatCurrency(bracket.max, currencySymbol)}`
                      : `Más de ${formatCurrency(bracket.min, currencySymbol)}`}
                  </td>
                  <td>
                    <span
                      className="tag-badge"
                      style={{
                        background: bracket.rate > 0 ? 'var(--color-primary-light)' : '#f1f5f9',
                        color: bracket.rate > 0 ? 'var(--color-primary)' : 'var(--text-muted)',
                      }}
                    >
                      {bracket.rate * 100}%
                    </span>
                  </td>
                  <td style={{ fontWeight: 600 }}>
                    {bracket.fixedTax > 0 ? formatCurrency(bracket.fixedTax, currencySymbol) : `${currencySymbol} 0.00`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--glass-border-subtle)', marginBottom: '1.5rem' }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-accent)' }}>health_and_safety</span>
            Deducciones de Seguridad Social (TSS)
          </h4>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
            Las cotizaciones del empleado a la TSS se descuentan del salario bruto antes de aplicar la retención del ISR:
          </p>
          <ul style={{ fontSize: '0.8rem', color: 'var(--text-main)', margin: '0.5rem 0 0 1.25rem', lineHeight: '1.5' }}>
            <li><strong>AFP (Fondo de Pensiones):</strong> {(tssConfig.afpRate * 100).toFixed(2)}% del salario bruto.</li>
            <li><strong>SFS (Seguro Familiar Salud):</strong> {(tssConfig.sfsRate * 100).toFixed(2)}% del salario bruto.</li>
            <li><strong>Total TSS Empleado:</strong> {totalTssPercent.toFixed(2)}% de descuento directo.</li>
          </ul>
        </div>

        <div style={{ textAlign: 'right' }}>
          <button className="btn btn-primary" onClick={onClose}>
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
