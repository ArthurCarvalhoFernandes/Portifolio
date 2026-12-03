export const chapterIds = ['origin', 'structure', 'archive', 'playground', 'author'] as const;
export type ChapterId = typeof chapterIds[number];
export type AtmosphereId = 'cobalt' | 'titanium' | 'organic';
export interface ChapterDefinition {
  id: ChapterId;
  number: string;
  name: string;
  atmosphere: AtmosphereId;
}
export interface ExperienceState {
  readonly activeChapter: ChapterId;
  readonly reducedMotion: boolean;
}
export function isChapterId(value: string): value is ChapterId {
  return chapterIds.some(id => id === value);
}
