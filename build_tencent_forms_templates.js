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

const output = '/workspaces/platform/脊柱外科腾讯问卷随访模板.docx';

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

function addQuestionRows(rows) {
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [700, 2800, 1800, 4060],
    rows: [
      new TableRow({
        children: ['序号', '题目', '题型', '选项/说明'].map((header, idx) =>
          new TableCell({
            width: { size: [700, 2800, 1800, 4060][idx], type: WidthType.DXA },
            borders,
            shading: { fill: 'EAF2F8', type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [p(header, { bold: true })],
          })
        ),
      }),
      ...rows.map((row) =>
        new TableRow({
          children: row.map((cell, idx) =>
            new TableCell({
              width: { size: [700, 2800, 1800, 4060][idx], type: WidthType.DXA },
              borders,
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [p(cell)],
            })
          ),
        })
      ),
    ],
  });
}

const week1 = [
  ['1', '患者姓名', '短文本', '建议必填'],
  ['2', '联系电话', '短文本', '建议必填'],
  ['3', '手术日期', '日期', '建议必填'],
  ['4', '手术术式', '单选', '腰椎微创 / 腰椎融合固定 / 胸腰椎爆裂骨折固定 / 前路颈椎融合固定 / 后路颈椎单开门固定 / 椎体成形'],
  ['5', '目前疼痛与术前相比', '单选', '明显减轻 / 略有减轻 / 差不多 / 明显加重'],
  ['6', '目前麻木或无力变化', '单选', '明显改善 / 略有改善 / 差不多 / 明显加重 / 原本没有'],
  ['7', '伤口情况', '单选', '干燥正常 / 轻微不适但无异常 / 红肿 / 渗液 / 不清楚'],
  ['8', '是否有发热', '单选', '没有 / 偶尔低热 / 明显发热 / 不清楚'],
  ['9', '当前活动情况', '单选', '基本能完成翻身起身 / 能短距离活动 / 活动明显困难 / 比出院时更差'],
  ['10', '是否按医嘱服药和保护', '单选', '是 / 大部分是 / 否'],
  ['11', '目前最想咨询的问题', '多行文本', '可留空'],
  ['12', '是否希望医生或护士联系您', '单选', '否 / 希望护士联系 / 希望医生评估'],
];

const month1 = [
  ['1', '患者姓名', '短文本', '建议必填'],
  ['2', '联系电话', '短文本', '建议必填'],
  ['3', '手术日期', '日期', '建议必填'],
  ['4', '手术术式', '单选', '同上'],
  ['5', '目前总体恢复情况', '单选', '明显好转 / 较前好转 / 变化不大 / 比之前更差'],
  ['6', '疼痛改善程度', '单选', '基本明显缓解 / 有改善 / 变化不大 / 反而加重'],
  ['7', '麻木或无力改善程度', '单选', '明显改善 / 略有改善 / 变化不大 / 明显加重 / 原本没有'],
  ['8', '日常活动恢复情况', '单选', '基本生活自理明显改善 / 日常活动较前改善 / 仍受限明显 / 比之前更差'],
  ['9', '是否仍需频繁使用止痛药', '单选', '不需要 / 偶尔需要 / 经常需要'],
  ['10', '是否已按时复诊复查', '单选', '已完成 / 已预约未完成 / 未安排'],
  ['11', '支具或颈托是否按要求使用（如适用）', '单选', '按要求使用 / 偶尔未按要求 / 基本未使用 / 不适用'],
  ['12', '目前最困扰的问题', '多行文本', '可留空'],
  ['13', '是否希望医生或护士联系您', '单选', '否 / 希望护士联系 / 希望医生评估'],
];

const month3 = [
  ['1', '患者姓名', '短文本', '建议必填'],
  ['2', '联系电话', '短文本', '建议必填'],
  ['3', '手术日期', '日期', '建议必填'],
  ['4', '手术术式', '单选', '同上'],
  ['5', '目前与术前相比的总体改善程度', '单选', '明显改善 / 较前改善 / 改善有限 / 比术前更差'],
  ['6', '目前最影响生活的症状', '多选', '无明显症状 / 疼痛 / 麻木 / 无力 / 活动受限 / 其他'],
  ['7', '目前工作或生活恢复情况', '单选', '基本恢复 / 部分恢复 / 仍受明显影响 / 尚未恢复'],
  ['8', '是否已完成复诊和影像复查', '单选', '已完成 / 已预约未完成 / 未安排'],
  ['9', '是否仍在按要求康复或保护', '单选', '是 / 大部分是 / 否'],
  ['10', '是否发生新的异常情况', '单选', '没有 / 有，已处理 / 有，未处理'],
  ['11', '如有异常或恢复不理想，请简要说明', '多行文本', '可留空'],
  ['12', '是否希望医生进一步评估', '单选', '否 / 希望护士联系 / 希望医生评估'],
];

const children = [];

