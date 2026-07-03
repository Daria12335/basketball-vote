# 篮球全明星投票平台 - 部署指南

本项目为一体化 Node.js 应用（React 前端 + Express 后端 + SQLite 数据库），部署只需要一个 Node.js 环境。

## 快速开始（本地生产模式）

```bash
npm install
npm run build
npm start
# 访问 http://localhost:3001
```

## 环境变量

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| `PORT` | `3001` | 服务监听端口 |
| `DATA_DIR` | `./data` | SQLite 数据库存放目录 |
| `NODE_ENV` | - | 设为 `production` 启用前端静态文件服务 |

## 部署方案

### 方案一：Render（推荐，最简单）

Render 是一个 PaaS 平台，支持 Node.js 服务，有免费额度。

1. 将项目推送到 GitHub
2. 登录 [render.com](https://render.com)
3. 点击 "New" → "Web Service"
4. 选择你的 GitHub 仓库
5. 填写配置：
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Environment**: Node
   - 环境变量添加：`NODE_ENV=production`
6. 点击部署，等待完成即可获得公网域名

> 注意：Render 免费版会休眠，首次访问需要等几秒唤醒。投票数据存在 SQLite 文件中，Render 磁盘是临时的，如需持久化建议用付费版磁盘挂载。

### 方案二：Railway

1. [railway.app](https://railway.app) 注册登录
2. 新建项目 → "Deploy from GitHub repo"
3. 选择仓库，自动识别 Node 项目
4. 配置启动命令为 `npm start`
5. 添加环境变量 `NODE_ENV=production`
6. 部署完成后会分配公网域名

### 方案三：云服务器（腾讯云/阿里云/华为云）

适合长期稳定使用，推荐 2核2G 轻量应用服务器（约 50 元/月）。

```bash
# 1. 安装 Node.js (>= 18)
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs

# 2. 上传项目文件到服务器
# (用 scp 或 git clone)

# 3. 进入项目目录
cd /path/to/project

# 4. 安装依赖并构建
npm install
npm run build

# 5. 用 PM2 后台运行
npm install -g pm2
pm2 start npm --name "basketball-vote" -- start
pm2 save
pm2 startup

# 6. 配置 nginx 反向代理（可选，推荐）
# 将域名指向服务器，用 nginx 转发到 3001 端口
```

### 方案四：Vercel（仅前端，后端需另部署）

如果用 Vercel 托管前端，需要将后端单独部署到支持 Node.js 的平台。前端通过环境变量配置 API 地址。

> 不推荐此方案，因为本项目已一体化，单一服务部署更简单。

## 项目结构

```
├── api/              # 后端 Express 服务
│   ├── index.ts      # 服务入口 + API 路由
│   └── db.ts         # SQLite 数据库操作
├── shared/           # 前后端共享数据
│   └── players.ts    # 球员数据（修改这里即可更换球员）
├── src/              # React 前端
├── dist/             # 前端构建产物（build 后生成）
└── data/             # SQLite 数据库（运行后生成）
```

## 修改球员信息

编辑 [shared/players.ts](shared/players.ts) 文件，替换球员姓名、号码、位置、队伍、照片URL。修改后重新 `npm run build` 并重启服务。

## 数据导出

- 访问 `/stats` 页面，点击"导出CSV"下载完整投票数据
- 或直接访问 `/api/export` 下载

## 数据重置

- 访问 `/stats` 页面，点击"重置数据"清空所有投票
- 或调用 API：`POST /api/reset`

## 防刷票机制

- 每个用户（基于 sessionId，存在浏览器 localStorage）对每位球员只能投一票
- 投票记录包含 IP 地址，方便排查异常

## 性能说明

- SQLite WAL 模式支持高并发读取
- 百人规模投票毫无压力，千人级别也能应对
- 如预计万人以上规模，建议更换为 MySQL/PostgreSQL
