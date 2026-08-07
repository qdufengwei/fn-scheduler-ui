# Data Model: 配置平台自有资源

**Date**: 2026-08-07 **Feature**: 005-bind-platform-resource

## Entity Changes

### ProductInfo（产品）

**现有字段**（来自 `mock/product.ts`）：| 字段 | 类型 | 说明 | |---|---|---| | productCode | string | 产品编码（唯一） | | name | string | 产品名称 | | clusterId | number | 所属集群 ID | | specId | number | 引用的规格 ID | | specCode | string | 规格编码 | | quota | number | 配额 | | onShelf | boolean | 上架开关 | | priced | boolean | 是否填过价 | | price | ProductPrice | 价格 | | preorderEnabled | boolean | 预购开关 | | createTime | string | 创建时间 |

**新增字段**：| 字段 | 类型 | 默认值 | 说明 | |---|---|---|---| | boundNodeIds | number[] | [] | 关联节点 ID 列表；空数组=使用全部匹配节点，非空=仅使用这些节点 |

**更新后的接口**：

```typescript
export interface ProductInfo {
  productCode: string;
  name: string;
  clusterId: number;
  specId: number;
  specCode: string;
  quota: number;
  onShelf: boolean;
  priced: boolean;
  price: ProductPrice;
  preorderEnabled: boolean;
  createTime: string;
  boundNodeIds: number[]; // 新增
}
```

---

## New Functions

### setProductBoundNodes

**签名**：

```typescript
function setProductBoundNodes(
  productCode: string,
  nodeIds: number[],
): ProductInfo | undefined;
```

**职责**: 设置产品关联的平台节点子集（不可变更新）。

**实现要点**:

1. 在 `MOCK_PRODUCTS` 中查找 `productCode` 对应的产品
2. 若找到，创建新对象 `{ ...current, boundNodeIds: [...nodeIds] }` 并替换数组元素
3. 返回更新后的产品；未找到返回 `undefined`

**调用方**: `BindResourceDrawer.vue` 保存按钮

---

### nodesByClusterAndModel

**签名**：

```typescript
function nodesByClusterAndModel(
  clusterId: number,
  gpuModel: string,
  resourceType: '容器' | '裸金属',
): NodeInfo[];
```

**职责**: 查询某集群内、指定 GPU 型号 + 资源类型 的节点列表。

**实现要点**:

1. 过滤 `MOCK_NODES`：`n.clusterId === clusterId && n.gpuModel === gpuModel && n.resourceType === resourceType`
2. 返回匹配节点数组

**调用方**: `BindResourceDrawer.vue` 打开时获取候选节点列表

---

## Modified Functions

### productStock

**现有签名**：

```typescript
function productStock(
  p: ProductInfo,
  nodes: NodeInfo[] = MOCK_NODES,
): { used: number; total: number; available: number };
```

**改造要点**:

1. 在计算 `candidateNodes` 后，检查 `p.boundNodeIds`
2. 若 `boundNodeIds.length > 0`，进一步过滤 `candidateNodes`：只保留 ID 在 `boundNodeIds` 中的节点
3. 若 `boundNodeIds.length === 0`，保持原有行为（使用全部匹配节点）

**伪代码**：

```typescript
function productStock(p: ProductInfo, nodes: NodeInfo[] = MOCK_NODES) {
  const spec = specOf(p);
  if (!spec) return { used: 0, total: 0, available: 0 };

  let candidateNodes = nodes.filter((n) => n.clusterId === p.clusterId);

  // 新增：若产品配置了关联节点子集，只在这些节点里算
  if (p.boundNodeIds.length > 0) {
    candidateNodes = candidateNodes.filter((n) =>
      p.boundNodeIds.includes(n.id),
    );
  }

  // ... 后续 matched/total/available 逻辑不变 ...
}
```

---

## Validation Rules

### boundNodeIds

- **类型**: 必须是 `number[]`
- **元素**: 每个 ID 必须存在于 `MOCK_NODES` 中
- **空数组语义**: 使用集群内全部匹配节点（默认行为）
- **非空语义**: 仅使用指定节点，库存从这些节点计算

### Drawer 保存校验

- 若模式为"指定节点子集"但 `selectedNodeIds.length === 0`，阻止保存并提示用户

---

## State Transitions

```
产品创建 → boundNodeIds = []
     │
     ▼
运营配置节点 → boundNodeIds = [11, 12, ...]
     │
     ▼
运营切回"全部" → boundNodeIds = []
```

**状态不变性**: `boundNodeIds` 是可选字段，空数组和未定义语义相同（都表示使用全部匹配节点）。为简化实现，默认值为空数组，不存在 `undefined` 状态。
