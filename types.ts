export interface Point {
  x: number;
  y: number;
  label?: string;
}

export enum Step {
  Intro = 0,
  DeriveEquation = 1,
  FindAreaPoint = 2,
  FindAnglePoint = 3,
}

export interface MathState {
  parabolaA: number;
  parabolaB: number;
  parabolaC: number;
  pointA: Point;
  pointB: Point;
  pointC: Point;
  currentP: Point | null; // For Step 2
  currentQ: Point | null; // For Step 3
}