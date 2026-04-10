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

const out = '/workspaces/platform/脊柱外科企业微信随访体系搭建方案.docx';

const border = { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' };
const borders = { top: border, bottom: border, left: border, right: border };

function para(text, opts = {}) {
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

function bullet(text, level = 0) {
  return new Paragraph({
    numbering: { reference: 'bullets', level },
    spacing: { after: 60 },
    children: [new TextRun({ text, font: 'Arial', size: 24 })],
  });
}

function num(text, level = 0) {
  return new Paragraph({
    numbering: { reference: 'numbers', level },
    spacing: { after: 60 },
    children: [new TextRun({ text, font: 'Arial', size: 24 })],
  });
}

function table(rows) {
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [2400, 6960],
    rows: rows.map((row, idx) =>
      new TableRow({
        children: row.map((cell, i) =>
          new TableCell({
            width: { size: i === 0 ? 2400 : 6960, type: WidthType.DXA },
            borders,
            shading: idx === 0 ? { fill: 'EAF2F8', type: ShadingType.CLEAR } : undefined,
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [para(cell, { bold: idx === 0 })],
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
    spacing: { after: 200 },
    children: [new TextRun({ text: '脊柱外科企业微信随访体系搭建方案', font: 'Arial', size: 40, bold: true })],
  }),
  para('适用对象：脊柱外科围手术期患者管理团队（医生、护士、秘书/助理）', { alignment: AlignmentType.CENTER, after: 120 }),
  para('目标：以企业微信为主平台，连接术式群、单聊、公众号、腾讯问卷和Excel台账，形成可管理的围手术期与术后随访体系。', { alignment: AlignmentType.CENTER, after: 280 })
);

children.push(h1('一、为什么用企业微信而不是普通微信群'));
[
  '企业微信更适合长期患者管理、团队协作、标签分层和随访追踪。',
  '普通微信群适合短期高互动，但不利于长期检索、分层、复诊提醒和异常分流。',
  '对脊柱外科围手术期管理来说，企业微信更适合作为主平台。',
  '普通微信群可以省略，直接用企业微信建群即可。',
].forEach((x) => children.push(bullet(x)));

children.push(h1('二、总体系统架构'));
children.push(
  table([
    ['模块', '定位与作用'],
    ['企业微信群', '围手术期共性宣教、住院流程提醒、术后早期管理、出院交接。'],
    ['企业微信单聊', '个体提醒、复诊通知、随访问卷发送、轻度个体化补充、异常分流。'],
    ['单独重点群', '高风险、异常恢复、家属沟通复杂或需短期密切观察患者的阶段性重点管理。'],
    ['公众号', '固定宣教内容库，承载术前准备、术后康复、复诊要求、自助查询。'],
    ['腾讯问卷', '术后1周、1月、3月标准化随访采集工具。'],
    ['Excel台账', '患者主台账、节点管理、异常追踪、执行复盘。'],
  ])
);

children.push(h1('三、企业微信小白上手流程'));
[
  '下载企业微信并用手机号注册。',
  '创建团队，名称建议中性专业，如“XX脊柱围手术期管理团队”。',
  '先搭最小团队：你本人 + 责任护士 + 秘书/助理。',
  '把患者和家属作为外部联系人加入。',
  '按术式建立患者群。',
  '统一做备注和标签。',
  '围手术期在群里沟通，出院后以单聊和问卷为主。',
].forEach((x, i) => children.push(num(x, 0)));

children.push(h1('四、建群方式：术式群、单聊、单独群如何分层'));
children.push(h2('1. 术式群为默认层'));
[
  '所有患者默认先进入对应术式群。',
  '术式群负责共性宣教，不承担复杂个体化诊疗判断。',
  '推荐群分类：腰椎微创群、腰椎融合群、颈椎群、骨折群、椎体成形群。',
].forEach((x) => children.push(bullet(x)));

children.push(h2('2. 单聊为补充层'));
[
  '用于发复诊提醒、问卷链接、个体补充说明、催填随访、轻度异常分流。',
  '大多数患者术后长期管理，主要通过单聊完成。',
].forEach((x) => children.push(bullet(x)));

children.push(h2('3. 单独群为升级层'));
[
  '只给高风险、恢复偏离、家属沟通复杂或需短期密切观察者使用。',
  '单独群不是默认服务，而是阶段性重点管理工具。',
  '稳定后应降级回单聊或常规随访。',
].forEach((x) => children.push(bullet(x)));

children.push(h1('五、术式群与单独群的区别'));
children.push(
  table([
    ['模式', '适用场景'],
    ['术式群', '标准化宣教、流程提醒、同类患者统一管理、提高效率。'],
    ['单独群', '高风险病例、异常恢复、神经功能变化明显、家属沟通复杂、潜在纠纷风险。'],
    ['单聊', '节点提醒、个体补充说明、问卷催填、轻度异常追踪。'],
  ])
);

children.push(h1('六、企业微信入群说明话术'));
children.push(h2('1. 标准入群说明'));
children.push(para('为了便于围手术期统一管理、复诊提醒和后续随访，我们将通过企业微信建立患者沟通群。这样比普通微信群更方便长期保留重要提醒，也便于术后随访和异常情况分流。请患者本人和1位主要家属一同加入。'));
children.push(h2('2. 患者问“为什么不用普通微信群”时'));
children.push(para('企业微信更适合围手术期长期管理，后续复诊提醒、随访问卷、异常分流和团队协作都会更方便，也能减少信息遗漏。'));

children.push(h1('七、企业微信群欢迎语、群公告与异常提醒'));
children.push(h2('1. 欢迎语'));
children.push(para('各位患者及家属，大家好，欢迎加入脊柱外科围手术期沟通群。建立本群的目的，是为了方便大家在围手术期及时了解术前准备、住院流程、术后注意事项及康复要点，也便于医疗团队进行集中宣教和常见问题答疑。请每位患者由1位主要家属同步关注群消息。本群主要用于健康教育、流程提醒和常见问题沟通，不替代门诊、急诊及住院期间正式医疗处理。'));
children.push(h2('2. 群公告'));
children.push(para('本群主要用于术前准备提醒、住院流程说明、术后康复指导及常见问题答疑。本群为健康教育与沟通平台，不替代门诊、急诊及住院期间正式医疗行为。个体化病情判断、治疗调整及具体处置，请以面诊和主管医生意见为准。'));
children.push(h2('3. 异常提醒'));
children.push(para('如出现发热明显、伤口红肿渗液增多、疼痛突然明显加重、肢体无力或麻木明显变化、大小便功能异常、呼吸或吞咽明显不适等情况，请及时联系医生或尽快到医院就诊，不建议仅在群内等待回复。'));

children.push(h1('八、企业微信备注与标签标准'));
children.push(h2('1. 备注格式'));
[
  '患者：姓名-术式-手术日期，例如“张某-腰椎微创-2026-04-05”。',
  '家属：患者姓名家属-关系，例如“张某家属-爱人”。',
].forEach((x) => children.push(bullet(x)));
children.push(h2('2. 标签体系'));
children.push(h3('术式标签'));
['腰椎微创', '腰椎融合固定', '胸腰椎爆裂骨折固定', '前路颈椎融合固定', '后路颈椎单开门固定', '椎体成形'].forEach((x) => children.push(bullet(x)));
children.push(h3('阶段标签'));
['术前', '住院中', '已出院', '术后1周', '术后1月', '术后3月', '长期随访'].forEach((x) => children.push(bullet(x)));
children.push(h3('风险标签'));
['高龄', '骨质疏松', '恢复慢', '依从性差', '异常待评估', '需重点跟进'].forEach((x) => children.push(bullet(x)));
children.push(h3('动作标签'));
['已关注公众号', '已填1周问卷', '已填1月问卷', '已填3月问卷', '已复诊', '失访待联系'].forEach((x) => children.push(bullet(x)));
children.push(h2('3. 最低使用要求'));
[
  '每位患者至少有1个术式标签和1个阶段标签。',
  '不要一开始给同一患者打太多标签，先少而稳。',
  '阶段标签应随患者节点更新，不要长期保留多个阶段标签。',
].forEach((x) => children.push(bullet(x)));

children.push(h1('九、重点患者单独建群启用标准'));
children.push(h2('1. 总原则'));
children.push(para('默认进入术式群，只有符合重点管理条件者，才额外建立单独患者群。单独群不是常规服务，而是高风险和复杂病例的阶段性重点管理工具。'));
children.push(h2('2. A类：符合任一项，直接考虑单独建群'));
[
  '术后明确异常：疼痛突然明显加重、肢体无力增加、麻木范围扩大、大小便功能异常、吞咽/呼吸明显异常、伤口红肿渗液明显或发热不退。',
  '神经功能受损较重：明显肌力下降、步态明显障碍、脊髓型症状明显、创伤骨折伴神经功能问题。',
  '家属沟通明显失控：多人反复联系、信息混乱、误解明显。',
  '存在潜在纠纷风险。',
  '复杂高风险病例：高龄合并多基础病、严重骨质疏松、多节段或翻修手术、复杂创伤。',
].forEach((x) => children.push(bullet(x)));
children.push(h2('3. B类：评分启用'));
children.push(para('以下项目每项1分：高龄、合并多基础病、骨质疏松明显、神经功能受损、术后恢复偏慢、家属焦虑明显、依从性差、外地复诊不便、理解能力较弱、存在沟通风险。'));
['0-2分：仅入术式群', '3-4分：术式群 + 单聊重点跟进', '5分及以上：术式群 + 单独建群', '任一A类条件：直接升级重点管理'].forEach((x) => children.push(bullet(x)));

children.push(h1('十、术式群 + 单独群 + 单聊的分层管理规则'));
children.push(h2('1. 术式群'));
[
  '负责术前准备、禁食禁饮、手术当天说明、术后常见反应、活动和伤口提醒、出院注意事项、复诊节点提醒。',
  '群里讲共性，不讲复杂个体化诊断判断。',
].forEach((x) => children.push(bullet(x)));
children.push(h2('2. 单聊'));
[
  '负责问卷发送、复诊提醒、轻度个体化补充说明、失访催回、轻度异常初筛。',
  '大多数患者术后长期管理，主要通过单聊完成。',
].forEach((x) => children.push(bullet(x)));
children.push(h2('3. 单独群'));
[
  '负责异常恢复期观察、复杂病情统一口径沟通、高焦虑家属的阶段性收口和重点检查安排。',
  '稳定后应退出单独群高频管理，回归常规随访。',
].forEach((x) => children.push(bullet(x)));
children.push(h2('4. 三层流转标准'));
['普通患者：术式群', '需个体提醒：术式群 + 单聊', '高风险/异常/沟通复杂：术式群 + 单聊 + 单独群'].forEach((x) => children.push(num(x)));

children.push(h1('十一、围手术期群运营SOP简版'));
[
  '入群：患者和1位主要家属进入对应术式群，完成备注和标签，发送欢迎语、群公告、异常提醒。',
  '术前：每天1条主消息，聚焦术前准备、禁食禁饮、用药提醒、家属配合和手术当天流程。',
  '手术当天：发送说明，稳定家属情绪，减少重复追问。',
  '术后住院期：发送术后常见反应、活动提醒、支具/颈托和伤口观察内容。',
  '出院交接：发送出院注意事项、复诊时间、异常提醒，并告知后续会通过企业微信和问卷做随访。',
  '出院后：以单聊 + 问卷 + 台账为主，群不再承担长期主随访平台功能。',
].forEach((x) => children.push(num(x)));

children.push(h1('十二、公众号与腾讯问卷接入顺序'));
children.push(h2('1. 公众号菜单建议'));
['术前准备：入院须知、禁食禁饮、用药提醒、家属准备', '术后康复：术式康复要点、伤口观察、支具/颈托、动作禁忌、异常提醒', '复诊随访：术后1周、1月、3月问卷入口、复诊检查要求、联系方式'].forEach((x) => children.push(bullet(x)));
children.push(h2('2. 腾讯问卷节点'));
['术后1周：疼痛、麻木/无力、伤口、发热、活动能力、是否需要医生联系', '术后1月：症状改善程度、日常活动恢复、支具/颈托依从性、是否已复诊', '术后3月：功能恢复程度、工作生活恢复、仍存在的症状、是否完成复查'].forEach((x) => children.push(bullet(x)));

children.push(h1('十三、Excel主台账最低字段'));
[
  '患者姓名', '手机号', '主要家属姓名与电话', '病种与术式', '手术日期', '出院日期', '主管医生', '责任护士', '是否入企微群', '是否关注公众号', '术后1周问卷状态', '术后1月问卷状态', '术后3月问卷状态', '是否已复诊', '是否异常', '是否需医生介入', '最后联系日期', '备注'
].forEach((x) => children.push(bullet(x)));

children.push(h1('十四、团队分工'));
children.push(
  table([
    ['角色', '主要职责'],
    ['医生', '复杂病情、异常决策、统一口径把关、重点患者管理。'],
    ['责任护士', '术后康复指导、伤口与活动提醒、异常初筛、建议是否升级重点管理。'],
    ['秘书/助理', '拉群、改备注、打标签、维护台账、发提醒、发问卷、催填和记录执行状态。'],
  ])
);

children.push(h1('十五、推荐的启动顺序'));
['先开企业微信并建团队', '按术式建3-5个患者群', '统一备注和标签规则', '先把欢迎语、群公告、异常提醒固定下来', '再接公众号菜单', '再建1周/1月/3月腾讯问卷', '最后用Excel台账把节点串起来'].forEach((x) => children.push(num(x)));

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
  fs.writeFileSync(out, buffer);
  console.log(`Created ${out}`);
});
