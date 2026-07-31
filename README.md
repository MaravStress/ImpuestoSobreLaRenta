# Calculadora de Impuesto Sobre la Renta (ISR DGII 2022) - Grupo 2

> **Proyecto Universitario / Tarea Académica**  
> Este programa fue desarrollado como parte de una asignación universitaria para la evaluación del Impuesto Sobre la Renta (ISR) basado en la resolución oficial de la Dirección General de Impuestos Internos (DGII) de la República Dominicana para el año 2022.

---

## 👥 Integrantes - Grupo 2

- **Eliam Paredes**
- **Steven Nivar**
- **Angel Diaz**

---

## 📌 Descripción del Proyecto

El objetivo principal del proyecto es calcular de forma precisa y transparente la retención del Impuesto Sobre la Renta (ISR) y las deducciones de la Seguridad Social (TSS: AFP y SFS) para personas físicas y asalariados en la República Dominicana.

### Características Principales:
- **Diseño Moderno & Minimalista**: Estilo blanco con paneles de cristal (*Glassmorphism*), sombras suaves e iconos de Google Material Symbols.
- **Cálculo de Ley (Rep. Dom.)**: Soporta la escala impositiva de la DGII 2022 (Exento, 15%, 20%, 25%) y deducción de TSS (AFP 2.87% + SFS 3.04%) con topes salariales.
- **Frecuencias de Cobro**: Soporta cálculo Mensual (12 pagos), Quincenal (24 pagos) y Anual (1 pago).
- **Configuración Dinámica (`dgiiConfig.json`)**: Toda la información de tramos, porcentajes y exenciones está centralizada en `src/data/dgiiConfig.json`. Modificar o agregar un tramo en el JSON actualiza automáticamente el motor de cálculo y la interfaz gráfica.

---

## 🚀 Tecnologías Utilizadas

- **React 19**
- **Vite**
- **TypeScript**
- **CSS3 Nativo** (Variables CSS & Glassmorphism)
- **Google Fonts** (Inter & Material Symbols Outlined)

---

## 💻 Instrucciones de Instalación y Ejecución

### Prerrequisitos
Tener instalado [Node.js](https://nodejs.org/) (versión 18 o superior).

### 1. Clonar el repositorio e instalar dependencias
```bash
npm install
```

### 2. Ejecutar en modo de desarrollo
```bash
npm run dev
```
La aplicación estará disponible en `http://localhost:5173/`.

### 3. Compilar para producción
```bash
npm run build
```
