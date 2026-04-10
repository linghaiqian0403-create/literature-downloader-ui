const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  PageBreak,
} = require('docx');
const fs = require('fs');

const output = '/workspaces/platform/脊柱外科公众号第四批医生信息成稿.docx';

function p(text, opts = {}) {
  return new Paragraph({
    alignment: opts.alignment,
    spacing: { before: opts.before || 0, after: opts.after ?? 120 },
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
    spacing: { before: 260, after: 140 },
    children: [new TextRun({ text, font: 'Arial', size: 34, bold: true })],
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 180, after: 100 },
    children: [new TextRun({ text, font: 'Arial', size: 28, bold: true })],
  });
}

const articles = [
  {
    title: '医生简介｜我们是谁，主要做什么？',
    summary: '建议用于公众号“医生团队/医生简介”栏目。以下为可直接使用的成稿底稿，具体姓名、职称、医院名称、门诊时间可按实际情况替换。',
    sections: [
      ['一、为什么要先介绍医生团队', '对于围手术期患者和家属来说，真正能带来信任感的，并不只是“会不会做手术”，而是“这支团队是不是专业、规范、稳定”。建立公众号和企业微信后，医生简介并不是简单的个人宣传，而是帮助患者和家属知道：谁在负责、擅长什么、沟通路径是什么、后续随访由谁跟进。信息越透明，患者越安心，后续配合度通常也越高。'],
      ['二、标准版医生简介成稿', '您好，欢迎关注本公众号。\n\n我们是脊柱外科围手术期管理团队，主要面向腰椎退变、颈椎病、胸腰椎骨折及骨质疏松性椎体压缩骨折患者，提供围手术期宣教、术后康复指导、复诊提醒和随访管理服务。\n\n团队核心由脊柱外科医生、责任护士及随访秘书组成，目标是让患者在术前、住院、出院及复诊阶段都能获得更清晰、更规范的管理支持。\n\n主要关注方向包括：\n1. 腰椎间盘突出、腰椎管狭窄、腰椎滑脱等退变性疾病的规范化诊疗\n2. 颈椎病及脊髓型颈椎病的评估与手术治疗\n3. 胸腰椎骨折及骨质疏松性压缩骨折的治疗与术后管理\n4. 脊柱手术患者围手术期宣教、术后康复及长期随访\n\n我们希望通过更标准化的沟通和随访方式，帮助患者少走弯路，也帮助家属更清楚地理解恢复节奏与风险边界。'],
      ['三、适合微信场景的精简版简介', '脊柱外科围手术期管理团队\n专注腰椎、颈椎、胸腰椎骨折及骨质疏松相关脊柱疾病\n提供围手术期宣教、术后康复指导、复诊提醒和随访管理\n希望用更清晰、更规范的沟通方式，帮助患者和家属把恢复过程走稳。'],
      ['四、建议放在文末的边界说明', '本公众号内容主要用于患者教育、围手术期管理和复诊随访提醒，不替代门诊、急诊及住院期间正式医疗处理。个体化病情判断和治疗调整，请以面诊及主管医生意见为准。'],
    ],
  },
  {
    title: '门诊信息｜患者复诊前最需要知道的内容',
    summary: '建议用于公众号“医生团队/门诊信息”栏目。请将其中时间、地点、预约方式替换为你的真实信息。',
    sections: [
      ['一、为什么门诊信息不能只写一行', '很多患者和家属在术后最常见的问题之一，不是“不知道要复诊”，而是不知道“什么时候去、去哪里、带什么、怎么约”。如果门诊信息只有一句“请按时复诊”，患者实际执行时仍然会遇到很多阻碍。因此，公众号里的门诊信息最好不是一句话，而是一段真正能帮助患者顺利完成复诊的说明。'],
      ['二、门诊信息正文成稿', '为方便患者复诊和长期随访，现将门诊相关信息说明如下：\n\n1. 门诊地点：XXXX医院/XXXX门诊楼/XXXX诊室\n2. 门诊时间：每周X上午、每周X下午（请按实际情况填写）\n3. 预约方式：医院公众号预约 / 电话预约 / 现场挂号 / 企业微信提醒后预约\n4. 适合来门诊的情况：术后常规复诊、伤口复查、影像复查、恢复进度评估、症状反复或恢复不顺利\n\n建议患者复诊前尽量准备好：\n- 出院记录或病历资料\n- 近期影像片或影像报告\n- 当前用药信息\n- 最近恢复过程中最想咨询的问题\n\n如果术后恢复中出现明显异常，不建议机械等待原定门诊日期，应尽快联系医生或及时就医。'],
      ['三、适合放在文末的提示语', '门诊复诊是围手术期管理的重要组成部分，不建议因为“现在感觉还可以”就自行省略。复诊的意义，不只是处理问题，更是帮助患者判断目前恢复是否在合理轨道上。'],
    ],
  },
  {
    title: '联系方式｜企业微信、公众号和就医路径怎么用？',
    summary: '建议用于公众号“医生团队/联系方式”栏目。重点不是简单留号码，而是告诉患者该在什么情况下使用什么渠道。',
    sections: [
      ['一、为什么要把联系方式讲清楚', '患者最容易出现的一个问题，是把所有问题都混在一个入口里处理：术前流程、术后宣教、复诊提醒、异常反馈、紧急问题，全都问在一个地方。这样既不利于患者自己判断，也容易让团队在真正重要的问题上反应变慢。因此，联系方式页面最核心的作用，不是“把所有联系方式堆上去”，而是明确不同场景该用哪个入口。'],
      ['二、联系方式页面正文成稿', '为了便于围手术期管理和后续随访，建议您根据不同情况使用以下联系路径：\n\n1. 围手术期宣教、复诊提醒、随访问卷：通过企业微信和本公众号获取相关通知\n2. 常规复诊与门诊咨询：请按门诊时间预约就诊\n3. 出现明显异常情况：请及时联系医生或尽快到医院就诊，不建议仅在线上等待\n\n适合通过企业微信沟通的内容包括：\n- 术前准备提醒\n- 术后恢复节点提醒\n- 随访问卷填写\n- 复诊时间和检查提醒\n\n不建议仅在线上长期处理的问题包括：\n- 明显加重的疼痛\n- 肢体无力或麻木明显变化\n- 大小便功能异常\n- 发热、伤口红肿渗液\n- 吞咽或呼吸明显不适\n\n以上情况请尽快线下就医，由医生面对面评估更稳妥。'],
      ['三、适合做成菜单页收口的版本', '企业微信：围手术期管理、复诊提醒、随访问卷\n公众号：固定宣教内容、自助查询、问卷入口\n门诊：常规复诊、影像评估、恢复计划调整\n急诊/及时就医：明显异常或突发情况\n\n请根据问题性质选择合适入口，既能提高效率，也更有利于安全。'],
    ],
  },
];

const children = [];
children.push(
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 180 },
    children: [new TextRun({ text: '脊柱外科公众号第四批医生信息成稿', font: 'Arial', size: 40, bold: true })],
  }),
  p('建议用途：补齐公众号“医生团队/联系方式”模块。请按你的真实姓名、职称、医院、门诊时间和预约方式进行替换。', { alignment: AlignmentType.CENTER, after: 260 })
);

articles.forEach((article, index) => {
  children.push(h1(article.title));
  children.push(p(article.summary, { bold: true }));
  article.sections.forEach(([title, body]) => {
    children.push(h2(title));
    body.split('\n\n').forEach((block) => children.push(p(block)));
  });
  if (index < articles.length - 1) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
  }
});

const doc = new Document({
  styles: {
    default: { document: { run: { font: 'Arial', size: 24 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 34, bold: true, font: 'Arial' }, paragraph: { spacing: { before: 260, after: 140 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 28, bold: true, font: 'Arial' }, paragraph: { spacing: { before: 180, after: 100 }, outlineLevel: 1 } },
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
