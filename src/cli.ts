#!/usr/bin/env node
/**
 * QuickVec CLI - Command-line interface for the vector search engine
 * Zero external dependencies, pure Node.js
 */

import * as fs from 'fs';
import * as path from 'path';
import { QuickVecIndex } from './index';
import { DistanceMetric } from './distance';
import { QuickVecServer } from './server';

const VERSION = '1.0.0';

function printUsage(): void {
  console.log(`
  ⚡ QuickVec v${VERSION} - Lightweight High-Performance Vector Search Engine

  Usage:
    quickvec <command> [options]

  Commands:
    server [options]       Start HTTP API server
    search <file> <query> Search vectors from index file
    build <input> <output> Build index from JSON/CSV input
    stats <file>           Show index statistics
    bench [options]        Run performance benchmark
    demo                   Run interactive demo

  Server Options:
    --port <number>        Port to listen on (default: 7632)
    --host <string>        Host to bind to (default: 127.0.0.1)
    --file <path>          Load index from file
    --metric <metric>      Distance metric: cosine|euclidean|dot_product|manhattan|hamming

  Examples:
    quickvec server --port 8080
    quickvec build data.json index.qvec
    quickvec search index.qvec "[0.1, 0.2, 0.3]"
    quickvec bench --dimension 128 --count 10000
    quickvec demo
`);
}

function parseArgs(args: string[]): Record<string, string | boolean> {
  const parsed: Record<string, string | boolean> = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--')) {
      const key = args[i].slice(2);
      if (i + 1 < args.length && !args[i + 1].startsWith('--')) {
        parsed[key] = args[i + 1];
        i++;
      } else {
        parsed[key] = true;
      }
    } else {
      parsed._ = args[i];
    }
  }
  return parsed;
}

async function cmdServer(args: Record<string, string | boolean>): Promise<void> {
  const port = typeof args.port === 'string' ? parseInt(args.port) : 7632;
  const host = typeof args.host === 'string' ? args.host : '127.0.0.1';
  const indexFile = typeof args.file === 'string' ? args.file : undefined;
  const metricStr = typeof args.metric === 'string' ? args.metric : 'cosine';

  const metric = DistanceMetric[metricStr.toUpperCase() as keyof typeof DistanceMetric];
  if (!metric) {
    console.error(`  ❌ Unknown metric: ${metricStr}`);
    console.error('  Available: cosine, euclidean, dot_product, manhattan, hamming');
    process.exit(1);
  }

  let index: QuickVecIndex;
  if (indexFile) {
    console.log(`  📂 Loading index from: ${indexFile}`);
    index = await QuickVecIndex.load(indexFile);
    console.log(`  ✅ Loaded ${index.size} vectors`);
  } else {
    index = new QuickVecIndex({ metric });
  }

  const server = new QuickVecServer({ port, host, index });

  // Graceful shutdown
  process.on('SIGINT', async () => {
    console.log('\n  🛑 Shutting down...');
    await server.stop();
    process.exit(0);
  });

  await server.start();
}

async function cmdBuild(args: Record<string, string | boolean>): Promise<void> {
  const inputFile = args._ as string;
  const outputFile = args['2'] as string;
  if (!inputFile || !outputFile) {
    console.error('  ❌ Usage: quickvec build <input.json> <output.qvec>');
    process.exit(1);
  }

  console.log(`  📂 Reading input: ${inputFile}`);
  const raw = fs.readFileSync(inputFile, 'utf-8');
  const data = JSON.parse(raw);

  const items = Array.isArray(data) ? data : data.vectors || data.items || [];
  if (items.length === 0) {
    console.error('  ❌ No vectors found in input file');
    process.exit(1);
  }

  const metricStr = typeof args.metric === 'string' ? args.metric : 'cosine';
  const metric = DistanceMetric[metricStr.toUpperCase() as keyof typeof DistanceMetric] || DistanceMetric.COSINE;

  const index = new QuickVecIndex({ metric });
  for (const item of items) {
    if (item.id && item.vector) {
      index.add(item.id, item.vector, item.metadata);
    }
  }

  await index.save(outputFile);
  console.log(`  ✅ Built index: ${index.size} vectors → ${outputFile}`);
}

