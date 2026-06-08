/**
 * Public API - Convenience functions for quick usage
 */

import { Vector } from './vector';
import { QuickVecIndex, IndexConfigOptions, SearchResult } from './index';
import { DistanceMetric } from './distance';

/**
 * Create a new QuickVec index with the given configuration
 */
export function createIndex(options?: IndexConfigOptions): QuickVecIndex {
  return new QuickVecIndex(options);
}

/**
 * One-shot search: create a temporary index, add vectors, and search
 * Useful for quick, one-off searches without managing an index
 */
export function search(
  dataset: Array<{ id: string; vector: number[]; metadata?: Record<string, unknown> }>,
  query: number[],
  k: number = 10,
  metric: DistanceMetric = DistanceMetric.COSINE
): SearchResult[] {
  const index = new QuickVecIndex({ metric });
  index.addBatch(dataset);
  return index.search(query, k);
}

// Re-export types
export type { SearchResult, IndexConfigOptions };
