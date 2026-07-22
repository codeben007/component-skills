## 工具函数 Utils

`cts-ui` 导出以下工具函数与指令，从 `cts-ui` 直接引入：

```javascript
import { formateValue, querystring, activityJump, TransferDom } from 'cts-ui';
```

### formateValue 数值格式化

金融数字 / 字符串格式化工具，包含按规则间隔、按步长间隔、去除间隔、金额格式化四个方法。

:::tip 应用案例
项目中把 `formateValue` 挂到 `Vue.prototype.$formateValue`，并封装成 `$formatAmount` 用于表格金额列。完整链路与封装代码见 [应用说明 - 工具函数应用](./application-guide.md#qi-gong-ju-han-shu-ying-yong)。
:::

```javascript
import { formateValue } from 'cts-ui';
const { formatValueByGapRule, formatValueByGapStep, trimValue, formatAmount } = formateValue;
```

#### formatValueByGapRule(gapRule, value, gap, range, isAdd)

按自定义规则（`|` 分隔的数字串，表示间隔位置）在字符串中插入分隔符。

| 参数 | 说明 | 默认值 |
| --- | --- | --- |
| gapRule | 间隔规则，如 `'3|4|5'`，每个数字表示在该位置插入分隔符（位置累加） | — |
| value | 原始字符串 | — |
| gap | 分隔符 | `' '`（空格） |
| range | 光标位置 | — |
| isAdd | 新增（1）/ 删除（0），影响 range 自适应 | `1` |

返回 `{ value, range }`。

#### formatValueByGapStep(step, value, gap, direction, range, isAdd, oldValue)

按固定步长在字符串中插入分隔符。

| 参数 | 说明 | 默认值 |
| --- | --- | --- |
| step | 步长（每几个字符插入一次分隔符） | — |
| value | 原始字符串 | — |
| gap | 分隔符 | `' '` |
| direction | 方向，`'right'` 从右往左 / `'left'` 从左往右 | `'right'` |
| range | 光标位置 | — |
| isAdd | 新增（1）/ 删除（0） | `1` |
| oldValue | 上一次的字符串，用于判断间隔符增删并校正 range | `''` |

返回 `{ value, range }`。

#### trimValue(value, gap)

去除字符串中所有分隔符。

| 参数 | 说明 | 默认值 |
| --- | --- | --- |
| value | 原始字符串 | `''` |
| gap | 要去除的分隔符 | `' '` |

#### formatAmount(value, precision, isRoundUp, hasSeparator, separator)

金融数字格式化，支持精度、四舍五入、千位分隔符。

```javascript
formateValue.formatAmount('1000001', 2, true, true, ',');
// => '1,000,001.00'
```

| 参数 | 说明 | 默认值 |
| --- | --- | --- |
| value | 数值 | — |
| precision | 精度（小数位数） | `2` |
| isRoundUp | 是否四舍五入 | `true` |
| hasSeparator | 是否添加千位分隔符 | `false` |
| separator | 千位分隔符 | `','` |

### querystring 查询字符串

query string 序列化 / 反序列化工具。

```javascript
import { querystring } from 'cts-ui';
const { stringify, parse, escape, unescape } = querystring;
```

#### stringify(obj, sep, eq, arrayKey)

把对象序列化为 query string。

```javascript
querystring.stringify({ foo: 'bar' });
// => 'foo=bar'

querystring.stringify({ foo: 'bar', baz: 'bob' }, ';', ':');
// => 'foo:bar;baz:bob'
```

| 参数 | 说明 | 默认值 |
| --- | --- | --- |
| obj | 要序列化的对象 | — |
| sep | 项之间的分隔符 | `'&'` |
| eq | key 与 value 之间的分隔符 | `'='` |
| arrayKey | 数组项的 key 是否带 `[]` | `false` |

:::tip
- 值为数组且非空时，每一项序列化为一个键值对。
- 空数组、函数、正则、Date 会输出 `key=`（空值，不附加具体值）。
:::

#### parse(str, sep, eq)

把 query string 反序列化为对象。不传 `str` 时默认取 `document.location.search`。

```javascript
querystring.parse('a=b&c=d');
// => { a: 'b', c: 'd' }

querystring.parse('a=1&a=2');
// => { a: ['1', '2'] }
```

| 参数 | 说明 | 默认值 |
| --- | --- | --- |
| str | query string | `document.location.search` |
| sep | 项之间的分隔符 | `'&'` |
| eq | key 与 value 之间的分隔符 | `'='` |

#### escape(str) / unescape(str)

`escape` 即 `encodeURIComponent`；`unescape` 即 `decodeURIComponent`（并把 `+` 转为空格）。

### activityJump 业务跳转

拼装 querystring 并跳转页面，用于业务系统间的页面跳转。内部依赖 `querystring`。

:::tip 应用案例
用于登出后跳回门户 / 用户中心——不挂 prototype，直接用静态方法 `activityJump.Instance({...})`。完整代码见 [应用说明 - 工具函数应用](./application-guide.md#qi-gong-ju-han-shu-ying-yong)。
:::

```javascript
import { activityJump } from 'cts-ui';
const { Instance, activityJumpPortal } = activityJump;
```

#### Instance(options)

| 参数（解构） | 说明 | 默认值 |
| --- | --- | --- |
| options | 要拼到 url 上的 query 参数对象 | `{}` |
| src | 目标 url | `window.location.href` |
| mode | `'href'` 直接跳转，`'replace'` 用 `location.replace`（不留历史） | `'href'` |

行为：把 `options` 用 `querystring.stringify` 序列化后拼到 `src`，`src` 已含 `?` 则用 `&` 拼接，否则用 `?`。然后 `window.location.href = currentUrl`（replace 模式用 `location.replace`）。

#### activityJumpPortal(systemId)

跳转到业务门户，把 `systemId` 作为 query 参数拼到当前 origin 上：

```javascript
activityJump.activityJumpPortal('12345');
// 等价于 window.location.href = `${origin}?systemId=12345`
```

---

### cts-utils 独立工具库（非 cts-ui API）

:::warning
以下内容属于独立 npm 包 `cts-utils`，不属于 `cts-ui` 的导出 API，也不随 `cts-ui` 自动安装。为避免将两套 API 混用，建议将本节作为相关生态参考；日常使用 `cts-ui` 时请以上述 `formateValue`、`querystring`、`activityJump` 为准。
:::

除上述随 `cts-ui` 导出的工具外,还有一个**独立**的工具库包 [`cts-utils`](https://www.npmjs.com/package/cts-utils)。

:::warning 与 cts-ui 无依赖关系
`cts-utils` 是独立的 npm 包,**不随 `cts-ui` 导出**,使用前需单独安装:

```shell
npm install cts-utils
```

不要把它提供的 `url.getParam` / `float.add` 等与 `cts-ui` 导出的 `querystring` / `formateValue` 混淆——两者来源不同、API 不同。
:::

`cts-utils` 主要能力速览:

| 模块 | 主要方法 | 用途 |
| --- | --- | --- |
| `float` | `add` / `sub` / `mul` / `div` | 浮点数精准计算(解决 `0.1+0.2` 之类精度问题) |
| `url` | `getParam(key, url)` | 获取 url 上指定 key 的值 |
| `visibleListener` | `initListener` / `setGlobalToken` / `addVisibilityListener` / `removeVisibilityListener` | 页面可见性监听,用于 token 失效等场景 |
| `loadScript` | `loadScript(src, callback)` | 异步加载 js 脚本 |

#### float — 浮点数精准计算

解决 JS 浮点数精度问题（如 `1.4 + 1.7 === 3.0999999999999996`）。四个方法签名一致：

| 参数 | 说明 | 类型 |
| --- | --- | --- |
| init1 | 参与运算的值 | `Init` |
| init2 | 参与运算的值 | `Init` |

返回值类型 `Init`。

```javascript
let { float } = require('cts-utils');

float.add(1.4, 1.7);  // => 3.1     （原生 1.4 + 1.7 => 3.0999999999999996）
float.sub(1.7, 1.4);  // => 0.3     （原生 1.7 - 1.4 => 0.30000000000000004）
float.mul(1.1, 1.1);  // => 1.21    （原生 1.1 * 1.1 => 1.2100000000000002）
float.div(1.4, 100);  // => 0.014   （原生 1.4 / 100 => 0.013999999999999999）
```

#### url — 链接参数

`getParam(key, url)`：获取 url 上指定 key 的值。

| 参数 | 说明 | 默认值 |
| --- | --- | --- |
| key | 需要获取的参数名 | — |
| url | 取参 url | `location.href`（当前页面 url） |

返回 key 对应的 value 值。

```javascript
let { url } = require('cts-utils');
url.getParam('a', 'https://wengine.yuque.com?a=123'); // => '123'
```

#### visibleListener — 页面 cookie 状态监听器

用于监听页面可见性 / token 失效场景。使用步骤：

1. 在入口文件（如 `App.vue`）初始化监听并设置全局 token：

```javascript
import { getToken } from "@/utils/auth";
// 1、引入 visibleListener
let { visibleListener } = require('cts-utils');

export default {
  name: "App",
  data() { return {} },
  created() {
    // 2、初始化 cookie 存储字段 key，默认值：token
    visibleListener.initListener({ TokenKey: 'token' });
    if (getToken()) {
      // 3、setGlobalToken 设置页面全局 token 字段
      visibleListener.setGlobalToken(getToken());
    }
  },
  mounted() {
    // 4、添加页面激活状态监听器
    visibleListener.addVisibilityListener();
  },
  destroyed() {
    // 5、移除页面激活状态监听器
    visibleListener.removeVisibilityListener();
  }
};
```

2. 在获取 token 的接口返回处同步设置全局 token：

```javascript
getLoginToken({ commit }, params) {
  return new Promise((resolve, reject) => {
    axios({
      method: "get",
      url: process.env.VUE_APP_BASE_API + api.getLoginToken,
      params: params
    }).then(res => {
      setToken(res.data.access_token);
      commit("SET_TOKEN", res.data.access_token);
      // setGlobalToken 页面全局 token 字段
      visibleListener.setGlobalToken(res.data.access_token);
      localStorage.setItem("info", JSON.stringify(res));
      resolve();
    }).catch(error => { reject(error); });
  });
}
```

#### loadScript — 异步加载脚本

以异步方式在页面动态加载 js 脚本。

| 参数 | 说明 | 类型 |
| --- | --- | --- |
| src | 脚本地址 | `String` |
| callback | 脚本加载回调 | `Function` |

```javascript
let { uKey, loadScript } = require('cts-utils');
var sdkScriptSrc = __webpack_public_path__ + '/static/ukeyjs/InfosecNetSignCNGAgent.min.js';
loadScript.loadScript(sdkScriptSrc, function (res) {
  if (res && res.message && res.message.includes('Failed to load')) {
    Vue.prototype.$message.error('uKey模块加载异常，请刷新页面');
  } else {
    uKey._usbKeyInit();
  }
});
```
