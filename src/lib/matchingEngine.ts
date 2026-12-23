export type CareerTrack =
  | 'Data Science & ML'
  | 'Software Engineering'
  | 'Product & Business Analytics'
  | 'Quantitative Research';

export interface MatcherProfileInput {
  cgpa: number; // 2.2 - 4.0
  ielts: number; // 5.5 - 8.5
  budgetBand: 'focused' | 'balanced' | 'flexible';
  track: CareerTrack;
  mathStrength: number; // 1 - 5
}

export interface ProgramMatchResult {
  id: string;
  program: string;
  focus: string;
  tuitionTier: 'focused' | 'balanced' | 'flexible';
  score: number;
  breakdown: {
    academic: number;
    language: number;
    alignment: number;
    budget: number;
  };
  rationale: string;
}

interface CandidateProgram {
  id: string;
  program: string;
  focus: string;
  track: CareerTrack;
  secondaryTrack: CareerTrack;
  targetCgpa: number;
  targetIelts: number;
  minMath: number;
  tuitionTier: 'focused' | 'balanced' | 'flexible';
  rationale: string;
}

const CANDIDATE_PROGRAMS: CandidateProgram[] = [
  {
    id: 'prog-msc-ads',
    program: 'MSc Advanced Data Science',
    focus: 'Applied ML, NLP, Statistical Inference & Research',
    track: 'Data Science & ML',
    secondaryTrack: 'Quantitative Research',
    targetCgpa: 3.1,
    targetIelts: 6.5,
    minMath: 3,
    tuitionTier: 'focused',
    rationale: 'Strong match for quantitative CS/Math graduates targeting applied ML engineering and analytics roles.',
  },
  {
    id: 'prog-msc-ai',
    program: 'MSc Artificial Intelligence & NLP',
    focus: 'Deep Learning, Transformers & Scalable Model Deployment',
    track: 'Data Science & ML',
    secondaryTrack: 'Software Engineering',
    targetCgpa: 3.35,
    targetIelts: 6.5,
    minMath: 4,
    tuitionTier: 'balanced',
    rationale: 'Prioritizes strong linear algebra foundations and hands-on coding readiness for modern language systems.',
  },
  {
    id: 'prog-msc-ba',
    program: 'MSc Business & Decision Analytics',
    focus: 'Forecasting, Optimization, Dashboards & Strategy',
    track: 'Product & Business Analytics',
    secondaryTrack: 'Data Science & ML',
    targetCgpa: 2.85,
    targetIelts: 6.0,
    minMath: 2,
    tuitionTier: 'focused',
    rationale: 'Balances practical decision science with stakeholder communication for product and operations careers.',
  },
  {
    id: 'prog-msc-se',
    program: 'MSc Software Engineering & Cloud Systems',
    focus: 'Distributed Architecture, APIs, Testing & Reliability',
    track: 'Software Engineering',
    secondaryTrack: 'Product & Business Analytics',
    targetCgpa: 2.95,
    targetIelts: 6.0,
    minMath: 3,
    tuitionTier: 'focused',
    rationale: 'Designed for CSE builders aiming to ship scalable full-stack platforms and production APIs.',
  },
  {
    id: 'prog-msc-stat',
    program: 'MSc Applied Mathematics & Statistics',
    focus: 'Bayesian Modeling, Stochastic Processes & Optimization',
    track: 'Quantitative Research',
    secondaryTrack: 'Data Science & ML',
    targetCgpa: 3.4,
    targetIelts: 6.5,
    minMath: 4,
    tuitionTier: 'flexible',
    rationale: 'Deep analytical training ideal for thesis-driven students pursuing research labs or PhD pathways.',
  },
];

const BUDGET_RANK: Record<'focused' | 'balanced' | 'flexible', number> = {
  focused: 1,
  balanced: 2,
  flexible: 3,
};

export function evaluateProgramMatches(input: MatcherProfileInput): ProgramMatchResult[] {
  return CANDIDATE_PROGRAMS.map((prog) => {
    const cgpaRatio = Math.min(1, Math.max(0.35, input.cgpa / prog.targetCgpa));
    const academic = Math.round(cgpaRatio * 30);

    const ieltsRatio = Math.min(1, Math.max(0.4, input.ielts / prog.targetIelts));
    const language = Math.round(ieltsRatio * 20);

    let trackPoints = 14;
    if (prog.track === input.track) trackPoints = 25;
    else if (prog.secondaryTrack === input.track) trackPoints = 20;

    const mathDelta = input.mathStrength - prog.minMath;
    const mathPoints = mathDelta >= 0 ? 10 : Math.max(3, 10 + mathDelta * 2.5);
    const alignment = Math.round(trackPoints + mathPoints);

    const budgetDiff = BUDGET_RANK[input.budgetBand] - BUDGET_RANK[prog.tuitionTier];
    const budget = budgetDiff >= 0 ? 15 : budgetDiff === -1 ? 9 : 4;

    const score = Math.min(99, academic + language + alignment + budget);

    return {
      id: prog.id,
      program: prog.program,
      focus: prog.focus,
      tuitionTier: prog.tuitionTier,
      score,
      breakdown: { academic, language, alignment, budget },
      rationale: prog.rationale,
    };
  }).sort((a, b) => b.score - a.score);
}
