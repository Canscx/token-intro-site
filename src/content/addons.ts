export const addons = {
  title: '增值服务',
  sub: '资金过夜与项目报价',
  overnight: {
    title: '资金过夜',
    note: '按过夜比例分档加收',
    giftMark: 20,
    giftLabel: '赠送 20%',
    axis: ['0%', '100%'],
    tiers: [
      { range: '30%至40%', from: 30, to: 40, fee: '加收千3', full: false },
      { range: '50%至60%', from: 50, to: 60, fee: '加收千4', full: false },
      { range: '70%至80%', from: 70, to: 80, fee: '加收千5', full: false },
      { range: '100%过夜', from: 100, to: 100, fee: '加收千6', full: true },
    ],
  },
  services: {
    title: '增值服务报价',
    note: '三项服务报价与交付内容',
    items: [
      {
        name: '商业化运营',
        price: '15,000',
        unit: '元/套',
        detail: ['应用上架、用户增长、知识产权成果转化、官网案例及BP（商业计划书）撰写'],
      },
      {
        name: '招投标服务',
        price: '3,000',
        unit: '元/套',
        detail: ['招投标信息发布、投标方案及标书撰写、合规审核'],
      },
      {
        name: 'ICP/EDI 双证办理支持',
        price: '6,000',
        unit: '元/套',
        detail: ['ICP 许可证：互联网服务资质，用于平台或 API 运营服务', 'EDI 许可证：数据与交易处理资质，用于 Token 结算'],
      },
    ],
  },
} as const
