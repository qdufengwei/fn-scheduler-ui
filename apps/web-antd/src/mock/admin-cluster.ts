/**
 * 管理员集群管理模块 - Mock 数据
 * 提供集群列表的模拟数据和服务函数
 */

import type {
  ClusterInfo,
  ClusterQueryParams,
  ClusterQueryResult,
} from './types';

/**
 * 集群 Mock 数据（10 条，覆盖不同状态和供应商）
 */
export const MOCK_ADMIN_CLUSTERS: ClusterInfo[] = [
  {
    id: 1,
    name: 'host',
    region: '华东',
    group: '333',
    provider: '阿里云',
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
    provider: '阿里云',
    nodeCount: 3,
    cpuTotal: 104,
    memoryTotal: 282.79,
    diskTotal: 1.33,
    status: '运行中',
    createdAt: '2026-06-23T15:24:35Z',
  },
  {
    id: 3,
    name: '智算集群-A',
    region: '华北',
    group: 'A100',
    provider: '腾讯云',
    nodeCount: 8,
    cpuTotal: 256,
    memoryTotal: 512,
    diskTotal: 2.5,
    status: '运行中',
    createdAt: '2026-05-10T09:30:00Z',
  },
  {
    id: 4,
    name: '智算集群-B',
    region: '华北',
    group: 'A800',
    provider: '腾讯云',
    nodeCount: 6,
    cpuTotal: 192,
    memoryTotal: 384,
    diskTotal: 2,
    status: '运行中',
    createdAt: '2026-05-15T14:20:00Z',
  },
  {
    id: 5,
    name: '高性能集群-H',
    region: '华南',
    group: 'H100',
    provider: '华为云',
    nodeCount: 4,
    cpuTotal: 128,
    memoryTotal: 256,
    diskTotal: 1.8,
    status: '运行中',
    createdAt: '2026-06-01T11:00:00Z',
  },
  {
    id: 6,
    name: '海外集群-US',
    region: '海外',
    group: 'AWS-US',
    provider: 'AWS',
    nodeCount: 5,
    cpuTotal: 160,
    memoryTotal: 320,
    diskTotal: 3,
    status: '运行中',
    createdAt: '2026-04-20T08:15:00Z',
  },
  {
    id: 7,
    name: '离线集群-X',
    region: '西南',
    group: 'TEST',
    provider: '阿里云',
    nodeCount: 2,
    cpuTotal: 64,
    memoryTotal: 128,
    diskTotal: 0.8,
    status: '离线',
    createdAt: '2026-03-10T16:45:00Z',
  },
  {
    id: 8,
    name: '维护集群-M',
    region: '西北',
    group: 'MAINT',
    provider: '移动云',
    nodeCount: 3,
    cpuTotal: 96,
    memoryTotal: 192,
    diskTotal: 1.2,
    status: '维护中',
    createdAt: '2026-07-01T10:00:00Z',
  },
  {
    id: 9,
    name: '边缘集群-E',
    region: '东北',
    group: 'EDGE',
    provider: '联通云',
    nodeCount: 2,
    cpuTotal: 48,
    memoryTotal: 96,
    diskTotal: 0.6,
    status: '运行中',
    createdAt: '2026-07-15T13:30:00Z',
  },
  {
    id: 10,
    name: '测试集群-T',
    region: '华东',
    group: 'DEV',
    provider: '阿里云',
    nodeCount: 1,
    cpuTotal: 32,
    memoryTotal: 64,
    diskTotal: 0.4,
    status: '运行中',
    createdAt: '2026-08-01T09:00:00Z',
  },
];

/**
 * 获取集群列表（支持分页、搜索）
 */
export function getClusters(params: ClusterQueryParams): ClusterQueryResult {
  const { page, pageSize, search } = params;

  // 过滤数据（按名称搜索）
  let filtered = MOCK_ADMIN_CLUSTERS;
  if (search && search.trim()) {
    const keyword = search.toLowerCase();
    filtered = MOCK_ADMIN_CLUSTERS.filter((cluster) =>
      cluster.name.toLowerCase().includes(keyword),
    );
  }

  const total = filtered.length;

  // 分页
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const data = filtered.slice(start, end);

  return {
    data,
    total,
  };
}

/**
 * 按 ID 获取集群
 */
export function getClusterById(id: number): ClusterInfo | undefined {
  return MOCK_ADMIN_CLUSTERS.find((cluster) => cluster.id === id);
}

/**
 * 按名称搜索集群（返回所有匹配结果，不分页）
 */
export function searchClustersByName(name: string): ClusterInfo[] {
  if (!name || !name.trim()) {
    return MOCK_ADMIN_CLUSTERS;
  }
  const keyword = name.toLowerCase();
  return MOCK_ADMIN_CLUSTERS.filter((cluster) =>
    cluster.name.toLowerCase().includes(keyword),
  );
}

/**
 * 更新集群信息（仅支持修改名称和区域）
 * 不可变替换：返回新对象并整体替换数组项，便于上层 ref 触发响应式更新。
 */
export function updateCluster(
  id: number,
  updates: Partial<Pick<ClusterInfo, 'name' | 'region'>>,
): ClusterInfo | undefined {
  const idx = MOCK_ADMIN_CLUSTERS.findIndex((c) => c.id === id);
  if (idx === -1) return undefined;
  const cluster = MOCK_ADMIN_CLUSTERS[idx];
  if (!cluster) return undefined;
  const updated: ClusterInfo = { ...cluster, ...updates };
  MOCK_ADMIN_CLUSTERS[idx] = updated;
  return updated;
}
