export type Tier = 'Foundation' | 'Standard' | 'Challenge';

export interface LearningOutcome {
  id: string;
  code: string;
  description: string;
  testedIn: string[];
}

export interface MustMasterItem {
  item: string;
  verdict: string;
  meaning: string;
}

export interface FormulaSplitItem {
  formula: string;
  status: 'Given' | 'Must memorise';
  notes: string;
}

export interface DefinitionItem {
  id: string;
  term: string;
  modelAnswer: string;
  lines: number;
}

export interface MarkCodeInfo {
  code: 'M1' | 'A1' | 'B1' | 'C1';
  name: string;
  description: string;
}

export interface Module1Data {
  radarIntro: string;
  examFocus: { paper: string; focus: string }[];
  markCodes: MarkCodeInfo[];
  numbersConvention: string;
  learningOutcomes: LearningOutcome[];
  mustMaster: MustMasterItem[];
  formulaSplitNote: string;
  formulaSplit: FormulaSplitItem[];
  definitions: DefinitionItem[];
}

export interface CyuPart {
  label: string;
  marks: number;
  prompt: string;
  solution: string;
  finalAnswer: string;
}

export interface CyuBlock {
  title: string;
  parts: CyuPart[];
}

export interface Module2Section {
  id: string;
  lo: string;
  title: string;
  content: string;
  cyu: CyuBlock;
}

export interface MasterFormat {
  howToSpot: string;
  recipe: string[];
  seabPhrasing: string[];
  quickTrapCheck: string[];
}

export interface QuestionPart {
  label: string;
  marks: number;
  spaceType?: 'none' | 'grid';
  prompt: string;
  finalAnswer: string;
  analysis: string;
  strategy: string;
  working: string;
  trap: string;
  takeaway: string;
}

export interface QuestionItem {
  id: string;
  shortLabel: string;
  title: string | null;
  marks: number;
  tier: Tier | null;
  stem: string;
  parts: QuestionPart[];
}

export interface QuestionTypeItem {
  id: string;
  slug: string;
  title: string;
  skills: string[];
  questionCount: number;
  totalMarks: number;
  format: MasterFormat;
  questions: QuestionItem[];
}

export interface McqOption {
  letter: 'A' | 'B' | 'C' | 'D';
  text: string;
}

export interface McqDistractor {
  letter: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface McqItem {
  id: string;
  marks: number;
  stem: string;
  options: McqOption[];
  correct: 'A' | 'B' | 'C' | 'D';
  analysis: string;
  workingSummary: string;
  distractors: McqDistractor[];
  trap: string;
  takeaway: string;
}

export interface Module4Data {
  introNote: string;
  mcqs: McqItem[];
  structured: QuestionItem;
}

export interface Chapter02Data {
  chapter: string;
  title: string;
  syllabus: string;
  module1: Module1Data;
  module2: Module2Section[];
  questionTypes: QuestionTypeItem[];
  module4: Module4Data;
}
