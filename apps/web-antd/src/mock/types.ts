/**
 * 集群管理模块类型定义
 * 用于管理员集群管理页面的数据结构
 */

/** 集群状态枚举 */
export type ClusterStatus = '离线' | '维护中' | '运行中';

/** 集群信息接口 */
export interface ClusterInfo {
  /** 集群 ID */
  id: number;
  /** 集群名称 */
  name: string;
  /** 所属区域 */
  region: string;
  /** 集群分组 */
  group: string;
  /** 供应商 */
  provider: string;
  /** 节点数量 */
  nodeCount: number;
  /** CPU 总数（核） */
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

/** 分页参数 */
export interface ClusterQueryParams {
  /** 页码 */
  page: number;
  /** 每页条数 */
  pageSize: number;
  /** 搜索关键词（集群名称） */
  search?: string;
}

/** 分页响应 */
export interface ClusterQueryResult {
  /** 数据列表 */
  data: ClusterInfo[];
  /** 总条数 */
  total: number;
}
