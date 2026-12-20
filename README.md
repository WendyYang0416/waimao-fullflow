# 外贸全流程（waimao-fullflow）

外贸业务管理工作台前端，覆盖从客户、产品、订单、单证、合规、发货到设置的全链路。内置 mock 数据层，接入真实后端时只需替换 `src/api` 下的实现，页面与组件无需改动。

## 技术栈

| 分类 | 选型 |
| --- | --- |
| 框架 | React 18 + TypeScript（strict，`noUnusedLocals`） |
| 构建 | Vite 5 |
| UI | Ant Design 5 + Tailwind CSS 3.4 |
| 图表 | Recharts 2.15 |
| 状态 | Zustand 5（persist 持久化到 localStorage） |
| 路由 | React Router 6 |
| 国际化 | 自研轻量 i18n（中/英/阿/西，阿拉伯语 RTL） |
| 日期 | dayjs |

## 目录结构

```
waimao-fullflow/
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.tsx                 # 应用入口
    ├── App.tsx                  # ConfigProvider + I18nProvider + Suspense + 路由
    ├── vite-env.d.ts
    ├── router/
    │   └── index.tsx            # 8 个业务路由 + 404，lazy 加载
    ├── layouts/                 # 整体框架
    │   ├── AppLayout.tsx
    │   ├── Sidebar.tsx          # 左侧固定导航
    │   ├── Topbar.tsx           # 顶栏（语言/主题色）
    │   └── navConfig.tsx        # 导航配置
    ├── i18n/                    # 多语言
    │   ├── index.tsx            # MESSAGES + t(key, vars?) + 语言切换
    │   └── locales/{zh-CN,en-US,ar-SA,es-ES}.ts
    ├── store/
    │   └── useAppStore.ts       # 语言/币种/主题色/公司信息（persist: waimao-app-settings）
    ├── types/
    │   └── index.ts             # 领域模型（Customer/Product/Order/...）
    ├── mock/                    # 模拟数据层（运行时内存，刷新即重置）
    │   ├── db.ts
    │   ├── helpers.ts           # delay/paginate/clone/includesKeyword
    │   └── seed/{customers,products,orders,documents,shipping,dashboard,compliance}.ts
    ├── api/                     # 接口层（接入后端时只改这里）
    │   ├── http.ts              # API_BASE_URL + request<T> + ApiError
    │   ├── customers.ts
    │   ├── products.ts
    │   ├── orders.ts
    │   ├── documents.ts
    │   ├── compliance.ts
    │   ├── shipping.ts
    │   └── dashboard.ts
    ├── hooks/
    │   ├── useAsyncData.ts      # 通用异步数据（loading/error/data）
    │   └── useTableQuery.ts     # 表格搜索（350ms 防抖）/筛选/分页
    ├── components/
    │   ├── common/              # PageHeader/PageLoading/StatCard/StatusTag/SectionCard/EmptyState/ErrorState
    │   ├── charts/              # TrendAreaChart/PaymentTrendChart/CountryPieChart
    │   ├── dashboard/           # GreetingHeader/KpiGrid/TodoCard/RecentOrders/RecentCustomers
    │   ├── customers/           # CustomerFormDrawer
    │   ├── orders/              # OrderDetailDrawer
    │   ├── documents/           # docMeta/DocumentPaper/OrderPicker/DocTypeCard
    │   ├── compliance/          # ComplianceQueryCard/ComplianceResult/ComplianceItemCard
    │   └── shipping/            # PendingShipmentsCard/ShippingPlanDrawer
    ├── pages/                   # 8 个业务页 + NotFound
    │   ├── Dashboard/
    │   ├── Customers/
    │   ├── Products/
    │   ├── Orders/
    │   ├── Documents/
    │   ├── Compliance/
    │   ├── Shipping/
    │   ├── Settings/
    │   └── NotFound.tsx
    ├── utils/
    │   ├── constants.ts         # 状态色/合规级别元数据
    │   ├── country.ts           # 国家代码与名称
    │   ├── format.ts            # 金额/日期格式化
    │   └── theme.ts             # 根据主色生成 CSS 变量
    └── styles/
        └── index.css            # Tailwind 指令 + RTL/打印等全局样式
```

## 环境要求

- Node.js **≥ 18**（推荐 20 LTS）
- npm / pnpm / yarn 任一

## 启动命令

```bash
# 安装依赖
npm install

# 启动开发服务器（http://127.0.0.1:5173）
npm run dev

# 类型检查
npm run typecheck

# 生产构建（先 tsc --noEmit 再 vite build）
npm run build

# 预览生产构建产物
npm run preview
```

## 环境变量

在项目根目录新建 `.env` / `.env.local`：

```bash
# 后端 API 基础地址，默认 /api；接入真实后端时填写例如 https://api.example.com
VITE_API_BASE_URL=/api
```

## API 层替换说明

当前所有 `src/api/*.ts` 直接读取 `src/mock/db.ts` 的内存数据，并通过 `delay()` 模拟 260–620ms 网络延迟。接入真实后端时：

1. **保持函数签名不变**，页面层无需任何修改。
2. 将各模块的实现替换为 `src/api/http.ts` 中提供的 `request<T>(path, init?)`。
3. 统一使用 `ApiError`（带 `status`）抛出业务异常，页面的 `ErrorState` 会捕获展示。

