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

const output = '/workspaces/platform/脊柱外科公众号新菜单改版方案与栏目规划.docx';

const border = { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' };
const borders = { top: border, bottom: border, left: border, right: border };

function p(text, opts = {}) {
  return new Paragraph({
    alignment: opts.alignment,
    spacing: { before: opts.before || 0, after: opts.after ?? 100 },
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
    spacing: { before: 160, after: 90 },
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

const children = [];

children.push(
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 180 },
    children: [new TextRun({ text: '脊柱外科公众号新菜单改版方案与栏目规划', font: 'Arial', size: 40, bold: true })],
  }),
  p('目标：在不丢失围手术期服务功能的前提下，把公众号升级为“患者服务 + 临床科普 + 学术学习”三位一体平台。', { alignment: AlignmentType.CENTER, after: 220 })
);

children.push(h1('一、改版核心思路'));
[
  '公众号不能只做围手术期工具号，否则内容价值和受众半径会受限。',
  '也不能直接做纯学术号，否则患者会看不懂、找不到真正需要的信息。',
  '最优方案是：一个公众号，分三类内容、两类受众、一个清晰入口。',
].forEach((x) => children.push(bullet(x)));

children.push(h1('二、改版后的整体定位'));
children.push(table([
  ['角色', '定位', '主要受众'],
  ['患者服务号', '围手术期教育、术后康复、复诊提醒、随访信息整理', '患者与家属'],
  ['临床科普号', '脊柱疾病、治疗逻辑、恢复规律、误区纠正', '患者、家属、泛健康读者'],
  ['学术成长号', '病例思考、文献导读、术式理解、会议学习', '同行、年轻医生、学生'],
], [1800, 4200, 3360]));

children.push(h1('三、推荐的新菜单结构'));
children.push(table([
  ['一级菜单', '二级栏目建议', '主要用途'],
  ['患者必读', '术前准备 / 术后康复 / 异常提醒', '解决围手术期最直接、最高频的问题'],
  ['复诊随访', '复诊准备 / 1周问卷 / 1月问卷 / 3月问卷 / 门诊信息', '承接复诊与随访闭环'],
  ['临床学习', '门诊最常问 / 临床科普 / 学术笔记 / 病例思考', '承接科普传播与学术影响力建设'],
], [1800, 3900, 3660]));

children.push(h1('四、为什么这样改更合理'));
[
  '患者进入公众号后，能迅速判断自己该看哪一类内容。',
  '企业微信、问卷、公众号菜单之间的路径更清晰。',
  '“临床学习”栏目不会干扰围手术期患者的主要使用路径。',
  '学术内容有了稳定归属，不会显得突兀或过于杂糅。',
].forEach((x) => children.push(bullet(x)));

children.push(h1('五、栏目规划：患者服务线'));
children.push(h2('栏目1：术前准备'));
[
  '适合内容：入院须知、禁食禁饮、长期用药、家属准备。',
  '建议风格：短、清楚、执行导向强。',
  '代表内容：你已经完成的公众号首批术前文章。',
].forEach((x) => children.push(bullet(x)));
children.push(h2('栏目2：术后康复'));
[
  '适合内容：伤口观察、动作禁忌、异常提醒、6类术式康复要点。',
  '建议风格：解释恢复规律 + 明确异常边界。',
].forEach((x) => children.push(bullet(x)));
children.push(h2('栏目3：异常提醒'));
[
  '适合内容：发热、伤口异常、无力加重、吞咽呼吸异常、大便小便异常等。',
  '建议风格：少讲理论，直接告诉患者什么时候不能等。',
].forEach((x) => children.push(bullet(x)));

children.push(h1('六、栏目规划：复诊随访线'));
children.push(h2('栏目1：复诊准备'));
[
  '适合内容：为什么要复诊、复诊前准备什么、不同术式复诊重点。',
  '建议放第三批文章作为主体。',
].forEach((x) => children.push(bullet(x)));
children.push(h2('栏目2：问卷入口'));
[
  '直接挂腾讯问卷：1周 / 1月 / 3月。',
  '建议在每个入口下方加一句说明：此问卷用于随访管理，不替代正式医疗处理。',
].forEach((x) => children.push(bullet(x)));
children.push(h2('栏目3：门诊信息'));
[
  '适合内容：门诊时间、地点、预约方式、就诊携带材料。',
  '建议使用第四批中的门诊信息页成稿。',
].forEach((x) => children.push(bullet(x)));

children.push(h1('七、栏目规划：临床科普 + 学术学习线'));
children.push(h2('栏目1：门诊最常问'));
[
  '定位：把门诊高频问题写成患者能懂的科普。',
  '适合内容：腰椎手术后腿麻为什么恢复慢、颈椎病什么时候该手术、骨质疏松为什么容易再骨折。',
  '价值：既能做临床科普，又最容易传播。',
].forEach((x) => children.push(bullet(x)));
children.push(h2('栏目2：临床科普'));
[
  '定位：面向患者和家属的长期疾病理解。',
  '适合内容：常见误区、康复逻辑、保守治疗与手术治疗怎么判断。',
].forEach((x) => children.push(bullet(x)));
children.push(h2('栏目3：学术笔记'));
[
  '定位：面向同行、学生、年轻医生。',
  '适合内容：文献导读、会议学习笔记、指南更新理解。',
  '建议格式：这篇文献讲了什么 + 对临床意味着什么 + 你的理解。',
].forEach((x) => children.push(bullet(x)));
children.push(h2('栏目4：病例思考'));
[
  '定位：基于真实临床问题做专业表达。',
  '适合内容：病例复盘思路、术式选择逻辑、恢复慢病例反思。',
  '注意：病例必须去标识化，避免任何可识别信息。',
].forEach((x) => children.push(bullet(x)));

children.push(h1('八、内容比例建议'));
children.push(table([
  ['内容类型', '前3个月建议占比', '原因'],
  ['患者服务内容', '50%', '当前公众号首先承担围手术期服务功能，必须保证刚需内容充足。'],
  ['大众临床科普', '35%', '有助于增加自然传播、增强患者信任。'],
  ['学术学习内容', '15%', '建立专业影响力，但前期不宜过多，以免影响患者使用体验。'],
], [1800, 2200, 5360]));

children.push(h1('九、建设性优化建议'));
[
  '同一主题尽量做“双语境写作”：患者版一篇，医生版一篇。',
  '所有学术内容尽量带“这对临床有什么意义”，避免做纯摘要搬运。',
  '所有患者内容尽量加“您现在可以这样做”“家属现在要注意”“什么情况要就医”。',
  '每月整理群里和单聊里高频问题，转换成公众号选题。',
].forEach((x) => children.push(bullet(x)));

children.push(h1('十、接下来3个月的运营建议'));
['第1个月：把现有四批患者服务内容和导航页先完整上线。', '第2个月：开始上“门诊最常问”栏目，每周1篇。', '第3个月：逐步加入“学术笔记”或“病例思考”栏目，每月2篇左右即可。'].forEach((x) => children.push(num(x)));

children.push(h1('十一、最推荐的下一步动作'));
['先完成公众号菜单改版。', '把首页导航页和企业微信引导页放到显著位置。', '再启动“门诊最常问”栏目，作为临床科普主入口。', '等患者服务线稳定后，再逐步增加学术学习内容。'].forEach((x) => children.push(bullet(x)));

const doc = new Document({
  styles: {
    default: { document: { run: { font: 'Arial', size: 24 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 32, bold: true, font: 'Arial' }, paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 28, bold: true, font: 'Arial' }, paragraph: { spacing: { before: 160, after: 90 }, outlineLevel: 1 } },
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
