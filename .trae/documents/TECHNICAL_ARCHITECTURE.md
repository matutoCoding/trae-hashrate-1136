## 1. 架构设计

```mermaid
graph TD
    "用户浏览器" --> "React 前端 SPA"
    "React 前端 SPA" --> "Express API 服务"
    "Express API 服务" --> "业务逻辑层"
    "业务逻辑层" --> "数据访问层"
    "数据访问层" --> "SQLite 数据库"
    "业务逻辑层" --> "排期模块"
    "业务逻辑层" --> "合并拆分模块"
    "业务逻辑层" --> "计费模块"
    "业务逻辑层" --> "账单模块"
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + TailwindCSS@3 + Zustand + React Router DOM@6
- **后端**：Express@4 + TypeScript
- **初始化工具**：vite-init
- **数据库**：SQLite（通过 better-sqlite3 驱动，零配置，适合演示）
- **图标库**：lucide-react
- **状态管理**：Zustand（前端）
- **日期处理**：dayjs

## 3. 路由定义

| 路由 | 用途 |
|-------|---------|
| / | 首页仪表盘 |
| /studios | 影棚管理 |
| /schedule | 排期日历 |
| /pricing | 计费档位配置 |
| /bookings | 预约订单 |
| /bills | 账单管理 |
| /scenes | 布景方案 |

## 4. API 定义

### 4.1 TypeScript 类型定义

```typescript
// 影棚
interface Studio {
  id: number;
  name: string;
  description: string;
  area: number;
  facilities: string[];
  basePrice: number;
  status: 'active' | 'inactive';
  createdAt: string;
}

// 阶梯档位
interface PricingTier {
  id: number;
  name: string;
  minHours: number;
  maxHours: number | null;
  pricePerHour: number;
  createdAt: string;
}

// 布景方案
interface ScenePlan {
  id: number;
  name: string;
  description: string;
  studioId: number;
  thumbnail: string;
  style: string;
  extraFee: number;
}

// 预约
interface Booking {
  id: number;
  studioId: number;
  photographerName: string;
  photographerPhone: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  scenePlanId: number | null;
  mergedFrom: number[];
  isMerged: boolean;
  status: 'booked' | 'cancelled' | 'completed';
  createdAt: string;
}

// 账单
interface Bill {
  id: number;
  bookingId: number;
  bookingNumber: string;
  studioName: string;
  photographerName: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  tierBreakdown: { tierName: string; hours: number; pricePerHour: number; subtotal: number }[];
  scenePlanFee: number;
  totalAmount: number;
  nearNextTier: boolean;
  nextTierInfo: { name: string; neededHours: number; savings: number } | null;
  status: 'unpaid' | 'paid';
  createdAt: string;
}
```

### 4.2 API 端点

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/studios | 获取影棚列表 |
| POST | /api/studios | 创建影棚 |
| PUT | /api/studios/:id | 更新影棚 |
| DELETE | /api/studios/:id | 删除影棚 |
| GET | /api/pricing-tiers | 获取计费档位 |
| POST | /api/pricing-tiers | 创建计费档位 |
| PUT | /api/pricing-tiers/:id | 更新计费档位 |
| DELETE | /api/pricing-tiers/:id | 删除计费档位 |
| GET | /api/scene-plans | 获取布景方案 |
| POST | /api/scene-plans | 创建布景方案 |
| PUT | /api/scene-plans/:id | 更新布景方案 |
| DELETE | /api/scene-plans/:id | 删除布景方案 |
| GET | /api/bookings | 获取预约列表 |
| POST | /api/bookings | 创建预约（自动处理合并） |
| DELETE | /api/bookings/:id | 取消预约（自动处理拆分） |
| GET | /api/bills | 获取账单列表 |
| GET | /api/bills/:id | 获取账单详情 |
| POST | /api/calculate-price | 计算预估费用 |

## 5. 服务端架构

```mermaid
graph TD
    "Express Routes" --> "StudioController"
    "Express Routes" --> "BookingController"
    "Express Routes" --> "PricingController"
    "Express Routes" --> "BillController"
    "Express Routes" --> "ScenePlanController"
    
    "StudioController" --> "StudioService"
    "BookingController" --> "BookingService"
    "PricingController" --> "PricingService"
    "BillController" --> "BillService"
    "ScenePlanController" --> "ScenePlanService"
    
    "BookingService" --> "MergeSplitService"
    "BillService" --> "PricingService"
    
    "StudioService" --> "StudioRepository"
    "BookingService" --> "BookingRepository"
    "PricingService" --> "PricingRepository"
    "BillService" --> "BillRepository"
    "ScenePlanService" --> "ScenePlanRepository"
    
    "StudioRepository" --> "SQLite DB"
    "BookingRepository" --> "SQLite DB"
    "PricingRepository" --> "SQLite DB"
    "BillRepository" --> "SQLite DB"
    "ScenePlanRepository" --> "SQLite DB"
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    "studios" ||--o{ "scene_plans" : has
    "studios" ||--o{ "bookings" : has
    "scene_plans" ||--o{ "bookings" : "optional in"
    "bookings" ||--o{ "bills" : generates
    "pricing_tiers" {
        int id PK
        string name
        int min_hours
        int max_hours
        decimal price_per_hour
    }
    "studios" {
        int id PK
        string name
        text description
        int area
        text facilities
        decimal base_price
        string status
        datetime created_at
    }
    "scene_plans" {
        int id PK
        string name
        text description
        int studio_id FK
        string thumbnail
        string style
        decimal extra_fee
    }
    "bookings" {
        int id PK
        int studio_id FK
        string photographer_name
        string photographer_phone
        datetime start_time
        datetime end_time
        decimal total_hours
        int scene_plan_id FK
        text merged_from
        boolean is_merged
        string status
        datetime created_at
    }
    "bills" {
        int id PK
        int booking_id FK
        string booking_number
        string studio_name
        string photographer_name
        datetime start_time
        datetime end_time
        decimal total_hours
        text tier_breakdown
        decimal scene_plan_fee
        decimal total_amount
        boolean near_next_tier
        text next_tier_info
        string status
        datetime created_at
    }
```

### 6.2 核心算法

#### 时段合并算法
1. 查询同一摄影师在同一影棚的已有预约
2. 检查新预约时段是否与已有预约时段相邻（间隔 ≤ 5分钟）
3. 若相邻，则合并为一条新记录，设置 isMerged=true，原记录 archived
4. 重新计算总时长和费用

#### 时段拆分算法
1. 判断被退订时段是否为合并时段
2. 若是，按原拆分点（保存在 mergedFrom）拆分为独立时段
3. 无拆分点信息时，以退订时段的起止点为界拆分
4. 对每个新时段重新独立计费

#### 阶梯计费算法
1. 将总时长按档位区间分段
2. 落入每档的小时数 × 该档单价 = 该档小计
3. 累加所有档位小计 = 基础费用
4. 加布景方案费 = 总金额
5. 检查距离下一档所需小时数，若 ≤ 1 小时则触发临界提示
