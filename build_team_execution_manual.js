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

const output = '/workspaces/platform/脊柱外科围手术期患者管理团队执行总手册.docx';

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
    children: [new TextRun({ text: '脊柱外科围手术期患者管理团队执行总手册', font: 'Arial', size: 40, bold: true })],
  }),
  p('适用对象：脊柱外科医生、责任护士、秘书/助理', { alignment: AlignmentType.CENTER, after: 100 }),
  p('目标：把围手术期宣教、企业微信管理、随访问卷、公众号内容和Excel台账串成一套团队可执行的闭环。', { alignment: AlignmentType.CENTER, after: 260 })
);

children.push(h1('一、总目标与总体架构'));
['围手术期阶段：以企业微信群作为共性宣教和流程沟通入口。', '出院后阶段：以企业微信单聊 + 腾讯问卷 + Excel台账作为主随访路径。', '公众号作为固定内容库，承载术前准备、术后康复、复诊说明和问卷入口。', '高风险、异常或沟通复杂患者，升级为单独群重点管理。'].forEach((x) => children.push(bullet(x)));

children.push(h2('总体架构图（文字版）'));
['企业微信群：共性宣教', '企业微信单聊：个体提醒与问卷发送', '单独群：高风险或异常患者短期重点管理', '公众号：固定内容库', '腾讯问卷：1周/1月/3月随访采集', 'Excel台账：总控、追踪、复盘'].forEach((x) => children.push(num(x)));

children.push(h1('二、团队角色分工'));
children.push(table([
  ['角色', '核心职责'],
  ['主管医生', '把关整体口径；处理复杂病情；决定重点患者是否升级单独群；处理明显异常和纠纷风险病例。'],
  ['责任护士', '负责术后康复宣教、伤口和活动提醒、异常初筛、建议是否升级重点管理。'],
  ['秘书/助理', '负责拉群、备注、打标签、发送固定模板、维护Excel台账、发问卷和催填。'],
], [1700, 7660]));

children.push(h1('三、系统文件与用途')); 
children.push(table([
  ['文件', '用途'],
  ['脊柱外科围手术期患者群运营资料包.docx', '群发话术、FAQ、家属沟通话术、微信群短版、群公告与群规。'],
  ['脊柱外科企业微信随访体系搭建方案.docx', '企业微信架构、标签、分层管理、单独建群标准与企微SOP。'],
  ['脊柱外科患者随访主台账模板.xlsx', '患者主台账、每周执行清单、异常分流记录、字段字典。'],
  ['脊柱外科腾讯问卷随访模板.docx', '术后1周、1月、3月问卷标题、说明、题目模板和人工分流建议。'],
  ['脊柱外科公众号菜单与内容上架清单.docx', '公众号菜单结构、内容来源、上架顺序和内容映射关系。'],
], [3200, 6160]));

children.push(h1('四、患者从入组到随访的执行流程'));
['确定手术方案后，由秘书/助理引导患者和1位主要家属进入对应术式企业微信群。', '入群当天完成备注、标签、欢迎语、群公告和异常提醒发送。', '术前阶段按资料包发送标准术前内容。', '手术当天发送流程说明，稳定患者与家属情绪。', '术后住院阶段发送术后反应、活动、伤口、支具/颈托提醒。', '出院当天发送出院注意事项、复诊时间和异常提醒。', '出院后1周、1月、3月由秘书/助理通过企业微信单聊发送腾讯问卷。', '护士负责初筛问卷结果，复杂或异常项转医生。', '医生决定是否需要加复诊、加单独群或调整管理强度。'].forEach((x) => children.push(num(x)));

children.push(h1('五、企业微信执行规范'));
children.push(h2('1. 建群规则'));
['默认按术式建群，不使用一个超级总群。', '每位患者只保留1位主要家属，必要时最多2位核心家属。', '群内用于共性宣教，不承担复杂个体化诊疗。'].forEach((x) => children.push(bullet(x)));
children.push(h2('2. 备注规则'));
['患者备注：姓名-术式-手术日期', '家属备注：患者姓名家属-关系'].forEach((x) => children.push(bullet(x)));
children.push(h2('3. 标签规则'));
['每位患者至少有1个术式标签 + 1个阶段标签。', '风险和动作标签按实际情况补充。', '阶段标签需随节点更新，不长期保留多个阶段标签。'].forEach((x) => children.push(bullet(x)));

children.push(h1('六、分层管理规则'));
children.push(h2('1. 术式群'));
['负责术前准备、术后常见反应、康复提醒、复诊时间和异常预警。', '只讲共性，不做复杂个体化判断。'].forEach((x) => children.push(bullet(x)));
children.push(h2('2. 单聊'));
['负责问卷发送、复诊提醒、补充说明、催填和轻度异常初筛。', '是大多数患者出院后管理的主路径。'].forEach((x) => children.push(bullet(x)));
children.push(h2('3. 单独群'));
['用于高风险、异常恢复、神经功能变化明显、家属沟通复杂或潜在纠纷风险病例。', '不是默认服务，而是阶段性重点管理工具。', '稳定后应及时降级回单聊或常规随访。'].forEach((x) => children.push(bullet(x)));

