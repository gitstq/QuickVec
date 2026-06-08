/**
 * HTTP Server - REST API for QuickVec
 * Provides a simple HTTP interface for vector operations
 * Zero external dependencies - uses only Node.js built-in http module
 */

import * as http from 'http';
import { URL } from 'url';
import { QuickVecIndex, SearchResult } from './index';
import { DistanceMetric } from './distance';

export interface ServerOptions {
  /** Port to listen on (default: 7632) */
  port?: number;
  /** Host to bind to (default: '127.0.0.1') */
  host?: string;
  /** Pre-loaded index */
  index?: QuickVecIndex;
  /** Index file to load on startup */
  indexFile?: string;
}

export class QuickVecServer {
  private _server: http.Server | null = null;
  private _index: QuickVecIndex;
  private _port: number;
  private _host: string;

  constructor(options: ServerOptions = {}) {
    this._port = options.port ?? 7632;
    this._host = options.host ?? '127.0.0.1';
    this._index = options.index ?? new QuickVecIndex();
  }

  get index(): QuickVecIndex {
    return this._index;
  }

  get port(): number {
    return this._port;
  }

  get url(): string {
    return `http://${this._host}:${this._port}`;
  }

  /** Start the HTTP server */
  async start(): Promise<void> {
    return new Promise((resolve, reject) => {
      this._server = http.createServer(this._handleRequest.bind(this));

      this._server.on('error', (err) => {
        reject(err);
      });

      this._server.listen(this._port, this._host, () => {
        console.log(`\n  ⚡ QuickVec Server running at ${this.url}`);
        console.log(`  📊 Index: ${this._index.size} vectors, ${this._index.metric} metric\n`);
        resolve();
      });
    });
  }

  /** Stop the HTTP server */
  async stop(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this._server) {
        resolve();
        return;
      }
      this._server.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  private async _handleRequest(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url || '/', `http://${req.headers.host}`);
    const path = url.pathname;
    const method = req.method || 'GET';

    try {
      let result: unknown;
      let status = 200;

      // Route: GET /health
      if (method === 'GET' && path === '/health') {
        result = { status: 'ok', version: '1.0.0', uptime: process.uptime() };
      }
      // Route: GET /stats
      else if (method === 'GET' && path === '/stats') {
        result = this._index.stats();
      }
      // Route: POST /vectors
      else if (method === 'POST' && path === '/vectors') {
        const body = await this._readBody(req);
        const data = JSON.parse(body);
        const items = Array.isArray(data) ? data : [data];
        const added: string[] = [];
        for (const item of items) {
          if (!item.id || !item.vector) {
            throw new Error('Each item must have "id" and "vector" fields');
          }
          this._index.add(item.id, item.vector, item.metadata);
          added.push(item.id);
        }
        result = { added, count: this._index.size };
        status = 201;
      }
      // Route: GET /vectors/:id
      else if (method === 'GET' && path.startsWith('/vectors/')) {
        const id = path.slice('/vectors/'.length);
        const record = this._index.get(decodeURIComponent(id));
        if (!record) {
          status = 404;
          result = { error: `Vector "${id}" not found` };
        } else {
          result = {
            id: record.id,
            vector: record.vector.toArray(),
            metadata: record.metadata,
          };
        }
      }
      // Route: DELETE /vectors/:id
      else if (method === 'DELETE' && path.startsWith('/vectors/')) {
        const id = path.slice('/vectors/'.length);
        const deleted = this._index.remove(decodeURIComponent(id));
        result = { deleted, count: this._index.size };
        if (!deleted) status = 404;
      }
      // Route: POST /search
      else if (method === 'POST' && path === '/search') {
        const body = await this._readBody(req);
        const data = JSON.parse(body);
        if (!data.vector) throw new Error('Missing "vector" field');
        const k = typeof data.k === 'number' ? data.k : 10;
        const results = this._index.search(data.vector, k);
        result = { query: data.vector, k, results, count: results.length };
      }
      // Route: POST /search/threshold
      else if (method === 'POST' && path === '/search/threshold') {
        const body = await this._readBody(req);
        const data = JSON.parse(body);
        if (!data.vector) throw new Error('Missing "vector" field');
        if (typeof data.threshold !== 'number') throw new Error('Missing "threshold" field');
        const results = this._index.searchThreshold(data.vector, data.threshold);
        result = { query: data.vector, threshold: data.threshold, results, count: results.length };
      }
      // Route: POST /clear
      else if (method === 'POST' && path === '/clear') {
        this._index.clear();
        result = { cleared: true, count: 0 };
      }
      // Route: POST /save
      else if (method === 'POST' && path === '/save') {
        const body = await this._readBody(req);
        const data = JSON.parse(body);
        if (!data.filepath) throw new Error('Missing "filepath" field');
        await this._index.save(data.filepath);
        result = { saved: true, filepath: data.filepath };
      }
      // Route: POST /load
      else if (method === 'POST' && path === '/load') {
        const body = await this._readBody(req);
        const data = JSON.parse(body);
        if (!data.filepath) throw new Error('Missing "filepath" field');
        const loadedIndex = await QuickVecIndex.load(data.filepath);
        this._index = loadedIndex;
        result = { loaded: true, filepath: data.filepath, count: loadedIndex.size };
      }
      // 404
      else {
        status = 404;
        result = {
          error: 'Not Found',
          availableEndpoints: [
            'GET  /health',
            'GET  /stats',
            'POST /vectors',
            'GET  /vectors/:id',
            'DELETE /vectors/:id',
            'POST /search',
            'POST /search/threshold',
            'POST /clear',
            'POST /save',
            'POST /load',
          ],
        };
      }

      this._sendJSON(res, result, status);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      this._sendJSON(res, { error: message }, 400);
    }
  }

  private _readBody(req: http.IncomingMessage): Promise<string> {
    return new Promise((resolve, reject) => {
      let body = '';
      req.on('data', (chunk) => { body += chunk; });
      req.on('end', () => resolve(body));
      req.on('error', reject);
    });
  }

  private _sendJSON(res: http.ServerResponse, data: unknown, status: number): void {
    const json = JSON.stringify(data, null, 2);
    res.writeHead(status, {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(json),
    });
    res.end(json);
  }
}
