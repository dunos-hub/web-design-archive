export default [
  {
    id: 'depth', title: '尺度穿越', en: 'SEMANTIC ZOOM', category: '空间', mechanism: 'semantic-zoom', input: 'scroll', theme: 'paper',
    summary: '从城市到街区再到一扇窗。尺度变化带来的是新信息，而不是把同一张图放大。',
    identity: '同一座嵌套的城市、街区与窗户', states: [{at:0,label:'城市'},{at:.5,label:'街区'},{at:1,label:'窗户'}],
    changes: ['scale','position','detail'], control: '在场景中滚动，进入或退出一个层级。',
    returnPath: '反向滚动回到城市，或使用阶段按钮。', reducedMotion: '直接显示城市、街区或窗户的稳定矢量场景。'
  },
  {
    id: 'orbit', title: '关系成轨', en: 'TOPOLOGICAL REINDEXING', category: '空间', mechanism: 'topology', input: 'range', theme: 'lilac',
    summary: '想法、证据、方法与行动，从名单变成关系轨道，再围绕当前主角重新组织。',
    identity: '四个保持 ID 的内容节点与连接线', states: [{at:0,label:'名单'},{at:.5,label:'轨道'},{at:1,label:'主角'}],
    changes: ['topology','position','path-d'], control: '拖动关系进度，或点击一个节点让它成为中心。',
    returnPath: '把进度归零，或选择名单阶段。', reducedMotion: '手动切换三种关系布局，节点和说明仍然可选。'
  },
  {
    id: 'boundary', title: '边界生长', en: 'BOUNDARY MORPHING', category: '空间', mechanism: 'boundary-morph', input: 'range', theme: 'sand',
    summary: '一条下划线先成为内容的框架，再成为两个职责之间的分界。形状变化解释结构变化。',
    identity: '同一条 SVG 边界及其两侧内容', states: [{at:0,label:'强调'},{at:.5,label:'包含'},{at:1,label:'分工'}],
    changes: ['width','height','position','layout'], control: '拖动边界，观察它承担的新职责。',
    returnPath: '回到下划线状态，或按重置。', reducedMotion: '三个稳定边界状态与完整文字均可直接访问。'
  },
  {
    id: 'shared', title: '身份接力', en: 'SHARED DOM IDENTITY', category: '交接', mechanism: 'dom-reparent', input: 'buttons', theme: 'night',
    summary: '同一个标题节点从索引走进文章，再返回原来的位置。不是复制一张标题图。',
    identity: '被真实移动而非克隆的 DOM 标题节点', states: [{at:0,label:'索引'},{at:.5,label:'进入'},{at:1,label:'阅读'}],
    changes: ['position','size','layout','order'], control: '选择一个标题进入文章，再按返回。',
    returnPath: '返回按钮把原节点放回原列表，并恢复焦点。', reducedMotion: '直接提交索引或文章状态，完整正文不依赖转场。'
  },
  {
    id: 'handoff', title: '整页让位', en: 'SCENE HANDOFF', category: '交接', mechanism: 'scene-spine', input: 'scroll', theme: 'sky',
    summary: '问题与答案不是两页硬切。中间的细线逐渐接管空间，最终成为答案本身。',
    identity: '同一根场景脊梁及其内部内容', states: [{at:0,label:'问题'},{at:.5,label:'连接'},{at:1,label:'答案'}],
    changes: ['width','position','layout','background'], control: '滚动，观察一个辅助元素如何接管整页。',
    returnPath: '反向滚动，或直接选择问题阶段。', reducedMotion: '问题、连接、答案三种稳定构图可手动切换。'
  },
  {
    id: 'route', title: '真实跨页', en: 'CROSS-DOCUMENT', category: '交接', mechanism: 'cross-document', input: 'link', theme: 'mint',
    summary: '两个独立 URL 各自可读，通过同一个共享标记交接。支持原生跨页转场，也支持普通链接。',
    identity: '跨文档共享的视觉标记与真实路由', states: [{at:0,label:'入口'},{at:.5,label:'页面 A'},{at:1,label:'页面 B'}],
    changes: ['position','size','layout','order'], control: '进入 A，再进入 B，观察真正的文档导航。',
    returnPath: '使用页面内链接或浏览器前进、后退。', reducedMotion: '普通链接与独立页面始终可用，不强制转场。'
  },
  {
    id: 'measure', title: '断句成义', en: 'TYPOGRAPHIC MEASURE', category: '文字', mechanism: 'measure', input: 'range', theme: 'paper',
    summary: '行宽不只是排版参数。改变断句位置，让一句复杂的话显出它真正的层次。',
    identity: '同一句文字及其真实换行位置', states: [{at:0,label:'连续句'},{at:.5,label:'分层'},{at:1,label:'重点'}],
    changes: ['width','font-size','order','layout'], control: '拖动阅读宽度，观察语义如何随断句改变。',
    returnPath: '回到连续句，或选择完整的段落。', reducedMotion: '三种可读版式与原始句子都保留。'
  },
  {
    id: 'path', title: '文字寻路', en: 'TEXT ON A PATH', category: '文字', mechanism: 'text-path', input: 'range', theme: 'lilac',
    summary: '文字沿着真实路径前进，途经输入、关系和行动三个站点。路径承担导航，而不是装饰。',
    identity: '同一段文字、路径与三个内容站点', states: [{at:0,label:'输入'},{at:.5,label:'关系'},{at:1,label:'行动'}],
    changes: ['position','rotation','path-d'], control: '拖动行程，让文字到达不同的内容站点。',
    returnPath: '回到输入站点，或点击站点按钮。', reducedMotion: '直接选择站点，保留全部说明与路径。'
  },
  {
    id: 'syntax', title: '语义重排', en: 'SEMANTIC ROLES', category: '文字', mechanism: 'semantic-order', input: 'buttons', theme: 'sand',
    summary: '证据、解释与决策交换句法角色。改变的不只是顺序，还有内容之间的因果。',
    identity: '同一组词与它们的语义角色', states: [{at:0,label:'证据'},{at:.5,label:'解释'},{at:1,label:'决策'}],
    changes: ['order','position','font-size'], control: '选择一个词，让它成为这句话的主角。',
    returnPath: '再次选择证据，或回到初始句。', reducedMotion: '直接显示完整句子与对应解释，不做位移动画。'
  },
  {
    id: 'magnetic', title: '距离聚焦', en: 'DISTANCE FALLOFF', category: '操纵', mechanism: 'distance-falloff', input: 'pointer', theme: 'night',
    summary: '越靠近的内容越清晰地承担焦点，远处的内容让出空间。磁吸改变的是信息层级。',
    identity: '五个有独立距离衰减的内容节点', states: [{at:0,label:'静止'},{at:.5,label:'接近'},{at:1,label:'聚焦'}],
    changes: ['position','scale','order'], control: '移动指针靠近节点；触摸或键盘可直接选择。',
    returnPath: '指针离开或按重置，节点回到初始位置。', reducedMotion: '只通过点击选择稳定焦点，不追踪指针。'
  },
  {
    id: 'spring', title: '弹性传递', en: 'SPRING PROPAGATION', category: '操纵', mechanism: 'spring-propagation', input: 'drag', theme: 'sky',
    summary: '拖动一个步骤，后续步骤以不同刚度跟随。变化沿链条传递，而不是所有元素同步移动。',
    identity: '四个相互连接的步骤与实时间距', states: [{at:0,label:'平衡'},{at:.5,label:'牵引'},{at:1,label:'回弹'}],
    changes: ['position','path-d','scale'], control: '拖动第一个节点，或用方向键改变它的位置。',
    returnPath: '松手自然回弹，重置可立即归位。', reducedMotion: '节点保持稳定，方向键与按钮可直接选择位置。'
  },
  {
    id: 'threshold', title: '阈值重排', en: 'RANK THRESHOLD', category: '操纵', mechanism: 'rank-threshold', input: 'range', theme: 'mint',
    summary: '为阅读、比较、操作和留白分配 100% 的注意力。跨过阈值，排序和视觉层级一起改变。',
    identity: '四项真实权重、排名和总和', states: [{at:0,label:'阅读'},{at:.5,label:'比较'},{at:1,label:'操作'}],
    changes: ['order','width','font-size'], control: '拖动操作密度，观察权重与排名如何变化。',
    returnPath: '回到均衡配方，或恢复初始阈值。', reducedMotion: '用按钮切换三个真实配方，保留全部数字。'
  },
  {
    id: 'loop', title: '无缝循环', en: 'CIRCULAR INDEX', category: '连续', mechanism: 'circular-index', input: 'buttons', theme: 'paper',
    summary: '经过边界时，节点换到另一端而不是跳回起点。身份保留，循环没有硬切。',
    identity: '五个循环内容节点及其逻辑索引', states: [{at:0,label:'起点'},{at:.5,label:'经过'},{at:1,label:'回到'}],
    changes: ['position','order','scale'], control: '使用上一个、下一个，让索引越过首尾边界。',
    returnPath: '继续循环或按回到起点，不丢失当前身份。', reducedMotion: '点击节点直接显示对应内容，不播放循环动画。'
  },
  {
    id: 'time', title: '时间换景', en: 'TIME AS LAYOUT', category: '连续', mechanism: 'time-layout', input: 'range', theme: 'night',
    summary: '白天的目录，夜晚的阅读。时间同时改变布局、密度、内容和光照，而不只是换一套配色。',
    identity: '同一个页面、时间刻度与阅读任务', states: [{at:0,label:'清晨'},{at:.5,label:'傍晚'},{at:1,label:'夜晚'}],
    changes: ['layout','position','background','font-size'], control: '拖动场景时间，从清晨进入夜晚。',
    returnPath: '回到清晨，或选择任意稳定时间。', reducedMotion: '直接选择清晨、傍晚或夜晚，内容保持一致。'
  },
  {
    id: 'rhythm', title: '重叠节奏', en: 'OVERLAPPING TIMELINE', category: '连续', mechanism: 'overlap-timeline', input: 'range', theme: 'lilac',
    summary: '标题、证据、行动和辅助线不同时说话。重叠的时间区间决定谁接管、谁让位。',
    identity: '四条共享时间线的内容角色', states: [{at:0,label:'标题'},{at:.5,label:'证据'},{at:1,label:'行动'}],
    changes: ['position','width','height','order'], control: '拖动时间，观察交接如何发生在中途。',
    returnPath: '反向拖动，或回到标题阶段。', reducedMotion: '提供三个完整构图与明确的时间标记。'
  },
  {
    id: 'split', title: '分屏换位', en: 'SPLIT COMPARISON', category: '转场', mechanism: 'split-compare', input: 'drag', theme: 'sand',
    summary: '原始结构与新结构共享一个可拖动的比较边界。跨过中线，双方的主次也随之交换。',
    identity: '同一个比较边界与两侧的内容结构', states: [{at:0,label:'原始'},{at:.5,label:'对照'},{at:1,label:'新构'}],
    changes: ['width','position','order','layout'], control: '拖动中央手柄，或使用滑杆与方向键。',
    returnPath: '拖回原始侧，或点击回到中点。', reducedMotion: '原始、对照、新构三种稳定布局可直接切换。'
  },
  {
    id: 'interrupt', title: '意图中断', en: 'LATEST INTENT', category: '转场', mechanism: 'interrupt-target', input: 'buttons', theme: 'sky',
    summary: '转场没有结束时再次选择，新的目标从当前几何继续，而不是回到旧起点或排队等待。',
    identity: '同一个内容框架、当前几何与目标状态', states: [{at:0,label:'阅读'},{at:.5,label:'比较'},{at:1,label:'配置'}],
    changes: ['position','width','height','layout'], control: '快速连续点击三个角色，观察最后一次意图如何接管。',
    returnPath: '按 Escape 或重置，回到稳定阅读状态。', reducedMotion: '直接提交最后选择，不播放中间过程。'
  },
  {
    id: 'cutaway', title: '结构剖面', en: 'STRUCTURAL CUTAWAY', category: '转场', mechanism: 'structural-cutaway', input: 'scroll', theme: 'mint',
    summary: '页面表层沿结构缝分开，露出下面的真实骨架。不是一张图揭开，而是阅读层与结构层交换。',
    identity: '同一个阅读层、六条结构缝与骨架', states: [{at:0,label:'表层'},{at:.5,label:'剖开'},{at:1,label:'骨架'}],
    changes: ['clip-path','position','layout','order'], control: '滚动剖开页面，再反向恢复阅读表层。',
    returnPath: '反向滚动，或选择表层阶段。', reducedMotion: '表层与骨架都以稳定可读的结构呈现。'
  }
];
