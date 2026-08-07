export interface BillingRole {
  cpu: number;
  gpuCount: number;
  memory: number;
  replicas: number;
  role: string;
  resourceSpec: string;
  unitPrice: number;
}

export interface BillingRoleSummary extends BillingRole {
  amount: number;
  gpuHours: number;
}

export interface BillingSummary {
  amount: number;
  elapsedHours: number;
  gpuHours: number;
  roles: BillingRoleSummary[];
}

/**
 * 费用记录基本信息中的时间字段：
 * - 开始时间：费用计费起始时间
 * - 结束时间：计费结束时间；运行中的任务为空字符串（表示至今/实时）
 */
export interface FeeRecordTimeRange {
  endTime: string;
  startTime: string;
}

/**
 * 单条费用记录。实时费用与历史费用记录共用此结构。
 * - billingStatus：计费状态
 * - runtime：运行时长字符串（如 `1032h 40m 34s`），用于折算 GPU 卡时与费用
 * - roles：各角色的资源规格与基础价格
 * - summary 由 calculateBillingSummary(roles, parseRuntimeToHours(runtime)) 计算，
 *   组件层缓存该结果以驱动统计卡与明细表渲染。
 */
export interface FeeRecord extends FeeRecordTimeRange {
  billingStatus: '已停止' | '已结算' | '异常' | '计费中';
  id: string;
  remark?: string;
  roles: BillingRole[];
  runtime: string;
}

/** 计费明细表列定义：训练/微调/推理详情页费用记录共用 */
export const feeRecordColumns = [
  { title: '角色', dataIndex: 'role', key: 'role' },
  { title: '实例数量', dataIndex: 'replicas', key: 'replicas', width: 100 },
  { title: '资源规格', dataIndex: 'resourceSpec', key: 'resourceSpec' },
  { title: 'GPU数量', dataIndex: 'gpuCount', key: 'gpuCount', width: 100 },
  { title: 'CPU(核)', dataIndex: 'cpu', key: 'cpu', width: 80 },
  { title: '内存(GiB)', dataIndex: 'memory', key: 'memory', width: 100 },
  { title: '基础价格', dataIndex: 'unitPrice', key: 'unitPrice', width: 130 },
  { title: '已产生卡时', dataIndex: 'gpuHours', key: 'gpuHours', width: 130 },
  { title: '已产生费用', dataIndex: 'amount', key: 'amount', width: 130 },
] as const;

export function formatMoney(value: number) {
  return `¥${Number(value || 0).toLocaleString('zh-CN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  })}`;
}

export function formatGpuHours(value: number) {
  return Number(value || 0).toLocaleString('zh-CN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });
}

export function parseRuntimeToHours(runtime: string) {
  const dayMatch = runtime.match(/(\d+)\s*d/i);
  const hourMatch = runtime.match(/(\d+)\s*h/i);
  const minuteMatch = runtime.match(/(\d+)\s*m/i);
  const secondMatch = runtime.match(/(\d+)\s*s/i);

  const days = Number(dayMatch?.[1] || 0);
  const hours = Number(hourMatch?.[1] || 0);
  const minutes = Number(minuteMatch?.[1] || 0);
  const seconds = Number(secondMatch?.[1] || 0);

  return days * 24 + hours + minutes / 60 + seconds / 3600;
}

export function calculateBillingSummary(
  roles: BillingRole[],
  elapsedHours: number,
): BillingSummary {
  const safeElapsedHours = Math.max(0, elapsedHours || 0);
  const roleRows = roles.map((role) => {
    const gpuHours =
      safeElapsedHours *
      Math.max(0, role.replicas) *
      Math.max(0, role.gpuCount);
    const amount = gpuHours * Math.max(0, role.unitPrice);

    return {
      ...role,
      amount,
      gpuHours,
    };
  });

  return {
    amount: roleRows.reduce((sum, role) => sum + role.amount, 0),
    elapsedHours: safeElapsedHours,
    gpuHours: roleRows.reduce((sum, role) => sum + role.gpuHours, 0),
    roles: roleRows,
  };
}

/** 按任务类型返回计费明细表的列定义 */
export function getBillingDetailColumns(taskType: string) {
  // 所有任务类型共有的列
  const commonColumns = [
    { title: '资源规格', dataIndex: 'resourceSpec', key: 'resourceSpec' },
    { title: 'GPU数量', dataIndex: 'gpuCount', key: 'gpuCount', width: 100 },
    { title: 'CPU(核)', dataIndex: 'cpu', key: 'cpu', width: 80 },
    { title: '内存(GiB)', dataIndex: 'memory', key: 'memory', width: 100 },
    { title: '基础价格', dataIndex: 'unitPrice', key: 'unitPrice', width: 110 },
    { title: '已产生卡时', dataIndex: 'gpuHours', key: 'gpuHours', width: 120 },
    { title: '已产生费用', dataIndex: 'amount', key: 'amount', width: 120 },
  ];

  if (taskType === '训练任务') {
    return [
      { title: '角色', dataIndex: 'role', key: 'role', width: 80 },
      { title: '实例数量', dataIndex: 'replicas', key: 'replicas', width: 100 },
      ...commonColumns,
    ];
  }

  if (taskType === '推理服务') {
    return [
      { title: '实例数量', dataIndex: 'replicas', key: 'replicas', width: 100 },
      ...commonColumns,
    ];
  }

  // 模型微调、开发机等：只有通用列
  return commonColumns;
}
