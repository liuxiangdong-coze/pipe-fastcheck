import type { SpecCategory } from './types';
import { flangeCategory } from './flange';

/** 已接入「标准件速查框架」的类别。后续新增类别在此登记即可。 */
export const CATEGORIES: Record<string, SpecCategory> = {
  flange: flangeCategory,
};