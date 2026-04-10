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

const output = '/workspaces/platform/公众号上线包总说明.docx';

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
  ['脊柱外科公众号菜单与内容上架清单.docx', '菜单结构、上架顺序、内容映射关系'],
  ['脊柱外科公众号首批图文正文成稿.docx', '术前准备 + 术后通用提醒 7篇正文'],
  ['脊柱外科公众号第二批术式康复要点成稿.docx', '6类术式康复要点 6篇正文'],
  ['脊柱外科公众号第三批复诊与检查成稿.docx', '复诊意义、复诊前准备、复诊重点、提前就诊提示'],
  ['脊柱外科公众号第四批医生信息成稿.docx', '医生简介、门诊信息、联系方式页面'],
  ['脊柱外科公众号首页置顶导语与自动回复文案.docx', '首页置顶导语、自动回复、菜单引导、边界提醒'],
];

const children = [];
children.push(
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 180 },
    children: [new TextRun({ text: '公众号上线包总说明', font: 'Arial', size: 40, bold: true })],
  }),
  p('用途：将已完成的公众号相关成稿与规划文件归集成一个可直接交给秘书/运营执行的上线包。', { alignment: AlignmentType.CENTER, after: 240 })
);

children.push(h1('一、上线包包含哪些文件'));
children.push(table([
  ['文件名', '主要用途'],
  ...files,
], [4200, 5160]));

children.push(h1('二、推荐上线顺序'));
['先确定公众号菜单结构与一级、二级菜单名称。', '先上线首页置顶导语和自动回复。', '先发第一批术前准备与术后通用提醒内容。', '再发第二批6类术式康复要点。', '再上线第三批复诊与检查模块。', '最后补齐第四批医生信息与联系方式页面。'].forEach((x) => children.push(num(x)));

children.push(h1('三、建议的菜单对应关系'));
children.push(h2('1. 术前准备'));
['优先放第一批中的入院准备、禁食禁饮、用药提醒、家属准备。'].forEach((x) => children.push(bullet(x)));
children.push(h2('2. 术后康复'));
['先放第一批中的伤口观察、动作禁忌、异常提醒。', '再补第二批6类术式康复要点。'].forEach((x) => children.push(bullet(x)));
children.push(h2('3. 复诊随访'));
['放第三批中的复诊意义、复诊前准备、不同术式复诊重点、提前就诊提示。', '配合腾讯问卷入口一起使用。'].forEach((x) => children.push(bullet(x)));
children.push(h2('4. 医生团队'));
['放第四批中的医生简介、门诊信息、联系方式。'].forEach((x) => children.push(bullet(x)));

children.push(h1('四、秘书/运营的实际工作顺序'));
['先打开“公众号菜单与内容上架清单”确定栏目。', '再打开“首页置顶导语与自动回复文案”设置首页和自动回复。', '把第一批、第二批、第三批、第四批内容按顺序复制到公众号后台排版。', '上线后检查菜单跳转、自动回复、图文标题和阅读路径是否一致。'].forEach((x) => children.push(num(x)));

children.push(h1('五、上线前最后检查'));
['医生姓名、职称、医院、门诊时间、预约方式是否替换为真实信息。', '异常提醒是否已经统一。', '企业微信和公众号的引导路径是否一致。', '问卷入口是否已准备好。', '文章标题和菜单名称是否对患者足够直观。'].forEach((x) => children.push(bullet(x)));

children.push(h1('六、推荐使用方式'));
['把本文件和6个相关公众号文件放入同一个文件夹。', '交给秘书/运营时，按“先设置菜单和自动回复，再上文章”的顺序执行。', '上线后可每周根据患者高频问题继续追加新内容。'].forEach((x) => children.push(bullet(x)));

const doc = new Document({
  styles: {
    default: { document: { run: { font: 'Arial', size: 24 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 32, bold: true, font: 'Arial' }, paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 28, bold: true, font: 'Arial' }, paragraph: { spacing: { before: 160, after: 100 }, outlineLevel: 1 } },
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
