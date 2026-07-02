# 智能知识库问答助手

RAG + LangGraph Agent 驱动的知识库问答系统。

## 快速启动（本地开发）

### 后端

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API 文档：http://127.0.0.1:8000/docs

> 使用阿里云百炼时，系统环境变量 `DASHSCOPE_API_KEY` 会自动读取。

### 前端

```bash
cd frontend
npm install
npm run dev
```

前端地址：http://127.0.0.1:5173（Vite 代理 `/api` 到后端）

---

## Docker 一键部署

### 前置要求

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) 已安装并运行
- 阿里云百炼 API Key（`DASHSCOPE_API_KEY`）

### 部署步骤

**方式 A：使用系统环境变量（推荐）**

若已设置 `DASHSCOPE_API_KEY` 系统变量，直接启动：

```bash
docker compose up -d --build
```

**方式 B：使用 .env 文件**

```bash
cp .env.example .env
# 编辑 .env，填入 DASHSCOPE_API_KEY=sk-xxx
docker compose up -d --build
```

### 访问地址

| 服务 | 地址 |
|------|------|
| 前端（Web UI） | http://localhost:8080 |
| API 文档 | http://localhost:8080/docs |

### 常用命令

```bash
# 查看运行状态
docker compose ps

# 查看日志
docker compose logs -f

# 停止服务
docker compose down

# 停止并清除数据卷（会删除已上传文档和向量库）
docker compose down -v
```

### 数据持久化

文档、向量库、SQLite 数据库保存在 Docker 卷 `backend_data` 中，重启容器不会丢失。

---

## 功能页面

| 页面 | 路径 | 功能 |
|------|------|------|
| 智能对话 | `/` | SSE 流式问答、引用来源展示 |
| 知识库管理 | `/knowledge` | 拖拽上传、文档列表、状态轮询、删除 |

## API 概览

- `POST /api/v1/documents/upload` - 上传文档
- `GET /api/v1/documents` - 文档列表
- `DELETE /api/v1/documents/{id}` - 删除文档
- `POST /api/v1/chat` - Agent 同步问答
- `POST /api/v1/chat/stream` - SSE 流式问答

## Agent 工具

| 工具 | 功能 |
|------|------|
| `search_knowledge_base` | 向量检索知识库 |
| `list_documents` | 列出已上传文档 |
| `get_document_summary` | 获取文档内容概览 |

## 项目结构

```
project_work/
├── backend/          # FastAPI + LangGraph + ChromaDB
├── frontend/         # React + Vite + Tailwind
├── docker-compose.yml
└── .env.example
```
