/**
 * 规格 = 卖法模板（可出售的 GPU 资源套餐定义）。
 *
 * 重构后规格的职责边界（见 spec FR-001~005）：
 * - 规格只管「卖法定义」+「发布状态」
 * - 规格【不含】价格（价格归产品，见 mock/product.ts）
 * - 规格【不绑】集群（集群归产品）
 * - 规格【不碰】节点匹配（匹配归产品层，在集群内匹配节点）
 *
 * 规格有自己的「发布状态」：未发布 / 已发布（发布=卖法定稿、可被产品引用）。
 * 与产品的「上架状态」是两层独立状态。
 */

/** 规格类型：智算=GPU/NPU 算力（本平台主流）；通算=纯 CPU 算力（为纯 CPU 规格预留） */
export type SpecCategory = '智算' | '通算';

/** 规格模式：决定 GPU 的使用方式 */
export type SpecMode = '独享' | '共享' | '整机';

/** 规格发布状态：未发布（草稿）/ 已发布（定稿，可被产品引用） */
export type SpecPublishStatus = '未发布' | '已发布';

export interface SpecInfo {
  /** 规格 id */
  id: number;
  /** 规格编码（= 规格 id 的字符串形式，产品引用用 specCode） */
  specCode: string;
  /** 规格名称，如 "A100单卡容器" */
  name: string;
  /** 规格类型：智算/通算 */
  category: SpecCategory;
  /** 算力卡型号，与节点的 gpuModel 对齐（从预置列表选，含驱动版本属性） */
  gpuModel: string;
  /** GPU 卡数：独享=物理卡数(1/2/4/8)；共享=1(1张物理卡)；整机=节点总卡数(如8) */
  gpuCount: number;
  /** 单卡显存，如 80GB */
  gpuMemory: string;
  /** 配套 CPU 核数 */
  cpu: number;
  /** 配套内存容量（GB） */
  memory: number;
  /** 系统盘大小，如 40GB */
  systemDisk: string;
  /** 数据盘大小，如 50GB */
  dataDisk: string;
  /** 模式：独享(每卡归一用户)/共享(一张卡MIG/vGPU切分)/整机(整台独占) */
  mode: SpecMode;
  /** 发布状态：未发布/已发布 */
  publishStatus: SpecPublishStatus;
  /** 创建时间 */
  createTime: string;
}

