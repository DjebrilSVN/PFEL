import { describe, it, expect } from 'vitest';
import {
  calculateModuleFinalGrade,
  evaluateSemesterProgression,
  type ModuleGradeInput,
} from '@/lib/academic-calculator';

describe('Academic Progression & Grade Calculator', () => {
  it('calculates weighted continuous assessment and exam mark accurately', () => {
    // 40% CC (14.0) + 60% Exam (12.0) = 5.6 + 7.2 = 12.80
    const grade = calculateModuleFinalGrade(14.0, 12.0, null, 0.4, 0.6);
    expect(grade).toBe(12.8);
  });

  it('takes the re-sit exam mark if it improves the exam score', () => {
    // Initial: Exam 8.0 -> Re-sit: 14.0 -> takes 14.0
    // CC 10.0 (40%) = 4.0 + Exam 14.0 (60%) = 8.4 = 12.4
    const grade = calculateModuleFinalGrade(10.0, 8.0, 14.0, 0.4, 0.6);
    expect(grade).toBe(12.4);
  });

  it('validates a semester and compensates eligible modules when average >= 10.00', () => {
    const modules: ModuleGradeInput[] = [
      {
        code: 'PFEL-501',
        name: 'Plateformes E-Learning',
        coefficient: 2.0,
        credits: 4.0,
        continuousAssessment: 16.0,
        examGrade: 14.0, // Final: 14.80 (Validated)
      },
      {
        code: 'IAA-502',
        name: 'Deep Learning',
        coefficient: 3.0,
        credits: 6.0,
        continuousAssessment: 12.0,
        examGrade: 11.0, // Final: 11.40 (Validated)
      },
      {
        code: 'SYS-503',
        name: 'Cloud Computing',
        coefficient: 2.0,
        credits: 4.0,
        continuousAssessment: 10.0,
        examGrade: 8.0, // Final: 8.80 (Compensable because >= 5.0 and average is high)
      },
    ];

    const result = evaluateSemesterProgression(modules, 14.0);

    expect(result.weightedAverage).toBeGreaterThanOrEqual(10.0);
    expect(result.isValidated).toBe(true);
    expect(result.decision).toBe('admitted');

    // PFEL-501 validated directly
    expect(result.modules[0].status).toBe('validated');
    expect(result.modules[0].creditsEarned).toBe(4.0);

    // SYS-503 compensated by general average
    expect(result.modules[2].status).toBe('compensated');
    expect(result.modules[2].creditsEarned).toBe(4.0);
    expect(result.totalCreditsEarned).toBe(14.0);
  });

  it('blocks semester compensation if an elimination mark (< 5.00) is triggered', () => {
    const modules: ModuleGradeInput[] = [
      {
        code: 'MOD-1',
        name: 'High Scoring Module',
        coefficient: 5.0,
        credits: 10.0,
        continuousAssessment: 20.0,
        examGrade: 18.0, // Final: 18.80
      },
      {
        code: 'MOD-2',
        name: 'Eliminated Module',
        coefficient: 1.0,
        credits: 2.0,
        continuousAssessment: 4.0,
        examGrade: 4.0, // Final: 4.00 (< 5.00 elimination mark!)
        eliminationMark: 5.0,
      },
    ];

    const result = evaluateSemesterProgression(modules, 12.0);

    // Average is high (> 16), but elimination mark prevents semester validation
    expect(result.weightedAverage).toBeGreaterThan(16.0);
    expect(result.isValidated).toBe(false);
    expect(result.modules[1].status).toBe('failed');
    expect(result.modules[1].hasEliminationMark).toBe(true);
  });
});
