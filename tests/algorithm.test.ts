import { describe, expect, it } from 'vitest';
import { generateAlgorithmSteps, generateRandomInput, validateInput } from '../src/utils/algorithm';

describe('unique paths animation snapshots', () => {
  it('records semantic steps with stable grid identities and valid focus counts', () => {
    const steps = generateAlgorithmSteps(3, 3);
    expect(steps[0].operation).toBe('init');
    expect(steps.at(-1)?.operation).toBe('done');
    expect(new Set(steps.map(step => step.operation)).size).toBeGreaterThan(1);
    for (const step of steps) {
      expect(step.narration.length).toBeGreaterThan(10);
      expect(step.gridState).toHaveLength(3);
      expect(step.gridState.every(row => row.length === 3)).toBe(true);
      expect(step.highlightedCells.filter(cell => cell.type === 'current').length).toBeLessThanOrEqual(1);
      expect(step.highlightedCells.filter(cell => cell.type === 'computed').length).toBeLessThanOrEqual(2);
      expect(step.codeLineHighlight.length).toBeGreaterThan(0);
      expect(new Set(step.annotations.map(annotation => annotation.id)).size).toBe(step.annotations.length);
      for (const annotation of step.annotations) {
        if (annotation.targetCell) expect(step.gridState[annotation.targetCell.row]?.[annotation.targetCell.col]).toBeDefined();
        if (annotation.arrowFrom) expect(step.gridState[annotation.arrowFrom.row]?.[annotation.arrowFrom.col]).toBeDefined();
        if (annotation.arrowTo) expect(step.gridState[annotation.arrowTo.row]?.[annotation.arrowTo.col]).toBeDefined();
      }
    }
    expect(steps.at(-1)?.variables.result).toBe(6);
  });

  it('computes the expected paths for single-row and single-column grids', () => {
    expect(generateAlgorithmSteps(1, 5).at(-1)?.variables.result).toBe(1);
    expect(generateAlgorithmSteps(5, 1).at(-1)?.variables.result).toBe(1);
  });

  it('accepts boundary dimensions and rejects invalid dimensions', () => {
    expect(validateInput(1, 100)).toEqual({ valid: true });
    expect(validateInput(0, 3).valid).toBe(false);
    expect(validateInput(3, 101).valid).toBe(false);
    expect(validateInput(2.5, 3).valid).toBe(false);
  });

  it('generates random dimensions accepted by the validator', () => {
    const input = generateRandomInput();
    expect(validateInput(input.m, input.n).valid).toBe(true);
  });
});
