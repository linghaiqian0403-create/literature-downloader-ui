const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  WidthType,
  BorderStyle,
  Table,
  TableRow,
  TableCell,
  ShadingType,
} = require('docx');
const fs = require('fs');

const output = '/workspaces/platform/脊柱外科未来3个月公众号双轨选题表.docx';

const border = { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' };
const borders = { top: border, bottom: border, left: border, right: border };

function p(text, opts = {}) {
  return new Paragraph({
    alignment: opts.alignment,
    spacing: { before: opts.before || 0, after: opts.after ?? 80 },
    children: [new TextRun({ text, font: 'Arial', size: opts.size || 24, bold: !!opts.bold })],
  });
}

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 220, after: 120 },
    children: [new TextRun({ text, font: 'Arial', size: 32, bold: true })],
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 160, after: 100 },
    children: [new TextRun({ text, font: 'Arial', size: 28, bold: true })],
  });
}

function bullet(text) {
  return new Paragraph({
    spacing: { after: 50 },
    bullet: { level: 0 },
    children: [new TextRun({ text, font: 'Arial', size: 24 })],
  });
}

function table(rows, widths) {
  return new Table({
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    columnWidths: widths,
    rows: rows.map((row, ridx) => new TableRow({
      children: row.map((cell, cidx) => new TableCell({
        width: { size: widths[cidx], type: WidthType.DXA },
        borders,
        shading: ridx === 0 ? { fill: 'EAF2F8', type: ShadingType.CLEAR } : undefined,
        margins: { top: 80, bottom: 80, left: 100, right: 100 },
        children: [p(cell, { bold: ridx === 0 })],
      })),
    })),
  });
}

const month1 = [
  ['周次', '患者版选题', '医生版/学术版选题', '定位'],
  ['第1周', '腰椎手术后腿麻为什么恢复比腿痛慢？', '神经症状恢复不同步：门诊解释与术后随访的沟通逻辑', '高频问题切入，患者与医生双语境'],
  ['第2周', '颈椎病什么时候需要考虑手术？', '颈椎手术决策：从症状、影像到功能受损的判断思路', '手术决策认知'],
  ['第3周', '腰椎融合固定术后为什么不能太早“恢复正常”？', '融合固定术后管理的核心不是限制，而是长期稳定性', '术后管理认知'],
  ['第4周', '骨质疏松性骨折为什么容易反复？', '椎体成形之后，为什么抗骨质疏松治疗更关键', '骨质疏松与长期管理'],
];

const month2 = [
  ['周次', '患者版选题', '医生版/学术版选题', '定位'],
  ['第5周', '为什么有些腰椎病先保守治疗，有些要尽快手术？', '腰椎退变患者治疗路径分层：什么时候不该继续拖', '治疗路径理解'],
  ['第6周', '脊柱手术后一直疼，是恢复慢还是有问题？', '术后疼痛波动：什么是正常恢复，什么需要警惕', '恢复边界识别'],
  ['第7周', '家属在术后最容易做错的3件事', '围手术期家属管理：为什么信息统一和执行能力同样重要', '家属配合与团队管理'],
  ['第8周', '术后伤口看起来不严重，为什么医生还建议尽快复诊？', '术后异常识别：线上沟通的边界在哪里', '异常分流教育'],
];

const month3 = [
  ['周次', '患者版选题', '医生版/学术版选题', '定位'],
  ['第9周', '为什么有些颈椎患者“疼得不重”却反而更需要重视？', '脊髓型颈椎病的识别：为什么不能只看疼痛', '脊髓型认知'],
  ['第10周', '胸腰椎骨折术后为什么“稳”比“快”更重要？', '骨折固定术后康复：稳定性、神经观察和支具依从性的临床重点', '创伤术后管理'],
  ['第11周', '复诊时医生到底在看什么？', '为什么复诊不是走流程：从症状、影像到功能恢复的综合判断', '复诊意义强化'],
  ['第12周', '一个问题，患者总爱问：手术做完了，为什么还要随访这么久？', '从围手术期管理到长期随访：脊柱外科为什么需要系统化患者管理', '体系价值输出'],
];

const children = [];
children.push(
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 180 },
    children: [new TextRun({ text: '脊柱外科未来3个月公众号双轨选题表', font: 'Arial', size: 40, bold: true })],
  }),
  p('目标：在不削弱围手术期服务功能的前提下，持续输出“患者版 + 医生版/学术版”双轨内容，兼顾患者教育、临床科普和专业影响力建设。', { alignment: AlignmentType.CENTER, after: 220 })
);

children.push(h1('一、双轨内容策略'));
[
  '患者版：面向患者和家属，解决门诊和围手术期最常见的理解问题，强调通俗、可执行、少术语。',
  '医生版/学术版：面向同行、学生和年轻医生，强调临床判断逻辑、病例思考、文献和管理经验。',
  '同一主题拆成两篇文章，可以共享素材，但语境、标题和表达方式必须区分。',
].forEach((x) => children.push(bullet(x)));

children.push(h1('二、发布节奏建议'));
[
  '每周建议至少发2篇：患者版1篇，医生版/学术版1篇。',
  '患者版优先放在工作日中段或晚上，医生版/学术版可放在周末或固定学术栏目的时间。',
  '若时间有限，优先保证患者版不断更，医生版可每两周1篇。',
].forEach((x) => children.push(bullet(x)));

children.push(h1('三、未来第1个月选题'));
children.push(table(month1, [1000, 3000, 3400, 1960]));

children.push(h1('四、未来第2个月选题'));
children.push(table(month2, [1000, 3000, 3400, 1960]));

children.push(h1('五、未来第3个月选题'));
children.push(table(month3, [1000, 3000, 3400, 1960]));

children.push(h1('六、每篇文章建议的固定结构'));
children.push(h2('患者版结构'));
[
  '这篇是给谁看的',
  '为什么这个问题重要',
  '最常见误区是什么',
  '正确理解是什么',
  '患者或家属现在该怎么做',
  '什么情况需要及时就医',
].forEach((x) => children.push(bullet(x)));
children.push(h2('医生版/学术版结构'));
[
  '临床问题是什么',
  '为什么这个问题在门诊或病房中经常被低估',
  '我的临床判断逻辑或思考框架',
  '相关文献或经验支持',
  '对围手术期管理或患者沟通的启发',
].forEach((x) => children.push(bullet(x)));

children.push(h1('七、执行建议'));
[
  '可先从现有四批患者服务内容中反推高频问题，再扩展成“医生版”文章。',
  '每月复盘群里和单聊里最高频的5个问题，补充进入下月选题表。',
  '学术版不要写成单纯摘要，最好带“这对临床意味着什么”。',
].forEach((x) => children.push(bullet(x)));

const doc = new Document({
  styles: {
    default: { document: { run: { font: 'Arial', size: 24 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 32, bold: true, font: 'Arial' }, paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 28, bold: true, font: 'Arial' }, paragraph: { spacing: { before: 160, after: 90 }, outlineLevel: 1 } },
    ],
  },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
    children,
  }],
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync(output, buffer);
  console.log(`Created ${output}`);
});
