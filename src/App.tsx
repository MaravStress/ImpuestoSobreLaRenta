import React, { useState } from 'react';
import { Header } from './components/Header';
import { Calculator } from './components/Calculator';
import { ScaleInfoModal } from './components/ScaleInfoModal';

export const App: React.FC = () => {
  const [isScaleModalOpen, setIsScaleModalOpen] = useState<boolean>(false);

  return (
    <div className="app-container">
      {/* Header principal */}
      <Header onOpenScaleModal={() => setIsScaleModalOpen(true)} />

      {/* Calculadora de ISR */}
      <main>
        <Calculator />
      </main>

      {/* Footer minimalista */}
      <footer style={{ textAlign: 'center', marginTop: '3rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        <p>
          Calculadora de Impuesto Sobre la Renta (ISR) DGII 2022 • <strong>Grupo 2</strong>
        </p>
        <p style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: 'var(--text-subtle)' }}>
          Eliam Paredes A00111856 • Steven Nivar A00121646 • Angel Diaz A00117178
        </p>
      </footer>

      {/* Modal de Escala DGII 2022 */}
      <ScaleInfoModal
        isOpen={isScaleModalOpen}
        onClose={() => setIsScaleModalOpen(false)}
      />
    </div>
  );
};

export default App;