export const MOCK_SPECS: SpecInfo[] = [
  {
    id: 1,
    specCode: 'A100-normal-1-15核-248GB',
    name: 'A100单卡容器',
    category: '智算',
    gpuModel: 'NVIDIA A100',
    gpuCount: 1,
    gpuMemory: '80GB',
    cpu: 15,
    memory: 248,
    systemDisk: '40GB',
    dataDisk: '50GB',
    mode: '独享',
    publishStatus: '已发布',
    createTime: '2026-07-15 10:00:00',
  },
  {
    id: 2,
    specCode: 'A100-normal-4-60核-992GB',
    name: 'A100四卡容器',
    category: '智算',
    gpuModel: 'NVIDIA A100',
    gpuCount: 4,
    gpuMemory: '80GB',
    cpu: 60,
    memory: 992,
    systemDisk: '40GB',
    dataDisk: '200GB',
    mode: '独享',
    publishStatus: '已发布',
    createTime: '2026-07-15 10:05:00',
  },
  {
    id: 3,
    specCode: 'A100-share-1-4核-64GB',
    name: 'A100共享切分',
    category: '智算',
    gpuModel: 'NVIDIA A100',
    gpuCount: 1,
    gpuMemory: '80GB',
    cpu: 4,
    memory: 64,
    systemDisk: '40GB',
    dataDisk: '30GB',
    mode: '共享',
    publishStatus: '已发布',
    createTime: '2026-07-18 09:30:00',
  },
  {
    id: 4,
    specCode: 'H100-整机-8-120核-1984GB',
    name: 'H100整机',
    category: '智算',
    gpuModel: 'NVIDIA H100',
    gpuCount: 8,
    gpuMemory: '80GB',
    cpu: 120,
    memory: 1984,
    systemDisk: '100GB',
    dataDisk: '500GB',
    mode: '整机',
    publishStatus: '已发布',
    createTime: '2026-07-20 14:00:00',
  },
  {
    id: 5,
    specCode: 'A100-整机-8-96核-1024GB',
    name: 'A100整机',
    category: '智算',
    gpuModel: 'NVIDIA A100',
    gpuCount: 8,
    gpuMemory: '80GB',
    cpu: 96,
    memory: 1024,
    systemDisk: '40GB',
    dataDisk: '500GB',
    mode: '整机',
    publishStatus: '已发布',
    createTime: '2026-07-22 11:20:00',
  },
  {
    id: 6,
    specCode: 'A800-share-1-8核-128GB',
    name: 'A800共享切分',
    category: '智算',
    gpuModel: 'NVIDIA A800',
    gpuCount: 1,
    gpuMemory: '80GB',
    cpu: 8,
    memory: 128,
    systemDisk: '40GB',
    dataDisk: '50GB',
    mode: '共享',
    publishStatus: '已发布',
    createTime: '2026-07-25 16:45:00',
  },
  {
    id: 7,
    specCode: 'A100-normal-2-30核-496GB',
    name: 'A100双卡容器',
    category: '智算',
    gpuModel: 'NVIDIA A100',
    gpuCount: 2,
    gpuMemory: '80GB',
    cpu: 30,
    memory: 496,
    systemDisk: '40GB',
    dataDisk: '100GB',
    mode: '独享',
    publishStatus: '已发布',
    createTime: '2026-07-26 09:00:00',
  },
  {
    id: 8,
    specCode: 'A100-normal-8-120核-1984GB',
    name: 'A100八卡容器',
    category: '智算',
    gpuModel: 'NVIDIA A100',
    gpuCount: 8,
    gpuMemory: '80GB',
    cpu: 120,
    memory: 1984,
    systemDisk: '40GB',
    dataDisk: '500GB',
    mode: '独享',
    publishStatus: '已发布',
    createTime: '2026-07-26 09:10:00',
  },
  {
    id: 9,
    specCode: 'H100-normal-1-16核-248GB',
    name: 'H100单卡容器',
    category: '智算',
    gpuModel: 'NVIDIA H100',
    gpuCount: 1,
    gpuMemory: '80GB',
    cpu: 16,
    memory: 248,
    systemDisk: '40GB',
    dataDisk: '50GB',
    mode: '独享',
    publishStatus: '已发布',
    createTime: '2026-07-26 09:20:00',
  },
  {
    id: 10,
    specCode: 'H100-normal-4-64核-992GB',
    name: 'H100四卡容器',
    category: '智算',
    gpuModel: 'NVIDIA H100',
    gpuCount: 4,
    gpuMemory: '80GB',
    cpu: 64,
    memory: 992,
    systemDisk: '40GB',
    dataDisk: '200GB',
    mode: '独享',
    publishStatus: '已发布',
    createTime: '2026-07-26 09:30:00',
  },
  {
    id: 11,
    specCode: 'L40S-normal-1-6核-128GB',
    name: 'L40S单卡容器',
    category: '智算',
    gpuModel: 'NVIDIA L40S',
    gpuCount: 1,
    gpuMemory: '48GB',
    cpu: 6,
    memory: 128,
    systemDisk: '40GB',
    dataDisk: '50GB',
    mode: '独享',
    publishStatus: '已发布',
    createTime: '2026-07-27 10:00:00',
  },
  {
    id: 12,
    specCode: 'L40S-share-1-4核-64GB',
    name: 'L40S共享切分',
    category: '智算',
    gpuModel: 'NVIDIA L40S',
    gpuCount: 1,
    gpuMemory: '48GB',
    cpu: 4,
    memory: 64,
    systemDisk: '40GB',
    dataDisk: '30GB',
    mode: '共享',
    publishStatus: '已发布',
    createTime: '2026-07-27 10:10:00',
  },
  {
    id: 13,
    specCode: 'H200-整机-8-96核-1984GB',
    name: 'H200整机',
    category: '智算',
    gpuModel: 'NVIDIA H200',
    gpuCount: 8,
    gpuMemory: '141GB',
    cpu: 96,
    memory: 1984,
    systemDisk: '100GB',
    dataDisk: '500GB',
    mode: '整机',
    publishStatus: '已发布',
    createTime: '2026-07-28 11:00:00',
  },
  {
    id: 14,
    specCode: 'L40S-整机-8-64核-1024GB',
    name: 'L40S整机',
    category: '智算',
    gpuModel: 'NVIDIA L40S',
    gpuCount: 8,
    gpuMemory: '48GB',
    cpu: 64,
    memory: 1024,
    systemDisk: '100GB',
    dataDisk: '500GB',
    mode: '整机',
    publishStatus: '已发布',
    createTime: '2026-07-28 11:10:00',
  },
  {
    id: 15,
    specCode: 'A800-整机-8-64核-1024GB',
    name: 'A800整机',
    category: '智算',
    gpuModel: 'NVIDIA A800',
    gpuCount: 8,
    gpuMemory: '80GB',
    cpu: 64,
    memory: 1024,
    systemDisk: '100GB',
    dataDisk: '500GB',
    mode: '整机',
    publishStatus: '已发布',
    createTime: '2026-07-28 11:20:00',
  },
  // —— 未发布规格样例（草稿，尚未定稿，不可被产品引用）——
  {
    id: 16,
    specCode: 'A100-normal-2-30核-496GB-草稿',
    name: 'A100双卡容器(草稿)',
    category: '智算',
    gpuModel: 'NVIDIA A100',
    gpuCount: 2,
    gpuMemory: '80GB',
    cpu: 30,
    memory: 496,
    systemDisk: '40GB',
    dataDisk: '100GB',
    mode: '独享',
    publishStatus: '未发布',
    createTime: '2026-08-01 09:00:00',
  },
  // —— 通算规格样例（纯 CPU，预留分类）——
  {
    id: 17,
    specCode: '通算-CPU-4核-8GB',
    name: '通算4核8G',
    category: '通算',
    gpuModel: '-',
    gpuCount: 0,
    gpuMemory: '-',
    cpu: 4,
    memory: 8,
    systemDisk: '40GB',
    dataDisk: '50GB',
    mode: '独享',
    publishStatus: '未发布',
    createTime: '2026-08-02 10:00:00',
  },
];

/** 按 id 查规格 */
export function specById(id: number): SpecInfo | undefined {
  return MOCK_SPECS.find((s) => s.id === id);
}

/** 按 specCode 查规格 */
export function specByCode(code: string): SpecInfo | undefined {
  return MOCK_SPECS.find((s) => s.specCode === code);
}

/** 已发布的规格（产品只能引用已发布规格） */
export function publishedSpecs(): SpecInfo[] {
  return MOCK_SPECS.filter((s) => s.publishStatus === '已发布');
}
