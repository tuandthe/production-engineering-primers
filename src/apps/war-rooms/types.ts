import type { BiText } from '../../core/i18n';
import type {
  IsoAnnotationSpec,
  IsoEdgeSpec,
  IsoNodeSpec,
  IsoPacketFlowSpec,
} from '../../engine/iso-blocks';

export interface MetricChip {
  label: BiText;
  value: string;
  level?: 'good' | 'warn' | 'bad' | 'neutral';
}

export interface CalloutBox {
  kind: 'problem' | 'idea' | 'warn' | 'takeaway';
  title: BiText;
  body: BiText;
}

export interface SceneSpec {
  nodes: IsoNodeSpec[];
  edges: IsoEdgeSpec[];
  flows?: IsoPacketFlowSpec[];
  annotations?: IsoAnnotationSpec[];
  legend?: Array<{ kind: IsoPacketFlowSpec['kind']; label: BiText }>;
}

export interface StepChangeItem {
  kind: 'add' | 'mod' | 'warn';
  text: BiText;
}

export interface CodeCompareSpec {
  lang: string;
  badLabel?: BiText;
  goodLabel?: BiText;
  bad: string;
  good: string;
}

export interface ThinkPromptSpec {
  question: BiText;
  answer: BiText;
}

export interface LessonStep {
  shortLabel: BiText;
  badge: { text: BiText; tone: 'problem' | 'idea' | 'technique' | 'fix' | 'recap' };
  title: BiText;
  analogy?: BiText;
  paragraphs: BiText[];
  codeCompare?: CodeCompareSpec;
  think?: ThinkPromptSpec;
  changes?: StepChangeItem[];
  callout?: CalloutBox;
  metrics: MetricChip[];
  scene: SceneSpec;
  checksCompleted?: number;
}

export interface Lesson {
  id: string;
  chapterId: string;
  title: BiText;
  subtitle: BiText;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Senior';
  goals: BiText[];
  steps: LessonStep[];
}

export interface Chapter {
  id: string;
  num: string;
  color: string;
  title: BiText;
  lessons: Lesson[];
}

export interface IncidentOption {
  id: string;
  key: 'A' | 'B' | 'C' | 'D';
  text: BiText;
  correct: boolean;
  explanation: BiText;
  takeaway?: BiText;
  afterMetrics?: MetricChip[];
  afterScene?: SceneSpec;
}

export interface IncidentExercise {
  id: string;
  kind: 'incident';
  topic: BiText;
  level: 'Beginner' | 'Intermediate' | 'Senior';
  duration: string;
  title: BiText;
  story: BiText[];
  question: BiText;
  metrics: MetricChip[];
  scene: SceneSpec;
  options: IncidentOption[];
  lessonRef: string;
}

export interface SpofExercise {
  id: string;
  kind: 'spof';
  topic: BiText;
  level: 'Beginner' | 'Intermediate' | 'Senior';
  duration: string;
  title: BiText;
  prompt: BiText;
  spofNodeIds: string[];
  baseMetrics: MetricChip[];
  baseScene: SceneSpec;
  nodeImpact: Record<
    string,
    {
      isSpof: boolean;
      title: BiText;
      explanation: BiText;
      metrics: MetricChip[];
      downNodeIds: string[];
    }
  >;
  lessonRef: string;
}

export interface MathQuestion {
  prompt: BiText;
  choices: string[];
  answerIdx: number;
  formula: BiText;
}

export interface MathExercise {
  id: string;
  kind: 'math';
  topic: BiText;
  level: 'Beginner' | 'Intermediate' | 'Senior';
  duration: string;
  title: BiText;
  intro: BiText;
  questions: MathQuestion[];
  lessonRef: string;
}

export interface QuizExercise {
  id: string;
  kind: 'quiz';
  topic: BiText;
  level: 'Beginner' | 'Intermediate' | 'Senior';
  duration: string;
  title: BiText;
  questions: MathQuestion[];
  lessonRef: string;
}

export type PracticeExercise = IncidentExercise | SpofExercise | MathExercise | QuizExercise;

export interface BlueprintStage {
  scaleLabel: string;
  usersLabel: BiText;
  title: BiText;
  summary: BiText;
  metrics: MetricChip[];
  newAtThisSize: Array<{ title: BiText; desc: BiText; lessonRef?: string; lessonBadge?: string }>;
  notYet: Array<{ title: BiText; desc: BiText }>;
  scene: SceneSpec;
}

export interface BlueprintSpec {
  id: string;
  title: BiText;
  subtitle: BiText;
  tags: BiText[];
  stages: BlueprintStage[];
}

export interface CheatsheetEntry {
  name: BiText;
  symptom: BiText;
  fix: BiText;
  lessonRef: string;
  lessonLabel: BiText;
}

export interface CheatsheetPage {
  id: string;
  group: 'module' | 'cross';
  title: BiText;
  subtitle: BiText;
  rows: CheatsheetEntry[];
}
