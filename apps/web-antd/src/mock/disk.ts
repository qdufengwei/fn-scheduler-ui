/**
 * 资源详情页「我的硬盘」区块数据。
 *
 * 参考系统：每个资源可挂载多个硬盘，显示标识、存储目录、容量。
 */

export interface DiskInfo {
  /** 硬盘标识 */
  id: string;
  /** 存储目录 */
  mountPath: string;
  /** 容量 */
  capacity: string;
}

/** 按 resourceId 查询硬盘列表 */
export function disksByResourceId(resourceId: string): DiskInfo[] {
  return MOCK_DISKS.filter((d) => d.resourceId === resourceId).map(
    ({ resourceId: _, ...disk }) => disk,
  );
}

interface MockDiskEntry extends DiskInfo {
  resourceId: string;
}

const MOCK_DISKS: MockDiskEntry[] = [
  {
    id: 'disk-a1',
    resourceId: 'res-jaelklknm',
    mountPath: '/nas/workspace',
    capacity: '500GB',
  },
  {
    id: 'disk-a2',
    resourceId: 'res-jaelklknm',
    mountPath: '/nas/data',
    capacity: '200GB',
  },
  {
    id: 'disk-b1',
    resourceId: 'res-mwh96kcm',
    mountPath: '/nas/workspace',
    capacity: '300GB',
  },
  {
    id: 'disk-c1',
    resourceId: 'res-258fwducp',
    mountPath: '/nas/workspace',
    capacity: '800GB',
  },
  {
    id: 'disk-c2',
    resourceId: 'res-258fwducp',
    mountPath: '/nas/data',
    capacity: '500GB',
  },
  {
    id: 'disk-d1',
    resourceId: 'res-h100-bm-01',
    mountPath: '/nas/workspace',
    capacity: '2000GB',
  },
  {
    id: 'disk-d2',
    resourceId: 'res-h100-bm-01',
    mountPath: '/nas/data',
    capacity: '1000GB',
  },
];
