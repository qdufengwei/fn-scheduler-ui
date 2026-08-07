/**
 * 集群 = 物理资源集合，原称「区域」，现统一叫集群。
 *
 * 产品按集群划分（产品 = 已发布规格 + 集群）。
 * 市场卡片按「规格 + 集群」展示。
 * 节点归属集群，产品在所属集群内匹配节点算库存。
 *
 * 集群名沿用现有 node.ts 的 clusterName（智算集群-A 等），保证与节点数据一致。
 */

/** 集群状态：在线/离线，影响市场展示（离线集群产品置灰，见市场展示 5.3） */
export type ClusterStatus = '在线' | '离线';

export interface ClusterInfo {
  /** 集群 id（NodeInfo.clusterId 关联此值） */
  id: number;
  /** 集群名称（= node.ts 的 clusterName） */
  name: string;
  /** 集群状态 */
  status: ClusterStatus;
  /** 说明 */
  remark?: string;
}

export const MOCK_CLUSTERS: ClusterInfo[] = [
  { id: 1, name: '智算集群-A', status: '在线', remark: 'A100 容器+裸金属' },
  {
    id: 2,
    name: '智算集群-B',
    status: '在线',
    remark: 'A100/A800 容器+裸金属',
  },
  { id: 3, name: '高性能集群-B', status: '在线', remark: 'H100 裸金属' },
  {
    id: 4,
    name: '高性能集群-C',
    status: '离线',
    remark: 'H200 裸金属（维护中）',
  },
  { id: 5, name: '海外集群-C', status: '在线', remark: '海外节点' },
];

/** 按 id 查集群 */
export function clusterById(id: number): ClusterInfo | undefined {
  return MOCK_CLUSTERS.find((c) => c.id === id);
}

/** 按名称查集群 */
export function clusterByName(name: string): ClusterInfo | undefined {
  return MOCK_CLUSTERS.find((c) => c.name === name);
}
