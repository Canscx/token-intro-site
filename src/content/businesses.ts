export type BusinessIcon = 'layers' | 'server' | 'code'

export const businesses = {
  title: '三种业务模式，三条收入路径',
  sub: 'Token 持续计费 + AI 软件项目交付，形成服务收入与订单收入',
  items: [
    {
      id: 'distribution',
      label: '业务一',
      name: '多模型聚合与 Token 分销',
      headline: '成为 Token 分销商，直接开展市场业务',
      how: '我们提供统一 API、账号额度与 Token 套餐，你面向市场销售并服务客户。',
      flow: null as null | string[],
      icon: 'layers' as BusinessIcon,
      revenue: { name: 'Token 分销收入', detail: '套餐销售｜按量计费｜持续复购' },
    },
    {
      id: 'maas',
      label: '业务二',
      name: '自研模型、MaaS 与私有化部署',
      headline: '拥有核心技术能力，对外销售 MaaS 服务',
      how: '自研模型 + 开源 / 闭源模型接入、私有化部署、行业定制，形成自主运营的模型服务平台。',
      flow: null as null | string[],
      icon: 'server' as BusinessIcon,
      revenue: { name: 'MaaS 服务收入 + 自有 Token 溢价', detail: '自有 Token 可依托技术与服务实现高额溢价' },
    },
    {
      id: 'software',
      label: '业务三',
      name: 'AI 驱动的软件快速研发',
      headline: '需求文档进入，人工审核交付，软件项目规模化承接',
      how: '只需提供需求文档，智能体即可批量完成编码、测试与文档，人工审核后交付。',
      flow: ['提供需求文档', '编码 · 测试 · 文档', '人工审核 · 交付'],
      icon: 'code' as BusinessIcon,
      revenue: { name: '批量软件项目收入', detail: '按项目收费，承接更多行业订单' },
    },
  ],
  highlight: {
    title: 'AI 研发提效｜少量人力，也能承接大规模项目',
    body: '智能体批量完成编码、测试与文档，人员专注需求、审核与交付，业务与税务链条更清晰。',
    from: '从“50 人协作”到',
    to: '1 人 + AI 协同',
    note: '支撑几千万甚至上亿元项目',
  },
} as const
