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

const output = '/workspaces/platform/脊柱外科公众号菜单与内容上架清单.docx';

const border = { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' };
const borders = { top: border, bottom: border, left: border, right: border };

function p(text, opts = {}) {
  return new Paragraph({
    alignment: opts.alignment,
    spacing: { before: opts.before || 0, after: opts.after ?? 100 },
    children: [
      new TextRun({
        text,
        font: 'Arial',
        size: opts.size || 24,
        bold: !!opts.bold,
      }),
    ],
  });
}

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 260, after: 120 },
    children: [new TextRun({ text, font: 'Arial', size: 32, bold: true })],
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 180, after: 100 },
    children: [new TextRun({ text, font: 'Arial', size: 28, bold: true })],
  });
}

function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 120, after: 80 },
    children: [new TextRun({ text, font: 'Arial', size: 24, bold: true })],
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
    rows: rows.map((row, rIdx) =>
      new TableRow({
        children: row.map((cell, cIdx) =>
          new TableCell({
            width: { size: widths[cIdx], type: WidthType.DXA },
            borders,
            shading: rIdx === 0 ? { fill: 'EAF2F8', type: ShadingType.CLEAR } : undefined,
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [p(cell, { bold: rIdx === 0 })],
          })
        ),
      })
    ),
  });
}

const children = [];

children.push(
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 220 },
    children: [new TextRun({ text: '脊柱外科公众号菜单与内容上架清单', font: 'Arial', size: 40, bold: true })],
  }),
  p('目标：把现有围手术期患者教育内容沉淀到公众号菜单，作为企业微信随访体系的固定内容库。', { alignment: AlignmentType.CENTER, after: 160 }),
  p('适用场景：围手术期宣教、自助查询、复诊提醒、随访问卷跳转、长期品牌沉淀。', { alignment: AlignmentType.CENTER, after: 260 })
);

children.push(h1('一、公众号定位'));
[
  '公众号不是强互动工具，而是固定内容库和服务入口。',
  '优先承载高频宣教内容，减少企业微信群内重复群发。',
  '先做“工具型宣教号”，后续再逐步增加品牌型科普内容。',
].forEach((x) => children.push(bullet(x)));

children.push(h1('二、一级菜单推荐结构'));
children.push(
  table([
    ['一级菜单', '二级菜单', '主要用途'],
    ['术前准备', '入院须知 / 禁食禁饮 / 用药提醒 / 家属准备', '解决术前高频重复问题，统一术前准备要求。'],
    ['术后康复', '术式康复要点 / 伤口观察 / 支具颈托 / 动作禁忌 / 异常提醒', '承载术后常见问题和图文宣教。'],
    ['复诊随访', '1周问卷 / 1月问卷 / 3月问卷 / 复诊检查要求 / 联系方式', '承接企业微信单聊与节点随访。'],
  ], [1700, 3600, 4060])
);

children.push(h1('三、菜单上架顺序建议'));
[
  '第1阶段：先把术前准备和术后康复做出来。',
  '第2阶段：再接入1周/1月/3月问卷入口。',
  '第3阶段：补充医生简介、门诊信息和长期科普入口。',
].forEach((x) => children.push(num(x)));

children.push(h1('四、菜单内容详细清单'));

children.push(h2('1. 术前准备'));
children.push(h3('1.1 入院须知'));
[
  '建议标题：脊柱手术患者入院前需要准备什么？',
  '内容来源：现有“术前准备提醒”“家属准备事项”“群公告”内容。',
  '重点包含：证件材料、陪护安排、住院当天流程、必要物品准备。',
].forEach((x) => children.push(bullet(x)));
children.push(h3('1.2 禁食禁饮'));
[
  '建议标题：手术前为什么一定要按要求禁食禁饮？',
  '重点包含：禁食禁饮意义、常见误区、不要自行更改时间。',
].forEach((x) => children.push(bullet(x)));
children.push(h3('1.3 用药提醒'));
[
  '建议标题：术前长期服药需要注意什么？',
  '重点包含：降压药、降糖药、阿司匹林、抗凝药、保健品需主动告知，不要自行调整。',
].forEach((x) => children.push(bullet(x)));
children.push(h3('1.4 家属准备'));
[
  '建议标题：家属在脊柱手术前最需要做什么？',
  '重点包含：固定1位主要家属、统一沟通、避免多人传话、配合签字和术后照护。',
].forEach((x) => children.push(bullet(x)));

