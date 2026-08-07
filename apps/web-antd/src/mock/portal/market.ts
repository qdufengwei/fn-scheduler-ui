/**
 * 算力市场数据 - 基于产品(product=规格+集群)与节点(node)聚合生成。
 *
 * 重构后（见 spec FR-031~035）：
 * - 容器/裸金属产品卡片都按「规格 + 集群」展示，同规格不同集群是不同卡片
 * - 市场卡片 = marketVisibleProducts()（规格已发布 + 产品已上架 + 已定价 + 集群内匹配到可用节点）
 * - 库存从 productStock() 取（产品在所属集群内匹配节点算）
 * - 门户字段三分：规格字段/产品字段/节点字段（见 contracts/page-fields.md）
 */

import type { NodeInfo } from '#/mock/node';
import type { ProductInfo } from '#/mock/product';

import { driverVersionOfKey } from '#/mock/gpu-models';
import { MOCK_NODES } from '#/mock/node';
import {
  clusterOf,
  marketVisibleProducts,
  productStock,
  specOf,
} from '#/mock/product';

/** 计费模式 */
export type BillingMode = '包年' | '包月' | '按量';

/** 卡片展示状态：可购 / 售罄（库存或配额耗尽）/ 集群离线（FR-027） */
export type CardDisplayState = '可购' | '售罄' | '集群离线';

/** 容器产品卡片（规格+集群） */
export interface ContainerProductCard {
  /** 卡片 id：productCode */
  id: string;
  /** 产品编码 */
  productCode: string;
  /** 关联规格 id */
  specId: number;
  /** 产品名称（取规格 GPU 型号） */
  productName: string;
  /** 集群（聚合键，取产品所属集群名） */
  cluster: string;
  // —— 规格字段 ——
  gpuModel: string;
  gpuCount: number;
  gpuMemory: string;
  driverVersion: string;
  cpu: number;
  memory: number;
  systemDisk: string;
  dataDisk: string;
  mode: '共享' | '独享';
  // —— 产品字段 ——
  billingModes: BillingMode[];
  hourlyPrice: number;
  monthlyPrice: number;
  yearlyPrice: number;
  /** 可用套数（产品在集群内匹配节点算） */
  availableCount: number;
  /** 展示状态：可购/售罄/集群离线（FR-027，购买后售罄不隐藏、置灰标记） */
  displayState: CardDisplayState;
  // —— 节点字段（展示用）——
  interconnect: string;
}

/** 裸金属产品卡片（规格+集群，每台匹配节点独立展示） */
export interface BareMetalProductCard {
  id: string;
  productCode: string;
  specId: number;
  nodeName: string;
  nodeId: number;
  productName: string;
  cluster: string;
  // —— 规格字段 ——
  gpuModel: string;
  gpuCount: number;
  gpuMemory: string;
  driverVersion: string;
  // —— 产品字段 ——
  billingModes: BillingMode[];
  monthlyPrice: number;
  yearlyPrice: number;
  available: boolean;
  /** 展示状态：可购/售罄/集群离线（FR-027，售罄不隐藏、置灰标记） */
  displayState: CardDisplayState;
  // —— 节点字段（展示用）——
  cpuModel: string;
  cpuDetail: string;
  memoryDetail: string;
  gpuDetail: string;
  systemDisk: string;
  dataDisk: string;
  interconnect: string;
  network: string;
  architecture: string;
  rentableUntil: string;
}

/** 取节点的驱动版本（按主体型号） */
function driverOf(node: NodeInfo): string {
  const model = node.gpuModel || '';
  // 取主体型号 key 简化：从 gpu-models 列表反查
  const key = model.replace(/^NVIDIA /, '').replace(/-.*$/, '');
  return driverVersionOfKey(key) || '550.144.03+';
}

/**
 * 构建容器产品卡片：从市场可见产品中取容器类（独享/共享），按规格+集群展示。
 */
export function buildContainerProducts(
  products: ProductInfo[] = marketVisibleProducts(),
  nodes: NodeInfo[] = MOCK_NODES,
): ContainerProductCard[] {
  const cards: ContainerProductCard[] = [];
  for (const p of products) {
    const spec = specOf(p);
    const cluster = clusterOf(p);
    if (!spec || !cluster) continue;
    if (spec.mode === '整机') continue; // 容器卡片只取独享/共享

    const stock = productStock(p, nodes);
    // T067/FR-027：售罄不隐藏，置灰标记展示；集群离线单独标记
    const clusterOffline = cluster.status === '离线';
    let displayState: CardDisplayState;
    if (clusterOffline) {
      displayState = '集群离线';
    } else if (stock.available <= 0) {
      displayState = '售罄';
    } else {
      displayState = '可购';
    }

    // 取该集群内一台匹配节点作展示来源（驱动版本/互连）
    const matchedNode = nodes.find(
      (n) =>
        n.clusterId === p.clusterId &&
        n.resourceType === '容器' &&
        n.gpuModel === spec.gpuModel &&
        n.status === '就绪',
    );

    cards.push({
      id: p.productCode,
      productCode: p.productCode,
      specId: spec.id,
      productName: spec.gpuModel,
      cluster: cluster.name,
      gpuModel: spec.gpuModel,
      gpuCount: spec.gpuCount,
      gpuMemory: spec.gpuMemory,
      driverVersion: matchedNode ? driverOf(matchedNode) : '550.144.03+',
      cpu: spec.cpu,
      memory: spec.memory,
      systemDisk: spec.systemDisk,
      dataDisk: spec.dataDisk,
      mode: spec.mode === '共享' ? '共享' : '独享',
      billingModes: ['按量', '包月', '包年'],
      hourlyPrice: p.price.hourly ?? 0,
      monthlyPrice: p.price.monthly ?? 0,
      yearlyPrice: p.price.yearly ?? 0,
      availableCount: stock.available,
      displayState,
      interconnect: 'NVLink',
    });
  }
  return cards;
}

