# 易达AI私教增长系统（Demo版）

面向健身房的 AI 增长平台 Demo，帮助健身房获得更多客户、提升私教成交率、续课率和转介绍率。

## 技术栈

- **Frontend**: Next.js 15, React 19, TypeScript, TailwindCSS, Shadcn UI, Recharts, Lucide Icons
- **Backend**: Next.js Route Handler
- **Data**: Mock JSON (faker.js)

## 快速开始

```bash
npm install
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看 Demo。

## 功能模块

| 模块 | 路径 | 说明 |
|------|------|------|
| 教练管理 | `/coaches` | 教练列表、新增/编辑教练 |
| 客户管理 | `/customers` | 客户列表、新增/编辑客户 |
| 私域获客 | `/lead-growth` | AI内容生成、AI海报生成 |
| 私教增长 | `/pt-growth` | 客户列表、成交概率、AI成交建议 |
| 会员关怀 | `/member-care` | 高价值/流失预警/待关怀会员 |
| 体型成长 AI | `/body-growth` | 核心亮点：体型预测时间轴 |
| 转介绍增长 | `/referral-growth` | 推荐数据、AI活动推荐 |
| 教练工作台 | `/coach-workspace` | 今日任务、AI话术/训练/饮食建议 |
| 经营驾驶舱 | `/executive-dashboard` | 全局经营数据分析 |

## 项目结构

```
src/
├── app/                    # 页面路由
├── components/
│   ├── layout/             # 布局组件
│   ├── shared/             # 共享业务组件
│   └── ui/                 # Shadcn UI 组件
├── data/mock-data.ts       # Mock 数据（100会员、10教练、180天数据）
├── services/mock-ai.ts     # Mock AI 服务
└── types/index.ts          # TypeScript 类型定义
```

## 说明

- 所有数据均为 Mock 数据，无需数据库
- 无需登录鉴权
- AI 功能使用 Mock 返回，模拟真实延迟和结果