children.push(h2('2. 术后康复'));
children.push(h3('2.1 术式康复要点'));
[
  '建议做6个独立子页面：腰椎微创、腰椎融合、胸腰椎骨折、前路颈椎、后路颈椎、椎体成形。',
  '内容来源：现有7天围手术期群发话术、术前10问术后10问、家属沟通话术。',
  '形式建议：每个术式1篇“术后早期恢复重点”总览文章。',
].forEach((x) => children.push(bullet(x)));
children.push(h3('2.2 伤口观察'));
[
  '建议标题：术后伤口出现哪些情况要提高警惕？',
  '重点包含：红肿、渗液、异味、发热、何时需要就医。',
].forEach((x) => children.push(bullet(x)));
children.push(h3('2.3 支具/颈托'));
[
  '建议标题：支具或颈托什么时候戴？怎么戴？',
  '重点包含：适应术式、使用目的、不要自行停戴。',
].forEach((x) => children.push(bullet(x)));
children.push(h3('2.4 动作禁忌'));
[
  '建议标题：术后哪些动作不能做？',
  '重点包含：弯腰、扭转、搬重物、久坐久站、突然转头等。',
].forEach((x) => children.push(bullet(x)));
children.push(h3('2.5 异常提醒'));
[
  '建议标题：术后出现哪些情况必须尽快就医？',
  '重点包含：发热、伤口异常、疼痛明显加重、无力/麻木变化、大小便异常、吞咽呼吸异常。',
].forEach((x) => children.push(bullet(x)));

children.push(h2('3. 复诊随访'));
children.push(h3('3.1 术后1周问卷'));
children.push(bullet('菜单直接跳转到腾讯问卷：脊柱外科术后1周恢复随访问卷。'));
children.push(h3('3.2 术后1月问卷'));
children.push(bullet('菜单直接跳转到腾讯问卷：脊柱外科术后1月恢复随访问卷。'));
children.push(h3('3.3 术后3月问卷'));
children.push(bullet('菜单直接跳转到腾讯问卷：脊柱外科术后3月恢复随访问卷。'));
children.push(h3('3.4 复诊检查要求'));
[
  '建议标题：脊柱手术后复诊需要带什么、查什么？',
  '重点包含：复诊节点、影像要求、支具/颈托佩戴说明、复诊前需准备的资料。',
].forEach((x) => children.push(bullet(x)));
children.push(h3('3.5 联系方式'));
[
  '建议包含：企业微信客服入口、门诊时间、复诊方式、异常情况处理提示。',
  '不建议直接写成“任何问题随时联系”，要保留边界。',
].forEach((x) => children.push(bullet(x)));

children.push(h1('五、内容上架优先级'));
children.push(
  table([
    ['优先级', '建议先上内容', '原因'],
    ['高', '入院须知 / 禁食禁饮 / 用药提醒 / 家属准备', '术前使用频率最高，最能减少重复解释。'],
    ['高', '伤口观察 / 动作禁忌 / 异常提醒', '术后和出院后最常被问，最影响安全。'],
    ['高', '1周/1月/3月问卷入口', '直接形成随访闭环。'],
    ['中', '6类术式康复要点', '内容量较大，但长期价值高。'],
    ['中', '复诊检查要求', '方便患者提前准备，减少复诊前沟通成本。'],
    ['低', '医生简介 / 长期科普', '可后续补充用于品牌沉淀。'],
  ], [900, 4000, 4460])
);

children.push(h1('六、现有资料与公众号内容的映射关系'));
children.push(
  table([
    ['现有资料', '可拆分到公众号的位置'],
    ['6类术式7天围手术期群发话术', '术后康复 > 术式康复要点'],
    ['6类术式术前10问 + 术后10问', '术前准备 / 术后康复 > 常见问题'],
    ['6类术式家属专用沟通话术', '术前准备 > 家属准备；术后康复 > 家属照护'],
    ['微信群可直接发送短版', '可作为每篇图文的摘要或开头提示'],
    ['腾讯问卷随访模板', '复诊随访 > 1周/1月/3月问卷入口'],
  ], [3200, 6160])
);

children.push(h1('七、公众号图文标题建议'));
[
  '脊柱手术患者入院前需要准备什么？',
  '手术前为什么一定要按要求禁食禁饮？',
  '术前长期服药需要注意什么？',
  '家属在脊柱手术前最需要做什么？',
  '腰椎微创术后恢复重点，一篇看懂',
  '腰椎融合固定术后恢复重点，一篇看懂',
  '脊柱骨折术后哪些情况必须尽快就医？',
  '前路颈椎手术后吞咽不适常见吗？',
  '术后支具或颈托什么时候戴、怎么戴？',
  '术后复诊需要带什么、查什么？',
].forEach((x) => children.push(bullet(x)));

children.push(h1('八、发布与维护建议'));
[
  '先上静态内容，再做长期科普。',
  '一开始不需要频繁更新，先把高频内容上齐。',
  '每月复盘一次：哪个菜单点击最多、哪个内容仍然需要护士反复解释。',
  '新增内容优先围绕高频问题，而不是追求内容数量。',
].forEach((x) => children.push(bullet(x)));

children.push(h1('九、推荐的实施顺序'));
[
  '先上架“术前准备”4篇内容。',
  '再上架“术后康复”中的伤口观察、动作禁忌、异常提醒。',
  '接入1周/1月/3月问卷入口。',
  '再补6类术式康复要点。',
  '最后补医生简介、门诊信息和长期科普。',
].forEach((x) => children.push(num(x)));

const doc = new Document({
  styles: {
    default: { document: { run: { font: 'Arial', size: 24 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 32, bold: true, font: 'Arial' }, paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 28, bold: true, font: 'Arial' }, paragraph: { spacing: { before: 180, after: 100 }, outlineLevel: 1 } },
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
