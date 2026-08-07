# Data Model: 资源总览操作列交互

## 现有实体（无变更）

### UserResourceInfo

已在 `apps/web-antd/src/mock/user-resource.ts` 定义，关键属性：

```typescript
interface UserResourceInfo {
  id: string;              // 资源 ID/名称
  productCode: string;     // 关联产品编码
  specId: number;          // 关联规格 id
  gpuModel: string;        // GPU 型号
  clusterId: number;       // 所属集群 id
  nodeIds: number[];       // 关联节点 id 列表
  gpuCount: number;        // GPU 卡数
  cpu: number;             // CPU 核数
  memory: number;          // 内存 GB
  billingMode: BillingMode; // 计费方式
  runtime: string;         // 运行时长（累计）
  useStatus: ResourceUseStatus; // 使用状态
  purchaseTime: string;    // 购买时间
  expireTime: string;      // 到期时间
  username: string;        // 购买用户
}
```

## 新增数据结构

### 创建实例表单

```typescript
interface CreateInstanceForm {
  /** 实例名称（必填） */
  name: string;
  /** 镜像选择（可选） */
  imageId?: string;
  /** 资源 ID（只读，从列表传入） */
  resourceId: string;
}
```

### 实例记录（已有，扩展）

在 `apps/web-antd/src/mock/instance.ts` 中的实例记录需要关联到资源：

```typescript
interface InstanceInfo {
  id: string;
  resourceId: string;      // 关联资源 ID（新增）
  name: string;
  // ... 其他字段
}
```

## 状态流转

```
资源状态：
  空闲 ──[创建实例]──> 使用中
  使用中 ──[删除实例]──> 空闲（当前不在本功能范围）
  空闲 ──[删除资源]──> 回到市场可售
```

## 操作权限矩阵

| 操作 | 空闲资源 | 使用中资源 | 集群离线 |
|------|---------|-----------|---------|
| 创建实例 | ✅ 可用 | ❌ 禁用 | ❌ 禁用 |
| 查看详情 | ✅ 可用 | ✅ 可用 | ✅ 可用 |
| 删除资源 | ✅ 可用（二次确认） | ❌ 禁用+提示 | ✅ 可用 |