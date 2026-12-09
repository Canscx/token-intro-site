export type BasicsIcon = 'server' | 'zap' | 'cpu' | 'token' | 'route' | 'layers'

export const basics = {
  title: 'Token 是什么',
  sub: '用一套运输类比，分清六个基础概念',
  conclusion: {
    label: '核心结论',
    body: 'Token 是 AI 处理内容的计量单位，也是 AI 服务的计费单位。',
  },
  items: [
    { id: 'server', concept: '服务器', analogy: '货车', meaning: '承载模型和 AI 任务', icon: 'server' as BasicsIcon },
    { id: 'compute', concept: '算力', analogy: '汽油', meaning: '为模型运行提供动力', icon: 'zap' as BasicsIcon },
    { id: 'model', concept: '模型', analogy: '司机', meaning: '决定 AI 如何思考和完成任务', icon: 'cpu' as BasicsIcon },
    { id: 'token', concept: 'Token', analogy: '运费', meaning: 'AI 服务按用量计费的单位', icon: 'token' as BasicsIcon },
    { id: 'agent', concept: '智能体', analogy: '自动配送线路', meaning: '自动完成整套工作', icon: 'route' as BasicsIcon },
    { id: 'maas', concept: 'MaaS', analogy: '运输公司', meaning: '打包算力、模型和平台，对外提供 AI 服务', icon: 'layers' as BasicsIcon },
  ],
  chain: ['服务器', '算力', '模型', 'Token', '智能体', 'MaaS'],
} as const
