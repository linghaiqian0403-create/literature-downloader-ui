const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
} = require('docx');
const fs = require('fs');

const output = '/workspaces/platform/脊柱外科公众号首页置顶导语与自动回复文案.docx';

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
    children: [new TextRun({ text: '脊柱外科公众号首页置顶导语与自动回复文案', font: 'Arial', size: 40, bold: true })],
  }),
  p('用途：用于公众号首页置顶说明、首次关注自动回复、菜单引导和异常情况边界提示。可直接复制到公众号后台后再替换姓名、医院、门诊时间等真实信息。', { alignment: AlignmentType.CENTER, after: 260 })
);

children.push(h1('一、公众号首页置顶导语'));
children.push(h2('版本A｜标准版'));
children.push(p('您好，欢迎关注本公众号。\n\n这里主要用于脊柱外科围手术期患者教育、术后康复指导、复诊提醒和随访信息整理，内容覆盖腰椎、颈椎、胸腰椎骨折及骨质疏松相关脊柱疾病。\n\n如果您是即将手术、正在住院、刚出院或准备复诊的患者和家属，建议优先查看菜单中的“术前准备”“术后康复”“复诊随访”三部分内容。很多高频问题都已经做成标准化图文，便于随时查看。\n\n本公众号主要用于健康教育和流程提醒，不替代门诊、急诊及住院期间正式医疗处理。若有明显异常情况，请及时联系医生或尽快到医院就诊。'));

children.push(h2('版本B｜更亲和版'));
children.push(p('您好，欢迎来到这里。\n\n如果您或家人正处在脊柱手术前后阶段，希望把很多复杂问题看得更清楚一些，这个公众号就是为您准备的。\n\n我们把术前准备、术后恢复、复诊提醒和常见问题做成了尽量简单、清楚、能落地的内容，帮助患者和家属少走弯路，也让恢复过程更有秩序。\n\n建议先从菜单栏开始看起，如有明显异常情况，请及时线下就医。'));

children.push(h2('版本C｜偏团队管理风格'));
children.push(p('本公众号由脊柱外科围手术期管理团队维护，主要用于患者教育、康复提醒、复诊随访和固定内容查询。\n\n围手术期很多问题并不是“没人讲”，而是信息太碎、太乱、太难回头找。因此，我们希望通过更标准化的方式，让患者和家属在术前、住院、出院和复诊阶段都能更容易找到需要的信息。\n\n请结合企业微信管理群和门诊安排使用本公众号内容。明确异常情况请及时就医。'));

children.push(h1('二、首次关注自动回复文案'));
children.push(h2('自动回复主文案'));
children.push(p('您好，欢迎关注本公众号。\n\n这里主要提供：\n1. 术前准备说明\n2. 术后康复指导\n3. 复诊与随访提醒\n4. 常见问题解答\n\n建议您先点击菜单栏查看：\n- 术前准备\n- 术后康复\n- 复诊随访\n\n如您已加入企业微信患者群，请以群内和主管医生安排为准。\n如有发热、伤口异常、疼痛明显加重、肢体无力变化、大小便异常、呼吸或吞咽不适等情况，请及时联系医生或尽快就医。'));

children.push(h2('简短自动回复版'));
children.push(p('您好，欢迎关注本公众号。\n请通过菜单栏查看术前准备、术后康复和复诊随访内容。\n如有明显异常情况，请及时联系医生或尽快就医，本公众号不替代正式诊疗。'));

children.push(h1('三、菜单引导文案'));
children.push(h2('术前准备引导'));
children.push(p('如果您还未住院或即将手术，建议先看“术前准备”，重点了解入院须知、禁食禁饮、用药提醒和家属准备事项。'));

children.push(h2('术后康复引导'));
children.push(p('如果您已完成手术或刚出院，建议先看“术后康复”，重点了解不同术式的恢复节奏、动作注意事项、伤口观察和异常提醒。'));

children.push(h2('复诊随访引导'));
children.push(p('如果您准备复诊、填写随访问卷或想了解复诊前要准备什么，建议查看“复诊随访”栏目。'));

children.push(h1('四、异常情况统一边界提醒'));
children.push(p('以下情况不建议仅通过公众号留言或等待线上回复处理：\n\n1. 发热明显或持续不退\n2. 伤口红肿、渗液增多或有异味\n3. 疼痛突然明显加重\n4. 肢体无力、麻木较前明显加重\n5. 大小便功能异常\n6. 呼吸困难、明显吞咽困难或其他突发不适\n\n如出现以上情况，请及时联系医生或尽快到医院就诊。'));

children.push(h1('五、适合放在公众号首页的固定提示'));
children.push(p('本公众号主要用于患者教育、围手术期管理和复诊随访提醒，不替代门诊、急诊及住院期间正式医疗处理。个体化病情判断和治疗调整，请以面诊及主管医生意见为准。'));

children.push(h1('六、建议你上线时这样使用'));
children.push(p('1. 首页置顶导语使用“版本A”或“版本C”。'));
children.push(p('2. 首次关注自动回复使用“自动回复主文案”。'));
children.push(p('3. 异常情况提醒可同步放入菜单页、自动回复尾部和企业微信群公告。'));
children.push(p('4. 门诊信息和联系方式页建议与第四批正文一起上线。'));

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
