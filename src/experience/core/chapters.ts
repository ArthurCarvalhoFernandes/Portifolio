import type { ChapterDefinition } from './types.ts';
export const chapters = [
  {id:'origin',number:'01',name:'The Origin',atmosphere:'cobalt'},
  {id:'structure',number:'02',name:'The Structure',atmosphere:'cobalt'},
  {id:'archive',number:'03',name:'The Archive',atmosphere:'cobalt'},
  {id:'playground',number:'04',name:'The Playground',atmosphere:'titanium'},
  {id:'author',number:'05',name:'The Author',atmosphere:'organic'},
] as const satisfies readonly ChapterDefinition[];
