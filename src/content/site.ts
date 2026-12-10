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
    // 首屏右侧三张立体白卡：多模型聚合（右上浮卡）、三个版本（中景主卡）、当月闭环（左下浮卡）
    modelsTitle: '多模型聚合',
    modelsBadge: 'API 网关',
    modelsReplayLabel: '点击预览首屏聚合的九家主流大模型背景光效',
    versionsTitle: '三个版本',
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
    closing: true,
  } as Record<string, boolean>,
  closing: {
    title: '携手推进数字化业务建设',
    body: ['以 AI 与软件技术为基础', '助力企业构建可持续的数字化业务能力'],
    highlights: ['AI', '可持续'],
    // 手机窄屏语义断点：避免把「的」孤立劈到下一行开头，自然排成三行对称韵律
    mobileBreakBefore: '可持续',
  },
  footer: {
    links: [
      { id: 'basics', label: 'Token 是什么', href: '#basics' },
      { id: 'plans', label: '合作版本', href: '#plans' },
      { id: 'process', label: '合作流程', href: '#process' },
      { id: 'requirements', label: '准入门槛', href: '#requirements' },
      { id: 'resources', label: '合作资料', href: '#resources' },
      { id: 'video', label: '介绍视频', href: '#video' },
    ] satisfies NavItem[],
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
