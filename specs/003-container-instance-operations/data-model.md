# Data Model: 容器实例操作列增强

## 现有实体（无变更）

### InstanceInfo

已在 `apps/web-antd/src/mock/instance.ts` 定义：

```typescript
interface InstanceInfo {
  id: string;              // 实例 ID/名称
  type: InstanceType;      // 容器实例 | 虚拟机裸金属
  resourceId: string;      // 关联资源 id
  productName: string;     // 关联产品名称
  status: InstanceStatus;  // 运行中 | 已停止 | 异常
  ip: string;              // IP 地址
  usage: string;           // 使用情况
  createTime: string;      // 创建时间
  username: string;        // 所属用户
}
```

### InstanceStatus

```typescript
type InstanceStatus = '运行中' | '已停止' | '异常';
```

---

## 新增函数

### 状态变更函数

```typescript
/** 停止实例（运行中 → 已停止） */
function stopInstance(id: string): void;

/** 启动实例（已停止 → 运行中） */
function startInstance(id: string): void;

/** 重启实例（异常 → 运行中） */
function restartInstance(id: string): void;
```

---

## 状态流转

```
实例状态：
  运行中 ──[停止]──> 已停止
  已停止 ──[启动]──> 运行中
  异常 ──[重启]──> 运行中
```

---

## 操作权限矩阵

| 状态 | 详情 | 停止 | 启动 | 重启 | 创建任务 |
|------|------|------|------|------|---------|
| 运行中 | ✅ | ✅ | ❌ | ❌ | ✅ |
| 已停止 | ✅ | ❌ | ✅ | ❌ | ❌ |
| 异常 | ✅ | ❌ | ❌ | ✅ | ❌ |