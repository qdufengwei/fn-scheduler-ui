/**
 * 订单 / 购买记录模型。
 * 用户在算力市场购买后生成一条订单，供"费用记录"页和"我的资源"页消费。
 * 购买联动：购买成功后修改节点 allocatedGpu / allocationType，并 push 一条订单到此。
 */

import type { SpecMode } from '#/mock/spec';

/** 计费模式 */
export type BillingMode = '包年' | '包月' | '按量';

/** 购买后的资源状态 */
export type ResourceStatus = '使用中' | '已到期' | '已释放';

/**
 * 购买后的分配类型（用户购买路径，区别于管理员分配路径的"分配"变体）。
 * 独享→弹性购买；共享→MIG购买/vGPU购买（由切分方式决定，原型默认 vGPU购买）；
 * 整机→整机购买。
 */
export type PurchaseAllocationType =
  | 'MIG购买'
  | 'vGPU购买'
  | '弹性购买'
  | '整机购买';

export interface OrderInfo {
  /** 订单号 */
  id: string;
  /** 关联规格 id */
  specId: number;
  /** 规格名称 */
  specName: string;
  /** GPU 型号 */
  gpuModel: string;
  /** 模式 */
  mode: SpecMode;
  /** 购买套数（容器）或 1（裸金属） */
  sets: number;
  /** 规格卡数（冗余存一份，便于"我的资源"展示） */
  gpuCount: number;
  /** 计费模式 */
  billingMode: BillingMode;
  /** 总价（按量=¥/时，包月=¥/月，包年=¥/年） */
  totalPrice: number;
  /** 购买后的分配类型 */
  allocationType: PurchaseAllocationType;
  /** 购买时间 */
  purchaseTime: string;
  /** 到期时间（按量计费为 '-'，包月/包年有具体日期） */
  expireTime: string;
  /** 资源状态 */
  resourceStatus: ResourceStatus;
  /** 购买用户 */
  username: string;
  /** 容器：占用的节点 id 列表（每套来自一个节点）；裸金属：整台节点 id */
  nodeIds: number[];
}

export const MOCK_ORDERS: OrderInfo[] = [
  {
    allocationType: '弹性购买',
    billingMode: '按量',
    expireTime: '-',
    gpuCount: 1,
    gpuModel: 'NVIDIA A100-SXM4-80GB',
    id: 'ORD-20260715-001',
    mode: '独享',
    nodeIds: [2],
    purchaseTime: '2026-07-15 14:20:00',
    resourceStatus: '使用中',
    sets: 1,
    specId: 1,
    specName: 'A100单卡容器',
    totalPrice: 4.5,
    username: 'test01',
  },
  {
    allocationType: '弹性购买',
    billingMode: '包月',
    expireTime: '2026-08-20 00:00:00',
    gpuCount: 4,
    gpuModel: 'NVIDIA A100-SXM4-80GB',
    id: 'ORD-20260718-002',
    mode: '独享',
    nodeIds: [2],
    purchaseTime: '2026-07-18 09:45:00',
    resourceStatus: '使用中',
    sets: 1,
    specId: 2,
    specName: 'A100四卡容器',
    totalPrice: 10_368,
    username: 'test01',
  },
  {
    allocationType: '整机购买',
    billingMode: '包月',
    expireTime: '2026-08-30 00:00:00',
    gpuCount: 8,
    gpuModel: 'NVIDIA H100-HBM2E-80GB',
    id: 'ORD-20260720-003',
    mode: '整机',
    nodeIds: [8],
    purchaseTime: '2026-07-20 16:10:00',
    resourceStatus: '使用中',
    sets: 1,
    specId: 4,
    specName: 'H100整机',
    totalPrice: 36_000,
    username: 'test01',
  },
];
