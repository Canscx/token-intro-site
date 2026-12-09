export type ProcessIcon = 'chat' | 'search' | 'file' | 'pen' | 'settings' | 'package'

export const cooperation = {
  title: '合作流程',
  sub: '从需求沟通到验收交付，六个步骤推进合作',
  steps: [
    { no: '01', name: '需求沟通', detail: '明确业务目标', icon: 'chat' as ProcessIcon },
    { no: '02', name: '企业诊断', detail: '梳理现状需求', icon: 'search' as ProcessIcon },
    { no: '03', name: '方案及报价', detail: '确认范围预算', icon: 'file' as ProcessIcon },
    { no: '04', name: '合同签署', detail: '约定交付责任', icon: 'pen' as ProcessIcon },
    { no: '05', name: '项目实施', detail: '研发部署联调', icon: 'settings' as ProcessIcon },
    { no: '06', name: '验收交付', detail: '验收成果交付', icon: 'package' as ProcessIcon },
  ],
} as const
