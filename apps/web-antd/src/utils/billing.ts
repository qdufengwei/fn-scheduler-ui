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
      safeElapsedHours * Math.max(0, role.replicas) * Math.max(0, role.gpuCount);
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
