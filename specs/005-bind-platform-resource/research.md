# Research: 配置平台自有资源

**Date**: 2026-08-07 **Feature**: 005-bind-platform-resource

## Q1: Drawer 内"全部/指定"模式切换交互细节？

**决策**: 使用 Radio.Group 切换，默认选中"全部匹配节点"。

- 选择"全部匹配节点"：表格隐藏，`boundNodeIds` 保持为空数组
- 选择"指定节点子集"：显示带 rowSelection 的 Table，支持多选

**理由**:

- 避免用户对"空选=全部"产生歧义
- Radio.Group 显式表达两种互斥模式，符合 Ant Design Vue 设计规范
- 参考系统中类似功能也采用 Radio 切换

**备选方案**:

1. **直接显示表格，空选=全部** → 拒绝。用户可能不理解"不勾选=全部匹配节点"的语义。
2. **用 Switch 开关切换** → 拒绝。Switch 更适合单一布尔值切换（开/关），不适合表达"全部 vs 指定"两种模式。
3. **用 Tabs 切换** → 拒绝。Tabs 占用更多垂直空间，且两个 Tab 内容重叠度高，不适合。

---

## Q2: 节点匹配逻辑细节？

**决策**: 沿用现有 `productStock` 的匹配逻辑，不引入新的匹配规则。

**匹配规则**（来自 `mock/product.ts` 第 185-222 行）：

1. 产品通过 `specId` 获取规格 (`specOf(p)`)
2. 规格含 `gpuModel`（GPU型号）和 `mode`（独享/共享/整机）
3. `mode = '整机'` → 匹配 `resourceType = '裸金属'` 的节点
4. `mode ≠ '整机'`（独享/共享）→ 匹配 `resourceType = '容器'` 的节点
5. 额外条件：`clusterId` 一致、`gpuModel` 一致

**理由**:

- 复用现有逻辑，降低改动范围和风险
- 匹配规则已在 spec 001 中定义并验证，无需重新设计

---

## Q3: 库存刷新时机？

**决策**: Drawer 保存成功后，emit `saved` 事件，父组件重新读取 `MOCK_PRODUCTS` 并刷新 `rows`。

**数据流**:

```
Drawer 保存 → setProductBoundNodes() → emit('saved')
→ 父组件 handleBindSaved() → rows.value = [...MOCK_PRODUCTS]
→ 表格重新渲染 → stockText → productStock(p) 读取新的 boundNodeIds → 显示新库存
```

**理由**:

- 符合 Vue 响应式模式
- 最小化改动，不需要额外的状态管理
- 与项目中其他 Drawer 组件（CreateInstanceDrawer、ResourceDetailDrawer）的模式一致

---

## Q4: 裸金属产品的特殊处理？

**决策**: 裸金属产品（整机模式）库存按"台"计算，Drawer 表格展示做适配。

**库存计算**（来自 `productStock` 第 192-203 行）：

- 每台裸金属节点库存为 0 或 1（可租/已租）
- `allocationType = '未出售'` → 可租
- `allocationType ≠ '未出售'` → 已租

**Drawer 表格列适配**: | 列 | 容器产品 | 裸金属产品 | |---|---|---| | 节点名称 | name | name | | IP | ipAddress | ipAddress | | GPU型号 | gpuModel | gpuModel | | 总GPU/已分配 | `allocatedGpu / totalGpu` | `totalGpu`（不展示已分配） | | 可用 | `totalGpu - allocatedGpu` | `allocationType === '未出售' ? '可租' : '已租'` | | 状态 | status Tag | status Tag | | 来源 | source | source |

**理由**:

- 与现有 `productStock` 裸金属逻辑一致
- 运营关注的是"这台裸金属节点是否可租"，而非"已分配多少 GPU"

---

## Q5: 表格 rowSelection 实现细节？

**决策**: 使用 Ant Design Vue Table 的 `rowSelection` 属性实现多选。

**实现要点**:

- `rowSelection.type = 'checkbox'`
- `rowSelection.selectedRowKeys` 绑定 `selectedNodeIds`（`ref<number[]>`）
- 打开 Drawer 时，若 `boundNodeIds` 非空，初始化 `selectedNodeIds = [...product.boundNodeIds]`
- 保存时，`selectedNodeIds` 即为新的 `boundNodeIds`

**理由**:

- Ant Design Vue Table 原生支持，无需额外库
- 与项目中其他多选表格实现一致

---

## Q6: 空节点列表时的提示？

**决策**: 当产品所属集群内无匹配节点时，Drawer 显示空状态。

**提示文案**: "当前集群内无匹配节点，请先在节点管理中添加符合该产品规格的节点"

**理由**:

- 引导运营理解原因并知道下一步操作
- 与项目中其他空状态提示风格一致
