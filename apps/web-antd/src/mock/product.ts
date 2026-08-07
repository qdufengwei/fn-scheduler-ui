/**
 * 产品 = 售卖实例 = 已发布规格 + 集群。
 *
 * 重构后（见 spec FR-013~028）：
 * - 产品由「已发布规格 + 集群」组合定义，同一规格在不同集群上是不同产品
 * - 产品引用已发布规格（通过 specCode 关联，不拷贝卖法定义）
 * - 产品管「定价 + 配额 + 上架 + 预购」
 * - 产品在所属集群内、按引用规格的「算力卡型号 + 模式」匹配该集群节点算库存
 *
 * 两层状态：规格「发布」+ 产品「上架」，分属各自模块，叠加才市场可见。
 *
 * 价格从原 spec.ts 合并态迁出到此（产品层），规格不再含价格。
 */

import type { ClusterInfo } from '#/mock/cluster';
import type { NodeInfo } from '#/mock/node';
import type { SpecInfo } from '#/mock/spec';

import { clusterById } from '#/mock/cluster';
import { MOCK_NODES } from '#/mock/node';
import { MOCK_SPECS } from '#/mock/spec';

/** 产品的上架生命周期状态：由「是否填过价」与「上架开关」组合得出，不单独存储 */
export type ProductLifecycle = '已上架' | '已停用' | '草稿';

/** 计费模式 */
export type BillingMode = '包年' | '包月' | '按量';

export interface ProductPrice {
  /** 按量价格（¥/时），整机规格无按量价 */
  hourly?: number;
  /** 包月原价（¥/月） */
  monthly?: number;
  /** 包年原价（¥/年） */
  yearly?: number;
  /** 是否启用折扣 */
  discountEnabled?: boolean;
  /** 包月折扣率（0~1） */
  monthlyDiscount?: number;
  /** 包年折扣率（0~1） */
  yearlyDiscount?: number;
}

export interface ProductInfo {
  /** 产品编码（唯一） */
  productCode: string;
  /** 产品名称，如 NVIDIA-A100-SXM4-80GB */
  name: string;
  /** 所属集群 id */
  clusterId: number;
  /** 引用的规格 id（已发布规格） */
  specId: number;
  /** 引用的规格编码 */
  specCode: string;
  /** 配额：可售数量上限（0 表示不限或未设） */
  quota: number;
  /** 上架开关（true=开，false=关） */
  onShelf: boolean;
  /** 是否填过价（生命周期状态派生依据） */
  priced: boolean;
  /** 价格 */
  price: ProductPrice;
  /** 预购模式开关 */
  preorderEnabled: boolean;
  /** 创建时间 */
  createTime: string;
  /** 关联节点 ID 列表；空数组=使用全部匹配节点，非空=仅使用这些节点 */
  boundNodeIds: number[];
}

export const MOCK_PRODUCTS: ProductInfo[] = [
  {
    productCode: 'zsy-A100-1-normal-nj',
    name: 'NVIDIA-A100-SXM4-80GB',
    clusterId: 1, // 智算集群-A
    specId: 1,
    specCode: 'A100-normal-1-15核-248GB',
    quota: 0,
    onShelf: true,
    priced: true,
    price: { hourly: 6, monthly: 4320, yearly: 51_840, discountEnabled: false },
    preorderEnabled: false,
    createTime: '2026-07-15 11:00:00',
    boundNodeIds: [],
  },
  {
    productCode: 'zsy-A100-1-normal-bj',
    name: 'NVIDIA-A100-SXM4-80GB',
    clusterId: 2, // 智算集群-B
    specId: 1,
    specCode: 'A100-normal-1-15核-248GB',
    quota: 0,
    onShelf: true,
    priced: true,
    price: { hourly: 6, monthly: 4320, yearly: 51_840, discountEnabled: false },
    preorderEnabled: false,
    createTime: '2026-07-15 11:10:00',
    boundNodeIds: [],
  },
  {
    productCode: 'zsy-A800-1-share-bj',
    name: 'NVIDIA-A800-SXM4-80GB',
    clusterId: 3, // 智算集群-B
    specId: 6,
    specCode: 'A800-share-1-8核-128GB',
    quota: 0,
    onShelf: true,
    priced: true,
    price: {
      hourly: 4.98,
      monthly: 3585.6,
      yearly: 43_027.2,
      discountEnabled: false,
    },
    preorderEnabled: false,
    createTime: '2026-07-25 17:00:00',
    boundNodeIds: [],
  },
  {
    productCode: 'zsy-A100-4-normal-nj',
    name: 'NVIDIA-A100-SXM4-80GB',
    clusterId: 1, // 智算集群-A
    specId: 2,
    specCode: 'A100-normal-4-60核-992GB',
    quota: 10,
    onShelf: true,
    priced: true,
    price: {
      hourly: 24,
      monthly: 17_280,
      yearly: 207_360,
      discountEnabled: true,
      monthlyDiscount: 0.1,
      yearlyDiscount: 0.15,
    },
    preorderEnabled: true,
    createTime: '2026-07-15 11:20:00',
    boundNodeIds: [],
  },
  {
    productCode: 'zsy-H100-整机-nj',
    name: 'H100裸金属服务器',
    clusterId: 4, // 高性能集群-B
    specId: 4,
    specCode: 'H100-整机-8-120核-1984GB',
    quota: 0,
    onShelf: true,
    priced: true,
    price: { monthly: 41_999, yearly: 419_990, discountEnabled: false },
    preorderEnabled: false,
    createTime: '2026-07-20 15:00:00',
    boundNodeIds: [],
  },
  {
    productCode: 'zsy-A100-整机-nj',
    name: 'A100裸金属服务器',
    clusterId: 1, // 智算集群-A
    specId: 5,
    specCode: 'A100-整机-8-96核-1024GB',
    quota: 0,
    onShelf: false,
    priced: true,
    price: { monthly: 28_800, yearly: 288_000, discountEnabled: false },
    preorderEnabled: false,
    createTime: '2026-07-22 12:00:00',
    boundNodeIds: [],
  },
  {
    productCode: 'zsy-A100-8-normal-bj-草稿',
    name: 'NVIDIA-A100-SXM4-80GB',
    clusterId: 2, // 智算集群-B
    specId: 8,
    specCode: 'A100-normal-8-120核-1984GB',
    quota: 0,
    onShelf: false,
    priced: false,
    price: {},
    preorderEnabled: false,
    createTime: '2026-08-01 09:00:00',
    boundNodeIds: [],
  },
];

