/**
 * 月结账单 = 按月汇总账单，每月1号自动生成上月账单（见 spec FR-047~054）。
 *
 * 像电费账单：按月汇总该月所有算力消费。
 * 账单两层模型：逐笔费用记录（任务级卡时消费，见 mock/billing-records.ts）+ 月结账单（月度汇总）。
 * 月结是汇总层，其明细来源于该月逐笔费用记录。
 *
 * 外层结构兼容 TokenMarketplace 月结账单（账单号/账期/总费用/状态），但不实现其
 * 汇款+凭证+审批三态支付流程——算力月结仅作汇总展示。
 *
 * 金额口径：月结汇总「使用消费」（逐笔费用记录，按量使用费），不汇总订单购买金额；
 * 包月/年周期内使用费已含不重复进月结。
 */

import { MOCK_BILLING_RECORDS } from '#/mock/billing-records';

/** 月结账单状态：当月累计未出账 / 次月1号出账后已出账 */
export type MonthlyBillStatus = '已出账' | '未出账';

/** 明细类型：算力卡时（token 平台为 token 用量），各平台明细各自独立，只外层兼容 */
export type BillDetailType = '算力卡时';

export interface MonthlyBill {
  /** 账单号：BL+日期+序号 */
  billNo: string;
  /** 用户 */
  username: string;
  /** 账期标签，如 2026-07 */
  periodLabel: string;
  /** 账期起（上月1日） */
  periodStart: string;
  /** 账期止（上月末） */
  periodEnd: string;
  /** 总费用 = 该月逐笔费用记录之和 */
  totalFee: number;
  /** 状态 */
  status: MonthlyBillStatus;
  /** 明细类型 */
  detailType: BillDetailType;
  /** 生成时间（每月1号） */
  generatedAt: string;
}

/**
 * 从逐笔费用记录按月汇总生成月结账单。
 * 简化：按 billingRecord.startTime 的年月分组求和。
 */
function buildBillsFromRecords(): MonthlyBill[] {
  const map = new Map<string, { end: string; start: string; sum: number }>();
  for (const r of MOCK_BILLING_RECORDS) {
    const ym = r.startTime.slice(0, 7); // 2026-07
    const cur = map.get(ym) ?? { sum: 0, start: '', end: '' };
    cur.sum += r.amount;
    if (!cur.start) cur.start = `${ym}-01 00:00:00`;
    // 月末简化为 30/31 日，原型不严格
    cur.end = `${ym}-31 23:59:59`;
    map.set(ym, cur);
  }
  const bills: MonthlyBill[] = [];
  let seq = 1;
  for (const [ym, v] of map) {
    bills.push({
      billNo: `BL${ym.replace('-', '')}01000500${String(seq).padStart(2, '0')}`,
      username: 'test01',
      periodLabel: ym,
      periodStart: v.start,
      periodEnd: v.end,
      totalFee: Number(v.sum.toFixed(2)),
      // 已过去的月份为已出账，当月为未出账（简化：2026-07 及更早视为已出账）
      status: '已出账',
      detailType: '算力卡时',
      generatedAt: `${ym}-01 00:05:00`,
    });
    seq++;
  }
  return bills.toSorted((a, b) => b.periodLabel.localeCompare(a.periodLabel));
}

export const MOCK_MONTHLY_BILLS: MonthlyBill[] = buildBillsFromRecords();

/** 按账期取该月逐笔费用记录（月结账单详情明细） */
export function feeRecordsOfBill(periodLabel: string) {
  return MOCK_BILLING_RECORDS.filter(
    (r) => r.startTime.slice(0, 7) === periodLabel,
  );
}

/** 按账单号查账单 */
export function billByNo(billNo: string): MonthlyBill | undefined {
  return MOCK_MONTHLY_BILLS.find((b) => b.billNo === billNo);
}
