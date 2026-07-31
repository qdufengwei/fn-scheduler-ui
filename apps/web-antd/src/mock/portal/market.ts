// 算力市场 - 容器产品
export interface ContainerProduct {
  id: string;
  productName: string;
  zone: string;
  gpuModel: string;
  gpuCount: number;
  gpuMemory: string;
  driverVersion: string;
  cpu: string;
  memory: string;
  systemDisk: string;
  dataDisk: string;
  interconnect: string;
  billingModes: ('按量' | '包月' | '包年')[];
  hourlyPrice: number;
  monthlyPrice: number;
  yearlyPrice: number;
  availableCount: number;
  gpuMode: string;
}

// 算力市场 - 裸金属产品
export interface BareMetalProduct {
  id: string;
  productName: string;
  zone: string;
  cpuModel: string;
  cpuDetail: string;
  memoryDetail: string;
  gpuModel: string;
  gpuDetail: string;
  interconnect: string;
  systemDisk: string;
  dataDisk: string;
  network: string;
  architecture: string;
  billingModes: ('包月' | '包年')[];
  monthlyPrice: number;
  yearlyPrice: number;
  rentableUntil: string;
  available: boolean;
  gpuCount: number;
}

// 容器筛选选项
export const CONTAINER_FILTER_OPTIONS = {
  billingModes: ['按量', '包月', '包年'],
  zones: ['南京A100', '北京A100', '北京A800'],
  gpuModels: ['NVIDIA-A100-SXM4-80GB', 'NVIDIA-A800-SXM4-80GB'],
  gpuModes: ['单卡/多卡'],
  gpuCounts: ['1', '2', '3', '4', '5', '6', '7', '8'],
} as const;

// 裸金属筛选选项
export const BARE_METAL_FILTER_OPTIONS = {
  billingModes: ['包月', '包年'],
  zones: ['北京 2 区', '南京 3 区', '西北 2 区', '西南 2 区'],
  gpuModels: ['Ascend 910', 'L40S', 'RTX 4090'],
  gpuCounts: ['1', '2', '3', '4', '5', '6', '7', '8'],
  cpuModels: ['英特尔至强 6330', '英特尔至强铂金 8358'],
  interconnectTypes: ['NVLink'],
} as const;

export const CONTAINER_PRODUCTS: ContainerProduct[] = [
  {
    id: 'zsy-a100-nj',
    productName: 'NVIDIA-A100-SXM4-80GB',
    zone: '南京A100',
    gpuModel: 'NVIDIA-A100-SXM4-80GB',
    gpuCount: 1,
    gpuMemory: '80GB',
    driverVersion: '550.144.03+',
    cpu: '15核',
    memory: '248GB',
    systemDisk: '40GB',
    dataDisk: '50GB',
    interconnect: 'NVLink',
    billingModes: ['按量', '包月', '包年'],
    hourlyPrice: 6.0,
    monthlyPrice: 2880,
    yearlyPrice: 25920,
    availableCount: 7,
    gpuMode: '单卡/多卡',
  },
  {
    id: 'zsy-a100-bj',
    productName: 'NVIDIA-A100-SXM4-80GB',
    zone: '北京A100',
    gpuModel: 'NVIDIA-A100-SXM4-80GB',
    gpuCount: 1,
    gpuMemory: '80GB',
    driverVersion: '550.144.03+',
    cpu: '15核',
    memory: '248GB',
    systemDisk: '40GB',
    dataDisk: '50GB',
    interconnect: 'NVLink',
    billingModes: ['按量', '包月', '包年'],
    hourlyPrice: 6.0,
    monthlyPrice: 2880,
    yearlyPrice: 25920,
    availableCount: 8,
    gpuMode: '单卡/多卡',
  },
  {
    id: 'zsy-a800-bj',
    productName: 'NVIDIA-A800-SXM4-80GB',
    zone: '北京A800',
    gpuModel: 'NVIDIA-A800-SXM4-80GB',
    gpuCount: 1,
    gpuMemory: '80GB',
    driverVersion: '570.211.01+',
    cpu: '15核',
    memory: '248GB',
    systemDisk: '40GB',
    dataDisk: '50GB',
    interconnect: 'NVLink',
    billingModes: ['按量', '包月', '包年'],
    hourlyPrice: 4.98,
    monthlyPrice: 2390,
    yearlyPrice: 21510,
    availableCount: 7,
    gpuMode: '单卡/多卡',
  },
  {
    id: 'zsy-a100-nj-4card',
    productName: 'NVIDIA-A100-SXM4-80GB ×4',
    zone: '南京A100',
    gpuModel: 'NVIDIA-A100-SXM4-80GB',
    gpuCount: 4,
    gpuMemory: '80GB ×4',
    driverVersion: '550.144.03+',
    cpu: '60核',
    memory: '992GB',
    systemDisk: '100GB',
    dataDisk: '200GB',
    interconnect: 'NVLink',
    billingModes: ['按量', '包月', '包年'],
    hourlyPrice: 24.0,
    monthlyPrice: 11520,
    yearlyPrice: 103680,
    availableCount: 3,
    gpuMode: '单卡/多卡',
  },
  {
    id: 'zsy-a800-bj-8card',
    productName: 'NVIDIA-A800-SXM4-80GB ×8',
    zone: '北京A800',
    gpuModel: 'NVIDIA-A800-SXM4-80GB',
    gpuCount: 8,
    gpuMemory: '80GB ×8',
    driverVersion: '570.211.01+',
    cpu: '120核',
    memory: '1984GB',
    systemDisk: '200GB',
    dataDisk: '400GB',
    interconnect: 'NVLink',
    billingModes: ['按量', '包月', '包年'],
    hourlyPrice: 39.84,
    monthlyPrice: 19123,
    yearlyPrice: 172107,
    availableCount: 2,
    gpuMode: '单卡/多卡',
  },
];