async function cmdSearch(args: Record<string, string | boolean>): Promise<void> {
  const indexFile = args._ as string;
  const queryStr = args['2'] as string;
  if (!indexFile || !queryStr) {
    console.error('  ❌ Usage: quickvec search <index.qvec> "<query_vector>"');
    process.exit(1);
  }

  const index = await QuickVecIndex.load(indexFile);
  const query = JSON.parse(queryStr);
  const k = typeof args.k === 'string' ? parseInt(args.k) : 5;

  console.log(`  🔍 Searching ${index.size} vectors (k=${k}, metric=${index.metric})...\n`);
  const results = index.search(query, k);

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    console.log(`  ${i + 1}. ${r.id} (score: ${r.score.toFixed(6)})`);
    if (r.metadata) {
      console.log(`     metadata: ${JSON.stringify(r.metadata)}`);
    }
  }
}

async function cmdStats(args: Record<string, string | boolean>): Promise<void> {
  const indexFile = args._ as string;
  if (!indexFile) {
    console.error('  ❌ Usage: quickvec stats <index.qvec>');
    process.exit(1);
  }

  const index = await QuickVecIndex.load(indexFile);
  const stats = index.stats();
  console.log(`
  📊 QuickVec Index Statistics
  ─────────────────────────
  Vectors:    ${stats.size}
  Dimension:  ${stats.dimension}
  Metric:     ${stats.metric}
  Memory:     ~${stats.memoryEstimate}
  `);
}

async function cmdBench(args: Record<string, string | boolean>): Promise<void> {
  const dimension = typeof args.dimension === 'string' ? parseInt(args.dimension) : 128;
  const count = typeof args.count === 'string' ? parseInt(args.count) : 10000;
  const k = typeof args.k === 'string' ? parseInt(args.k) : 10;
  const queries = typeof args.queries === 'string' ? parseInt(args.queries) : 100;

  console.log(`
  🏋️ QuickVec Benchmark
  ─────────────────────────
  Dimension:  ${dimension}
  Vectors:    ${count}
  Queries:    ${queries}
  K:          ${k}
  `);

  // Generate random vectors
  console.log('  📦 Generating random vectors...');
  const index = new QuickVecIndex({ metric: DistanceMetric.COSINE });
  const genStart = Date.now();

  for (let i = 0; i < count; i++) {
    const vec: number[] = [];
    for (let j = 0; j < dimension; j++) {
      vec.push(Math.random() * 2 - 1);
    }
    index.add(`vec_${i}`, vec);
  }

  const genTime = Date.now() - genStart;
  console.log(`  ✅ Generated ${count} vectors in ${genTime}ms`);

  // Benchmark search
  console.log('  🔍 Running search queries...');
  const searchTimes: number[] = [];

  for (let q = 0; q < queries; q++) {
    const query: number[] = [];
    for (let j = 0; j < dimension; j++) {
      query.push(Math.random() * 2 - 1);
    }

    const start = performance.now();
    index.search(query, k);
    const elapsed = performance.now() - start;
    searchTimes.push(elapsed);
  }

  const avgTime = searchTimes.reduce((a, b) => a + b, 0) / searchTimes.length;
  const minTime = Math.min(...searchTimes);
  const maxTime = Math.max(...searchTimes);
  const p95Time = searchTimes.sort((a, b) => a - b)[Math.floor(queries * 0.95)];

  console.log(`
  📈 Results
  ─────────────────────────
  Avg query time:  ${avgTime.toFixed(3)}ms
  Min query time:  ${minTime.toFixed(3)}ms
  Max query time:  ${maxTime.toFixed(3)}ms
  P95 query time:  ${p95Time.toFixed(3)}ms
  Throughput:      ${(queries / (avgTime / 1000)).toFixed(0)} queries/sec
  Index memory:    ~${index.stats().memoryEstimate}
  `);
}

