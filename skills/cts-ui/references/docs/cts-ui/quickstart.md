## 快速上手

本节以一个最小的 Vue 2 项目为例，介绍如何完整引入 `cts-ui`。

### 完整引入

在 `main.js` 中写入以下内容：

```javascript
import Vue from 'vue';
import ElementUI from 'element-ui';
import VXETable from 'vxe-table';
import {
  ctsTable,
  ctsSearch,
  ctsSearchItem,
  ctsSlide,
  ctsPagination,
  ctsCollapse,
  ctsCollapseItem,
  ctsBadge,
  ctsDialog,
  ctsCard,
} from 'cts-ui';

// 样式引入顺序很重要：element-ui → vxe-table → cts-ui
// cts-ui 样式需在 vxe-table 之后引入，以覆盖原表格样式
import 'element-ui/lib/theme-chalk/index.css';
import 'vxe-table/lib/style.css';
import 'cts-ui/lib/styles/index.css';

import App from './App.vue';

Vue.use(ElementUI);
Vue.use(VXETable);
Vue.use(ctsTable);
Vue.use(ctsSearch);
Vue.use(ctsSearchItem);
Vue.use(ctsSlide);
Vue.use(ctsPagination);
Vue.use(ctsCollapse);
Vue.use(ctsCollapseItem);
Vue.use(ctsBadge);
Vue.use(ctsDialog);
Vue.use(ctsCard);

new Vue({
  el: '#app',
  render: h => h(App)
});
```

:::warning
样式文件的引入顺序必须是 **element-ui → vxe-table → cts-ui**。`cts-ui` 的样式需要在 `vxe-table` 之后引入，以便对原表格样式进行覆盖。
:::

### 按需引入

如只使用部分组件，可只引入需要的组件：

```javascript
import { ctsTable } from 'cts-ui';
import VXETable from 'vxe-table';
import 'vxe-table/lib/style.css';
import 'cts-ui/lib/styles/index.css';

Vue.use(VXETable);
Vue.use(ctsTable);
```

`cts-table` 的安装逻辑会自动执行 `Vue.use(VXETable)`。业务项目也可以预先手动注册 `VXETable`；二者任选其一即可，避免重复把它作为接入前置条件。

### 全局配置

目前全局配置通过 `Vue.prototype.$CTSUI` 读取。请在注册相关组件后设置：

```javascript
import Vue from 'vue';
import { ctsSearch } from 'cts-ui';

Vue.use(ctsSearch);

// 关闭搜索栏自适应布局（默认开启）
Vue.prototype.$CTSUI = {
  ctsSearch: {
    adaptiveLayout: false
  }
};
```

:::warning
当前库入口没有导出可供 `Vue.use(CTSUI, options)` 调用的 `install` 方法，因此不要依赖“安装整个 cts-ui 时传 options”的写法。请按上例直接设置 `$CTSUI`。
:::

目前支持的全局配置：

| 键 | 说明 | 默认值 |
| --- | --- | --- |
| `ctsSearch.adaptiveLayout` | 是否开启搜索栏栅格自适应布局 | `true` |

详见 [cts-search 文档](./components/cts-search.md)。

### 指令与工具函数

指令与工具函数需要单独注册 / 引入：

```javascript
import { TransferDom, formateValue, querystring, activityJump } from 'cts-ui';

// 注册 v-transfer-dom 指令
Vue.directive('transfer-dom', TransferDom);

// 工具函数按需挂载或直接调用
Vue.prototype.$formateValue = formateValue;
```

详见 [directives.md](./directives.md) 与 [utils.md](./utils.md)。

### Hello World

```vue
<template>
  <cts-table
    :table-data="tableData"
    :columns="columns" />
</template>

<script>
export default {
  data() {
    return {
      tableData: [
        { name: '浙江余杭站', count: 7 },
        { name: '测试站', count: 3 }
      ],
      columns: [
        { title: '收费站', field: 'name' },
        { title: '数量', field: 'count' }
      ]
    };
  }
};
</script>
```
