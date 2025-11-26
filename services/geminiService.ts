import { GoogleGenAI } from "@google/genai";
import { Step } from "../types";

const getSystemInstruction = () => `
You are a friendly, encouraging mathematics tutor for middle/high school students.
Your goal is to explain the solution to a specific quadratic function geometry problem clearly and concisely.
Use LaTeX formatting for math expressions where possible (e.g., $y = ax^2+bx+c$).
Keep explanations short (under 100 words) and focused on the "Why" and "How".
`;

export const fetchExplanation = async (step: Step, context: string): Promise<string> => {
  if (!process.env.API_KEY) {
    return "API Key is missing. Please set the API_KEY environment variable to use AI explanations.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    let prompt = "";
    
    switch (step) {
      case Step.DeriveEquation:
        prompt = `
          Problem: Parabola passes through A(-1, 0), B(3, 0), C(0, 1).
          Explain how to find the analytical expression (equation) of the parabola.
          Mention using the intercept form or standard form.
        `;
        break;
      case Step.FindAreaPoint:
        prompt = `
          Problem: Find point P on the parabola above line BC such that Area(Triangle PBC) = 1.
          Current Context: ${context}.
          Explain the geometric approach (e.g., height distance from line BC) and how we solve for the coordinate.
        `;
        break;
      case Step.FindAnglePoint:
        prompt = `
          Problem: Find point Q on the axis of symmetry below the x-axis such that Angle BQC = Angle BAC.
          Current Context: ${context}.
          First, identify what Angle BAC is (hint: 45 degrees). Then explain how we look for Q on the symmetry line to match this angle.
        `;
        break;
      default:
        prompt = "Explain the overview of this quadratic geometry problem.";
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: getSystemInstruction(),
      }
    });

    return response.text || "Could not generate explanation.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I couldn't connect to the AI tutor right now.";
  }
};