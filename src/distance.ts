/**
 * Distance Metrics - Collection of distance/similarity functions for vector comparison
 * All functions are pure, stateless, and optimized for performance
 */

export type DistanceFunction = (a: number[], b: number[]) => number;

export enum DistanceMetric {
  /** Cosine distance (1 - cosine_similarity). Range: [0, 2] */
  COSINE = 'cosine',
  /** Euclidean distance (L2 norm). Range: [0, +∞) */
  EUCLIDEAN = 'euclidean',
  /** Dot product similarity. Range: (-∞, +∞), higher = more similar */
  DOT_PRODUCT = 'dot_product',
  /** Manhattan distance (L1 norm). Range: [0, +∞) */
  MANHATTAN = 'manhattan',
  /** Hamming distance (for binary vectors). Range: [0, dimension] */
  HAMMING = 'hamming',
}

/** Cosine distance: 1 - (a·b) / (||a|| * ||b||) */
export function cosineDistance(a: number[], b: number[]): number {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  if (denominator === 0) return 1;
  return 1 - dotProduct / denominator;
}

/** Euclidean distance (L2): sqrt(sum((a_i - b_i)^2)) */
export function euclideanDistance(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const diff = a[i] - b[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}

/** Squared Euclidean distance (faster, same ordering) */
export function squaredEuclideanDistance(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const diff = a[i] - b[i];
    sum += diff * diff;
  }
  return sum;
}

/** Dot product: a·b (higher = more similar for normalized vectors) */
export function dotProductSimilarity(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

/** Manhattan distance (L1): sum(|a_i - b_i|) */
export function manhattanDistance(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += Math.abs(a[i] - b[i]);
  }
  return sum;
}

/** Hamming distance: count of differing positions (for binary vectors) */
export function hammingDistance(a: number[], b: number[]): number {
  let count = 0;
  for (let i = 0; i < a.length; i++) {
    if ((a[i] > 0) !== (b[i] > 0)) {
      count++;
    }
  }
  return count;
}

/** Get distance function by metric name */
export function getDistanceFunction(metric: DistanceMetric): DistanceFunction {
  switch (metric) {
    case DistanceMetric.COSINE:
      return cosineDistance;
    case DistanceMetric.EUCLIDEAN:
      return euclideanDistance;
    case DistanceMetric.DOT_PRODUCT:
      return dotProductSimilarity;
    case DistanceMetric.MANHATTAN:
      return manhattanDistance;
    case DistanceMetric.HAMMING:
      return hammingDistance;
    default:
      throw new Error(`Unknown distance metric: ${metric}`);
  }
}

/** Check if a metric is a similarity (higher = more similar) vs distance (lower = more similar) */
export function isSimilarityMetric(metric: DistanceMetric): boolean {
  return metric === DistanceMetric.DOT_PRODUCT;
}
