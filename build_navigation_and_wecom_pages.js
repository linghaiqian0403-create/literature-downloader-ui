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

const output = '/workspaces/platform/脊柱外科公众号患者导航页与企业微信引导页成稿.docx';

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

const children = [];

children.push(
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 180 },
    children: [new TextRun({ text: '脊柱外科公众号患者导航页与企业微信引导页成稿', font: 'Arial', size: 40, bold: true })],
  }),
  p('建议用途：补齐公众号首页入口逻辑，并把公众号与企业微信长期管理体系更顺畅地连接起来。', { alignment: AlignmentType.CENTER, after: 260 })
);

children.push(h1('一、公众号首页患者导航页成稿'));
children.push(p('建议位置：首页置顶、首次关注推荐页、菜单“开始这里”入口。', { bold: true }));

children.push(h2('标题建议'));
children.push(p('如果您刚关注，请先从这里开始'));

children.push(h2('正文成稿'));
children.push(p('您好，欢迎关注本公众号。'));
children.push(p('这里主要用于脊柱外科围手术期患者教育、术后康复指导、复诊提醒和随访信息整理。内容覆盖腰椎、颈椎、胸腰椎骨折及骨质疏松相关脊柱疾病，尽量把复杂的问题讲得更清楚、更容易执行。'));
children.push(p('如果您是第一次来到这里，建议先根据自己目前所处的阶段进入对应栏目：'));

children.push(p('1. 如果您准备手术', { bold: true }));
children.push(p('请先看“术前准备”。重点了解入院须知、禁食禁饮、长期用药注意事项和家属需要提前做哪些准备。很多术前焦虑，往往来自“事情没理顺”，而不是病情本身。'));

children.push(p('2. 如果您刚做完手术或刚出院', { bold: true }));
children.push(p('请先看“术后康复”。这里会重点说明术后常见反应、不同术式恢复节奏、伤口观察、支具或颈托、动作禁忌以及哪些情况要提高警惕。'));

children.push(p('3. 如果您准备复诊或填写随访', { bold: true }));
children.push(p('请先看“复诊随访”。这里可以查看复诊前需要准备什么、不同术式复诊重点是什么，以及1周、1月、3月随访入口。'));

children.push(p('4. 如果您想直接按术式查找内容', { bold: true }));
children.push(p('建议优先查看对应术式康复要点：腰椎微创、腰椎融合固定、前路颈椎、后路颈椎、胸腰椎骨折、椎体成形。这样比按文章时间顺序查找更高效。'));

children.push(p('5. 如果您目前症状明显异常', { bold: true }));
children.push(p('如出现发热明显、伤口红肿渗液、疼痛突然明显加重、肢体无力或麻木明显变化、大小便功能异常、呼吸或吞咽明显不适等情况，请及时联系医生或尽快到医院就诊，不建议仅在线上等待回复。'));

children.push(p('建议您把本公众号与企业微信患者管理群结合使用：公众号用于查看固定内容，企业微信用于接收围手术期提醒、问卷随访和复诊通知。'));

children.push(p('最后提醒：本公众号主要用于患者教育和流程提醒，不替代门诊、急诊及住院期间正式医疗处理。个体化病情判断和治疗调整，请以面诊和主管医生意见为准。'));

children.push(h2('更短版导航页'));
children.push(p('您好，欢迎关注本公众号。\n\n如果您准备手术，请先看“术前准备”；如果您刚做完手术，请先看“术后康复”；如果您准备复诊，请先看“复诊随访”。\n\n如出现明显异常情况，请及时联系医生或尽快就医，不建议仅在线上等待。'));

children.push(new Paragraph({ children: [new PageBreak()] }));

children.push(h1('二、企业微信引导页成稿'));
children.push(p('建议位置：公众号菜单“复诊随访”或“联系方式”下，企业微信群欢迎语中也可附链接。', { bold: true }));

children.push(h2('标题建议'));
children.push(p('为什么建议您加入企业微信管理群？'));

children.push(h2('正文成稿'));
children.push(p('很多患者和家属会问：既然已经有公众号，为什么还建议加入企业微信管理群？'));
children.push(p('原因很简单：公众号更适合看固定内容，企业微信更适合围手术期管理。'));
children.push(p('公众号的作用，是把术前准备、术后康复、复诊随访和常见问题做成随时可以回看的内容；企业微信的作用，则是把这些内容真正和每一位患者的时间节点、术式类型、恢复阶段对应起来。'));

children.push(p('加入企业微信后，您通常可以获得以下帮助：', { bold: true }));
children.push(p('1. 围手术期提醒：例如术前准备、禁食禁饮、住院流程、术后注意事项等。'));
children.push(p('2. 复诊提醒：在该复诊、复查或需要准备资料时，收到更明确的提醒。'));
children.push(p('3. 随访问卷：术后1周、1月、3月等节点，会通过企业微信发送随访入口，便于我们判断恢复是否在正常节奏上。'));
children.push(p('4. 重点问题补充沟通：如果某些问题不适合在群里统一回答，企业微信单聊会更方便管理和追踪。'));

children.push(p('企业微信更适合做什么？', { bold: true }));
children.push(p('更适合处理围手术期流程管理、标准化提醒、复诊通知、问卷发送和长期随访管理。它的重点不是“多聊天”，而是“让重要信息不遗漏，让恢复过程更有秩序”。'));

children.push(p('哪些问题不建议只靠企业微信处理？', { bold: true }));
children.push(p('如果出现发热明显、伤口异常、疼痛明显加重、肢体无力变化、大小便功能异常、呼吸或吞咽明显不适等情况，不建议仅在线上等待回复。此类问题需要及时联系医生或尽快线下就医，由医生面对面判断更稳妥。'));

children.push(p('加入企业微信后建议您这样使用：', { bold: true }));
children.push(p('1. 患者本人和1位主要家属共同加入；'));
children.push(p('2. 平时有共性问题先看公众号固定内容；'));
children.push(p('3. 到复诊或随访节点时，关注企业微信通知；'));
children.push(p('4. 明显异常问题优先线下就医，不在群里长期等待。'));

children.push(p('我们建议把公众号和企业微信结合使用：公众号负责“内容”，企业微信负责“管理”，两者一起用，会比只依赖普通微信群更清晰、更稳定。'));

children.push(h2('更短版企业微信引导页'));
children.push(p('公众号适合看固定内容，企业微信适合围手术期提醒、复诊通知和随访问卷发送。\n\n如果您已完成手术或准备进入长期管理阶段，建议患者本人和1位主要家属加入企业微信，方便后续节点提醒和随访管理。\n\n如有明显异常情况，请及时线下就医。'));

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