/**
 * 构建裸金属产品卡片：从市场可见产品中取整机类，每台匹配节点独立展示。
 */
export function buildBareMetalProducts(
  products: ProductInfo[] = marketVisibleProducts(),
  nodes: NodeInfo[] = MOCK_NODES,
): BareMetalProductCard[] {
  const cards: BareMetalProductCard[] = [];
  for (const p of products) {
    const spec = specOf(p);
    const cluster = clusterOf(p);
    if (!spec || !cluster) continue;
    if (spec.mode !== '整机') continue;

    // 该集群内同型号裸金属节点，每台一张卡片
    const matched = nodes.filter(
      (n) =>
        n.clusterId === p.clusterId &&
        n.resourceType === '裸金属' &&
        n.gpuModel === spec.gpuModel,
    );
    for (const node of matched) {
      const isOccupied =
        node.allocationType === '整机分配' ||
        node.allocationType === '整机购买';
      const clusterOffline = cluster.status === '离线';
      let displayState: CardDisplayState;
      if (clusterOffline) {
        displayState = '集群离线';
      } else if (isOccupied) {
        displayState = '售罄';
      } else {
        displayState = '可购';
      }
      cards.push({
        id: `${p.productCode}@node${node.id}`,
        productCode: p.productCode,
        specId: spec.id,
        nodeName: node.name,
        nodeId: node.id,
        productName: `${spec.name}（${node.name}）`,
        cluster: cluster.name,
        gpuModel: spec.gpuModel,
        gpuCount: node.totalGpu,
        gpuMemory: spec.gpuMemory,
        driverVersion: driverOf(node),
        billingModes: ['包月', '包年'],
        monthlyPrice: p.price.monthly ?? 0,
        yearlyPrice: p.price.yearly ?? 0,
        available: !isOccupied,
        displayState,
        cpuModel: '英特尔至强',
        cpuDetail: `英特尔至强 ${node.cpu}Core × 1`,
        memoryDetail: `${node.memory}GB DDR4 RDIMM`,
        gpuDetail: `${node.gpuModel} × ${node.totalGpu}`,
        systemDisk: node.systemDisk,
        dataDisk: node.dataDisk,
        interconnect: 'NVLink',
        network: '10Gbps 以上 业务网络',
        architecture: 'x86_64',
        rentableUntil: '长期可租',
      });
    }
  }
  return cards;
}

/** 容器筛选选项（动态生成） */
export function buildContainerFilterOptions(
  products: ProductInfo[] = marketVisibleProducts(),
  nodes: NodeInfo[] = MOCK_NODES,
) {
  const cards = buildContainerProducts(products, nodes);
  const clusters = [...new Set(cards.map((c) => c.cluster))];
  const gpuModels = [...new Set(cards.map((c) => c.gpuModel))];
  const modes = [...new Set(cards.map((c) => c.mode))];
  const gpuCounts = [...new Set(cards.map((c) => String(c.gpuCount)))];
  return {
    billingModes: ['按量', '包月', '包年'] as BillingMode[],
    clusters,
    gpuModels,
    modes: modes as Array<'共享' | '独享'>,
    gpuCounts,
  };
}

/** 裸金属筛选选项（动态生成） */
export function buildBareMetalFilterOptions(
  products: ProductInfo[] = marketVisibleProducts(),
  nodes: NodeInfo[] = MOCK_NODES,
) {
  const cards = buildBareMetalProducts(products, nodes);
  const clusters = [...new Set(cards.map((c) => c.cluster))];
  const gpuModels = [...new Set(cards.map((c) => c.gpuModel))];
  const gpuCounts = [...new Set(cards.map((c) => String(c.gpuCount)))];
  const cpuModels = [...new Set(cards.map((c) => c.cpuModel))];
  const interconnectTypes = [...new Set(cards.map((c) => c.interconnect))];
  return {
    billingModes: ['包月', '包年'] as BillingMode[],
    clusters,
    gpuModels,
    gpuCounts,
    cpuModels,
    interconnectTypes,
  };
}
