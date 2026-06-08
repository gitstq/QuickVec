# ⚡ QuickVec

> **Lightweight High-Performance Vector Similarity Search Engine**
> Pure TypeScript, Zero External Dependencies, Built-in HTTP API Server

[English](#english) | [简体中文](#简体中文) | [繁體中文](#繁體中文)

---

<a href="https://github.com/gitstq/QuickVec"><img src="https://img.shields.io/badge/version-1.0.0-blue.svg" alt="Version"></a>
<a href="https://github.com/gitstq/QuickVec/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-green.svg" alt="License"></a>
<a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.3+-3178C6.svg" alt="TypeScript"></a>
<a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-16+-339933.svg" alt="Node.js"></a>
<img src="https://img.shields.io/badge/dependencies-0-success.svg" alt="Zero Dependencies">
<img src="https://img.shields.io/badge/tests-35%20passed-brightgreen.svg" alt="Tests">

---

## English

### 🎉 About QuickVec

**QuickVec** is a lightweight, high-performance vector similarity search engine built entirely in TypeScript with **zero external runtime dependencies**. It provides a complete solution for vector search operations — from in-memory indexing to HTTP API serving — making it ideal for AI applications, recommendation systems, semantic search, and RAG (Retrieval-Augmented Generation) pipelines.

**Why QuickVec?**
- 🚀 **Zero Dependencies** — No external packages at runtime, just pure TypeScript
- ⚡ **Fast Search** — Optimized brute-force exact search with multiple distance metrics
- 🌐 **HTTP API** — Built-in REST API server, ready to use as a microservice
- 💾 **Persistent Storage** — Save/load index to disk in JSON format
- 🔧 **5 Distance Metrics** — Cosine, Euclidean, Dot Product, Manhattan, Hamming
- 📦 **CLI Tool** — Full-featured command-line interface for quick operations
- 🧪 **Well Tested** — 35 unit tests with full coverage

**Inspired by** trending vector search engines like turbovec, but built from scratch with a focus on simplicity, zero-dependency deployment, and developer experience.

### ✨ Core Features

| Feature | Description |
|---------|-------------|
| 🔍 **Multi-Metric Search** | Cosine, Euclidean, Dot Product, Manhattan, Hamming distance |
| 📊 **Metadata Filtering** | Filter search results by custom metadata fields |
| 💾 **Index Persistence** | Save and load indices from disk |
| 🌐 **HTTP REST API** | Built-in server with full CRUD + search endpoints |
| ⚡ **Batch Operations** | Bulk add vectors for fast index building |
| 📈 **Threshold Search** | Search with configurable score thresholds |
| 🏋️ **Built-in Benchmark** | Performance testing tool included |
| 🔧 **Auto-Normalization** | Optional automatic L2 normalization on insert |

### 🚀 Quick Start

**Install:**
```bash
npm install
npm run build
```

**Run Demo:**
```bash
npx quickvec demo
```

**Start HTTP Server:**
```bash
npx quickvec server --port 7632
```

**Programmatic Usage:**
```typescript
import { createIndex } from 'quickvec';

// Create index with cosine distance
const index = createIndex({ metric: 'cosine' });

// Add vectors
index.add('doc1', [0.1, 0.2, 0.3, 0.4], { category: 'tech' });
index.add('doc2', [0.5, 0.6, 0.7, 0.8], { category: 'science' });
index.add('doc3', [0.15, 0.25, 0.35, 0.45], { category: 'tech' });

// Search for nearest neighbors
const results = index.search([0.12, 0.22, 0.32, 0.42], 3);
console.log(results);
// [
//   { id: 'doc1', score: 0.0003, metadata: { category: 'tech' } },
//   { id: 'doc3', score: 0.0012, metadata: { category: 'tech' } },
//   { id: 'doc2', score: 0.16, metadata: { category: 'science' } }
// ]

// Save to disk
await index.save('./my-index.qvec');
```

### 📖 HTTP API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check |
| `GET` | `/stats` | Index statistics |
| `POST` | `/vectors` | Add vectors (single or batch) |
| `GET` | `/vectors/:id` | Get vector by ID |
| `DELETE` | `/vectors/:id` | Delete vector |
| `POST` | `/search` | Search nearest neighbors |
| `POST` | `/search/threshold` | Search with score threshold |
| `POST` | `/save` | Save index to file |
| `POST` | `/load` | Load index from file |
| `POST` | `/clear` | Clear all vectors |

**Example API calls:**
```bash
# Add a vector
curl -X POST http://localhost:7632/vectors \
  -H "Content-Type: application/json" \
  -d '{"id": "item1", "vector": [0.1, 0.2, 0.3], "metadata": {"label": "test"}}'

# Search
curl -X POST http://localhost:7632/search \
  -H "Content-Type: application/json" \
  -d '{"vector": [0.1, 0.2, 0.3], "k": 5}'
```

### 💡 Design Philosophy & Roadmap

**Design Principles:**
- **Simplicity First** — Easy to understand, easy to use, easy to embed
- **Zero Runtime Dependencies** — No supply chain risk, no version conflicts
- **Correctness Over Speed** — Exact search results, no approximations
- **Developer Experience** — Clean API, comprehensive docs, helpful CLI

**Roadmap:**
- [ ] HNSW approximate nearest neighbor index
- [ ] Streaming bulk import from CSV/Parquet
- [ ] WebSocket real-time search API
- [ ] Docker container deployment
- [ ] Vector quantization (PQ/SQ) for memory efficiency
- [ ] Web dashboard for visual exploration

### 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/my-feature`)
3. Commit your changes (`git commit -m 'feat: add my feature'`)
4. Push to the branch (`git push origin feat/my-feature`)
5. Open a Pull Request

**Commit Convention:** Follow [Angular Commit Convention](https://conventionalcommits.org/) — `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.

### 📄 License

[MIT License](./LICENSE) © 2025 gitstq

---

## 简体中文

### 🎉 项目介绍

**QuickVec** 是一个轻量级高性能向量相似度搜索引擎，完全使用 TypeScript 构建，**运行时零外部依赖**。它提供了从内存索引到 HTTP API 服务的完整向量搜索解决方案，非常适合 AI 应用、推荐系统、语义搜索和 RAG（检索增强生成）流水线。

**为什么选择 QuickVec？**
- 🚀 **零依赖** — 运行时无需任何外部包，纯 TypeScript 实现
- ⚡ **快速搜索** — 优化的暴力精确搜索，支持多种距离度量
- 🌐 **HTTP API** — 内置 REST API 服务器，可直接作为微服务使用
- 💾 **持久化存储** — 支持将索引保存到磁盘（JSON 格式）
- 🔧 **5 种距离度量** — 余弦、欧氏、点积、曼哈顿、汉明距离
- 📦 **CLI 工具** — 功能完整的命令行工具
- 🧪 **充分测试** — 35 个单元测试，覆盖全面

### ✨ 核心特性

| 特性 | 说明 |
|------|------|
| 🔍 **多度量搜索** | 余弦、欧氏、点积、曼哈顿、汉明距离 |
| 📊 **元数据过滤** | 通过自定义元数据字段过滤搜索结果 |
| 💾 **索引持久化** | 保存和加载磁盘索引 |
| 🌐 **HTTP REST API** | 内置服务器，提供完整的增删查改 + 搜索接口 |
| ⚡ **批量操作** | 批量添加向量，快速构建索引 |
| 📈 **阈值搜索** | 可配置分数阈值的搜索 |
| 🏋️ **内置基准测试** | 内置性能测试工具 |
| 🔧 **自动归一化** | 插入时可选自动 L2 归一化 |

### 🚀 快速开始

**安装：**
```bash
npm install
npm run build
```

**运行演示：**
```bash
npx quickvec demo
```

**启动 HTTP 服务器：**
```bash
npx quickvec server --port 7632
```

**编程使用：**
```typescript
import { createIndex } from 'quickvec';

// 创建余弦距离索引
const index = createIndex({ metric: 'cosine' });

// 添加向量
index.add('文档1', [0.1, 0.2, 0.3, 0.4], { 分类: '技术' });
index.add('文档2', [0.5, 0.6, 0.7, 0.8], { 分类: '科学' });

// 搜索最近邻
const results = index.search([0.12, 0.22, 0.32, 0.42], 3);
console.log(results);

// 保存到磁盘
await index.save('./my-index.qvec');
```

### 📖 HTTP API 参考

| 方法 | 端点 | 说明 |
|------|------|------|
| `GET` | `/health` | 健康检查 |
| `GET` | `/stats` | 索引统计 |
| `POST` | `/vectors` | 添加向量（单个或批量） |
| `GET` | `/vectors/:id` | 按 ID 获取向量 |
| `DELETE` | `/vectors/:id` | 删除向量 |
| `POST` | `/search` | 搜索最近邻 |
| `POST` | `/search/threshold` | 带阈值的搜索 |
| `POST` | `/save` | 保存索引到文件 |
| `POST` | `/load` | 从文件加载索引 |
| `POST` | `/clear` | 清空所有向量 |

### 💡 设计思路与迭代规划

**设计原则：**
- **简洁优先** — 易于理解、易于使用、易于嵌入
- **零运行时依赖** — 无供应链风险、无版本冲突
- **正确性优先** — 精确搜索结果，不做近似
- **开发者体验** — 清晰的 API、完善的文档、实用的 CLI

**迭代规划：**
- [ ] HNSW 近似最近邻索引
- [ ] 流式批量导入（CSV/Parquet）
- [ ] WebSocket 实时搜索 API
- [ ] Docker 容器化部署
- [ ] 向量量化（PQ/SQ）节省内存
- [ ] Web 可视化仪表盘

### 🤝 贡献指南

欢迎贡献！请遵循以下步骤：

1. Fork 本仓库
2. 创建功能分支（`git checkout -b feat/my-feature`）
3. 提交更改（`git commit -m 'feat: add my feature'`）
4. 推送到分支（`git push origin feat/my-feature`）
5. 发起 Pull Request

**提交规范：** 遵循 [Angular 提交规范](https://conventionalcommits.org/) — `feat:`、`fix:`、`docs:`、`refactor:`、`test:`、`chore:`。

### 📄 开源协议

[MIT 协议](./LICENSE) © 2025 gitstq

---

## 繁體中文

### 🎉 專案介紹

**QuickVec** 是一個輕量級高效能向量相似度搜尋引擎，完全使用 TypeScript 建構，**執行期零外部依賴**。它提供了從記憶體索引到 HTTP API 服務的完整向量搜尋解決方案，非常適合 AI 應用、推薦系統、語義搜尋和 RAG（檢索增強生成）管線。

**為什麼選擇 QuickVec？**
- 🚀 **零依賴** — 執行期無需任何外部套件，純 TypeScript 實作
- ⚡ **快速搜尋** — 最佳化的暴力精確搜尋，支援多種距離度量
- 🌐 **HTTP API** — 內建 REST API 伺服器，可直接作為微服務使用
- 💾 **持久化儲存** — 支援將索引儲存到磁碟（JSON 格式）
- 🔧 **5 種距離度量** — 餘弦、歐氏、點積、曼哈頓、漢明距離
- 📦 **CLI 工具** — 功能完整的命令列工具
- 🧪 **充分測試** — 35 個單元測試，涵蓋全面

### ✨ 核心特性

| 特性 | 說明 |
|------|------|
| 🔍 **多度量搜尋** | 餘弦、歐氏、點積、曼哈頓、漢明距離 |
| 📊 **元資料過濾** | 透過自訂元資料欄位過濾搜尋結果 |
| 💾 **索引持久化** | 儲存和載入磁碟索引 |
| 🌐 **HTTP REST API** | 內建伺服器，提供完整的 CRUD + 搜尋介面 |
| ⚡ **批次操作** | 批次新增向量，快速建構索引 |
| 📈 **閾值搜尋** | 可配置分數閾值的搜尋 |
| 🏋️ **內建基準測試** | 內建效能測試工具 |
| 🔧 **自動正規化** | 插入時可選自動 L2 正規化 |

### 🚀 快速開始

**安裝：**
```bash
npm install
npm run build
```

**執行演示：**
```bash
npx quickvec demo
```

**啟動 HTTP 伺服器：**
```bash
npx quickvec server --port 7632
```

**程式設計使用：**
```typescript
import { createIndex } from 'quickvec';

// 建立餘弦距離索引
const index = createIndex({ metric: 'cosine' });

// 新增向量
index.add('doc1', [0.1, 0.2, 0.3, 0.4], { category: 'tech' });
index.add('doc2', [0.5, 0.6, 0.7, 0.8], { category: 'science' });

// 搜尋最近鄰
const results = index.search([0.12, 0.22, 0.32, 0.42], 3);
console.log(results);

// 儲存到磁碟
await index.save('./my-index.qvec');
```

### 📖 HTTP API 參考

| 方法 | 端點 | 說明 |
|------|------|------|
| `GET` | `/health` | 健康檢查 |
| `GET` | `/stats` | 索引統計 |
| `POST` | `/vectors` | 新增向量（單個或批次） |
| `GET` | `/vectors/:id` | 按 ID 取得向量 |
| `DELETE` | `/vectors/:id` | 刪除向量 |
| `POST` | `/search` | 搜尋最近鄰 |
| `POST` | `/search/threshold` | 帶閾值的搜尋 |
| `POST` | `/save` | 儲存索引到檔案 |
| `POST` | `/load` | 從檔案載入索引 |
| `POST` | `/clear` | 清空所有向量 |

### 💡 設計理念與迭代規劃

**設計原則：**
- **簡潔優先** — 易於理解、易於使用、易於嵌入
- **零執行期依賴** — 無供應鏈風險、無版本衝突
- **正確性優先** — 精確搜尋結果，不做近似
- **開發者體驗** — 清晰的 API、完善的文件、實用的 CLI

**迭代規劃：**
- [ ] HNSW 近似最近鄰索引
- [ ] 串流批次匯入（CSV/Parquet）
- [ ] WebSocket 即時搜尋 API
- [ ] Docker 容器化部署
- [ ] 向量量化（PQ/SQ）節省記憶體
- [ ] Web 視覺化儀表板

### 🤝 貢獻指南

歡迎貢獻！請遵循以下步驟：

1. Fork 本倉庫
2. 建立功能分支（`git checkout -b feat/my-feature`）
3. 提交變更（`git commit -m 'feat: add my feature'`）
4. 推送到分支（`git push origin feat/my-feature`）
5. 發起 Pull Request

**提交規範：** 遵循 [Angular 提交規範](https://conventionalcommits.org/) — `feat:`、`fix:`、`docs:`、`refactor:`、`test:`、`chore:`。

### 📄 開源協議

[MIT 協議](./LICENSE) © 2025 gitstq