/** 产品的上架生命周期：由 priced + onShelf 组合得出 */
export function lifecycle(p: ProductInfo): ProductLifecycle {
  if (!p.priced) return '草稿';
  return p.onShelf ? '已上架' : '已停用';
}

/** 产品引用的规格 */
export function specOf(p: ProductInfo): SpecInfo | undefined {
  return MOCK_SPECS.find((s) => s.id === p.specId);
}

/** 产品所属集群 */
export function clusterOf(p: ProductInfo): ClusterInfo | undefined {
  return clusterById(p.clusterId);
}

/**
 * 产品在所属集群内、按引用规格的「算力卡型号 + 模式」匹配该集群节点，
 * 计算可用套数/已用-总数（见 spec FR-017）。
 *
 * - 容器产品（独享/共享）：可用套数 = 集群内同型号节点剩余可用卡数 ÷ 规格卡数（按节点取整后求和）
 * - 裸金属产品（整机）：可用 = 该集群内同型号裸金属节点中「未出售」的台数；总数=同型号裸金属节点数
 *
 * 支持节点子集过滤：若产品配置了 boundNodeIds（非空），则仅从这些节点计算库存。
 */
export function productStock(p: ProductInfo, nodes: NodeInfo[] = MOCK_NODES) {
  const spec = specOf(p);
  if (!spec) return { used: 0, total: 0, available: 0 };

  let candidateNodes = nodes.filter((n) => n.clusterId === p.clusterId);

  // 若产品配置了关联节点子集，只在这些节点里算
  if (p.boundNodeIds.length > 0) {
    candidateNodes = candidateNodes.filter((n) =>
      p.boundNodeIds.includes(n.id),
    );
  }

  if (spec.mode === '整机') {
    // 裸金属：同型号裸金属节点，每台库存 0 或 1
    const matched = candidateNodes.filter(
      (n) => n.resourceType === '裸金属' && n.gpuModel === spec.gpuModel,
    );
    const total = matched.length;
    const sold = matched.filter((n) => n.allocationType !== '未出售').length;
    let available = total - sold;
    // T064: 配额双重限制（quota>0 时取 min）
    if (p.quota > 0) available = Math.min(p.quota, available);
    return { used: sold, total, available };
  }

  // 容器（独享/共享）：按节点剩余可用卡数 ÷ 规格卡数，向下取整后求和
  const matched = candidateNodes.filter(
    (n) => n.resourceType === '容器' && n.gpuModel === spec.gpuModel,
  );
  let total = 0;
  let available = 0;
  for (const n of matched) {
    const remain = n.totalGpu - n.allocatedGpu;
    total += Math.floor(n.totalGpu / spec.gpuCount);
    available += Math.floor(remain / spec.gpuCount);
  }
  // T064: 配额双重限制（quota>0 时取 min）
  if (p.quota > 0) available = Math.min(p.quota, available);
  const used = total - available;
  return { used, total, available };
}

/** 市场可见的产品：规格已发布 + 产品已上架 + 已定价 + 集群内匹配到可用节点（+集群在线/配额未售罄 影响展示） */
export function marketVisibleProducts(
  nodes: NodeInfo[] = MOCK_NODES,
): ProductInfo[] {
  return MOCK_PRODUCTS.filter((p) => {
    const spec = specOf(p);
    const cluster = clusterOf(p);
    if (!spec || !cluster) return false;
    if (spec.publishStatus !== '已发布') return false;
    if (!p.onShelf || !p.priced) return false;
    const stock = productStock(p, nodes);
    return stock.available > 0;
  });
}

/**
 * 设置产品关联的平台节点子集（不可变更新）。
 *
 * @param productCode 产品编码
 * @param nodeIds 节点 ID 列表（空数组=使用全部匹配节点）
 * @returns 更新后的产品；未找到返回 undefined
 */
export function setProductBoundNodes(
  productCode: string,
  nodeIds: number[],
): ProductInfo | undefined {
  const index = MOCK_PRODUCTS.findIndex((p) => p.productCode === productCode);
  if (index === -1) return undefined;

  const current = MOCK_PRODUCTS[index];
  if (!current) return undefined;

  const updated: ProductInfo = {
    ...current,
    boundNodeIds: [...nodeIds],
  };

  // 替换数组元素（不可变更新）
  MOCK_PRODUCTS.splice(index, 1, updated);
  return updated;
}
