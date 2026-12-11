export type Skill = 'reading' | 'listening' | 'speaking' | 'writing' | 'grammar' | 'vocabulary';
export type Localized = { hy: string; en: string };
export const pair = (hy: string, en: string): Localized => ({ hy, en });

export type Word = {
  id: string; word: string; hy: string; ipa: string; collocation: string; example: string;
  module: number; level: 'A2' | 'A2+' | 'B1'; definition?: string; synonym?: string; antonym?: string;
};
export type Question = {
  id: string; prompt: string; answers: string[]; explain: string; skill: Skill;
  options?: string[]; order?: string[]; rule?: string;
};
export type TextTask = { text: string; questions: Question[] };
export type ProductionTask = {
  title: string; prompt: Localized; target: string; model: string; cues: string[];
};
export type Lesson = {
  id: string; module: number; title: Localized; goal: Localized; rules: string[]; words: Word[];
  reading: TextTask; listening: TextTask; speaking: ProductionTask; writing: ProductionTask;
  practice: Question[]; assessment: Question[]; review?: Question[]; glossary?: Record<string, string>;
};
export type Grammar = {
  id: string; title: string; category: Localized; explain: string; contrast: string;
  forms: [string, string, string][]; examples: [string, string][]; mistake: string; practice: Question[];
};
export const question = (id: string, skill: Skill, prompt: string, answers: string | string[], explain: string, options?: string[], rule?: string, order?: string[]): Question =>
  ({ id, skill, prompt, answers: typeof answers === 'string' ? [answers] : answers, explain, options, rule, order });

export const skills: Record<Skill, Localized> = {
  reading: pair('Ընթերցանություն', 'Reading'), listening: pair('Լսողություն', 'Listening'),
  speaking: pair('Խոսք', 'Speaking'), writing: pair('Գրավոր խոսք', 'Writing'),
  grammar: pair('Քերականություն', 'Grammar'), vocabulary: pair('Բառապաշար', 'Vocabulary'),
};
