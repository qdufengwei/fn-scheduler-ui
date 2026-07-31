import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

/**
 * Mock 账单数据接口测试
 *
 * BillingRecord 应包含 runtime（运行时长）、userId（区分用户）字段
 */
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = resolve(__dirname, '../../../../../..');
const MOCK_PATH = resolve(
  PROJECT_ROOT,
  'apps/web-antd/src/mock/billing-records.ts',
);

describe('billingRecord mock data', () => {
  const content = existsSync(MOCK_PATH) ? readFileSync(MOCK_PATH, 'utf-8') : '';

  it('should define BillingRecord interface with runtime field', () => {
    expect(content).toContain('runtime');
  });

  it('should define BillingRecord interface with userId field', () => {
    expect(content).toContain('userId');
  });

  it('should have runtime assigned in every billing record', () => {
    // runtime: 应为每条记录赋值
    const runtimeAssignments = [...content.matchAll(/runtime:/g)];
    expect(runtimeAssignments.length).toBeGreaterThanOrEqual(4);
  });

  it('should have userId assigned in every billing record', () => {
    const userIdAssignments = [...content.matchAll(/userId:/g)];
    expect(userIdAssignments.length).toBeGreaterThanOrEqual(4);
  });
});