children.push(h1('七、单独建群启用标准'));
children.push(h2('A类：符合任一项直接考虑单独群'));
['术后疼痛明显加重、无力加重、麻木扩大、大小便异常。', '伤口红肿渗液明显、发热不退。', '吞咽或呼吸明显异常。', '神经功能受损较重。', '家属沟通明显失控或存在潜在纠纷风险。', '高龄合并多基础病、严重骨质疏松、多节段或翻修手术等复杂高风险病例。'].forEach((x) => children.push(bullet(x)));
children.push(h2('B类：评分启用'));
children.push(p('高龄、合并多基础病、骨质疏松明显、神经功能受损、术后恢复偏慢、家属焦虑明显、依从性差、外地复诊不便、理解能力较弱、存在沟通风险，每项1分。')); 
['0-2分：仅术式群', '3-4分：术式群 + 单聊重点跟进', '5分及以上：术式群 + 单独群'].forEach((x) => children.push(bullet(x)));

children.push(h1('八、企业微信群固定发送顺序'));
['入群当天：欢迎语、群公告、异常提醒。', '术前阶段：术前准备、禁食禁饮、用药提醒、家属配合。', '手术当天：流程说明与等待安抚。', '术后住院期：常见反应、活动、伤口、支具/颈托提醒。', '出院当天：出院注意事项、复诊时间、异常提醒、问卷随访说明。'].forEach((x) => children.push(num(x)));

children.push(h1('九、公众号上架执行顺序'));
['先上“术前准备”：入院须知、禁食禁饮、用药提醒、家属准备。', '再上“术后康复”：伤口观察、动作禁忌、异常提醒。', '接入“复诊随访”：1周/1月/3月腾讯问卷入口。', '再补齐6类术式康复要点。', '最后补医生简介、门诊信息和长期科普。'].forEach((x) => children.push(num(x)));

children.push(h1('十、腾讯问卷执行规则'));
children.push(h2('1. 发送节点'));
['术后1周：重点看疼痛、麻木/无力、伤口、发热、活动能力。', '术后1月：重点看整体改善、活动恢复、复诊执行、仍困扰的问题。', '术后3月：重点看功能恢复、工作生活恢复、复查完成和长期管理需求。'].forEach((x) => children.push(bullet(x)));
children.push(h2('2. 分工'));
['秘书/助理：按节点发送和催填。', '护士：看结果并做初筛。', '医生：处理复杂和异常项。'].forEach((x) => children.push(bullet(x)));
children.push(h2('3. 分流原则'));
['恢复平稳：继续常规随访。', '轻度波动：单聊提醒继续观察。', '明显异常：转医生评估，必要时建议尽快就医。'].forEach((x) => children.push(bullet(x)));

children.push(h1('十一、Excel主台账使用规则'));
['所有患者必须录入主台账。', '每周至少更新一次问卷状态、复诊状态和异常情况。', '异常患者同步登记到“异常分流记录”工作表。', '每周执行清单用于追踪当周应联系、应催填、应复诊患者。'].forEach((x) => children.push(bullet(x)));

children.push(h1('十二、每周固定例行工作'));
['检查本周新患者是否已入企微群并打标签。', '检查应发的术前和术后消息是否完成。', '检查1周/1月/3月问卷是否已按节点发送。', '检查未填写问卷患者是否已提醒。', '检查是否有异常分流记录需追踪。', '检查未复诊患者是否需要再次提醒。'].forEach((x) => children.push(num(x)));

children.push(h1('十三、最容易出问题的环节'));
['只建群不做备注与标签，后期无法管理。', '问卷发送了但没有建立催填与分流机制。', '群里承担过多个体化判断，导致边界不清。', '单独群建了太多，团队反而被碎片沟通拖住。', '内容上架太慢，群里重复答同样的问题。'].forEach((x) => children.push(bullet(x)));

children.push(h1('十四、推荐启动顺序'));
['先开企业微信并建术式群。', '再把欢迎语、群公告、异常提醒固定下来。', '同步启用Excel主台账。', '接着把1周/1月/3月腾讯问卷上线。', '然后上架公众号高频内容。', '最后根据运行情况补单独群和重点管理机制。'].forEach((x) => children.push(num(x)));

children.push(h1('十五、执行口令（团队内部简版）'));
['所有患者先入术式群。', '个体提醒和随访统一走单聊。', '高风险、异常、沟通复杂患者升级单独群。', '明显异常先分流，不在线上长期“猜”。', '公众号做内容库，问卷做采集，台账做总控。'].forEach((x) => children.push(bullet(x)));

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