children.push(
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    children: [new TextRun({ text: '脊柱外科腾讯问卷随访模板', font: 'Arial', size: 40, bold: true })],
  }),
  p('适用工具：腾讯问卷。适用节点：术后1周、术后1月、术后3月。建议由秘书/助理发送，护士负责异常初筛，医生处理复杂问题。', { alignment: AlignmentType.CENTER, after: 240 })
);

children.push(h1('一、使用原则'));
[
  '每个时间节点单独建一张问卷，不建议做成一个超长总表。',
  '题目以单选为主，少量简答，提高填写率。',
  '最后统一设置“是否希望医生或护士联系您”作为人工介入入口。',
  '明显高风险答案应在问卷结尾提示患者及时联系医生或尽快就医。',
].forEach((x) => children.push(bullet(x)));

children.push(h1('二、问卷发送建议'));
children.push(h2('1. 术后1周'));
children.push(p('发送时间建议为出院后第5-7天。适合重点了解疼痛、麻木无力、伤口、发热和基础活动能力。'));
children.push(h2('2. 术后1月'));
children.push(p('发送时间建议为术后28-35天。适合评估整体改善趋势、活动恢复、复诊执行和当前主要困扰。'));
children.push(h2('3. 术后3月'));
children.push(p('发送时间建议为术后85-100天。适合评估功能恢复、工作生活恢复、复查完成情况和长期管理需求。'));

children.push(h1('三、术后1周问卷模板'));
children.push(h2('问卷标题'));
children.push(p('脊柱外科术后1周恢复随访问卷'));
children.push(h2('问卷说明'));
children.push(p('您好，这里是脊柱外科术后1周随访。想了解您近期恢复情况，以便进一步判断目前恢复是否在正常节奏上。请您根据实际情况填写，如有明显不适，也请如实反馈。'));
children.push(addQuestionRows(week1));
children.push(h2('结束提示'));
children.push(p('如您出现发热明显、伤口红肿渗液、疼痛明显加重、肢体无力变化、大小便功能异常、呼吸或吞咽明显不适等情况，请不要仅等待线上回复，建议及时联系医生或尽快到医院就诊。'));

children.push(h1('四、术后1月问卷模板'));
children.push(h2('问卷标题'));
children.push(p('脊柱外科术后1月恢复随访问卷'));
children.push(h2('问卷说明'));
children.push(p('您好，这里是脊柱外科术后1月随访。这个阶段我们更关注症状是否整体向好、生活活动能力是否逐步恢复，以及是否按时复诊复查。请您按实际情况填写。'));
children.push(addQuestionRows(month1));
children.push(h2('结束提示'));
children.push(p('如果目前症状较前明显加重，或恢复过程中存在明显异常，请及时联系医生，不建议单纯线上长期观察。'));

children.push(h1('五、术后3月问卷模板'));
children.push(h2('问卷标题'));
children.push(p('脊柱外科术后3月恢复随访问卷'));
children.push(h2('问卷说明'));
children.push(p('您好，这里是脊柱外科术后3月随访。这个阶段我们主要关注中期恢复情况，包括症状改善程度、活动能力恢复、复查情况以及后续康复安排。请您按实际情况填写。'));
children.push(addQuestionRows(month3));
children.push(h2('结束提示'));
children.push(p('如果目前仍有明显影响生活的症状，或恢复方向不理想，建议尽快复诊，由医生结合具体情况进一步评估。'));

children.push(h1('六、腾讯问卷后台设置建议'));
[
  '姓名、电话、手术日期、术式建议设为必填。',
  '简答题不要过多，避免影响完成率。',
  '问卷开头可写明：仅用于随访管理，不替代正式医疗处理。',
  '建议开启“提交后提示页”，统一提示异常时及时线下就医。',
  '建议问卷结果按术式和时间节点导出到Excel主台账。',
].forEach((x) => children.push(bullet(x)));

children.push(h1('七、人工分流建议'));
children.push(h2('可由护士/秘书初筛的情况'));
[
  '症状较前平稳或逐步改善。',
  '轻度不适但无明显恶化。',
  '仅需复诊提醒或问卷补填。',
].forEach((x) => children.push(bullet(x)));
children.push(h2('建议转医生评估的情况'));
[
  '疼痛明显加重。',
  '麻木或无力明显加重。',
  '伤口异常或发热。',
  '大小便功能异常。',
  '吞咽/呼吸异常。',
  '患者在问卷中明确要求医生联系。',
].forEach((x) => children.push(bullet(x)));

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
      {
        reference: 'bullets',
        levels: [
          {
            level: 0,
            format: LevelFormat.BULLET,
            text: '•',
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 720, hanging: 360 } } },
          },
        ],
      },
      {
        reference: 'numbers',
        levels: [
          {
            level: 0,
            format: LevelFormat.DECIMAL,
            text: '%1.',
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 720, hanging: 360 } } },
          },
        ],
      },
    ],
  },
  sections: [
    {
      properties: {
        page: {
          size: { width: 12240, height: 15840 },
          margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
        },
      },
      children,
    },
  ],
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync(output, buffer);
  console.log(`Created ${output}`);
});
