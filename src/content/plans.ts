export const plans = {
  title: '合作版本与权益对比',
  sub: '三种合作版本，按软件交付、研发规范与 Token 综合方案选择',
  columns: ['合作版本', '方案定位', '核心权益', '业务范围'],
  tiers: [
    {
      id: 'standard',
      name: '标准版',
      position: '软件定制与基础业务支持',
      fit: '适合仅需软件交付与基础业务支持的客户',
      benefits: { base: null as null | string, items: ['软件合同定制', '业务增长支持', '官网或企微沟通', '按软件项目交付'] },
      scope: { included: false, items: ['不含 Token 业务', '不含技术合同备案'] },
      featured: false,
    },
    {
      id: 'filing',
      name: '备案版',
      position: '软件交付与研发规范化',
      fit: '适合需要备案、知识产权与研发资料配套的客户',
      benefits: { base: '含标准版权益', items: ['技术合同备案', '知识产权与官网', '域名、云服务器及备案'] },
      scope: { included: false, items: ['不含 Token 业务'] },
      featured: false,
    },
    {
      id: 'custom',
      name: '高定版',
      position: 'Token 与软件综合方案',
      fit: '适合同时需要 Token、软件交付与资质支持的客户',
      benefits: { base: '含备案版权益', items: ['自研 / 开源 / 闭源 Token', 'ICP/EDI 免费办理', '更多定制权益'] },
      scope: { included: true, items: ['含 Token 业务', 'Token + 软件综合交付'] },
      featured: true,
    },
  ],
} as const
