import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

/**
 * Mock 账单数据接口测试
 *
 * BillingRecord 应包含 userId（区分用户）、runtime（运行时长）字段
 */
const PROJECT_ROOT = resolve(__dirname, '../../../../../..');
const MOCK_PATH = resolve(PROJECT_ROOT, 'apps/web-antd/src/mock/billing-records.ts');

describe('BillingRecord mock data', () => {
  const content = existsSync(MOCK_PATH) ? readFileSync(MOCK_PATH, 'utf-8') : '';

  it('should define BillingRecord interface with runtime field', () => {
    expect(content).toContain('runtime');
  });

  it('should define BillingRecord interface with userId field', () => {
    expect(content).toContain('userId');
  });

  it('should have runtime and userId in every mock record', () => {
    // 检查 mock 数据中每个记录都有 runtime 和 userId
    const recordMatches = content.match(/id:\s*['"]FEE-/g);
    const runtimeMatches = content.match(/runtime:/g);
    const userIdMatches = content.match(/userId:/g);
    expect(recordMatches).not.toBeNull();
    expect(runtimeMatches).not.toBeNull();
    expect(userIdMatches).not.toBeNull();
    if (recordMatches) {
      expect(runtimeMatches!.length).toBe(recordMatches.length);
      expect(userIdMatches!.length).toBe(recordMatches.length);
    }
  });
});
