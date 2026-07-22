## CtsSearch 搜索栏

基于 [element-ui](https://element.eleme.io/) 的 `el-form` / `el-row` / `el-col` 封装的搜索栏容器，配合 [`cts-search-item`](./cts-search-item.md) 使用。支持栅格自适应布局与折叠展开。

### 基本用法

:::tip 真实应用案例
搜索栏的应用案例（标准列表页三件套、折叠展开、Composition API 写法）见 [应用说明 - 标准列表页](../application-guide.md#er-biao-zhun-lie-biao-ye-cts-search-ctstable-ctspagination-san-jian-tao)。
:::

```vue
<template>
  <cts-search
    ref="searchForm"
    class="search"
    :form-span="24"
    label-position="right"
    :search-operation="false"
    :model="search"
    :font-width="1">
    <template slot="search-form">
      <cts-search-item label="开始日期：" prop="startDate">
        <el-input v-model="search.startDate" placeholder="" />
      </cts-search-item>
      <cts-search-item label="结束日期：" prop="endDate">
        <el-input v-model="search.endDate" placeholder="" />
      </cts-search-item>
      <cts-search-item :is-button="true" :col-element-num="2">
        <div class="g-flex g-flex-end">
          <el-button @click="reset">重置</el-button>
          <el-button type="primary" @click="search">查询</el-button>
        </div>
      </cts-search-item>
    </template>
  </cts-search>
</template>
```

### 折叠展开与 col-element-num

当搜索条件较多（≥6）时，通常配合一个 `resizeSearchMixin` 监听屏幕宽度，并用 `colElementNum` 计算属性动态决定 `col-element-num` 的值，实现「默认收起、点击展开」。

#### resizeSearchMixin

```javascript
// src/utils/resizeSearchMixin.js
let throttle = (fn, interval = 500) => {
  let timer = null;
  let firstTime = true;
  return function (...args) {
    if (firstTime) {
      fn.apply(this, args);
      return (firstTime = false);
    }
    if (timer) { return; }
    timer = setTimeout(() => {
      clearTimeout(timer);
      timer = null;
      fn.apply(this, args);
    }, interval);
  };
};

export default {
  data() {
    return { isXLCol: false };
  },
  created() {
    this.$nextTick(() => { this.handleResize(); });
  },
  mounted() {
    window.addEventListener('resize', throttle(this.handleResize));
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize);
  },
  methods: {
    handleResize() {
      let clientWidth = document.documentElement.clientWidth;
      this.isXLCol = clientWidth > 1619;
    }
  }
};
```

```javascript
// 业务页面
import resizeSearchMixin from '@/utils/resizeSearchMixin.js';
export default {
  mixins: [resizeSearchMixin],
  data() {
    return { collapse: false, /* searchForm... */ };
  },
  computed: {
    colElementNum() {
      if (this.collapse) return a;        // 展开后的条件数
      return this.isXLCol ? b : c;         // 收起时按屏幕宽度
    }
  }
};
```

:::tip 当查询条件个数超过 5 个时
收起 / 展开按钮要加 `v-if="!isXLCol"`(宽屏默认全部展示,不需要折叠)。
:::

`col-element-num` 的 a / b / c 取值表(按条件数量、是否展开、屏幕宽度查表)见 [cts-search-item - col-element-num 取值](./cts-search-item.md#col-element-num-qu-zhi)。

#### 6/7 个条件的完整示例

```vue
<template>
  <cts-search
    ref="searchForm"
    class="search"
    size="medium"
    :form-span="24"
    label-position="right"
    :search-operation="false"
    :font-width="1">
    <template slot="search-form">
      <cts-search-item label="路公司1">
        <el-input v-model="searchForm.groupType1" placeholder="请输入路公司" clearable />
      </cts-search-item>
      <!-- 路公司2-5 同上 -->
      <cts-search-item label="路公司6" v-if="isXLCol || collapse">
        <el-input v-model="searchForm.groupType6" placeholder="请输入路公司" clearable />
      </cts-search-item>
      <cts-search-item label="路公司7" v-if="isXLCol || collapse">
        <el-input v-model="searchForm.groupType7" placeholder="请输入路公司" clearable />
      </cts-search-item>
      <cts-search-item :is-button="true" :col-element-num="colElementNum">
        <div class="g-flex g-flex-end">
          <el-button type="primary">查询</el-button>
          <el-button size="medium">导出</el-button>
          <el-button
            type="text"
            style="padding: 0"
            v-if="!isXLCol"
            @click="collapse = !collapse">
            <div class="g-flex g-flex-justify" style="width: 50px">
              <span>{{ collapse ? '收起' : '展开' }}</span>
              <i
                style="font-size: 14px"
                :class="[collapse ? 'el-icon-arrow-up' : 'el-icon-arrow-down']"></i>
            </div>
          </el-button>
        </div>
      </cts-search-item>
    </template>
  </cts-search>
</template>

<script>
import resizeSearchMixin from '@/utils/resizeSearchMixin.js';
export default {
  mixins: [resizeSearchMixin],
  data() {
    return {
      collapse: false,
      searchForm: { groupType1: '', /* ...groupType7 */ }
    };
  },
  computed: {
    colElementNum() {
      if (this.collapse) return 7;
      return this.isXLCol ? 7 : 5;
    }
  }
};
</script>
```

:::tip 自适应布局原理
cts-ui 给出的设计稿以 1620px 为基础。实时监听视口宽度，当宽度 > 1619px 时 `cts-search-item` span 取 6（一行四个），否则取 8（一行三个）。详见 [ctsSearch 组件 col-element-num 值的设定](#col-element-num-zhi-de-she-ding) 与下文 [自适应布局](#自适应布局) 一节。
:::

### col-element-num 值的设定

在项目中使用 `cts-search`，常遇到 `col-element-num` 值的设定问题。`col-element-num` 用于解决表单项的自适应问题，取值与**表单项数量、是否展开、屏幕宽度**三者相关。先说结论：

```javascript
colElementNum() {
  if (this.collapse) return a;
  return this.isXLCol ? b : c;
}
```

| 筛选条件数量（个） | a | b | c | 注意 |
| --- | --- | --- | --- | --- |
| 1 | 1 | 1 | 1 | 操作按钮的对齐方式要动态设置，如下「1 个条件」示例 |
| 2-5 | 2-5 | 同 a | 同 a | 收起和展开按钮不需要 |
| 6/7 | 6/7 | 同 a | 5 | 注意第 6、7 个条件用 `v-if="isXLCol \|\| collapse"` |
| ≥ 8（8, 9, 10...） | 8,9,10... | 7 | 5 | 第 6、7 个条件 `v-if="isXLCol \|\| collapse"`；其后条件 `v-if="collapse"` |

| 变量 | 含义 |
| --- | --- |
| a | 查询条件的数量（展开后按钮项前面的查询条件数量） |
| b | 查询条件未展开且屏幕宽度 > 1619（平板宽屏），最大值 7（默认最多展示两行）；小于 7 时等于查询条件的数量 |
| c | 查询条件未展开且屏幕宽度 ≤ 1619，展示的条件数量 |

:::warning 收起 / 展开按钮
当查询条件个数超过 5 个时，收起 / 展开按钮要加 `v-if="!isXLCol"`（宽屏默认全部展示，不需要折叠）。
:::

#### 前提：引入 resizeSearchMixin

`isXLCol`、`collapse` 等依赖下面的 mixin（监听屏幕宽度，切换 `isXLCol`）。将其定义在 `src/utils/resizeSearchMixin.js`：

```javascript
let throttle = (fn, interval = 500) => {
  let timer = null;
  let firstTime = true;
  return function (...args) {
    if (firstTime) {
      fn.apply(this, args);
      return (firstTime = false);
    }
    if (timer) { return; }
    timer = setTimeout(() => {
      clearTimeout(timer);
      timer = null;
      fn.apply(this, args);
    }, interval);
  };
};

export default {
  data() {
    return { isXLCol: false, searchItemSize: 'small' };
  },
  created() {
    this.$nextTick(() => { this.handleResize(); });
  },
  mounted() {
    window.addEventListener('resize', throttle(this.handleResize));
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize);
  },
  methods: {
    handleResize() {
      let clientWidth = document.documentElement.clientWidth;
      this.isXLCol = clientWidth > 1619;
    }
  }
};
```

在目标页面引入：

```javascript
import resizeSearchMixin from '@/utils/resizeSearchMixin.js';
export default {
  mixins: [resizeSearchMixin]
};
```

#### 1 个条件

```vue
<cts-search
  ref="searchForm"
  class="search"
  size="medium"
  :form-span="24"
  label-position="right"
  :search-operation="false"
  :font-width="1">
  <template slot="search-form">
    <cts-search-item label="路公司1">
      <el-input v-model="searchForm.groupType1" placeholder="请输入路公司" clearable />
    </cts-search-item>
    <cts-search-item :is-button="true" :col-element-num="1">
      <div class="g-flex max-992">
        <el-button type="primary">查询</el-button>
        <el-button size="medium">导出</el-button>
      </div>
    </cts-search-item>
  </template>
</cts-search>

<script>
export default {
  data() {
    return { searchForm: { groupType1: '' } };
  }
};
</script>
<style lang="less" scoped>
/* 屏幕宽度小于 992px */
@media only screen and (max-width: 992px) {
  .max-992 { justify-content: flex-end; }
}
</style>
```

#### 2-5 个条件

```vue
<cts-search
  ref="searchForm"
  class="search"
  size="medium"
  :form-span="24"
  label-position="right"
  :search-operation="false"
  :font-width="1">
  <template slot="search-form">
    <cts-search-item label="路公司1">
      <el-input v-model="searchForm.groupType1" placeholder="请输入路公司" clearable />
    </cts-search-item>
    <cts-search-item label="路公司2">
      <el-input v-model="searchForm.groupType2" placeholder="请输入路公司" clearable />
    </cts-search-item>
    <cts-search-item label="路公司3">
      <el-input v-model="searchForm.groupType3" placeholder="请输入路公司" clearable />
    </cts-search-item>
    <cts-search-item label="路公司4">
      <el-input v-model="searchForm.groupType4" placeholder="请输入路公司" clearable />
    </cts-search-item>
    <cts-search-item label="路公司5">
      <el-input v-model="searchForm.groupType5" placeholder="请输入路公司" clearable />
    </cts-search-item>
    <!-- 条件数量 2-5，col-element-num 写 2-5 -->
    <cts-search-item :is-button="true" :col-element-num="5">
      <div class="g-flex g-flex-end">
        <el-button type="primary">查询</el-button>
        <el-button size="medium">导出</el-button>
      </div>
    </cts-search-item>
  </template>
</cts-search>
```

#### 6/7 个条件

见上文 [6/7 个条件的完整示例](#6-7-ge-tiao-jian-de-wan-zheng-shi-li)。

#### ≥ 8 个条件

```vue
<template>
  <div class="c-table">
    <cts-search
      ref="searchForm"
      class="search"
      size="medium"
      :form-span="24"
      label-position="right"
      :search-operation="false"
      :font-width="1">
      <template slot="search-form">
        <cts-search-item label="路公司1">
          <el-input v-model="searchForm.groupType1" placeholder="请输入路公司" clearable />
        </cts-search-item>
        <!-- 路公司2-5 同上 -->
        <cts-search-item label="路公司6" v-if="isXLCol || collapse">
          <el-input v-model="searchForm.groupType6" placeholder="请输入路公司" clearable />
        </cts-search-item>
        <cts-search-item label="路公司7" v-if="isXLCol || collapse">
          <el-input v-model="searchForm.groupType7" placeholder="请输入路公司" clearable />
        </cts-search-item>
        <cts-search-item label="路公司8" v-if="collapse">
          <el-input v-model="searchForm.groupType8" placeholder="请输入路公司" clearable />
        </cts-search-item>
        <cts-search-item label="路公司9" v-if="collapse">
          <el-input v-model="searchForm.groupType9" placeholder="请输入路公司" clearable />
        </cts-search-item>
        <cts-search-item label="路公司10" v-if="collapse">
          <el-input v-model="searchForm.groupType10" placeholder="请输入路公司" clearable />
        </cts-search-item>
        <!-- 更多条件同样用 v-if="collapse" 控制 -->
        <cts-search-item :is-button="true" :col-element-num="colElementNum">
          <div class="g-flex g-flex-end">
            <el-button type="primary">查询</el-button>
            <el-button size="medium">导出</el-button>
            <el-button type="text" style="padding: 0" @click="collapse = !collapse">
              <div class="g-flex g-flex-justify" style="width: 50px">
                <span>{{ collapse ? '收起' : '展开' }}</span>
                <i style="font-size: 14px"
                   :class="[collapse ? 'el-icon-arrow-up' : 'el-icon-arrow-down']"></i>
              </div>
            </el-button>
          </div>
        </cts-search-item>
      </template>
    </cts-search>
  </div>
</template>

<script>
import resizeSearchMixin from '@/utils/resizeSearchMixin.js';
export default {
  mixins: [resizeSearchMixin],
  data() {
    return {
      collapse: false,
      searchForm: {
        groupType1: '', groupType2: '', groupType3: '', groupType4: '',
        groupType5: '', groupType6: '', groupType7: '', groupType8: '',
        groupType9: '', groupType10: ''
      }
    };
  },
  computed: {
    colElementNum() {
      if (this.collapse) return 8;   // 展开后取实际条件数
      return this.isXLCol ? 7 : 5;
    }
  }
};
</script>
```

### 自适应布局

`cts-search` 默认开启栅格自适应布局，`cts-search-item` 会根据视口宽度（>1619px 时为 XL）调整每行展示数量。如需关闭，有两种方式：

**方式一：单组件关闭**

```vue
<cts-search :adaptive-layout="false">...</cts-search>
```

**方式二：全局关闭（推荐，针对比较多界面修改）**

```javascript
Vue.prototype.$CTSUI = {
  ctsSearch: {
    adaptiveLayout: false
  }
};
```

:::tip 开启条件
`cts-search-item` 的自适应开关为 **逻辑与**：父级 `cts-search` 的 `adaptiveLayout` prop 与全局 `$CTSUI.ctsSearch.adaptiveLayout` 同时为 `true` 才生效，任一为 `false` 即关闭。全局 `$CTSUI` 未配置时该项按 `true` 处理。
:::

### 表单校验

`cts-search` 内部是一个 `el-form`，可通过 `ref` 拿到 form 实例做校验：

```javascript
this.$refs.searchForm.$children[0].validate((valid) => {
  if (valid) {
    // 校验通过
  }
});

// 重置
this.$refs.searchForm.resetForm();
```

:::tip
`refs` 属性默认为 `ruleForm`，可通过 `:refs` 自定义。拿到 form 实例的方式是 `this.$refs[refs].$children[0]`。
:::

### 下拉框兼容性问题

在 `cts-search` 中使用 `el-select` 下拉框，某些情况下会导致布局错乱。解决方法：在全局样式中给 `el-form-item` 一个固定高度（一般是 36px，视系统而定）。

```css
.cts-search-wrapper .cts-search-container .el-form-item {
  height: 36px !important;
}
```

### Props

| 名称 | 说明 | 类型 | 默认值 | 可选值 |
| --- | --- | --- | --- | --- |
| model | 表单数据对象 | object | — | — |
| rules | 表单验证规则 | object | — | — |
| inline | 行内表单模式 | boolean | `true` | `true` / `false` |
| label-position | 表单域标签的位置 | string | `right` | `right` / `left` / `top` |
| label-suffix | 表单域标签的后缀 | string | `''` | — |
| label-width | 表单域标签宽度，由 `labelTextLength` 自动计算 | string | `120px` | — |
| hide-required-asterisk | 是否隐藏必填字段标签旁的红色星号 | boolean | `false` | — |
| show-message | 是否显示校验错误信息 | boolean | `true` | — |
| inline-message | 是否以行内形式展示校验信息 | boolean | `false` | — |
| status-icon | 是否显示校验结果反馈图标 | boolean | `false` | — |
| validate-on-rule-change | rules 变化后是否立即触发一次验证 | boolean | `true` | — |
| size | 表单内组件尺寸 | string | `mini` | `medium` / `small` / `mini` |
| refs | 用于获取组件内 form 表单的 ref 名 | string | `ruleForm` | — |
| form-span | 左边表单区域栅格占据的列数 | number | `24` | — |
| btn-span | 右边按钮区域栅格占据的列数 | number | `4` | — |
| gutter | 栅格间隔 | number | `0` | — |
| label-text-length | label 文本字符个数，用于决定 label 宽度 | number | `6` | `4`(90px) / 4-6 区间(120px) / >6(140px) |
| font-width | 字体宽度模式，`2` 时表单区域左侧加 `padding-left` | number | `1` | `1` / `2` |
| search-operation | 是否显示操作区（暂为样式开关） | boolean | `true` | — |
| show-arrow | 是否显示底部展开 / 收起箭头 | boolean | — | — |
| height | 搜索栏容器高度 | string | `auto` | — |
| adaptive-layout | 是否开启自适应布局 | boolean | `true` | `true` / `false` |
| custom-class | 自定义容器类名 | string | `''` | — |

:::tip label 宽度规则
`label-width` 由 `labelTextLength` 自动计算，不直接暴露：
- `labelTextLength === 4` → `90px`
- `4 < labelTextLength <= 6` → `120px`
- `labelTextLength > 6` → `140px`
:::

### Methods

| 方法名 | 说明 | 参数 |
| --- | --- | --- |
| resetForm | 重置表单字段（透传 `el-form.resetFields`） | — |
| handleDown | 切换展开 / 收起状态 | — |

### Slots

| name | 说明 |
| --- | --- |
| search-form | 搜索表单内容区，`cts-search-item` 放在这里 |

### 全局配置 `$CTSUI`

| 键 | 说明 | 默认值 |
| --- | --- | --- |
| `ctsSearch.adaptiveLayout` | 是否开启搜索栏栅格自适应布局 | `true` |

自适应开关的优先级规则见上文 [自适应布局](#自适应布局) 一节。
