import { describe, expect, it } from 'vitest';
import { bmiOf, bmiRange } from './nutrition';
import type { Profile } from './types';

const person = (weight: number, height: number, age = 25): Profile => ({ weight, height, age, gender: 'male', goal: 'cut', activity: 'moderate' });

describe('BMI', () => {
  it('rekent met gewicht in kg en lengte in cm', () => {
    expect(bmiOf(person(77, 180))).toBe(23.8);
    expect(bmiOf(person(60, 165))).toBe(22);
  });
  it('gebruikt de grenzen voor volwassenen', () => {
    expect(bmiRange(person(55, 180))).toBe('low');
    expect(bmiRange(person(74, 200))).toBe('healthy');
    expect(bmiRange(person(100, 200))).toBe('high');
  });
  it('oordeelt niet over wie jonger is dan 18', () => {
    expect(bmiRange(person(50, 180, 17))).toBeUndefined();
  });
});
