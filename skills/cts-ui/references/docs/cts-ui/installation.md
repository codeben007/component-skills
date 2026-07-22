## 安装

### npm 安装

```shell
npm i cts-ui
```

### 运行时前置依赖

`cts-ui` 的组件实现会使用以下库，业务项目使用相应组件前请确保已安装并正确引入：

| 依赖 | 版本 | 说明 |
| --- | --- | --- |
| `vue` | ^2.5.11 | 组件库基于 Vue 2 |
| `vxe-table` | 3.8.28 | `cts-table` 的底层表格 |
| `xe-utils` | ^3.5.4 | vxe-table 依赖 |
| `element-ui` | ^2.15.14 | `cts-search` / `cts-dialog` / `cts-pagination` / `cts-collapse` / `cts-slide` 的底层 |
| `sortablejs` | 1.8.4 | `cts-table` 列拖拽排序依赖 |
| `screenfull` | 5.2.0 | `cts-table` 全屏依赖 |

```json
{
  "dependencies": {
    "cts-ui": "1.2.0-alpha.3",
    "vue": "^2.5.11",
    "vxe-table": "3.8.28",
    "xe-utils": "^3.5.4",
    "element-ui": "^2.15.14",
    "sortablejs": "1.8.4",
    "screenfull": "5.2.0"
  }
}
```

:::tip
`vxe-table` 与 `xe-utils` 的版本请与 `cts-ui` 保持一致，避免内置能力与透传 API 不匹配。当前 `cts-ui` 1.2.0-alpha.3 基于 vxe-table 3.8.28。
:::

:::warning package 声明说明
上表是**运行时前置依赖**，并不等同于当前 npm 包的 `peerDependencies` 字段。当前发布配置仅将 `sortablejs` 声明为 peer dependency；其中 `element-ui` 仍需由业务项目自行安装并注册。使用前请以本表和实际构建结果为准。
:::

### CDN

暂未提供独立的 CDN 入口，请通过 npm 引入。
