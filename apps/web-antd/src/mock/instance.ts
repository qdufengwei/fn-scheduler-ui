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

/** 实例类型：容器实例 / 虚拟机裸金属 */
export type InstanceType = '容器实例' | '虚拟机裸金属';

/** 实例状态 */
export type InstanceStatus = '运行中' | '已停止' | '异常';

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
  },
];