export const BARE_METAL_PRODUCTS: BareMetalProduct[] = [
  {
    id: 'bm-l40s-bj2',
    productName: 'L40S裸金属服务器',
    zone: '北京 2 区',
    cpuModel: '英特尔至强 6330',
    cpuDetail: '英特尔至强 6330 112Core@2.0GHz × 1',
    memoryDetail: '2048GB DDR4 RDIMM',
    gpuModel: 'L40S',
    gpuDetail: 'NVIDIA-L40S-48GB × 1',
    interconnect: 'NVLink',
    systemDisk: '2048GB SSD 云盘 RAID1 NVMe',
    dataDisk: '2048GB SSD 云盘 RAID0 NVMe',
    network: '10Gbps 以上 业务网络 / 公网 10Mbps',
    architecture: 'x86_64',
    billingModes: ['包月', '包年'],
    monthlyPrice: 41999,
    yearlyPrice: 377991,
    rentableUntil: '2028-07-31 00:00:00',
    available: false,
    gpuCount: 1,
  },
  {
    id: 'bm-910b-sw2',
    productName: '910B裸金属服务器',
    zone: '西南 2 区',
    cpuModel: '英特尔至强 6330',
    cpuDetail: '英特尔至强 6330 112Core@2.0GHz × 2',
    memoryDetail: '2048GB DDR4 RDIMM',
    gpuModel: 'Ascend 910',
    gpuDetail: '华为昇腾-Ascend 910-32GB × 1',
    interconnect: 'NVLink',
    systemDisk: '2048GB SSD 云盘 RAID1 NVMe',
    dataDisk: '2048GB SSD 云盘 RAID0 NVMe',
    network: '10Gbps 以上 业务网络 / 公网 20Mbps',
    architecture: 'x86_64',
    billingModes: ['包月', '包年'],
    monthlyPrice: 18999,
    yearlyPrice: 170991,
    rentableUntil: '2026-08-31 00:00:00',
    available: true,
    gpuCount: 1,
  },
  {
    id: 'bm-910b-nw2',
    productName: '910B裸金属服务器',
    zone: '西北 2 区',
    cpuModel: '英特尔至强 6330',
    cpuDetail: '英特尔至强 6330 112Core@2.0GHz × 2',
    memoryDetail: '2048GB DDR4 RDIMM',
    gpuModel: 'Ascend 910',
    gpuDetail: '华为昇腾-Ascend 910-32GB × 1',
    interconnect: 'NVLink',
    systemDisk: '2048GB SSD 云盘 RAID1 NVMe',
    dataDisk: '2048GB SSD 云盘 RAID0 NVMe',
    network: '10Gbps 以上 业务网络 / 公网 20Mbps',
    architecture: 'x86_64',
    billingModes: ['包月', '包年'],
    monthlyPrice: 21999,
    yearlyPrice: 197991,
    rentableUntil: '2027-08-31 00:00:00',
    available: false,
    gpuCount: 1,
  },
  {
    id: 'bm-rtx4090-nj3',
    productName: '英特尔至强铂金',
    zone: '南京 3 区',
    cpuModel: '英特尔至强铂金 8358',
    cpuDetail: '英特尔至强铂金 8358 32Core@2.6GHz × 2',
    memoryDetail: '32GB DDR4 RDIMM',
    gpuModel: 'RTX 4090',
    gpuDetail: 'NVIDIA-RTX 4090-24GB × 1',
    interconnect: 'NVLink',
    systemDisk: '2048GB SSD 云盘 RAID1 NVMe',
    dataDisk: '2048GB SSD 云盘 RAID0 NVMe',
    network: '2×10Gbps 以上 业务网络 / 公网 20Mbps',
    architecture: 'x86_64',
    billingModes: ['包月', '包年'],
    monthlyPrice: 6499,
    yearlyPrice: 58491,
    rentableUntil: '2027-07-31 00:00:00',
    available: true,
    gpuCount: 1,
  },
];
