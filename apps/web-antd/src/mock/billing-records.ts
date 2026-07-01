import type { BillingRole } from '#/utils/billing';

export interface BillingRecord {
  amount: number;
  billingStatus: '计费中' | '已结算' | '已停止' | '异常';
  endTime?: string;
  gpuHours: number;
  id: string;
  resourceSpec: string;
  roles: BillingRole[];
  runtime: string;
  startTime: string;
  taskId: string;
  taskName: string;
  taskStatus: '排队中' | '运行中' | '已完成' | '已停止' | '异常';
  taskType: '开发机' | '模型微调' | '推理服务' | '训练任务';
  tenant: string;
  unitPrice: number;
  user: string;
  userId: string;
}

export const MOCK_BILLING_RECORDS: BillingRecord[] = [
  {
    id: 'FEE-202607010001',
    taskId: 'TR-001',
    taskName: 'llm-pretrain-v3',
    taskType: '训练任务',
    tenant: 'test01',
    user: 'test01',
    userId: 'U10001',
    resourceSpec: 'NVIDIA A800 / 整卡',
    gpuHours: 412.5,
    unitPrice: 22,
    amount: 9075,
    runtime: '12h 30m 00s',
    billingStatus: '计费中',
    taskStatus: '运行中',
    startTime: '2026-07-01 08:00:00',
    roles: [
      {
        cpu: 8,
        gpuCount: 1,
        memory: 32,
        replicas: 1,
        resourceSpec: 'NVIDIA A800 / 整卡',
        role: 'master',
        unitPrice: 22,
      },
      {
        cpu: 8,
        gpuCount: 8,
        memory: 32,
        replicas: 4,
        resourceSpec: 'NVIDIA A800 / 整卡',
        role: 'worker',
        unitPrice: 22,
      },
    ],
  },
  {
    id: 'FEE-202606300004',
    taskId: 'FT-018',
    taskName: 'qwen-lora-finetune',
    taskType: '模型微调',
    tenant: 'test01',
    user: 'test01',
    userId: 'U10001',
    resourceSpec: 'NVIDIA A100 / 弹性',
    gpuHours: 18.5,
    unitPrice: 15,
    amount: 277.5,
    runtime: '6h 30m 00s',
    billingStatus: '已结算',
    taskStatus: '已完成',
    startTime: '2026-06-30 14:20:00',
    endTime: '2026-06-30 20:50:00',
    roles: [
      {
        cpu: 4,
        gpuCount: 2,
        memory: 16,
        replicas: 1,
        resourceSpec: 'NVIDIA A100 / 弹性',
        role: 'worker',
        unitPrice: 15,
      },
    ],
  },
  {
    id: 'FEE-202606290003',
    taskId: 'INF-009',
    taskName: 'deepseek-v3-service',
    taskType: '推理服务',
    tenant: 'ai-lab',
    user: 'moon',
    userId: 'U10005',
    resourceSpec: 'NVIDIA H100 / 整卡',
    gpuHours: 96,
    unitPrice: 25.5,
    amount: 2448,
    runtime: '1d 0h 0m 00s',
    billingStatus: '已结算',
    taskStatus: '已完成',
    startTime: '2026-06-29 09:00:00',
    endTime: '2026-06-30 09:00:00',
    roles: [
      {
        cpu: 8,
        gpuCount: 2,
        memory: 64,
        replicas: 2,
        resourceSpec: 'NVIDIA H100 / 整卡',
        role: 'service',
        unitPrice: 25.5,
      },
    ],
  },
  {
    id: 'FEE-202606280002',
    taskId: 'DEV-012',
    taskName: 'jupyter-devbox-a800',
    taskType: '开发机',
    tenant: 'test01',
    user: 'test01',
    userId: 'U10001',
    resourceSpec: 'NVIDIA A800 / vGPU',
    gpuHours: 42,
    unitPrice: 12,
    amount: 504,
    runtime: '18h 0m 00s',
    billingStatus: '已停止',
    taskStatus: '已停止',
    startTime: '2026-06-28 10:30:00',
    endTime: '2026-06-29 04:30:00',
    roles: [
      {
        cpu: 4,
        gpuCount: 1,
        memory: 32,
        replicas: 1,
        resourceSpec: 'NVIDIA A800 / vGPU',
        role: 'devbox',
        unitPrice: 12,
      },
    ],
  },
];
