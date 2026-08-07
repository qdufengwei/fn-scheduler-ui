/**
 * 预置 GPU 型号列表。
 *
 * 统一产品端与节点端的 GPU 型号写法，避免手填导致"NVIDIA A100-SXM4-80GB"
 * 与"NVIDIA A100"匹配不上的问题。产品抽屉、节点抽屉的 GPU 型号字段
 * 均从此列表下拉选择，选型号后自动带出显存。
 *
 * 显存按型号固定：同一型号显存一致，选了型号就不用再填显存。
 */

export interface GpuModelOption {
  /** 存入数据模型的型号字符串，产品与节点匹配时直接比较此值 */
  label: string;
  /** 型号主体（用于归一化匹配历史数据） */
  key: string;
  /** 单卡显存，选型号后自动带出 */
  gpuMemory: string;
  /** 驱动版本（作为算力卡型号的属性，非规格独立字段，见 spec FR-008） */
  driverVersion: string;
  /** CPU 架构 */
  arch: string;
}

export const GPU_MODEL_OPTIONS: GpuModelOption[] = [
  {
    label: 'NVIDIA H100',
    key: 'H100',
    gpuMemory: '80GB',
    driverVersion: '550.144.03+',
    arch: 'amd64',
  },
  {
    label: 'NVIDIA H200',
    key: 'H200',
    gpuMemory: '141GB',
    driverVersion: '570.211.01+',
    arch: 'amd64',
  },
  {
    label: 'NVIDIA A100',
    key: 'A100',
    gpuMemory: '80GB',
    driverVersion: '550.144.03+',
    arch: 'amd64',
  },
  {
    label: 'NVIDIA A800',
    key: 'A800',
    gpuMemory: '80GB',
    driverVersion: '550.144.03+',
    arch: 'amd64',
  },
  {
    label: 'NVIDIA L40S',
    key: 'L40S',
    gpuMemory: '48GB',
    driverVersion: '550.144.03+',
    arch: 'amd64',
  },
  {
    label: 'NVIDIA A30',
    key: 'A30',
    gpuMemory: '24GB',
    driverVersion: '535.129.03+',
    arch: 'amd64',
  },
  {
    label: 'NVIDIA V100',
    key: 'V100',
    gpuMemory: '32GB',
    driverVersion: '535.129.03+',
    arch: 'amd64',
  },
];

/** 按主体型号 key 查驱动版本（兼容历史数据归一化用） */
export function driverVersionOfKey(key: string): string {
  return GPU_MODEL_OPTIONS.find((o) => o.key === key)?.driverVersion ?? '';
}

/** 按 label 查显存，选型号时自动带出 */
export function memoryOfGpuModel(label: string): string {
  return GPU_MODEL_OPTIONS.find((o) => o.label === label)?.gpuMemory ?? '';
}

/** 按主体型号 key 查显存（兼容历史数据归一化用） */
export function memoryOfGpuKey(key: string): string {
  return GPU_MODEL_OPTIONS.find((o) => o.key === key)?.gpuMemory ?? '';
}

/** 按 GPU 型号 label 查找 CPU 架构 */
export function archOfGpuModel(label: string): string {
  return GPU_MODEL_OPTIONS.find((o) => o.label === label)?.arch ?? 'amd64';
}
