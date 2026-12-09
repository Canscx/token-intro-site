export type NavItem = { id: string; label: string; href: string }

export const site = {
  brand: {
    name: '算力 Token',
    tagline: '贸易增量服务',
    full: '算力 Token · 贸易增量服务',
    motto: '流程清晰 · 节点明确 · 高效协同',
  },
  meta: {
    title: '算力 Token 贸易增量服务｜业务介绍',
    description:
      '算力 Token 贸易增量服务：当月开票、当月交付、当月走款。普通版、高端定制、特殊定制三个版本，交付内容与交付周期一目了然；附合作资料模板、发票样张与介绍视频。',
  },
  hero: {
    title: { before: '算力', accent: 'Token', after: '贸易增量服务' },
    lead: '聚焦算力 Token 贸易增量需求，助力合作高效推进。',
    points: ['当月开票', '当月交付', '当月走款'],
    primary: { label: '查看合作版本', href: '#plans' },
    secondary: { label: '进入业务平台', href: '#platforms' },
    revenueTitle: '三条收入路径',
    revenues: [
      { name: 'Token 分销收入', detail: '套餐销售｜按量计费｜持续复购' },
      { name: 'MaaS 服务收入 + 自有 Token 溢价', detail: '私有化部署｜行业定制' },
      { name: '批量软件项目收入', detail: '按项目收费' },
    ],
    cycleTitle: '当月闭环',
    cycle: ['开票', '交付', '走款'],
  },
  nav: [
    { id: 'models', label: '业务模式', href: '#models' },
    { id: 'deliverables', label: '交付成果', href: '#deliverables' },
    { id: 'plans', label: '合作版本', href: '#plans' },
    { id: 'addons', label: '增值服务', href: '#addons' },
    { id: 'process', label: '合作流程', href: '#process' },
    { id: 'requirements', label: '准入门槛', href: '#requirements' },
  ] satisfies NavItem[],
  // 板块开关：false = 页面不显示（组件与文案保留在仓库里，改回 true 即可恢复，导航项会一起回来）
  sections: {
    chain: false,
    models: false,
    deliverables: false,
    addons: false,
    basics: true,
    plans: true,
    process: true,
    requirements: true,
    resources: true,
    video: true,
    platforms: true,
  } as Record<string, boolean>,
  platforms: {
    title: '业务平台入口',
    sub: '免费使用整套系统，让资料、交付与风险管理清晰可见',
    points: ['业务资料可查询', '交付过程可追踪', '风险事项可提示'],
    note: '点击后将在新窗口打开对应平台',
    items: [
      { id: 'admin', name: '管理平台', url: 'http://admin.token.ylrzcloud.com', action: '进入管理平台' },
      { id: 'agent', name: '代理平台', url: 'http://agent.token.ylrzcloud.com', action: '进入代理平台' },
      { id: 'tenant', name: '租户平台', url: 'http://token.ylrzcloud.com', action: '进入租户平台' },
    ],
  },
  closing: {
    title: '携手推进数字化业务建设',
    body: ['以 AI 与软件技术为基础，', '助力企业构建可持续的数字化业务能力。'],
  },
  footer: {
    notes: [
      '本页为业务介绍材料，具体合作条款以双方签署的合同为准。',
      '发票样张已做脱敏处理，仅供开票格式参考。',
    ],
    // 工信部 ICP 备案号，点击跳转到备案查询；不需要时设为 null
    icp: { text: '浙ICP备2025216279号', url: 'https://beian.miit.gov.cn/' },
  },
  // 联系方式：需要时填入，例如 { phone: '13800000000', wechat: 'xxx', email: 'x@y.com' }
  contact: null as null | { phone?: string; wechat?: string; email?: string },
} as const
