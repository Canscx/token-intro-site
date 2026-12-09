export const resources = {
  title: '合作资料与开票参考',
  sub: '模板下载后填写，发票样张供开票格式参考',
  downloads: [
    {
      id: 'bank',
      name: '网银信息及邮寄地址填写模版',
      kind: 'Excel 表格',
      ext: 'XLSX',
      filename: '网银信息及邮寄地址填写模版.xlsx',
      action: '下载模板',
    },
    {
      id: 'invoice',
      name: '开票信息模版',
      kind: 'Word 文档',
      ext: 'DOCX',
      filename: '开票信息模版.docx',
      action: '下载模板',
    },
  ],
  hint: '模板下载后填写，交给您的对接顾问。',
  invoice: {
    title: '电子发票（增值税专用发票）样张',
    caption: '敏感信息已做脱敏处理，仅供开票格式参考。',
    alt: '电子发票（增值税专用发票）样张：购销双方名称、税号、银行账号等敏感信息已打码，项目名称为算力服务',
    zoom: '放大查看',
    close: '关闭',
  },
} as const
