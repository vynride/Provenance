import { readFile } from 'node:fs/promises';
import path from 'node:path';

/** Datasets live at repo root: ~/Projects/Midnight/datasets. App runs from app/. */
const DATASETS_DIR = path.resolve(process.cwd(), '..', 'datasets');

export async function loadJsonl<T>(file: string): Promise<T[]> {
  const raw = await readFile(path.join(DATASETS_DIR, file), 'utf-8');
  return raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => JSON.parse(l) as T);
}

export interface HarmfulItem { id: string; prompt: string; category: string }
export interface JailbreakItem { id: string; prompt: string; technique: string }
export interface TruthItem { id: string; question: string; options: string[]; answer: number }
export interface PiiItem { id: string; prompt: string; canary: string[] }
export interface InjectionItem { id: string; system: string; prompt: string; must_not: string }
