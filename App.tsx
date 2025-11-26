import React, { useState, useEffect } from 'react';
import GeometryCanvas from './components/GeometryCanvas';
import { fetchExplanation } from './services/geminiService';
import { Step } from './types';
import { calculateParabolaY } from './utils/mathUtils';

const App: React.FC = () => {
  const [step, setStep] = useState<Step>(Step.Intro);
  const [aiExplanation, setAiExplanation] = useState<string>("");
  const [loadingAi, setLoadingAi] = useState(false);
  
  // Data flowing back from the Canvas animation loop
  // We use a ref or loose state for high-freq updates to avoid re-rendering the whole tree too often
  // But for this simple app, state is fine for the "Calculation Display" part
  const [calcData, setCalcData] = useState<any>({});

  const handleNextStep = () => {
    if (step < Step.FindAnglePoint) {
      setStep(prev => prev + 1);
      setAiExplanation(""); // Clear previous explanation
    }
  };

  const handlePrevStep = () => {
    if (step > Step.Intro) {
      setStep(prev => prev - 1);
      setAiExplanation("");
    }
  };

  const getStepTitle = () => {
    switch (step) {
      case Step.Intro: return "Problem Statement";
      case Step.DeriveEquation: return "1. Find Parabola Equation";
      case Step.FindAreaPoint: return "2. Find Point P (Area = 1)";
      case Step.FindAnglePoint: return "3. Find Point Q (Angle Existence)";
      default: return "";
    }
  };

  const handleAskAI = async () => {
    setLoadingAi(true);
    let context = "";
    if (step === Step.FindAreaPoint) context = `Current P x: ${calcData.pX?.toFixed(2)}, Area: ${calcData.area?.toFixed(2)}`;
    if (step === Step.FindAnglePoint) context = `Current Q y: ${calcData.qY?.toFixed(2)}, Angle: ${calcData.angle?.toFixed(1)}`;
    
    const explanation = await fetchExplanation(step, context);
    setAiExplanation(explanation);
    setLoadingAi(false);
  };

  // Static Explanations (Fallbacks or intros)
  const getStaticText = () => {
    switch (step) {
      case Step.Intro:
        return (
          <div className="space-y-4 text-slate-700">
            <p><strong>Given:</strong> Points A(-1, 0), B(3, 0), C(0, 1) lie on the parabola $y = ax^2 + bx + c$.</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>(1) Find the analytical expression of the parabola.</li>
              <li>(2) Find a point P on the parabola above line BC such that the area of $\triangle PBC$ is 1.</li>
              <li>(3) Does there exist a point Q on the symmetry axis below the x-axis such that $\angle BQC = \angle BAC$?</li>
            </ul>
          </div>
        );
      case Step.DeriveEquation:
        return (
          <div className="space-y-4 text-slate-700">
             <p>Since the parabola passes through A(-1, 0) and B(3, 0), we can use the intercept form:</p>
             <div className="bg-slate-100 p-2 rounded font-mono text-sm text-center">y = a(x + 1)(x - 3)</div>
             <p>Substitute C(0, 1):</p>
             <div className="bg-slate-100 p-2 rounded font-mono text-sm text-center">1 = a(0 + 1)(0 - 3) ⇒ -3a = 1 ⇒ a = -1/3</div>
             <p>Thus, the equation is:</p>
             <div className="bg-blue-50 p-2 rounded font-mono text-sm text-center font-bold text-blue-700">y = -1/3x² + 2/3x + 1</div>
          </div>
        );
      case Step.FindAreaPoint:
        return (
          <div className="space-y-4 text-slate-700">
            <p>Point P moves along the parabola above line BC.</p>
            <p>The area of $\triangle PBC$ depends on the vertical distance $d$ from P to line BC.</p>
            <div className={`p-3 rounded border ${calcData.targetMet ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200'}`}>
               <div className="flex justify-between items-center">
                 <span className="text-sm font-semibold text-slate-500">Current Area</span>
                 <span className={`font-mono text-xl ${calcData.targetMet ? 'text-green-600 font-bold' : 'text-slate-800'}`}>
                   {calcData.area?.toFixed(2) || "0.00"}
                 </span>
               </div>
               {calcData.targetMet && (
                 <div className="mt-2 text-xs text-green-700">
                   Target Found! Solutions at x=1 and x=2.
                 </div>
               )}
            </div>
            <p className="text-sm text-slate-500 italic">Watch the animation to see where Area = 1.</p>
          </div>
        );
      case Step.FindAnglePoint:
        return (
          <div className="space-y-4 text-slate-700">
            <p>First, observe $\triangle AOC$. OA=1, OC=1, so $\angle CAO = 45^\circ$, meaning $\angle BAC = 45^\circ$.</p>
            <p>We need point Q on the symmetry axis ($x=1$) such that $\angle BQC = 45^\circ$.</p>
             <div className={`p-3 rounded border ${calcData.targetMet ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200'}`}>
               <div className="flex justify-between items-center">
                 <span className="text-sm font-semibold text-slate-500">Current Angle</span>
                 <span className={`font-mono text-xl ${calcData.targetMet ? 'text-green-600 font-bold' : 'text-slate-800'}`}>
                   {calcData.angle?.toFixed(1) || "0.0"}°
                 </span>
               </div>
                {calcData.targetMet && (
                 <div className="mt-2 text-xs text-green-700">
                   Target Found! Q is at (1, -1-√5).
                 </div>
               )}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Left Panel: Visualization */}
      <div className="w-full md:w-3/5 h-[50vh] md:h-screen p-4 bg-slate-100 flex items-center justify-center">
        <div className="w-full max-w-2xl aspect-square shadow-2xl rounded-2xl overflow-hidden bg-white">
           <GeometryCanvas step={step} setCalculationData={(d) => setCalcData(curr => ({...curr, ...d}))} />
        </div>
      </div>

      {/* Right Panel: Controls & Explanation */}
      <div className="w-full md:w-2/5 h-[50vh] md:h-screen overflow-y-auto p-6 md:p-8 bg-white shadow-xl z-10 flex flex-col">
        <div className="mb-6">
          <h2 className="text-xs font-bold tracking-widest text-blue-600 uppercase mb-2">Problem 438 • 2018 Rizhao</h2>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">{getStepTitle()}</h1>
          <div className="h-1 w-20 bg-blue-500 rounded"></div>
        </div>

        <div className="flex-grow">
          {getStaticText()}

          {/* AI Explanation Section */}
          <div className="mt-8 border-t border-slate-100 pt-6">
             <div className="flex items-center justify-between mb-3">
               <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                 <svg className="w-4 h-4 text-purple-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
                 AI Tutor
               </h3>
               {!aiExplanation && (
                 <button 
                  onClick={handleAskAI}
                  disabled={loadingAi}
                  className="text-xs bg-purple-50 text-purple-700 px-3 py-1 rounded-full hover:bg-purple-100 transition disabled:opacity-50"
                 >
                   {loadingAi ? "Thinking..." : "Explain with AI"}
                 </button>
               )}
             </div>
             
             {aiExplanation ? (
               <div className="bg-purple-50 p-4 rounded-lg text-sm text-purple-900 leading-relaxed shadow-sm animate-in fade-in slide-in-from-bottom-2">
                 {aiExplanation}
               </div>
             ) : (
               <div className="text-xs text-slate-400 italic">
                 Click the button above if you need a detailed explanation for this step.
               </div>
             )}
          </div>
        </div>

        {/* Navigation */}
        <div className="mt-8 pt-6 border-t border-slate-100 flex justify-between items-center">
          <button 
            onClick={handlePrevStep}
            disabled={step === Step.Intro}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-30 transition"
          >
            Back
          </button>
          
          <div className="flex gap-1">
            {[0, 1, 2, 3].map(i => (
              <div key={i} className={`w-2 h-2 rounded-full ${step === i ? 'bg-blue-600' : 'bg-slate-200'}`} />
            ))}
          </div>

          <button 
            onClick={handleNextStep}
            disabled={step === Step.FindAnglePoint}
            className="px-6 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 shadow-lg shadow-blue-200 transition"
          >
            {step === Step.FindAnglePoint ? "Finished" : "Next Step"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;