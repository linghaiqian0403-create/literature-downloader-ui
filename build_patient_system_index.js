const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  LevelFormat,
  WidthType,
  BorderStyle,
  Table,
  TableRow,
  TableCell,
  ShadingType,
} = require('docx');
const fs = require('fs');

const output = '/workspaces/platform/脊柱外科患者管理资料总目录.docx';

const border = { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' };
const borders = { top: border, bottom: border, left: border, right: border };

function p(text, opts = {}) {
  return new Paragraph({
    alignment: opts.alignment,
    spacing: { before: opts.before || 0, after: opts.after ?? 90 },
    children: [new TextRun({ text, font: 'Arial', size: opts.size || 24, bold: !!opts.bold })],
  });
}

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 240, after: 120 },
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
    numbering: { reference: 'bullets', level: 0 },
    spacing: { after: 60 },
    children: [new TextRun({ text, font: 'Arial', size: 24 })],
  });
}

function num(text) {
  return new Paragraph({
    numbering: { reference: 'numbers', level: 0 },
    spacing: { after: 60 },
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
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [p(cell, { bold: ridx === 0 })],
      })),
    })),
  });
}

const files = [
  ['脊柱外科围手术期患者管理团队执行总手册.docx', '团队培训总入口文件', '用于培训医生、护士、秘书，说明整体目标、角色分工、系统架构、执行流程和每周例行工作。'],
  ['脊柱外科围手术期患者群运营资料包.docx', '群内容库', '包含6类术式7天群发话术、术前10问术后10问、家属沟通话术、微信群短版、群公告和群规。'],
  ['脊柱外科企业微信随访体系搭建方案.docx', '企业微信搭建说明', '用于说明企业微信建群、标签、备注、分层管理、单独群启用标准和企微随访架构。'],
  ['脊柱外科患者随访主台账模板.xlsx', '总台账与执行追踪', '用于录入患者信息、手术日期、企微状态、问卷状态、复诊状态、异常情况和每周执行清单。'],
  ['脊柱外科腾讯问卷随访模板.docx', '1周/1月/3月问卷模板', '用于在腾讯问卷中逐项建立术后1周、1月、3月标准化随访问卷。'],
  ['脊柱外科公众号菜单与内容上架清单.docx', '公众号内容规划', '用于搭建公众号菜单，明确上架顺序、菜单内容、标题建议和与现有资料的映射关系。'],
];

const children = [];

children.push(
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 180 },
    children: [new TextRun({ text: '脊柱外科患者管理资料总目录', font: 'Arial', size: 40, bold: true })],
  }),
  p('用途：帮助团队快速理解当前已完成资料、各文件的作用，以及建议的实际使用顺序。', { alignment: AlignmentType.CENTER, after: 220 })
);

children.push(h1('一、目前已完成的核心文件'));
children.push(table([
  ['文件名', '定位', '主要用途'],
  ...files,
], [3200, 2200, 3960]));

children.push(h1('二、推荐阅读和使用顺序'));
[
  '先看《脊柱外科围手术期患者管理团队执行总手册.docx》，统一团队认知。',
  '再看《脊柱外科企业微信随访体系搭建方案.docx》，明确企业微信建群和分层管理规则。',
  '然后使用《脊柱外科围手术期患者群运营资料包.docx》里的内容开始发群消息。',
  '同步启用《脊柱外科患者随访主台账模板.xlsx》录入和追踪患者。',
  '按《脊柱外科腾讯问卷随访模板.docx》搭建腾讯问卷。',
  '最后按《脊柱外科公众号菜单与内容上架清单.docx》逐步上架公众号内容。',
].forEach((x) => children.push(num(x)));

children.push(h1('三、团队按角色怎么用'));
children.push(h2('1. 医生'));
['优先阅读总手册和企业微信方案。', '主要使用：患者群资料包、总手册。', '重点任务：把关口径、处理异常、决定重点患者是否单独建群。'].forEach((x) => children.push(bullet(x)));
children.push(h2('2. 护士'));
['优先阅读总手册、患者群资料包、腾讯问卷模板。', '主要使用：群话术、异常提醒、问卷结果分流。', '重点任务：康复指导、异常初筛、执行术后宣教。'].forEach((x) => children.push(bullet(x)));
children.push(h2('3. 秘书/助理'));
['优先阅读总手册、企业微信方案、Excel台账模板、公众号清单。', '主要使用：台账、标签规则、问卷发送、群欢迎语和公告。', '重点任务：拉群、改备注、打标签、发模板、催问卷、更新台账。'].forEach((x) => children.push(bullet(x)));

children.push(h1('四、文件与实际工作环节对应关系'));
children.push(table([
  ['工作环节', '对应文件'],
  ['企业微信群搭建', '企业微信随访体系搭建方案.docx'],
  ['欢迎语/群公告/7天群发', '围手术期患者群运营资料包.docx'],
  ['重点患者升级管理', '企业微信随访体系搭建方案.docx + 团队执行总手册.docx'],
  ['患者信息与节点追踪', '患者随访主台账模板.xlsx'],
  ['术后1周/1月/3月问卷', '腾讯问卷随访模板.docx'],
  ['公众号内容上架', '公众号菜单与内容上架清单.docx'],
  ['团队培训与流程统一', '围手术期患者管理团队执行总手册.docx'],
], [2600, 6760]));

children.push(h1('五、建议的启动顺序'));
['第1周：建企业微信群、统一备注和标签、开始录入Excel台账。', '第2周：开始按资料包发围手术期内容。', '第3周：上线腾讯问卷1周/1月/3月模板。', '第4周：开始上架公众号高频内容。', '每周：用总手册做复盘，检查是否漏随访、漏复诊、漏异常。'].forEach((x) => children.push(num(x)));

children.push(h1('六、建议你继续新增的文件'));
['单独建群启用登记表', '企业微信标签与备注模板（单独培训版）', '公众号首批图文正文成稿', '团队周会复盘表', '护士/秘书培训PPT或讲稿'].forEach((x) => children.push(bullet(x)));

children.push(h1('七、最简执行口令'));
['先建群，再打标签。', '先录台账，再发问卷。', '先做高频内容，再做长期品牌内容。', '普通患者进术式群，重点患者升级管理。', '明显异常先分流，不在线上长期判断。'].forEach((x) => children.push(bullet(x)));

const doc = new Document({
  styles: {
    default: { document: { run: { font: 'Arial', size: 24 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 32, bold: true, font: 'Arial' }, paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 28, bold: true, font: 'Arial' }, paragraph: { spacing: { before: 160, after: 100 }, outlineLevel: 1 } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 24, bold: true, font: 'Arial' }, paragraph: { spacing: { before: 120, after: 80 }, outlineLevel: 2 } },
    ],
  },
  numbering: {
    config: [
      { reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: 'numbers', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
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
