const XLSX = require('xlsx');

const output = '/workspaces/platform/脊柱外科患者随访主台账模板.xlsx';

const workbook = XLSX.utils.book_new();

const mainHeaders = [[
  '患者编号',
  '患者姓名',
  '性别',
  '年龄',
  '手机号',
  '主要家属姓名',
  '家属关系',
  '家属手机号',
  '病历号/住院号',
  '病种',
  '术式',
  '手术日期',
  '出院日期',
  '主管医生',
  '责任护士',
  '秘书/助理',
  '是否入企业微信群',
  '企业微信群名称',
  '企业微信备注',
  '术式标签',
  '阶段标签',
  '风险标签',
  '动作标签',
  '是否关注公众号',
  '术后1周问卷状态',
  '术后1周随访日期',
  '术后1周需医生介入',
  '术后1月问卷状态',
  '术后1月随访日期',
  '术后1月需医生介入',
  '术后3月问卷状态',
  '术后3月随访日期',
  '术后3月需医生介入',
  '是否已复诊',
  '最近复诊日期',
  '是否存在异常',
  '异常类型',
  '异常处理结果',
  '是否单独建群',
  '单独建群原因',
  '最后联系日期',
  '当前状态',
  '备注'
]];

const mainSheet = XLSX.utils.aoa_to_sheet(mainHeaders);
mainSheet['!freeze'] = { xSplit: 0, ySplit: 1 };
mainSheet['!autofilter'] = { ref: 'A1:AQ1' };
mainSheet['!cols'] = mainHeaders[0].map((header) => ({ wch: Math.max(12, header.length + 4) }));
XLSX.utils.book_append_sheet(workbook, mainSheet, '主台账');

const dictionaries = [
  ['字段', '建议值/说明'],
  ['病种', '腰椎退变 / 颈椎病 / 胸腰椎骨折 / 骨质疏松压缩骨折 / 其他'],
  ['术式', '腰椎微创 / 腰椎融合固定 / 胸腰椎爆裂骨折固定 / 前路颈椎融合固定 / 后路颈椎单开门固定 / 椎体成形'],
  ['是否类字段', '是 / 否'],
  ['阶段标签', '术前 / 住院中 / 已出院 / 术后1周 / 术后1月 / 术后3月 / 长期随访'],
  ['风险标签', '高龄 / 骨质疏松 / 恢复慢 / 依从性差 / 异常待评估 / 需重点跟进'],
  ['动作标签', '已关注公众号 / 已填1周问卷 / 已填1月问卷 / 已填3月问卷 / 已复诊 / 失访待联系'],
  ['问卷状态', '未发送 / 已发送待填写 / 已填写 / 失访 / 无需发送'],
  ['当前状态', '术前管理中 / 住院中 / 出院待1周 / 1周已完成 / 1月已完成 / 3月已完成 / 长期随访中 / 失访 / 结案'],
  ['异常类型', '发热 / 伤口异常 / 疼痛加重 / 麻木加重 / 无力加重 / 大小便异常 / 吞咽呼吸异常 / 再次跌倒 / 其他'],
  ['企业微信备注格式', '患者：姓名-术式-手术日期；家属：患者姓名家属-关系'],
];
const dictSheet = XLSX.utils.aoa_to_sheet(dictionaries);
dictSheet['!cols'] = [{ wch: 20 }, { wch: 80 }];
XLSX.utils.book_append_sheet(workbook, dictSheet, '字段字典');

const weeklyHeaders = [[
  '患者编号',
  '患者姓名',
  '术式',
  '手术日期',
  '本周应完成事项',
  '完成状态',
  '责任人',
  '异常情况',
  '处理动作',
  '备注'
]];
const weeklySheet = XLSX.utils.aoa_to_sheet(weeklyHeaders);
weeklySheet['!freeze'] = { xSplit: 0, ySplit: 1 };
weeklySheet['!cols'] = weeklyHeaders[0].map((header) => ({ wch: Math.max(14, header.length + 4) }));
XLSX.utils.book_append_sheet(workbook, weeklySheet, '每周执行清单');

const abnormalHeaders = [[
  '记录日期',
  '患者编号',
  '患者姓名',
  '术式',
  '阶段',
  '异常内容',
  '来源',
  '是否已转医生',
  '是否建议就医',
  '结果反馈',
  '记录人'
]];
const abnormalSheet = XLSX.utils.aoa_to_sheet(abnormalHeaders);
abnormalSheet['!freeze'] = { xSplit: 0, ySplit: 1 };
abnormalSheet['!cols'] = abnormalHeaders[0].map((header) => ({ wch: Math.max(14, header.length + 4) }));
XLSX.utils.book_append_sheet(workbook, abnormalSheet, '异常分流记录');

XLSX.writeFile(workbook, output);
console.log(`Created ${output}`);
