export interface ModuleGradeInput {
  code: string;
  name: string;
  coefficient: number;
  credits: number;
  continuousAssessment: number | null;
  examGrade: number | null;
  reSitGrade?: number | null;
  ccWeight?: number; // default 0.40 (40%)
  examWeight?: number; // default 0.60 (60%)
  passingGrade?: number; // default 10.00
  eliminationMark?: number; // default 5.00
  isCompensable?: boolean;
}

export interface EvaluatedModuleResult {
  code: string;
  name: string;
  coefficient: number;
  credits: number;
  finalGrade: number;
  creditsEarned: number;
  status: 'validated' | 'compensated' | 'failed' | 're_sit';
  hasEliminationMark: boolean;
}

export interface SemesterCalculationResult {
  weightedAverage: number;
  totalCreditsEarned: number;
  totalRequiredCredits: number;
  isValidated: boolean;
  decision: 'admitted' | 'admitted_with_debts' | 're_sit' | 'failed';
  modules: EvaluatedModuleResult[];
}

export function calculateModuleFinalGrade(
  cc: number | null,
  exam: number | null,
  reSit: number | null = null,
  ccWeight = 0.4,
  examWeight = 0.6
): number {
  const effectiveExam = reSit !== null && reSit !== undefined ? Math.max(exam ?? 0, reSit) : (exam ?? 0);
  const effectiveCc = cc ?? 0;
  const grade = Number((effectiveCc * ccWeight + effectiveExam * examWeight).toFixed(2));
  return Math.min(20, Math.max(0, grade));
}

export function evaluateSemesterProgression(
  modules: ModuleGradeInput[],
  requiredCredits = 30
): SemesterCalculationResult {
  let totalWeightedPoints = 0;
  let totalCoefficients = 0;
  let hasAnyEliminationMark = false;

  // Step 1: Compute individual module final grades
  const evaluatedModules: EvaluatedModuleResult[] = modules.map((m) => {
    const finalGrade = calculateModuleFinalGrade(
      m.continuousAssessment,
      m.examGrade,
      m.reSitGrade,
      m.ccWeight ?? 0.4,
      m.examWeight ?? 0.6
    );

    const passingGrade = m.passingGrade ?? 10.0;
    const eliminationMark = m.eliminationMark ?? 5.0;
    const isEliminated = finalGrade < eliminationMark;

    if (isEliminated) {
      hasAnyEliminationMark = true;
    }

    totalWeightedPoints += finalGrade * m.coefficient;
    totalCoefficients += m.coefficient;

    const isValidated = finalGrade >= passingGrade;

    return {
      code: m.code,
      name: m.name,
      coefficient: m.coefficient,
      credits: m.credits,
      finalGrade,
      creditsEarned: isValidated ? m.credits : 0,
      status: isValidated ? 'validated' : isEliminated ? 'failed' : 're_sit',
      hasEliminationMark: isEliminated,
    };
  });

  // Step 2: Compute overall semester weighted average
  const weightedAverage =
    totalCoefficients > 0
      ? Number((totalWeightedPoints / totalCoefficients).toFixed(2))
      : 0;

  const isSemesterAveragePassing = weightedAverage >= 10.0;

  // Step 3: Apply Compensation Rules if average >= 10.0 and no elimination marks
  let totalCreditsEarned = 0;

  evaluatedModules.forEach((mod) => {
    if (mod.status === 'validated') {
      totalCreditsEarned += mod.credits;
    } else if (
      isSemesterAveragePassing &&
      !hasAnyEliminationMark &&
      mod.status === 're_sit'
    ) {
      // Compensated by general average
      mod.status = 'compensated';
      mod.creditsEarned = mod.credits;
      totalCreditsEarned += mod.credits;
    }
  });

  const isValidated = isSemesterAveragePassing && !hasAnyEliminationMark;

  let decision: 'admitted' | 'admitted_with_debts' | 're_sit' | 'failed' = 'failed';
  if (isValidated) {
    decision = 'admitted';
  } else if (totalCreditsEarned >= 20) {
    decision = 'admitted_with_debts';
  } else if (!hasAnyEliminationMark) {
    decision = 're_sit';
  } else {
    decision = 'failed';
  }

  return {
    weightedAverage,
    totalCreditsEarned,
    totalRequiredCredits: requiredCredits,
    isValidated,
    decision,
    modules: evaluatedModules,
  };
}
