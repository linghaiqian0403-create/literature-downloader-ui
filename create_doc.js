const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
        AlignmentType, LevelFormat, HeadingLevel, BorderStyle, WidthType,
        ShadingType } = require('docx');
const fs = require('fs');

const border = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
const borders = { top: border, bottom: border, left: border, right: border };

function h1(text) {
    return new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text, font: "Arial", bold: true })],
        spacing: { before: 480, after: 240 }
    });
}

function h2(text) {
    return new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text, font: "Arial", bold: true })],
        spacing: { before: 360, after: 180 }
    });
}

function p(text, options = {}) {
    return new Paragraph({
        children: [new TextRun({ text, font: "Arial", size: 24, bold: options.bold })],
        spacing: { after: 200 }
    });
}

function bullet(text) {
    return new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun({ text, font: "Arial", size: 24 })],
        spacing: { after: 120 }
    });
}

function t(headers, rows, widths) {
    const headerCells = headers.map((h, i) =>
        new TableCell({
            borders,
            width: { size: widths[i], type: WidthType.DXA },
            shading: { fill: "D5E8F0", type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [new Paragraph({ children: [new TextRun({ text: h, font: "Arial", size: 22, bold: true })] })]
        })
    );
    const dataRows = rows.map(row =>
        new TableRow({
            children: row.map((cell, i) =>
                new TableCell({
                    borders,
                    width: { size: widths[i], type: WidthType.DXA },
                    margins: { top: 80, bottom: 80, left: 120, right: 120 },
                    children: [new Paragraph({ children: [new TextRun({ text: cell, font: "Arial", size: 22 })] })]
                })
            )
        })
    );
    return new Table({
        width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
        columnWidths: widths,
        rows: [new TableRow({ children: headerCells }), ...dataRows]
    });
}

const doc = new Document({
    styles: {
        default: { document: { run: { font: "Arial", size: 24 } } },
        paragraphStyles: [
            { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
              run: { size: 40, bold: true, font: "Arial", color: "2E75B6" },
              paragraph: { spacing: { before: 480, after: 240 }, outlineLevel: 0 } },
            { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
              run: { size: 32, bold: true, font: "Arial", color: "2E75B6" },
              paragraph: { spacing: { before: 360, after: 180 }, outlineLevel: 1 } }
        ]
    },
    numbering: {
        config: [{
            reference: "bullets",
            levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT,
                      style: { paragraph: { indent: { left: 720, hanging: 360 } } } }]
        }]
    },
    sections: [{
        properties: {
            page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } }
        },
        children: [
            new Paragraph({
                alignment: AlignmentType.CENTER, spacing: { after: 400 },
                children: [new TextRun({ text: "脊柱外科医生自媒体完整规划方案", font: "Arial", size: 56, bold: true, color: "2E75B6" })]
            }),
            new Paragraph({
                alignment: AlignmentType.CENTER, spacing: { after: 600 },
                children: [new TextRun({ text: "微创脊柱大夫凌凌柒 账号运营手册", font: "Arial", size: 28 })]
            }),

            h1("一、账号简介"),
            h2("1.1 视频号简介"),
            p("版本A（强调专业背书）：", { bold: true }),
            new Paragraph({
                spacing: { after: 200 },
                shading: { fill: "F5F5F5", type: ShadingType.CLEAR },
                children: [new TextRun({ text: "脊柱外科主治医师 | 三甲医联体微创脊柱外科 | 专注腰椎间盘突出、颈椎病、椎管狭窄 | 椎间孔镜/UBE微创手术 | 帮您看懂脊柱疾病，少走弯路 | 每周更新关注我，守护脊柱健康", font: "Arial", size: 22 })]
            }),
            p("版本B（强调服务定位）：", { bold: true }),
            new Paragraph({
                spacing: { after: 200 },
                shading: { fill: "F5F5F5", type: ShadingType.CLEAR },
                children: [new TextRun({ text: "地区二甲医院脊柱外科 | 医联体：南方医科大学第三医院 | 特色：微创脊柱外科 | 主治：腰椎间盘突出、颈椎病、椎管狭窄 | 理念：创伤小、恢复快、疗效好", font: "Arial", size: 22 })]
            }),
            p("版本C（年轻化亲和力）：", { bold: true }),
            new Paragraph({
                spacing: { after: 400 },
                shading: { fill: "F5F5F5", type: ShadingType.CLEAR },
                children: [new TextRun({ text: "三甲医联体脊柱外科医生 | 把复杂的脊柱疾病，讲得简单 | 每周一个知识点，守护您的脊椎健康 | 评论区可以问我，看到都会回复", font: "Arial", size: 22 })]
            }),

            h2("1.2 小红书简介"),
            new Paragraph({
                spacing: { after: 400 },
                shading: { fill: "F5F5F5", type: ShadingType.CLEAR },
                children: [new TextRun({ text: "脊柱外科医生 | 微创脊柱外科 | 三甲医联体单位 | 擅长：腰椎间盘突出微创手术、颈椎病综合治疗、椎管狭窄内镜手术 | 医联体绿色通道规范诊疗微创优先 | 每周更新脊柱健康科普有问必答", font: "Arial", size: 22 })]
            }),

            h1("二、设备采购清单"),
            h2("2.1 核心设备（必备）"),
            t(["设备", "推荐型号", "预算", "说明"],
              [["手机支架", "小米/华为桌面支架 + 落地支架二合一", "30-50元", "兼顾坐姿和站姿拍摄"],
               ["补光灯", "环形补光灯（10寸，LED）", "50-80元", "电商平台搜索环形补光灯医生推荐"],
               ["领夹麦克风", "博雅BOYA-M1 或 漫步者", "80-150元", "收音清晰，告别环境噪音"]],
              [2000, 3000, 1500, 2860]),
            h2("2.2 辅助设备（建议配置）"),
            t(["设备", "推荐型号", "预算", "说明"],
              [["手机兔笼套装", "逗映/百视悦", "100-200元", "含补光灯、麦克风接口，便携"],
               ["蓝牙遥控器", "手机蓝牙遥控器", "20-30元", "远距离操控拍摄"]],
              [2000, 3000, 1500, 2860]),
            h2("2.3 进阶设备（后期考虑）"),
            t(["设备", "推荐型号", "预算", "说明"],
              [["手机云台", "大疆OM 4/5", "500-700元", "防抖效果优秀，适合行走拍摄"],
               ["便携绿幕", "2米x2米抠像绿幕", "50-80元", "适合科普背景搭建"]],
              [2000, 3000, 1500, 2860]),
            h2("2.4 极简方案推荐（预算150元内）"),
            t(["设备", "型号", "价格"],
              [["落地手机支架", "欧点达或咔朵 2.2米", "35元"],
               ["环形补光灯", "10寸LED（带遥控）", "55元"],
               ["领夹麦克风", "BOYA-M1", "80元"],
               ["合计", "", "约170元"]],
              [3500, 3500, 2360]),

            h1("三、平台注册教程"),
            h2("3.1 微信视频号注册教程"),
            p("步骤1：开通视频号", { bold: true }),
            t(["操作", "路径"],
              [["打开微信", "首页 - 点击右上角+ - 点击视频号"],
               ["创建账号", "点击创建视频号 - 填写视频号名称"]],
              [3000, 6360]),
            p("步骤2：基础信息设置", { bold: true }),
            t(["设置项", "建议内容"],
              [["名称", "微创脊柱大夫凌凌柒"],
               ["简介", "脊柱外科医生 | 微创脊柱外科 | 医联体单位 | 科普脊柱健康"],
               ["头像", "医生工作照或白大褂照片（半身近景）"],
               ["地区", "填写你所在城市"]],
              [2500, 6860]),
            p("步骤3：认证设置（可选）", { bold: true }),
            t(["认证类型", "适合情况", "好处"],
              [["兴趣认证", "暂时选择", "先运营，后续可升级"],
               ["职业认证", "有执业医师证", "权威背书，优先推荐"]],
              [2500, 3430, 3430]),
            p("认证路径：视频号 - 我的 - 设置 - 认证中心", { spacing: { after: 400 } }),

            h2("3.2 小红书注册教程"),
            p("步骤1：下载并注册", { bold: true }),
            t(["操作", "说明"],
              [["下载小红书APP", "应用商店搜索"],
               ["注册账号", "手机号/微信授权登录"]],
              [3000, 6360]),
            p("步骤2：完善账号信息", { bold: true }),
            t(["设置项", "建议内容"],
              [["昵称", "微创脊柱大夫凌凌柒（与视频号一致）"],
               ["头像", "与视频号相同"],
               ["简介", "脊柱外科医生 | 微创脊柱外科 | 三甲医联体单位"]],
              [2500, 6860]),
            p("步骤3：账号设置技巧", { bold: true }),
            t(["设置项", "建议"],
              [["小红书号", "改为spine_dr_ling（便于搜索）"],
               ["标签", "添加医生、脊柱外科、健康科普"]],
              [2500, 6860]),

            h2("3.3 多平台统一昵称方案"),
            t(["平台", "建议名称"],
              [["微信视频号", "微创脊柱大夫凌凌柒"],
               ["小红书", "微创脊柱大夫凌凌柒"],
               ["抖音（后续扩展）", "微创脊柱大夫凌凌柒"],
               ["知乎（后续扩展）", "微创脊柱大夫凌凌柒"]],
              [3500, 5860]),
            p("核心原则：全网统一昵称，便于用户搜索和记忆", { bold: true, spacing: { after: 400 } }),

            h1("四、前10期选题节奏规划"),
            h2("4.1 整体内容策略"),
            t(["阶段", "时间", "目标", "核心策略"],
              [["第1-3期", "启动期", "建立认知", "误区类选题，快速吸引眼球"],
               ["第4-7期", "成长期", "建立信任", "科普+问题类，建立专业形象"],
               ["第8-10期", "深化期", "强化粘性", "加入个人IP内容，增加温度"]],
              [2000, 2000, 2680, 2680]),
            h2("4.2 前10期选题详细规划"),
            t(["期数", "选题方向", "具体主题", "内容类型", "目标"],
              [["第1期", "误区类", "腰痛就要睡硬板床？", "颠覆认知", "引发好奇，建立关注"],
               ["第2期", "误区类", "按摩能治好腰突症吗？", "澄清误区", "延续热度，建立信任"],
               ["第3期", "误区类", "倒走能治腰椎间盘突出？", "科普辟谣", "引发共鸣，促转发"],
               ["第4期", "科普类", "腰椎间盘突出症：手术还是保守治疗？", "专业内容", "建立专业形象"],
               ["第5期", "患者问题", "椎间孔镜手术后多久能上班？", "实用问题", "高互动，提升评论"],
               ["第6期", "科普类", "椎间孔镜手术：微创到底有多微？", "技术展示", "展示专业能力"],
               ["第7期", "患者问题", "久坐办公室怎么保护腰椎？", "实用科普", "扩大受众覆盖面"],
               ["第8期", "康复锻炼", "每天5分钟：办公室护脊操（动作示范）", "实用内容", "增加粉丝粘性"],
               ["第9期", "个人IP", "为什么我选择脊柱外科？", "人设内容", "增加温度和信任"],
               ["第10期", "总结类", "腰椎病常见的5个坑，你踩过几个？", "回顾总结", "引导关注，沉淀粉丝"]],
              [1200, 1500, 2800, 1500, 2360]),
            h2("4.3 内容复用策略"),
            p("1条视频 → 3种形态", { bold: true }),
            bullet("长视频（3分钟）发布视频号"),
            bullet("拆分为3条短视频（各60秒）发布抖音"),
            bullet("改写为图文发布小红书"),
            p("1个选题 → 3个平台内容", { bold: true }),
            bullet("视频号：深度讲解+动作示范"),
            bullet("小红书：图文攻略+要点总结"),
            bullet("知乎：专业分析+延伸阅读", { spacing: { after: 400 } }),

            h1("五、第一期视频拍摄方案"),
            h2("5.1 拍摄前准备"),
            t(["任务", "详细内容", "状态"],
              [["确定选题", "腰痛就要睡硬板床？", "已完成"],
               ["撰写脚本", "完整话术+时间节点", "已完成"],
               ["设备到位", "支架+补光灯+麦克风", "待采购"],
               ["场景选择", "医院办公室/诊室", "待确定"],
               ["服装准备", "白大褂（熨烫平整）", "待准备"]],
              [2500, 4500, 2360]),
            h2("5.2 拍摄场景布置"),
            p("背景建议：", { bold: true }),
            bullet("书架（放医学书籍、椎间盘模型）"),
            bullet("白大褂挂旁边"),
            bullet("避免杂乱背景", { spacing: { after: 200 } }),
            h2("5.3 分镜头脚本"),
            new Paragraph({
                spacing: { after: 100 },
                children: [new TextRun({ text: "主题：90%的人都不知道的护腰知识——腰痛真的要睡硬板床吗？", font: "Arial", size: 24, bold: true })]
            }),
            p("总时长：60-90秒"),
            t(["时间节点", "画面描述", "建议话术", "拍摄要点"],
              [["0:00-0:05", "医生直视镜头，表情认真", "腰痛就要睡硬板床？错了！", "开头必须有抓眼球的效果"],
               ["0:05-0:10", "医生站立，手持硬板床图片", "很多人腰一疼就睡硬板床，甚至把床垫撤掉睡床板", "展示图片要清晰"],
               ["0:10-0:18", "手势演示腰椎曲线", "但你的腰不是平板——它是有弧度的", "手势要慢，让观众看懂"],
               ["0:18-0:28", "手指向腰椎图谱", "正常腰椎有向前的弧度，叫腰椎生理曲度。睡太硬的床，这个弧度被压平", "图谱展示时停顿"],
               ["0:28-0:45", "医生继续讲解", "结果腰部肌肉为了维持弧度，就得一直绷着。醒来腰更疼", "语速稍慢，有停顿"],
               ["0:45-0:60", "医生给出建议", "护腰床垫不是越硬越好，而是软硬适中，能贴合腰椎曲度", "语气温和坚定"],
               ["0:60-0:75", "总结+引导关注", "我是凌医生，关注我，下期告诉你：腰痛该休息还是该运动？", "微笑，看镜头"]],
              [1700, 2200, 3000, 2460]),
            h2("5.4 完整话术（建议）"),
            new Paragraph({
                spacing: { after: 400 },
                shading: { fill: "F5F5F5", type: ShadingType.CLEAR },
                children: [new TextRun({ text: "腰痛就要睡硬板床？这是我门诊最常被问的问题，今天告诉你——错！很多人腰一疼就睡硬板床，甚至把床垫撤掉直接睡床板，认为这样能托住腰椎。但你想过没有——你的腰不是平板，它是有曲度的。正常腰椎有一个微微向前的弧度，叫腰椎生理曲度。睡太硬的床，这个弧度就被压平了。结果呢？腰部肌肉为了维持这个弧度，就得一直绷着。你醒来觉得更累，腰更疼。所以护腰的床垫不是越硬越好，而是要软硬适中，能贴合腰椎曲度，让肌肉真正放松。我是X医生，关注我，下期告诉你：腰痛到底是该休息还是该运动？", font: "Arial", size: 22 })]
            }),
            h2("5.5 拍摄技巧提示"),
            t(["要点", "说明"],
              [["语速", "稍慢于日常说话，约1分钟讲完60-80字"],
               ["停顿", "每个知识点后停顿1秒，让观众消化"],
               ["手势", "讲解解剖结构时配合手势（拿道具更佳）"],
               ["眼神", "80%时间看镜头，建立对视感"],
               ["表情", "严肃但不刻板，专业但有温度"]],
              [2500, 6860]),
            h2("5.6 常见拍摄问题及解决方案"),
            t(["问题", "解决建议"],
              [["眼神飘忽", "可以在镜头旁贴一个小圆点，眼睛盯着那里"],
               ["忘词", "先背核心观点，允许少量卡顿再剪辑"],
               ["背景杂乱", "用书籍/椎间盘模型做装饰遮挡"],
               ["光线不足", "补光灯放在正前方45度角"],
               ["声音不清晰", "领夹麦克风距离嘴边10-15cm"]],
              [3000, 6360]),
            h2("5.7 剪辑要点"),
            t(["步骤", "操作", "工具"],
              [["1", "导入视频素材", "剪映"],
               ["2", "裁剪多余片段，保留60-90秒", "剪映"],
               ["3", "添加片头字幕90%的人不知道", "剪映文字功能"],
               ["4", "调整亮度/对比度", "剪映调节"],
               ["5", "添加片尾字幕关注我", "剪映文字功能"],
               ["6", "添加背景音乐（轻柔钢琴曲）", "剪映音频"],
               ["7", "导出（1080P/30fps）", "剪映"]],
              [1000, 4500, 3860]),
            h2("5.8 发布检查清单"),
            t(["任务", "内容"],
              [["视频标题", "腰痛就要睡硬板床？骨科医生告诉你真相"],
               ["视频描述", "#脊柱健康 #腰椎间盘突出 #护腰 #健康科普"],
               ["发布时间", "每周三、六 18:00（测试期选周三晚6点）"],
               ["封面图", "医生特写+大字标题腰痛误区"],
               ["互动引导", "发布后1小时内回复评论"]],
              [2500, 6860]),

            h1("六、运营时间建议"),
            h2("6.1 最佳更新时间"),
            t(["平台", "最佳发布时间", "理由"],
              [["抖音", "18:00-20:00", "晚高峰刷手机人群多"],
               ["微信视频号", "12:00-13:00 或 20:00-21:00", "午休和晚间碎片时间"],
               ["小红书", "18:00-21:00", "年轻用户活跃时段"]],
              [2500, 3500, 3360]),
            p("建议固定更新节奏：", { bold: true }),
            bullet("每周三、周六 18:00 更新（形成用户期待）"),
            bullet("或每周六固定更新一期（保证质量更重要）"),
            h2("6.2 单周时间分配（约3-5小时）"),
            t(["任务", "建议时间", "频率"],
              [["选题策划", "30分钟", "每周1次"],
               ["拍摄录制", "1-1.5小时", "每周1次"],
               ["剪辑发布", "1-1.5小时", "每周1次"],
               ["评论区互动", "30分钟", "每天10分钟"]],
              [3500, 2860, 3000]),

            h1("七、风险提示与规避"),
            p("必须避免的坑：", { bold: true }),
            bullet("患者隐私泄露 - 任何病例展示必须完全脱敏，禁止露出患者面部"),
            bullet("过度承诺疗效 - 避免保证治愈、100%成功等绝对化表述"),
            bullet("跨专业建议 - 不在自己专业范围内的健康问题不要随意给建议"),
            bullet("与医院政策冲突 - 提前了解医院对医生自媒体的相关规定"),
            p("建议：", { bold: true }),
            bullet("账号初期低调运营，不要急于公开身份"),
            bullet("可以在个人简介中写「不代表所在医院观点」"),
            bullet("涉及复杂病例时多说「个体差异」「具体情况具体分析」", { spacing: { after: 400 } }),

            h1("八、关键指标与预期"),
            t(["时间节点", "预期目标", "核心指标"],
              [["3个月", "初步建立内容风格", "视频号粉丝500+，小红书粉丝300+"],
               ["6个月", "形成稳定更新节奏", "视频号粉丝2000+，单视频播放量稳定在1000+"],
               ["12个月", "区域影响力初步建立", "全网粉丝1万+，开始有商业合作主动找上门"]],
              [2500, 3500, 3360]),

            h1("九、下一步行动清单"),
            t(["优先级", "任务", "状态"],
              [["高", "确定账号名称（视频号、小红书同步注册）", "待确认"],
               ["高", "采购拍摄设备", "待采购"],
               ["高", "完成第一期视频脚本背稿", "待完成"],
               ["中", "观看同领域TOP账号找感觉", "待开始"],
               ["中", "确定拍摄场景和背景布置", "待确定"],
               ["低", "准备腰椎解剖图谱/模型作为拍摄道具", "待准备"]],
              [1500, 5500, 2360]),

            new Paragraph({
                alignment: AlignmentType.CENTER, spacing: { before: 800 },
                children: [new TextRun({ text: "祝你自媒体之路顺利起步！", font: "Arial", size: 28, bold: true, color: "2E75B6" })]
            })
        ]
    }]
});

Packer.toBuffer(doc).then(buffer => {
    fs.writeFileSync("/workspaces/platform/脊柱外科自媒体规划方案.docx", buffer);
    console.log("Document created successfully!");
});
