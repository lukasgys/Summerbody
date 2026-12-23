import { describe, expect, it } from 'vitest';
import { beatOf, moveOf, perRound, planOf } from '../data/moves';
import { LIBRARY } from '../data/variants';
import { secondsOf } from './level';

describe('samen tellen', () => {
  it('kan bij elke oefening met herhalingen, in een tempo dat je kunt volgen', () => {
    for (const { name, reps } of Object.values(LIBRARY)) {
      if (secondsOf(reps)) continue;
      expect(moveOf(name), name).toBeDefined();
      expect(beatOf(name), name).toBeGreaterThan(500);
      expect(beatOf(name), name).toBeLessThan(4500);
    }
  });
  it('telt per been twee keer, en wisselt anders halverwege', () => {
    expect(planOf('Lunges', '12 per been')).toEqual({ count: 12, rounds: 2, step: 1, turn: 12 });
    expect(planOf('Lunges naar achter', '20 (10 per been)')).toEqual({ count: 20, rounds: 1, step: 2, turn: 10 });
    expect(planOf('Mountain Climbers', '20 per been')).toEqual({ count: 20, rounds: 1, step: 1, turn: undefined });
    expect(planOf('Squats', '14-20 herhalingen', 16).count).toBe(16);
  });
  it('telt bij stappen links en rechts apart', () => {
    expect(perRound('High Knees')).toBe(2);
    expect(perRound('Squats')).toBe(1);
  });
});
