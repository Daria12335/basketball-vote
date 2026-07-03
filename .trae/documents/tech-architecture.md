## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React 投票页面"]
        B["React 数据统计面板"]
    end
    subgraph "数据层"
        C["LocalStorage 投票数据存储"]
        D["内存状态管理"]
    end
    A --> C
    A --> D
    B --> C
    B --> D
```

## 2. 技术说明
- 前端：React@18 + TailwindCSS@3 + Vite
- 初始化工具：Vite
- 后端：无（纯前端方案，数据存储在浏览器 LocalStorage）
- 数据库：无（使用 LocalStorage 模拟持久化，投票数据存于浏览器本地）

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 投票主页：球员展示、投票交互、排行榜 |
| /stats | 数据统计面板：投票概览、球员排名、数据导出 |

## 4. API定义
无后端API，所有数据操作在前端完成：
- `voteForPlayer(playerId)`: 为指定球员投票，更新 LocalStorage
- `getVotes()`: 获取所有球员的票数
- `getRanking()`: 获取按票数排序的排名
- `exportCSV()`: 导出投票数据为CSV文件

## 5. 服务端架构图
无后端服务

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    PLAYER {
        string id PK
        string name
        string number
        string position
        string team
        string photoUrl
        int voteCount
    }
    VOTE_RECORD {
        string id PK
        string playerId FK
        string timestamp
        string sessionId
    }
    PLAYER ||--o{ VOTE_RECORD : "receives"
```

### 6.2 数据定义
```javascript
// 球员数据结构
const playerSchema = {
  id: "string",          // 唯一标识
  name: "string",        // 球员姓名
  number: "string",      // 球衣号码
  position: "string",    // 场上位置 (PG/SG/SF/PF/C)
  team: "string",        // 所属球队
  photoUrl: "string",    // 照片URL
  voteCount: 0           // 当前票数
};

// 投票记录结构
const voteRecordSchema = {
  id: "string",          // 投票记录ID
  playerId: "string",    // 被投票球员ID
  timestamp: "string",   // 投票时间
  sessionId: "string"    // 用户会话标识（防刷票）
};
```

### 6.3 初始数据
20位球员数据将使用占位图初始化，待用户提供照片后替换。
