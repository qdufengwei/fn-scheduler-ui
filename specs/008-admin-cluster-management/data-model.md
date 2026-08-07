# Data Model: 管理员 - 集群管理

**Version**: 1.0  
**Date**: 2026-08-07  
**Spec**: [spec.md](./spec.md)

---

## 1. 核心实体

### ClusterInfo (集群信息)

集群是算力资源的物理集合，管理员通过集群管理页面查看和管理所有集群的资源概况。

```typescript
interface ClusterInfo {
  /** 集群 ID，主键 */
  id: number;

  /** 集群名称，唯一标识 */
  name: string;

  /** 所属地理区域，如：华东、华北、海外 */
  region: string;

  /** 业务分组编号或名称 */
  group: string;

  /** 云服务供应商，如：阿里云、腾讯云、AWS */
  provider: string;

  /** 集群内节点数量 */
  nodeCount: number;

  /** CPU 总核心数 */
  cpuTotal: number;

  /** 内存总量（GB） */
  memoryTotal: number;

  /** 磁盘总量（TB） */
  diskTotal: number;

  /** 集群状态 */
  status: ClusterStatus;

  /** 创建时间（ISO 8601 格式） */
  createdAt: string;
}
```

### ClusterStatus (集群状态枚举)

```typescript
type ClusterStatus = '运行中' | '离线' | '维护中';
```

| 状态   | 说明         | UI 标签颜色    |
| ------ | ------------ | -------------- |
| 运行中 | 集群正常运行 | 绿色 (success) |
| 离线   | 集群不可用   | 红色 (danger)  |
| 维护中 | 集群正在维护 | 橙色 (warning) |

---

## 2. 数据验证规则

### 字段约束

| 字段        | 约束             | 说明          |
| ----------- | ---------------- | ------------- |
| id          | 必填，正整数     | 唯一标识符    |
| name        | 必填，非空字符串 | 支持中英文    |
| region      | 必填，非空字符串 | 地理区域名称  |
| group       | 必填，非空字符串 | 分组标识      |
| provider    | 必填，非空字符串 | 供应商名称    |
| nodeCount   | 必填，非负整数   | ≥ 0           |
| cpuTotal    | 必填，正整数     | > 0           |
| memoryTotal | 必填，正数       | > 0，单位 GB  |
| diskTotal   | 必填，正数       | > 0，单位 TB  |
| status      | 必填，枚举值     | 三者之一      |
| createdAt   | 必填，日期时间   | ISO 8601 格式 |

### 格式化规则

```typescript
// CPU 格式化：整数 + "核"
formatCpu(cpu: number): string => `${cpu}核`

// 内存格式化：保留 2 位小数 + "GB"
formatMemory(gb: number): string => `${gb.toFixed(2)} GB`

// 磁盘格式化：保留 2 位小数 + "TB"
formatDisk(tb: number): string => `${tb.toFixed(2)} TB`

// 日期格式化：YYYY-MM-DD HH:mm:ss
formatDate(isoString: string): string => dayjs(isoString).format('YYYY-MM-DD HH:mm:ss')
```

---

## 3. 关系图

```
┌─────────────────────────────────────────────────┐
│              ClusterInfo (集群)                 │
├─────────────────────────────────────────────────┤
│ + id: number (PK)                               │
│ + name: string                                  │
│ + region: string                                │
│ + group: string                                 │
│ + provider: string                              │
│ + nodeCount: number ──────┐                     │
│ + cpuTotal: number        │                     │
│ + memoryTotal: number     │  展示为表格字段     │
│ + diskTotal: number       │                     │
│ + status: ClusterStatus   │                     │
│ + createdAt: string       │                     │
└───────────────────────────┴─────────────────────┘
                            │
                            │ 点击节点数量
                            ▼
              ┌─────────────────────────┐
              │   节点管理页面 (路由)    │
              │   /cluster-resource/node│
              └─────────────────────────┘
```

---

## 4. Mock 数据示例

```typescript
import type { ClusterInfo } from './types';

export const MOCK_ADMIN_CLUSTERS: ClusterInfo[] = [
  {
    id: 1,
    name: 'host',
    region: '华东',
    group: '333',
    provider: '33',
    nodeCount: 3,
    cpuTotal: 116,
    memoryTotal: 298.5,
    diskTotal: 1.33,
    status: '运行中',
    createdAt: '2026-06-05T15:44:23Z',
  },
  {
    id: 2,
    name: 'cluster1234',
    region: '华东',
    group: '5555',
    provider: '33',
    nodeCount: 3,
    cpuTotal: 104,
    memoryTotal: 282.79,
    diskTotal: 1.33,
    status: '运行中',
    createdAt: '2026-06-23T15:24:35Z',
  },
  // 至少需要 10 条数据覆盖不同场景
];
```

---

## 5. 操作类型

### 查询操作

```typescript
// 获取所有集群（支持分页）
function getClusters(params: {
  page: number;
  pageSize: number;
  search?: string; // 集群名称模糊搜索
}): {
  data: ClusterInfo[];
  total: number;
};

// 按 ID 获取集群
function getClusterById(id: number): ClusterInfo | undefined;

// 按名称搜索集群
function searchClustersByName(name: string): ClusterInfo[];
```

### 交互操作

```typescript
// 点击节点数量 → 跳转到节点管理页面
function navigateToNodeManagement(clusterId: number): void;

// 刷新数据
function refreshClusters(): Promise<void>;
```

---

## 6. 状态标签映射

```typescript
const STATUS_CONFIG: Record<ClusterStatus, { color: string; text: string }> = {
  运行中: { color: 'success', text: '运行中' },
  离线: { color: 'danger', text: '离线' },
  维护中: { color: 'warning', text: '维护中' },
};
```

在 Ant Design Vue 中使用 `a-tag` 组件：

```vue
<a-tag :color="STATUS_CONFIG[cluster.status].color">
  {{ STATUS_CONFIG[cluster.status].text }}
</a-tag>
```