async function cmdDemo(): Promise<void> {
  console.log(`
  ⚡ QuickVec Interactive Demo
  ═══════════════════════════════════════

  This demo creates a small index of word embeddings and performs similarity search.
  `);

  // Create a tiny word embedding demo
  const index = new QuickVecIndex({
    metric: DistanceMetric.COSINE,
    description: 'Demo word embeddings',
  });

  // Simulated 4D word embeddings (in reality these would be 768D from a model)
  const embeddings: Array<{ word: string; vec: number[] }> = [
    { word: 'king', vec: [0.9, 0.1, 0.8, 0.2] },
    { word: 'queen', vec: [0.85, 0.15, 0.75, 0.25] },
    { word: 'man', vec: [0.7, 0.2, 0.3, 0.1] },
    { word: 'woman', vec: [0.65, 0.25, 0.25, 0.15] },
    { word: 'apple', vec: [0.1, 0.9, 0.1, 0.8] },
    { word: 'orange', vec: [0.15, 0.85, 0.15, 0.75] },
    { word: 'car', vec: [0.5, 0.5, 0.5, 0.5] },
    { word: 'bicycle', vec: [0.45, 0.55, 0.45, 0.55] },
  ];

  for (const e of embeddings) {
    index.add(e.word, e.vec, { type: 'word' });
  }

  console.log(`  📦 Added ${index.size} word embeddings (4D simulated)\n`);

  // Search 1: Find similar to "king"
  console.log('  🔍 Query: "king" → Top 3 similar:');
  const results1 = index.search([0.9, 0.1, 0.8, 0.2], 3);
  for (const r of results1) {
    console.log(`     ${r.id} (distance: ${r.score.toFixed(4)})`);
  }

  // Search 2: Find similar to "apple"
  console.log('\n  🔍 Query: "apple" → Top 3 similar:');
  const results2 = index.search([0.1, 0.9, 0.1, 0.8], 3);
  for (const r of results2) {
    console.log(`     ${r.id} (distance: ${r.score.toFixed(4)})`);
  }

  // Search 3: Analogy - king - man + woman ≈ queen
  console.log('\n  🔍 Analogy: king - man + woman ≈ ?');
  const analogy: number[] = [
    0.9 - 0.7 + 0.65,
    0.1 - 0.2 + 0.25,
    0.8 - 0.3 + 0.25,
    0.2 - 0.1 + 0.15,
  ];
  const results3 = index.search(analogy, 3);
  for (const r of results3) {
    console.log(`     ${r.id} (distance: ${r.score.toFixed(4)})`);
  }

  console.log('\n  ✅ Demo complete! QuickVec is ready to use.\n');
}

// Main entry point
async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.length === 0 || args[0] === 'help' || args[0] === '--help' || args[0] === '-h') {
    printUsage();
    process.exit(0);
  }

  if (args[0] === '--version' || args[0] === '-v') {
    console.log(`QuickVec v${VERSION}`);
    process.exit(0);
  }

  const command = args[0];
  const parsedArgs = parseArgs(args.slice(1));

  try {
    switch (command) {
      case 'server':
        await cmdServer(parsedArgs);
        break;
      case 'build':
        await cmdBuild(parsedArgs);
        break;
      case 'search':
        await cmdSearch(parsedArgs);
        break;
      case 'stats':
        await cmdStats(parsedArgs);
        break;
      case 'bench':
        await cmdBench(parsedArgs);
        break;
      case 'demo':
        await cmdDemo();
        break;
      default:
        console.error(`  ❌ Unknown command: ${command}`);
        printUsage();
        process.exit(1);
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`  ❌ Error: ${message}`);
    process.exit(1);
  }
}

main();
