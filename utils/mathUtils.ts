import { Point } from '../types';

export const calculateParabolaY = (x: number, a: number, b: number, c: number) => {
  return a * x * x + b * x + c;
};

// Calculate area of triangle given 3 points
export const calculateTriangleArea = (p1: Point, p2: Point, p3: Point) => {
  return 0.5 * Math.abs(
    p1.x * (p2.y - p3.y) + 
    p2.x * (p3.y - p1.y) + 
    p3.x * (p1.y - p2.y)
  );
};

// Calculate angle between three points: B-Q-C (Angle at Q)
export const calculateAngleBQC = (B: Point, Q: Point, C: Point): number => {
  // Vector QB
  const v1 = { x: B.x - Q.x, y: B.y - Q.y };
  // Vector QC
  const v2 = { x: C.x - Q.x, y: C.y - Q.y };

  const dot = v1.x * v2.x + v1.y * v2.y;
  const mag1 = Math.sqrt(v1.x * v1.x + v1.y * v1.y);
  const mag2 = Math.sqrt(v2.x * v2.x + v2.y * v2.y);

  if (mag1 === 0 || mag2 === 0) return 0;

  const cosTheta = dot / (mag1 * mag2);
  // Clamp for floating point errors
  const clampedCos = Math.max(-1, Math.min(1, cosTheta));
  return Math.acos(clampedCos) * (180 / Math.PI); // Degrees
};

export const solveQuadratic = (a: number, b: number, c: number): number[] => {
  const delta = b * b - 4 * a * c;
  if (delta < 0) return [];
  if (delta === 0) return [-b / (2 * a)];
  return [
    (-b + Math.sqrt(delta)) / (2 * a),
    (-b - Math.sqrt(delta)) / (2 * a)
  ];
};