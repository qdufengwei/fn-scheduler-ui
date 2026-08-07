# Data Model: 资源总览页面字段对齐

## 现有实体（无结构变更）

### UserResourceInfo

已在 `apps/web-antd/src/mock/user-resource.ts` 定义，通过 `specId` 关联规格：

```typescript
interface UserResourceInfo {
  id: string;
  productCode: string;
  specId: number; // 关联规格 id
  gpuModel: string;
  clusterId: number;
  gpuCount: number;
  cpu: number;
  memory: number;
  billingMode: BillingMode;
  runtime: string;
  useStatus: ResourceUseStatus; // 需修改文案
  purchaseTime: string; // 展示为"下单时间"
  expireTime: string;
  username: string;
}
```

### SpecInfo（规格，已有完整字段）

```typescript
interface SpecInfo {
  gpuMemory: string; // 单卡显存，如 80GB
  systemDisk: string; // 系统盘，如 40GB
  dataDisk: string; // 数据盘，如 50GB
  gpuCount: number;
  cpu: number;
  memory: number;
  // ...
}
```

---

## 文案变更

### ResourceUseStatus

```typescript
// 变更前
type ResourceUseStatus = '空闲' | '使用中';

// 变更后
type ResourceUseStatus = '空闲' | '已占用';
```

---

## 规格展示格式

### 格式规则

每项采用 `总量 (单卡规格 x 卡数)` 格式，每项独立成行：

```
GPU卡数: 2
显存: 6GB (3GB x 2)
CPU: 32核 (16核 x 2)
内存: 128GB (64GB x 2)
系统盘: 80GB (40GB x 2)
数据盘: 100GB (50GB x 2)
```

### 计算逻辑

- 单卡规格来自 SpecInfo（gpuMemory/systemDisk/dataDisk 等已是单卡值）
- 卡数来自 UserResourceInfo.gpuCount
- 总量 = 单卡数值 × 卡数（需从字符串解析数字部分）

---

## 字段映射

| 列表列 | 数据来源 | 说明 |
| --- | --- | --- |
| 资源名称 | UserResourceInfo.id | 资源ID/名称 |
| 规格 | SpecInfo（通过 specId 查询） | 6项，每项"总量 (单卡 x 卡数)" |
| 使用状态 | UserResourceInfo.useStatus | 空闲/已占用 |
| 使用情况 | UserResourceInfo.billingMode + runtime | 计费方式 + 运行时长 |
| 下单时间 | UserResourceInfo.purchaseTime | 重命名展示 |
| 操作 | - | 创建实例(disabled when 已占用)/详情/删除 |

---

## 筛选项变更

| 筛选项 | 变更前      | 变更后                  |
| ------ | ----------- | ----------------------- |
| 输入框 | 资源ID/名称 | 资源名称                |
| 下拉框 | 付费方式    | 资源状态（空闲/已占用） |
