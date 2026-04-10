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

const output = '/workspaces/platform/脊柱外科围手术期患者管理首周上线清单.docx';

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
    spacing: { before: 220, after: 100 },
    children: [new TextRun({ text, font: 'Arial', size: 32, bold: true })],
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 160, after: 80 },
    children: [new TextRun({ text, font: 'Arial', size: 28, bold: true })],
  });
}

function bullet(text) {
  return new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { after: 50 },
    children: [new TextRun({ text, font: 'Arial', size: 24 })],
  });
}

function num(text) {
  return new Paragraph({
    numbering: { reference: 'numbers', level: 0 },
    spacing: { after: 50 },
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

const children = [];
children.push(
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 160 },
    children: [new TextRun({ text: '脊柱外科围手术期患者管理首周上线清单', font: 'Arial', size: 40, bold: true })],
  }),
  p('用途：帮助团队在第一周内把企业微信、主台账、患者群和基础随访流程快速跑起来。', { alignment: AlignmentType.CENTER, after: 220 })
);

children.push(h1('一、首周上线目标'));
['完成企业微信团队基础搭建。', '建立3-5个术式患者群。', '确定欢迎语、群公告、异常提醒统一版本。', '启用Excel主台账，开始录入首批患者。', '明确护士、秘书、医生分工。'].forEach((x) => children.push(bullet(x)));

children.push(h1('二、首周任务总表'));
children.push(table([
  ['时间', '核心任务', '责任人', '完成标记'],
  ['第1天', '开通企业微信团队，确定团队名称和成员', '医生 / 秘书', '□'],
  ['第1天', '统一备注格式和标签规则', '医生 / 秘书', '□'],
  ['第2天', '建立术式群（建议3-5个）', '秘书', '□'],
  ['第2天', '设置欢迎语、群公告、异常提醒模板', '医生 / 秘书', '□'],
  ['第3天', '启用Excel主台账并录入首批患者', '秘书', '□'],
  ['第3-4天', '选择1-2类高频术式开始正式发群内容', '护士 / 秘书', '□'],
  ['第4-5天', '试运行出院后企微单聊提醒流程', '秘书 / 护士', '□'],
  ['第5-6天', '梳理异常分流规则和医生介入边界', '医生 / 护士', '□'],
  ['第7天', '首周复盘：是否漏人、漏群、漏提醒、漏台账', '全团队', '□'],
], [1200, 4800, 2200, 1160]));

children.push(h1('三、第1天：先把企业微信架子搭起来'));
children.push(h2('必须完成'));
['开通企业微信团队。', '把你本人、责任护士、秘书/助理加入。', '确定团队统一名称。', '确定患者和家属进入企微的说明话术。'].forEach((x) => children.push(num(x)));
children.push(h2('当天检查点'));
['团队成员都能正常登录。', '内部沟通能正常使用。', '已明确谁负责拉群、谁负责改备注、谁负责发模板。'].forEach((x) => children.push(bullet(x)));

children.push(h1('四、第2天：建立患者群并固定模板'));
children.push(h2('建议先建的群'));
['脊柱外科腰椎微创围手术期沟通群', '脊柱外科腰椎融合围手术期沟通群', '脊柱外科颈椎围手术期沟通群', '脊柱外科骨折围手术期沟通群', '脊柱外科骨质疏松骨折围手术期沟通群'].forEach((x) => children.push(bullet(x)));
children.push(h2('必须固定的模板'));
['欢迎语', '群公告', '异常提醒', '术前准备提醒', '出院提醒'].forEach((x) => children.push(bullet(x)));
children.push(h2('当天检查点'));
['至少建好3个群。', '每个群都有统一欢迎语和公告。', '团队知道患者默认先进术式群。'].forEach((x) => children.push(bullet(x)));

children.push(h1('五、第3天：启用Excel主台账'));
children.push(h2('必须完成'));
['打开《脊柱外科患者随访主台账模板.xlsx》。', '录入首批在管患者。', '统一填写术式、手术日期、主管医生、责任护士。', '同步记录是否已入企微群、是否已关注公众号。'].forEach((x) => children.push(num(x)));
children.push(h2('当天检查点'));
['台账里至少录入首批患者。', '每位患者至少有术式和阶段状态。', '秘书知道每周要更新哪些字段。'].forEach((x) => children.push(bullet(x)));

children.push(h1('六、第4-5天：先跑一轮真实患者'));
children.push(h2('建议先选哪类患者'));
['优先选择腰椎微创和腰椎融合固定患者。', '原因：患者量通常更大，术前术后问题更标准，最适合先跑流程。'].forEach((x) => children.push(bullet(x)));
children.push(h2('必须完成'));
['把首批患者拉进对应术式群。', '修改备注。', '打上术式标签和阶段标签。', '按节点发送术前或术后标准内容。'].forEach((x) => children.push(num(x)));
children.push(h2('当天检查点'));
['至少有1个群开始真实运行。', '患者和家属能正常看到提醒。', '护士和秘书能按模板发送而不是临时发挥。'].forEach((x) => children.push(bullet(x)));

children.push(h1('七、第5-6天：把异常分流规则定下来'));
children.push(h2('必须明确的边界'));
['什么问题群里统一答复。', '什么问题只做单聊提醒。', '什么问题需要医生介入。', '什么问题必须直接建议线下就医。'].forEach((x) => children.push(num(x)));
children.push(h2('重点异常'));
['发热明显', '伤口红肿渗液', '疼痛突然明显加重', '无力或麻木明显加重', '大小便异常', '吞咽/呼吸明显不适'].forEach((x) => children.push(bullet(x)));

children.push(h1('八、第7天：做第一次复盘'));
children.push(h2('复盘问题'));
['有没有患者没有入群？', '有没有群建了但没人维护？', '有没有台账没更新？', '有没有患者提了异常但没人及时分流？', '护士和秘书对话术是否还有不统一？'].forEach((x) => children.push(num(x)));
children.push(h2('复盘结果建议'));
['先改流程，再扩人数。', '先把高频术式跑顺，再加复杂病种。', '先让执行稳定，再上公众号和腾讯问卷。'].forEach((x) => children.push(bullet(x)));

children.push(h1('九、首周结束后的下一步'));
['第2周：上线腾讯问卷1周/1月/3月模板。', '第2-3周：开始上架公众号高频内容。', '第3周后：正式启用单聊随访和重点患者升级管理。'].forEach((x) => children.push(num(x)));

children.push(h1('十、首周最容易失败的地方'));
['一开始建太多群，团队跟不上。', '没有备注和标签，患者一多就混乱。', '台账没同步更新，后续随访会漏人。', '群里承担太多个体化判断，边界不清。', '上来就想把公众号、问卷、企微全部做满，反而执行不起来。'].forEach((x) => children.push(bullet(x)));

children.push(h1('十一、首周执行口令'));
['先把企业微信和台账跑起来。', '先跑高频术式，不求一步到位。', '先统一模板，再扩大规模。', '先稳，再快。'].forEach((x) => children.push(bullet(x)));

const doc = new Document({
  styles: {
    default: { document: { run: { font: 'Arial', size: 24 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 32, bold: true, font: 'Arial' }, paragraph: { spacing: { before: 220, after: 100 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 28, bold: true, font: 'Arial' }, paragraph: { spacing: { before: 160, after: 80 }, outlineLevel: 1 } },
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
