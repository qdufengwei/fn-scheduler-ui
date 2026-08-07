/**
 * 实例 = 资源启动后的运行态（见 spec FR-042~044）。
 *
 * 用户在资源总览的空闲资源上「创建实例」，实例进入：
 * - 容器实例 → 智算服务 > 容器实例
 * - 裸金属实例 → 智算服务 > 虚拟机·裸金属
 * 在实例上跑训练/推理等任务。
 *
 * 归属「智算服务」菜单。
 */

import type { UserResourceInfo } from '#/mock/user-resource';

/** 实例类型：容器实例 / 虚拟机裸金属 */
export type InstanceType = '容器实例' | '虚拟机裸金属';

/** 实例状态 */
export type InstanceStatus = '已停止' | '异常' | '运行中';

export interface InstanceInfo {
  /** 实例 ID/名称 */
  id: string;
  /** 实例类型 */
  type: InstanceType;
  /** 关联资源 id */
  resourceId: string;
  /** 关联产品名称（展示用） */
  productName: string;
  /** 状态 */
  status: InstanceStatus;
  /** IP */
  ip: string;
  /** 使用情况（派生） */
  usage: string;
  /** 创建时间 */
  createTime: string;
  /** 所属用户 */
  username: string;
  /** 账单金额（元） */
  billAmount: number;
  /** 运行时长 */
  runtime: string;
}

export const MOCK_INSTANCES: InstanceInfo[] = [
  {
    id: 'inst-258fwducp',
    type: '容器实例',
    resourceId: 'res-258fwducp',
    productName: 'NVIDIA-A100-SXM4-80GB',
    status: '运行中',
    ip: '10.3.1.21',
    usage: '训练任务进行中',
    createTime: '2026-08-03 10:00:00',
    username: 'test01',
    billAmount: 1280.5,
    runtime: '22天1小时16分钟',
  },
  {
    id: 'inst-h100-bm-01',
    type: '虚拟机裸金属',
    resourceId: 'res-h100-bm-01',
    productName: 'H100裸金属服务器',
    status: '运行中',
    ip: '10.1.4.101',
    usage: '推理服务运行中',
    createTime: '2026-07-20 16:00:00',
    username: 'test01',
    billAmount: 8900,
    runtime: '12天4小时',
  },
  {
    id: 'inst-test-dev',
    type: '容器实例',
    resourceId: 'res-mwh96kcm',
    productName: 'NVIDIA-A100-SXM4-80GB',
    status: '已停止',
    ip: '10.3.1.22',
    usage: '开发机（已停止）',
    createTime: '2026-07-30 14:00:00',
    username: 'test01',
    billAmount: 0,
    runtime: '0秒',
  },
];

/**
 * 根据资源创建实例（资源总览「创建实例」时调用）。
 * 静态原型：直接 push 到模块级数组，实例列表页读取时可见。
 */
export function createInstanceFromResource(
  resource: UserResourceInfo,
): InstanceInfo {
  // 根据产品编码判断实例类型：含「整机」为裸金属，否则为容器实例
  const isBareMetal = resource.productCode.includes('整机');
  const type: InstanceType = isBareMetal ? '虚拟机裸金属' : '容器实例';

  const instance: InstanceInfo = {
    id: `inst-${resource.id.replace('res-', '')}`,
    type,
    resourceId: resource.id,
    productName: resource.gpuModel,
    status: '运行中',
    ip: `10.3.${resource.clusterId}.${Math.floor(Math.random() * 100) + 10}`,
    usage: '刚启动',
    createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
    username: resource.username,
    billAmount: 0,
    runtime: '0秒',
  };

  MOCK_INSTANCES.push(instance);
  return instance;
}