### http.ts 提供的能力

```ts
// 接口基础地址，取自 VITE_API_BASE_URL，默认 /api
export const API_BASE_URL: string;

// 统一请求封装，自动 JSON 解析，非 2xx 抛出 ApiError
export async function request<T>(path: string, init?: RequestInit): Promise<T>;

// 带 HTTP 状态的错误类型
export class ApiError extends Error { status: number; }
```

### 替换示例：`src/api/customers.ts`

```ts
import { request } from './http';
import type { Customer, PageResult } from '@/types';
import type { CustomerQuery, CustomerInput } from './customers';

export async function getCustomers(query: CustomerQuery): Promise<PageResult<Customer>> {
  const params = new URLSearchParams();
  if (query.keyword) params.set('keyword', query.keyword);
  if (query.country) params.set('country', query.country);
  if (query.type) params.set('type', query.type);
  if (query.followStatus) params.set('followStatus', query.followStatus);
  params.set('page', String(query.page));
  params.set('pageSize', String(query.pageSize));
  return request<PageResult<Customer>>(`/customers?${params.toString()}`);
}

export async function createCustomer(input: CustomerInput): Promise<Customer> {
  return request<Customer>('/customers', { method: 'POST', body: JSON.stringify(input) });
}

export async function updateCustomer(id: string, patch: Partial<CustomerInput>): Promise<Customer> {
  return request<Customer>(`/customers/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
}

export async function deleteCustomer(id: string): Promise<void> {
  return request<void>(`/customers/${id}`, { method: 'DELETE' });
}
```

其余模块（`products` / `orders` / `documents` / `compliance` / `shipping` / `dashboard`）同理，按各自导出的函数签名一一对应即可。建议将 Vite 的 `server.proxy` 配置为转发 `/api` 到后端，避免跨域。

## 国际化与主题

- **语言**：在「设置」页或顶栏切换，支持 `zh-CN` / `en-US` / `ar-SA` / `es-ES`；语言偏好持久化到 localStorage。
- **RTL**：阿拉伯语下 `<html dir="rtl">`，AntD `direction="rtl"`。表单内需要 LTR 显示的输入（如邮箱、电话）使用 `.force-ltr` 类（`direction: ltr !important`）。
- **主题色**：默认 `#2563EB`，在「设置」页可选预设或自定义；同时驱动 AntD `colorPrimary` 与 Tailwind `brand-*` 工具类（运行时写入 CSS 变量）。

## 验收清单

### 启动与构建
- [ ] `npm install` 成功，无依赖冲突
- [ ] `npm run dev` 启动后 `http://127.0.0.1:5173` 可访问
- [ ] `npm run typecheck` 通过（strict + noUnusedLocals）
- [ ] `npm run build` 成功，产出 `dist/`
- [ ] `npm run preview` 可正常预览生产构建

### 八个业务模块
- [ ] **工作台**：KPI 卡片、销售额/回款趋势图、客户来源饼图、待办、最近订单/客户均有数据展示
- [ ] **客户管理**：搜索 + 国家/类型/跟进状态筛选 + 分页；新增/编辑表单带校验；删除时拦截进行中订单
- [ ] **产品管理**：搜索 + 分类/状态筛选 + 分页；价格、库存字段正确展示
- [ ] **订单管理**：搜索 + 状态筛选 + 分页；详情抽屉展示订单项与金额汇总
- [ ] **单证中心**：选择订单 → 选 6 类单证（PI/CI/PL/SC/CO/BL）→ 纸张式英文预览 → 打印（`@media print` 仅输出单证）；PDF 导出为占位提示
- [ ] **合规资质查询**：产品 + 目的国查询，结果按强制/推荐/条件三级分组，带示例数据免责声明
- [ ] **发货计划**：待发货订单列表；安排发货抽屉；存在「未安排」状态的订单以验证空态
- [ ] **设置**：公司信息（喂给单证抬头）、语言、币种、主题色切换并持久化

### 通用质量
- [ ] **三态**：各列表页具备 loading / empty / error 三种状态（mock `delay` 验证 loading，筛选无结果验证 empty，可通过抛错验证 error）
- [ ] **响应式**：390px / 768px / 1440px 三档下 8 个路由无横向溢出、无控制台错误
- [ ] **RTL**：切换阿拉伯语后布局镜像正确，英文单证纸张保持 LTR
- [ ] **表单校验**：必填项、邮箱格式、数字范围等校验生效，错误信息多语言展示
- [ ] **持久化**：刷新后语言、主题色、公司信息保持不变；mock 业务数据重置为初始种子

### 构建产物
- [ ] 分包合理：react / antd / icons / charts / dayjs 独立 chunk，业务入口 < 100kB
- [ ] 无 `chunkSizeWarningLimit` 之外的体积告警

## 备注

- mock 数据存于运行时内存（`src/mock/db.ts`），刷新页面即重置为种子数据；UI 偏好与公司信息通过 Zustand persist 持久化。
- PDF 导出当前为 `message` 占位提示，接入后端后可替换为服务端生成或前端 `jsPDF` 方案。
