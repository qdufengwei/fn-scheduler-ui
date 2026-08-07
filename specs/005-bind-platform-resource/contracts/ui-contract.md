# UI Contract: BindResourceDrawer

**Date**: 2026-08-07 **Feature**: 005-bind-platform-resource

## Component Interface

### Props

| Prop    | Type                | Required | Default | Description     |
| ------- | ------------------- | -------- | ------- | --------------- |
| open    | boolean             | Yes      | -       | Drawer 是否打开 |
| product | ProductInfo \| null | Yes      | -       | 当前配置的产品  |

### Events

| Event       | Payload | Description                  |
| ----------- | ------- | ---------------------------- |
| update:open | boolean | 双向绑定，关闭 Drawer 时触发 |
| saved       | void    | 保存成功后触发               |

### v-model

```vue
<BindResourceDrawer
  v-model:open="drawerOpen"
  :product="currentProduct"
  @saved="handleSaved"
/>
```

---

## Drawer Layout

### Header

- **标题**: `配置平台自有资源`
- **宽度**: 640px

### Body Structure

```
┌─────────────────────────────────────────────────────────┐
│ 产品上下文信息条（只读）                                    │
│ ┌─────────────┬─────────────┬─────────────┬───────────┐ │
│ │ 产品名称     │ 所属集群     │ GPU型号      │ 模式       │ │
│ │ A100-单卡-NJ │ 智算集群-A   │ NVIDIA A100  │ 独享       │ │
│ └─────────────┴─────────────┴─────────────┴───────────┘ │
├─────────────────────────────────────────────────────────┤
│ 说明文字                                                  │
│ "勾选该集群内供本产品售卖的节点。未配置时默认使用全部匹配节点。"│
├─────────────────────────────────────────────────────────┤
│ 模式选择                                                  │
│ ○ 全部匹配节点  ○ 指定节点子集                             │
├─────────────────────────────────────────────────────────┤
│ 节点表格（仅"指定节点子集"模式显示）                         │
│ ┌────┬──────────┬──────────┬─────────┬──────┬──────┐   │
│ │ □ │ 节点名称   │ IP地址    │ GPU型号  │ 可用  │ 状态  │   │
│ ├────┼──────────┼──────────┼─────────┼──────┼──────┤   │
│ │ ☑ │ node-a100 │ 10.1.7.111│ A100    │ 8    │ 就绪  │   │
│ │ ☑ │ node-a101 │ 10.1.7.112│ A100    │ 6    │ 就绪  │   │
│ │ □ │ node-a102 │ 10.1.7.113│ A100    │ 8    │ 维护中│   │
│ └────┴──────────┴──────────┴─────────┴──────┴──────┘   │
├─────────────────────────────────────────────────────────┤
│ 空状态（无匹配节点时）                                      │
│ "当前集群内无匹配节点，请先在节点管理中添加符合该产品规格的节点" │
└─────────────────────────────────────────────────────────┘
```

### Footer

- **取消**: 关闭 Drawer，不保存
- **确定**: 保存配置，触发 `saved` 事件，关闭 Drawer

---

## Table Columns

| 列 | dataIndex | 宽度 | 说明 |
| --- | --- | --- | --- |
| 勾选 | - | 40 | rowSelection checkbox |
| 节点名称 | name | 140 | 节点名称 |
| IP地址 | ipAddress | 120 | IP 地址 |
| GPU型号 | gpuModel | 130 | GPU 型号 |
| 可用 | - | 80 | `totalGpu - allocatedGpu`（容器）/ `allocationType === '未出售' ? '可租' : '已租'`（裸金属） |
| 状态 | status | 80 | Tag（就绪=success、未就绪=default、维护中=warning） |

---

## Interaction States

### 打开 Drawer

1. 读取 `product.boundNodeIds`
2. 若非空 → Radio 切换到"指定节点子集"，初始化 `selectedRowKeys = boundNodeIds`
3. 若空 → Radio 保持"全部匹配节点"，表格隐藏

### 切换到"指定节点子集"

1. 显示表格
2. 调用 `nodesByClusterAndModel(clusterId, gpuModel, resourceType)` 获取候选节点
3. 初始化 `selectedRowKeys` 为空或已有的 `boundNodeIds`

### 切换到"全部匹配节点"

1. 隐藏表格
2. 清空 `selectedRowKeys`

### 点击"确定"

1. 若模式为"全部匹配节点" → 调用 `setProductBoundNodes(productCode, [])`
2. 若模式为"指定节点子集" → 检查 `selectedRowKeys.length`
   - 若为 0 → `showWarning('请至少勾选一个节点，或切换回"全部匹配节点"')`，阻止关闭
   - 若 > 0 → 调用 `setProductBoundNodes(productCode, selectedRowKeys)`
3. 成功后 `emit('saved')`，关闭 Drawer

---

## Edge Cases

| 场景 | UI 响应 |
| --- | --- |
| 无匹配节点 | 表格显示空状态 + 提示文案 |
| 产品为 null | Drawer 不渲染内容，显示加载状态或直接关闭 |
| 节点被删除 | 下次打开 Drawer 时，已删除节点从列表消失，`boundNodeIds` 中失效 ID 被忽略 |
