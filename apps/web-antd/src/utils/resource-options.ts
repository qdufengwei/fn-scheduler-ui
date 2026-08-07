import { MOCK_NODES } from '#/mock/node';

export interface GpuSpecOption {
  availableGpu: number;
  clusterName: string;
  cpu: number;
  dataDisk: string;
  gpuMemory: string;
  gpuModel: string;
  ipAddress: string;
  label: string;
  memory: number;
  nodeId: number;
  nodeName: string;
  resourceMode: string;
  status: string;
  systemDisk: string;
  totalGpu: number;
  unitPrice: number;
  usedGpu: number;
  value: string;
}

function normalizeResourceMode(allocationType: string) {
  if (allocationType.includes('MIG')) return 'MIG';
  if (allocationType.includes('vGPU')) return 'vGPU';
  if (allocationType.includes('整机')) return '整卡';
  return '弹性';
}

export function getAvailableGpuSpecOptions(): GpuSpecOption[] {
  return MOCK_NODES.filter((node) => node.status === '就绪')
    .map((node) => {
      const availableGpu = Math.max(0, node.totalGpu - node.allocatedGpu);
      const resourceMode = normalizeResourceMode(node.allocationType);
      return {
        availableGpu,
        clusterName: node.clusterName,
        cpu: node.cpu,
        dataDisk: node.dataDisk,
        gpuMemory: node.gpuMemory,
        gpuModel: node.gpuModel,
        ipAddress: node.ipAddress,
        label: `${node.gpuModel} / ${resourceMode}`,
        memory: node.memory,
        nodeId: node.id,
        nodeName: node.name,
        resourceMode,
        status: node.status,
        systemDisk: node.systemDisk,
        totalGpu: node.totalGpu,
        // 节点层不提供单价（从产品/规格层取），这里固定为 0
        unitPrice: 0,
        usedGpu: node.allocatedGpu,
        value: `${node.id}`,
      };
    })
    .filter((option) => option.availableGpu > 0 && option.gpuModel !== '-');
}

export function findGpuSpecOption(value: string | undefined) {
  if (!value) return undefined;
  return getAvailableGpuSpecOptions().find((option) => option.value === value);
}
