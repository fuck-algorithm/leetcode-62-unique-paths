import { describe, expect, it } from 'vitest';
import { generateAlgorithmSteps, generateRandomInput, validateInput } from '../src/utils/algorithm';
import { algorithmCodes, getLineHighlightForStep } from '../src/utils/codeData';

describe('unique paths algorithm', () => {
  it('generates LeetCode sample result and semantic DP dependencies', () => {
    const steps = generateAlgorithmSteps(3, 7);
    expect(steps.at(-1)?.variables.result).toBe(28);
    expect(steps.at(-1)?.operation).toBe('done');
    const fill = steps.find(step => step.codeAnchor === 'fill');
    expect(fill?.highlightedCells.filter(cell => cell.type === 'computed')).toHaveLength(2);
    expect(fill?.annotations.filter(annotation => annotation.type === 'arrow')).toHaveLength(2);
  });
  it('maps semantic anchors to existing lines in all four languages', () => {
    for (const language of ['java', 'python', 'golang', 'javascript'] as const) {
      const code = algorithmCodes.find(item => item.language === language)!.code.split('\n');
      const steps = generateAlgorithmSteps(3, 7);
      for (const step of steps) {
        const lines = getLineHighlightForStep(language, step.codeAnchor);
        expect(lines.length, `${language}/${step.codeAnchor}`).toBeGreaterThan(0);
        expect(lines.every(line => line >= 1 && line <= code.length), `${language}/${step.codeAnchor}, lines=${lines}, codeLines=${code.length}`).toBe(true);
      }
    }
  });
  it('returns one path for a single row or column', () => {
    expect(generateAlgorithmSteps(1, 100).at(-1)?.variables.result).toBe(1);
    expect(generateAlgorithmSteps(100, 1).at(-1)?.variables.result).toBe(1);
  });
  it('rejects non-integers and dimensions outside the constraints', () => {
    for (const [m, n] of [[0, 2], [101, 2], [2, 0], [2, 101], [2.2, 3], [3, Number.NaN]]) {
      expect(validateInput(m, n).valid).toBe(false);
    }
  });
  it('accepts the full legal boundary and the default example', () => {
    expect(validateInput(1, 1).valid).toBe(true);
    expect(validateInput(100, 100).valid).toBe(true);
    expect(validateInput(3, 7).valid).toBe(true);
  });
  it('generates random valid dimensions', () => {
    for (let i = 0; i < 100; i++) {
      const input = generateRandomInput();
      expect(validateInput(input.m, input.n).valid).toBe(true);
    }
  });
});
