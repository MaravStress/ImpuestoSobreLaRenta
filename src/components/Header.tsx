import React from 'react';

interface HeaderProps {
  onOpenScaleModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenScaleModal }) => {
  return (
    <header className="app-header">
      <div className="header-brand">
        <div className="brand-icon">
          <span className="material-symbols-outlined">calculate</span>
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <h1 className="brand-title">Calculadora ISR 2022</h1>
            <span className="badge-group">
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>group</span>
              Grupo 2
            </span>
          </div>
          <p className="brand-subtitle">Impuesto Sobre la Renta - Resolución DGII 2022 (Rep. Dom.)</p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          className="btn btn-primary"
          onClick={onOpenScaleModal}
          title="Ver Resolución DGII 2022"
          style={{ padding: '0.55rem 1rem', fontSize: '0.85rem' }}
        >
          <span className="material-symbols-outlined">table_view</span>
          Escala DGII 2022
        </button>
      </div>
    </header>
  );
};
