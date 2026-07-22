## 指令 Directives

### v-transfer-dom

把组件 DOM 传送到 `document.body` 或任意指定节点下，用于解决业务组件不在 body 节点下时，因定位、`overflow` / `overflow-scrolling` 设置或组件嵌套导致的「遮罩盖在弹层之上、z-index 失效」等问题。

来源于 [vue-dom-portal](https://github.com/calebroseland/vue-dom-portal)。

#### 注册

```javascript
import { TransferDom } from 'cts-ui';

Vue.directive('transfer-dom', TransferDom);
```

#### 用法

```vue
<template>
  <my-dialog v-transfer-dom />
</template>
```

#### 指令值

`v-transfer-dom` 的指令值支持以下类型：

| 类型 | 行为 |
| --- | --- |
| 不传 / `undefined` / `true` / `body` | 传送到 `document.body` |
| CSS 选择器字符串 | 传送到该选择器匹配的第一个节点 |
| DOM Node | 传送到该节点 |
| `false` | 传回原位置 |
| 以 `?` 分隔的字符串（如 `'#app?{"autoUpdate":true}'`） | `?` 前为目标选择器，`?` 后为 JSON 配置，支持 `autoUpdate` 控制是否在 `componentUpdated` 时自动更新目标 |

#### autoUpdate 说明

默认情况下，指令**不会**在组件更新时重新搬运 DOM（避免性能损耗）。如需在每次组件更新后重新定位目标，可传入 `autoUpdate: true`：

```vue
<my-dialog v-transfer-dom="'#app?{\"autoUpdate\":true}'" />
```

#### 行为细节

- `inserted`：把元素从原父节点移出（用注释占位 `home`），追加到目标节点；同时把 `v-transfer-dom` 类名加到元素上。
- `componentUpdated`：仅在 `autoUpdate: true` 时执行，根据指令值变化在原位置 / 目标节点间搬运。
- `unbind`：还原 `className`，若曾移出则放回原父节点，并清理 `__transferDomData`。
