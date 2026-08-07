/**
 * 用户资源 = 购买后落地「智算服务 > 资源总览」的空闲算力（见 spec FR-039~041）。
 *
 * 购买 → 生成订单 → 资源进入资源总览（空闲）→ 创建实例 → 实例运行 → 任务。
 * 资源与实例是两层：资源是已购算力（空闲/已占用），实例是资源启动后的运行态。
 */

import type { BillingMode } from '#/mock/product';

/** 资源使用状态：空闲（未创建实例）/ 已占用（已创建实例） */
export type ResourceUseStatus = '已占用' | '空闲';

export interface UserResourceInfo {
  /** 资源 ID/名称 */
  id: string;
  /** 关联产品编码 */
  productCode: string;
  /** 关联规格 id（用于展示规格字段） */
  specId: number;
  /** GPU 型号（取自规格，冗余便于展示） */
  gpuModel: string;
  /** 所属集群 id */
  clusterId: number;
  /** 关联节点 id 列表（容器每套来自一个节点；裸金属整台） */
  nodeIds: number[];
  /** GPU 卡数（取自规格） */
  gpuCount: number;
  /** CPU 核数（取自规格，冗余便于展示） */
  cpu: number;
  /** 内存 GB（取自规格，冗余便于展示） */
  memory: number;
  /** 计费方式 */
  billingMode: BillingMode;
  /** 运行时长（累计） */
  runtime: string;
  /** 使用状态 */
  useStatus: ResourceUseStatus;
  /** 购买时间 */
  purchaseTime: string;
  /** 到期时间（按量为 '-'，包月/年有日期） */
  expireTime: string;
  /** 购买用户 */
  username: string;
}

export const MOCK_USER_RESOURCES: UserResourceInfo[] = [
  {
    id: 'res-jaelklknm',
    productCode: 'zsy-A100-1-normal-nj',
    specId: 1,
    gpuModel: 'NVIDIA A100',
    clusterId: 1,
    nodeIds: [11],
    gpuCount: 1,
    cpu: 15,
    memory: 248,
    billingMode: '按量',
    runtime: '0秒',
    useStatus: '空闲',
    purchaseTime: '2026-07-31',
    expireTime: '-',
    username: 'test01',
  },
  {
    id: 'res-mwh96kcm',
    productCode: 'zsy-A100-1-normal-bj',
    specId: 1,
    gpuModel: 'NVIDIA A100',
    clusterId: 2,
    nodeIds: [12],
    gpuCount: 1,
    cpu: 15,
    memory: 248,
    billingMode: '按量',
    runtime: '0秒',
    useStatus: '空闲',
    purchaseTime: '2026-07-30',
    expireTime: '-',
    username: 'test01',
  },
  {
    id: 'res-258fwducp',
    productCode: 'zsy-A100-4-normal-nj',
    specId: 2,
    gpuModel: 'NVIDIA A100',
    clusterId: 1,
    nodeIds: [11],
    gpuCount: 4,
    cpu: 60,
    memory: 992,
    billingMode: '按量',
    runtime: '2h 15m 00s',
    useStatus: '已占用',
    purchaseTime: '2026-07-03',
    expireTime: '-',
    username: 'test01',
  },
  {
    id: 'res-h100-bm-01',
    productCode: 'zsy-H100-整机-nj',
    specId: 4,
    gpuModel: 'NVIDIA H100',
    clusterId: 4,
    nodeIds: [8],
    gpuCount: 8,
    cpu: 120,
    memory: 1984,
    billingMode: '包月',
    runtime: '12天 4h',
    useStatus: '已占用',
    purchaseTime: '2026-07-20',
    expireTime: '2026-08-20 00:00:00',
    username: 'test01',
  },
];

/**
 * 市场购买成功后调用：把购买结果落地为一条 user-resource（进资源总览）。
 * 静态原型：直接 push 到模块级数组，资源总览页读取时可见（刷新后生效）。
 */
export function pushUserResource(r: UserResourceInfo): void {
  MOCK_USER_RESOURCES.push(r);
}

/** 生成资源 id（购买时间戳简写） */
export function genResourceId(): string {
  return `res-${Date.now().toString(36)}`;
}

/**
 * 将资源状态标记为「已占用」（创建实例时调用）。
 * 静态原型：直接修改模块级数组中的资源状态。
 */
export function markResourceInUse(id: string): boolean {
  const idx = MOCK_USER_RESOURCES.findIndex((r) => r.id === id);
  const current = MOCK_USER_RESOURCES[idx];
  if (idx !== -1 && current) {
    MOCK_USER_RESOURCES[idx] = { ...current, useStatus: '已占用' };
    return true;
  }
  return false;
}

/**
 * 删除资源（从列表移除，回到市场可售）。
 * 静态原型：直接从模块级数组中移除。
 */
export function deleteResource(id: string): boolean {
  const idx = MOCK_USER_RESOURCES.findIndex((r) => r.id === id);
  if (idx !== -1) {
    MOCK_USER_RESOURCES.splice(idx, 1);
    return true;
  }
  return false;
}
