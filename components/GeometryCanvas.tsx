import React, { useEffect, useRef, useState } from 'react';
import { calculateParabolaY, calculateTriangleArea, calculateAngleBQC } from '../utils/mathUtils';
import { Point, Step } from '../types';

interface GeometryCanvasProps {
  step: Step;
  setCalculationData: (data: any) => void;
}

const GeometryCanvas: React.FC<GeometryCanvasProps> = ({ step, setCalculationData }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  
  // Coordinate System Config
  const scale = 60; // Pixels per unit
  const offsetX = 300; // Center X in pixels
  const offsetY = 300; // Center Y in pixels (Note: SVG Y is down, Math Y is up)

  // Math Constants for this specific problem
  const A: Point = { x: -1, y: 0, label: 'A' };
  const B: Point = { x: 3, y: 0, label: 'B' };
  const C: Point = { x: 0, y: 1, label: 'C' };
  // Parabola y = -1/3 x^2 + 2/3 x + 1
  const a = -1/3;
  const b = 2/3;
  const c = 1;
  const symmetryAxisX = 1;

  // Animation States
  const [pX, setPX] = useState(0); // For Step 2
  const [qY, setQY] = useState(-1); // For Step 3
  const [animating, setAnimating] = useState(false);

  // Helper: Math to Screen Coords
  const toScreen = (x: number, y: number) => ({
    x: offsetX + x * scale,
    y: offsetY - y * scale
  });

  // --- Animation Logic ---

  // Step 2: Animate P along the curve between x=0 and x=3
  useEffect(() => {
    if (step === Step.FindAreaPoint) {
      setAnimating(true);
      let start: number | null = null;
      const duration = 4000; // ms per sweep
      
      const animateP = (timestamp: number) => {
        if (!start) start = timestamp;
        const progress = (timestamp - start) % duration / duration;
        
        // Ping pong or linear? Let's do linear sweep 0 -> 3 then reset
        // Actually, sine wave makes it smoother to watch
        const xVal = 3 * (0.5 - 0.5 * Math.cos(progress * 2 * Math.PI)); 
        
        setPX(xVal);
        
        const yVal = calculateParabolaY(xVal, a, b, c);
        const area = calculateTriangleArea({x: xVal, y: yVal}, B, C);
        
        setCalculationData({ 
          pX: xVal, 
          pY: yVal, 
          area: area,
          targetMet: Math.abs(area - 1) < 0.05 
        });

        if (step === Step.FindAreaPoint) requestAnimationFrame(animateP);
      };
      
      const frameId = requestAnimationFrame(animateP);
      return () => cancelAnimationFrame(frameId);
    }
  }, [step, setCalculationData]);

  // Step 3: Animate Q along the symmetry axis x=1
  useEffect(() => {
    if (step === Step.FindAnglePoint) {
      setAnimating(true);
      let start: number | null = null;
      const duration = 5000;
      
      const animateQ = (timestamp: number) => {
        if (!start) start = timestamp;
        const progress = (timestamp - start) % duration / duration;
        
        // Sweep y from 0 down to -5
        const yVal = -5 * (0.5 - 0.5 * Math.cos(progress * 2 * Math.PI));
        
        setQY(yVal);
        
        const Q = { x: symmetryAxisX, y: yVal };
        const angle = calculateAngleBQC(B, Q, C);
        
        setCalculationData({
          qY: yVal,
          angle: angle,
          targetMet: Math.abs(angle - 45) < 0.5
        });

        if (step === Step.FindAnglePoint) requestAnimationFrame(animateQ);
      };

      const frameId = requestAnimationFrame(animateQ);
      return () => cancelAnimationFrame(frameId);
    }
  }, [step, setCalculationData]);


  // --- Rendering Helpers ---

  const renderPoint = (pt: Point, color = "black", r = 4) => {
    const s = toScreen(pt.x, pt.y);
    return (
      <g key={pt.label || `${pt.x}-${pt.y}`}>
        <circle cx={s.x} cy={s.y} r={r} fill={color} />
        {pt.label && (
          <text 
            x={s.x + 8} 
            y={s.y - 8} 
            className="text-xs font-bold math-font select-none" 
            fill={color}
          >
            {pt.label}
          </text>
        )}
      </g>
    );
  };

  const renderParabola = () => {
    let d = "";
    for (let x = -2; x <= 4; x += 0.1) {
      const y = calculateParabolaY(x, a, b, c);
      const s = toScreen(x, y);
      d += `${x === -2 ? 'M' : 'L'} ${s.x} ${s.y} `;
    }
    return <path d={d} stroke="#3b82f6" strokeWidth="2" fill="none" />;
  };

  const renderAxis = () => (
    <>
      <line x1={0} y1={offsetY} x2={600} y2={offsetY} stroke="#94a3b8" strokeWidth="1" />
      <line x1={offsetX} y1={0} x2={offsetX} y2={600} stroke="#94a3b8" strokeWidth="1" />
      {/* Ticks could go here */}
      <text x={580} y={offsetY + 20} className="text-xs text-slate-400">x</text>
      <text x={offsetX + 10} y={20} className="text-xs text-slate-400">y</text>
    </>
  );

  // Dynamic Elements based on Step
  const pPoint = step === Step.FindAreaPoint ? { x: pX, y: calculateParabolaY(pX, a, b, c), label: 'P' } : null;
  const qPoint = step === Step.FindAnglePoint ? { x: symmetryAxisX, y: qY, label: 'Q' } : null;

  // Local calculation for overlay display
  const currentArea = pPoint ? calculateTriangleArea(pPoint, B, C) : 0;
  const currentAngle = qPoint ? calculateAngleBQC(B, qPoint, C) : 0;

  return (
    <div className="relative w-full h-full bg-white rounded-xl shadow-inner border border-slate-200 overflow-hidden">
      <svg ref={svgRef} viewBox="0 0 600 600" className="w-full h-full">
        {renderAxis()}
        
        {/* Parabola - Show from step 1 onwards */}
        {step >= Step.DeriveEquation && renderParabola()}

        {/* Base Points */}
        {renderPoint(A, "#64748b")}
        {renderPoint(B, "#64748b")}
        {renderPoint(C, "#64748b")}

        {/* Step 2 Specifics: Triangle PBC */}
        {step === Step.FindAreaPoint && pPoint && (
          <>
            <path 
              d={`M ${toScreen(B.x, B.y).x} ${toScreen(B.x, B.y).y} L ${toScreen(C.x, C.y).x} ${toScreen(C.x, C.y).y} L ${toScreen(pPoint.x, pPoint.y).x} ${toScreen(pPoint.x, pPoint.y).y} Z`} 
              fill="rgba(16, 185, 129, 0.2)" 
              stroke="#10b981" 
              strokeDasharray="4"
            />
            {renderPoint(pPoint, "#10b981", 6)}
          </>
        )}

        {/* Step 3 Specifics: Symmetry Axis and Triangle BQC */}
        {step === Step.FindAnglePoint && (
          <>
             {/* Symmetry Axis */}
            <line 
              x1={toScreen(symmetryAxisX, -10).x} 
              y1={toScreen(symmetryAxisX, -10).y} 
              x2={toScreen(symmetryAxisX, 10).x} 
              y2={toScreen(symmetryAxisX, 10).y} 
              stroke="#f59e0b" 
              strokeDasharray="5,5" 
            />
            {qPoint && (
              <>
                 {/* Rays QB and QC */}
                <line 
                  x1={toScreen(qPoint.x, qPoint.y).x} y1={toScreen(qPoint.x, qPoint.y).y}
                  x2={toScreen(B.x, B.y).x} y2={toScreen(B.x, B.y).y}
                  stroke="#ef4444" strokeWidth="1.5"
                />
                <line 
                  x1={toScreen(qPoint.x, qPoint.y).x} y1={toScreen(qPoint.x, qPoint.y).y}
                  x2={toScreen(C.x, C.y).x} y2={toScreen(C.x, C.y).y}
                  stroke="#ef4444" strokeWidth="1.5"
                />
                
                {/* Angle Arc hint */}
                <circle cx={toScreen(qPoint.x, qPoint.y).x} cy={toScreen(qPoint.x, qPoint.y).y} r={15} stroke="#ef4444" fill="none" opacity="0.5" />
                
                {renderPoint(qPoint, "#ef4444", 6)}
              </>
            )}
            {/* Draw Angle BAC for reference */}
            <line x1={toScreen(A.x, A.y).x} y1={toScreen(A.x, A.y).y} x2={toScreen(B.x, B.y).x} y2={toScreen(B.x, B.y).y} stroke="#94a3b8" opacity={0.3} />
            <line x1={toScreen(A.x, A.y).x} y1={toScreen(A.x, A.y).y} x2={toScreen(C.x, C.y).x} y2={toScreen(C.x, C.y).y} stroke="#94a3b8" opacity={0.3} />
          </>
        )}

      </svg>
      
      {/* Overlay info */}
      <div className="absolute top-4 left-4 pointer-events-none">
        <div className="bg-white/90 backdrop-blur px-3 py-2 rounded shadow text-sm font-mono text-slate-600">
           {step === Step.DeriveEquation && <span>Equation: y = -1/3x² + 2/3x + 1</span>}
           {step === Step.FindAreaPoint && <span>Area(PBC): {currentArea.toFixed(2)}</span>}
           {step === Step.FindAnglePoint && <span>Angle(BQC): {currentAngle.toFixed(1)}°</span>}
        </div>
      </div>
    </div>
  );
};

export default GeometryCanvas;