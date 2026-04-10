# Spine Doctor Self-Media Launch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在 14 天内完成脊柱外科医生自媒体账号冷启动所需的账号包装、首周内容发布、评论区承接和复盘机制。

**Architecture:** 先完成账号基础包装，再批量产出首周可直接发布的内容素材，随后补齐评论区承接和数据复盘工具。执行顺序按“账号门面 -> 内容上线 -> 用户承接 -> 复盘优化”推进，避免先发内容后补体系。

**Tech Stack:** 视频号、小红书、抖音、微信公众号、Markdown 文档、Excel/表格台账、手机拍摄+剪映基础剪辑

---

## 📂 File structure

### Existing files to reference

- `docs/superpowers/specs/2026-04-07-spine-doctor-self-media-design.md` - 已确认的账号定位与策略源文档

### Files to create during execution

- `docs/superpowers/assets/spine-doctor/account-profile.md` - 账号名称、简介、置顶内容、主页包装文案
- `docs/superpowers/assets/spine-doctor/week-1-publishing-calendar.md` - 前 7 天发布计划与每天发布动作
- `docs/superpowers/assets/spine-doctor/scripts/day-1-to-day-7-video-scripts.md` - 首周 7 条短视频逐条口播稿
- `docs/superpowers/assets/spine-doctor/comment-reply-playbook.md` - 评论区回复模板与私信边界话术
- `docs/superpowers/assets/spine-doctor/content-capture-checklist.md` - 拍摄与剪辑检查清单
- `docs/superpowers/assets/spine-doctor/month-1-metrics-tracker.md` - 月度复盘指标模板与记录说明

### Directory responsibilities

- `docs/superpowers/assets/spine-doctor/` - 账号执行资产总目录
- `docs/superpowers/assets/spine-doctor/scripts/` - 视频脚本专用目录，避免和运营文档混放

---

## 📋 Plan overview

```mermaid
flowchart LR
    accTitle: 自媒体执行计划路径
    accDescr: 展示脊柱外科医生自媒体冷启动计划从账号包装到内容发布和复盘的执行顺序。

    profile["账号包装"] --> scripts["脚本与排期"]
    scripts --> publish["首周发布"]
    publish --> engage["评论承接"]
    engage --> review["数据复盘"]

    classDef primary fill:#dbeafe,stroke:#2563eb,stroke-width:2px,color:#1e3a5f

    class profile,scripts,publish,engage,review primary
```

### Task 1: Build account profile assets

**Files:**
- Create: `docs/superpowers/assets/spine-doctor/account-profile.md`
- Reference: `docs/superpowers/specs/2026-04-07-spine-doctor-self-media-design.md`

- [ ] **Step 1: Create the asset directory**

Run: `mkdir -p docs/superpowers/assets/spine-doctor docs/superpowers/assets/spine-doctor/scripts`
Expected: command exits without error and both directories exist

- [ ] **Step 2: Draft the account name options**

Write this section into `docs/superpowers/assets/spine-doctor/account-profile.md`:

```markdown
## 账号名称候选

### 稳妥专业型
- 李医生讲脊柱
- 脊柱外科李医生
- 李医生说腰腿痛

### 带地区识别型
- 北京脊柱李医生
- 上海李医生讲脊柱

### 选择原则
- 一眼看出医生身份
- 一眼看出专注领域
- 避免娱乐化昵称
```

- [ ] **Step 3: Draft the profile bio and homepage copy**

Append this section into `docs/superpowers/assets/spine-doctor/account-profile.md`:

```markdown
## 简介文案

### 标准版
三甲医院脊柱外科主治医生，专注颈椎病、腰椎间盘突出、椎管狭窄等脊柱问题，讲清检查、治疗、手术和术后恢复。

### 口语版
脊柱外科医生，把腰腿痛、颈椎病、手术康复讲明白，帮你少走弯路，少被误导。

## 主页置顶 3 条

1. 我是谁，能帮你解决什么问题
2. 腰椎间盘突出到底要不要手术
3. 出现哪些症状一定要尽快就医
```

- [ ] **Step 4: Add the doctor persona summary**

Append this section into `docs/superpowers/assets/spine-doctor/account-profile.md`:

```markdown
## 医生人设关键词

- 亲和讲解
- 专业判断
- 陪伴决策
- 不吓人，但不回避风险

## 镜头风格要求

- 正面半身构图
- 背景干净，优先诊室或书柜
- 语速比门诊稍慢
- 不讲空话，开头直接进问题
```

- [ ] **Step 5: Review the file for consistency**

Check that the document includes `账号名称候选`、`简介文案`、`主页置顶 3 条`、`医生人设关键词` 四个小节。
Expected: all four sections are present and wording matches the spec.

### Task 2: Create the first-week publishing calendar

**Files:**
- Create: `docs/superpowers/assets/spine-doctor/week-1-publishing-calendar.md`
- Reference: `docs/superpowers/specs/2026-04-07-spine-doctor-self-media-design.md`

- [ ] **Step 1: Write the week structure header**

Create `docs/superpowers/assets/spine-doctor/week-1-publishing-calendar.md` with this opening:

```markdown
# 首周发布计划

## 发布规则

- 每周 4 更，周一、周三、周五、周日发主内容
- 其余 3 天做评论互动、选题整理和素材补录
- 每条视频控制在 40 到 90 秒
- 每条视频只讲一个问题
```

- [ ] **Step 2: Add the day-by-day calendar**

Append this table into `docs/superpowers/assets/spine-doctor/week-1-publishing-calendar.md`:

```markdown
## 7 天动作表

| Day | 主题 | 动作 | 目标 |
| --- | --- | --- | --- |
| Day 1 | 账号亮相 | 发布自我介绍置顶视频 | 建立身份信任 |
| Day 2 | 评论整理 | 收集评论高频问题 10 条 | 建立选题池 |
| Day 3 | 腰突手术判断 | 发布腰突要不要手术 | 打爆核心搜索题 |
| Day 4 | 素材补录 | 补录 MRI、就医判断相关素材 | 准备第二批内容 |
| Day 5 | 误区辟谣 | 发布按摩能不能按回去 | 提升传播性 |
| Day 6 | 评论承接 | 回复评论并整理私信边界话术 | 稳定承接咨询 |
| Day 7 | 康复陪伴 | 发布术后多久下床 | 建立长期陪伴标签 |
```

- [ ] **Step 3: Add posting times and execution notes**

Append this section:

```markdown
## 发布时间建议

- 工作日：19:30 到 21:30
- 周末：10:00 到 11:30 或 19:30 到 21:30

## 执行说明

- 发布前 30 分钟检查标题、封面、字幕
- 发布后 1 小时内优先回复前 10 条评论
- 当天把新评论里的问题补进选题库
```

- [ ] **Step 4: Verify the calendar is complete**

Check that the file contains one header section, one 7-day table, and one posting-time section.
Expected: the file reads as a standalone首周执行表。

### Task 3: Write the first 7 video scripts

**Files:**
- Create: `docs/superpowers/assets/spine-doctor/scripts/day-1-to-day-7-video-scripts.md`
- Reference: `docs/superpowers/specs/2026-04-07-spine-doctor-self-media-design.md`

- [ ] **Step 1: Add the script template header**

Create the file with this opening:

```markdown
# 首周 7 条视频脚本

## 共用结构

- 开头 3 秒直接抛问题
- 第一段先说结论
- 第二段解释误区
- 第三段给出医生判断点
- 最后一句帮助患者记忆
```

- [ ] **Step 2: Write Day 1 self-introduction script**

Append this script:

```markdown
## Day 1 - 我是谁，能帮你解决什么问题

大家好，我是一名脊柱外科主治医生。

这个账号主要讲三类问题：第一，颈椎和腰椎这些常见脊柱问题到底怎么判断；第二，什么情况该保守治疗，什么情况需要考虑手术；第三，做完手术以后怎么恢复，怎么尽量少走弯路。

如果你平时被腰腿痛、手麻、走路不稳这些问题困扰，又不知道该不该拖、该不该查、该不该看专科，这个账号我会尽量用大家都能听懂的话讲清楚。
```

- [ ] **Step 3: Write Day 3 and Day 5 core scripts**

Append these two scripts:

```markdown
## Day 3 - 腰椎间盘突出，是不是都不用手术

很多人问我，腰椎间盘突出是不是都不用手术？

先说结论，不是。

大部分腰椎间盘突出确实可以先保守治疗，但这不等于所有人都能一直拖着不管。

作为脊柱外科医生，我更关注三个判断点：疼痛是不是持续加重，腿麻腿痛有没有影响走路，有没有出现肌力下降甚至大小便异常。

记住一句话，腰突不是看片子决定要不要手术，而是看症状和功能受影响的程度。

## Day 5 - 按摩能不能把突出的椎间盘按回去

按摩能不能把突出的椎间盘按回去？

先说结论，不能。

很多人以为按得越重越有效，但椎间盘突出不是一个可以靠外力按回原位的包块。

如果在神经已经受压、症状明显的时候还频繁用力推拿，反而可能让症状加重。

记住一句话，腰腿痛最怕的是乱治，不是没治。
```

- [ ] **Step 4: Write the remaining Day 2, Day 4, Day 6, and Day 7 scripts**

Append these scripts:

```markdown
## Day 2 - 腰腿痛出现哪些信号，一定要尽快看医生

如果腰腿痛已经影响走路、晚上痛醒，或者出现腿越来越麻、越来越没劲，这时候就别再只想着忍一忍了。

再往前一步，如果已经有脚抬不起来、踩地发飘，甚至大小便异常，这类情况一定要尽快到医院做系统评估。

## Day 4 - 什么情况下需要做 MRI

不是所有腰痛都要马上做 MRI。

但如果已经出现反复发作、放射到腿、麻木无力，或者保守治疗一段时间还不缓解，这时候 MRI 的价值就很高，因为它能更清楚地看到神经和椎间盘情况。

## Day 6 - 什么样的患者，真正需要考虑手术

需不需要手术，最重要的不只是片子，而是症状和功能。

如果疼痛长期控制不住、走路受影响、神经受压明显，或者已经出现无力进行性加重，这类患者就需要认真评估手术方案。

## Day 7 - 脊柱手术后多久可以下床

很多患者最关心的是，手术后多久可以下床。

答案不是越晚越好，也不是越早越好，而是要根据术式、固定情况和医生评估来定。

多数情况下，在医生指导下尽早安全活动，反而更有利于恢复。
```

- [ ] **Step 5: Verify script tone and structure**

Check that all seven scripts keep the same风格：患者能听懂、没有过度承诺、每条只讲一个主题。
Expected: the script file can be used directly for录制。

### Task 4: Build the comment reply playbook

**Files:**
- Create: `docs/superpowers/assets/spine-doctor/comment-reply-playbook.md`

- [ ] **Step 1: Write the operating principle**

Create the file with this opening:

```markdown
# 评论区回复手册

## 原则

- 先共情，再判断边界
- 不在线上替代正式诊疗
- 不根据单张片子下结论
- 不做夸张承诺
```

- [ ] **Step 2: Add reusable public reply templates**

Append this section:

```markdown
## 公域回复模板

### 模板 1
先别只看片子，要结合症状和功能一起判断。

### 模板 2
如果症状在进行性加重，建议尽快到脊柱专科做系统评估。

### 模板 3
这个问题很多人都会遇到，我后面会单独讲一期。

### 模板 4
线上没法替代正式面诊，但你可以先重点观察有没有麻木、无力、走路受影响这些信号。
```

- [ ] **Step 3: Add private-message boundary templates**

Append this section:

```markdown
## 私信边界话术

### 不直接看片下诊断
感谢信任，但线上很难仅凭一张片子做准确判断，建议结合症状、查体和完整影像做规范评估。

### 不承诺治疗效果
每个人病情和基础条件不一样，具体效果需要在系统评估后再判断。

### 引导线下就医
如果已经出现进行性无力、明显走路受限或大小便异常，请尽快线下就医，不建议继续拖延。
```

- [ ] **Step 4: Add escalation rules**

Append this checklist:

```markdown
## 高风险留言升级规则

- 提到大小便异常：直接建议尽快线下就医
- 提到双下肢无力加重：直接建议尽快线下就医
- 提到发热、外伤、肿瘤史：建议不要按普通腰痛处理
- 提到术后突发恶化：建议第一时间联系原手术团队或急诊评估
```

- [ ] **Step 5: Review for compliance and clarity**

Check that every reply template keeps a明确边界，不出现“包治”“一定没事”“线上帮你判断手术方案”这类表达。
Expected: playbook is safe for日常运营。

### Task 5: Create the shooting and editing checklist

**Files:**
- Create: `docs/superpowers/assets/spine-doctor/content-capture-checklist.md`

- [ ] **Step 1: Draft the pre-shoot checklist**

Create the file with this section:

```markdown
# 拍摄与剪辑检查清单

## 拍摄前

- 手机电量高于 50%
- 镜头擦干净
- 收音环境安静
- 背景干净，没有无关人物入镜
- 当天脚本打印或打开在提词器
```

- [ ] **Step 2: Add the shooting checklist**

Append this section:

```markdown
## 拍摄中

- 正面半身构图
- 眼神看镜头
- 第一遍正常讲，第二遍更口语一点
- 每条至少录 2 个版本
- 出现专业术语时立刻换成患者能听懂的话
```

- [ ] **Step 3: Add the edit-and-publish checklist**

Append this section:

```markdown
## 剪辑与发布前

- 字幕无错别字
- 封面标题是患者提问句式
- 开头 3 秒没有废话
- 整体时长在 40 到 90 秒
- 结尾没有过度营销表达
```

- [ ] **Step 4: Validate usability**

Check that the checklist can be printed on one screen or one page.
Expected: no section exceeds five bullets and the file is easy to glance through before拍摄。

### Task 6: Create the month-1 metrics tracker

**Files:**
- Create: `docs/superpowers/assets/spine-doctor/month-1-metrics-tracker.md`

- [ ] **Step 1: Write the tracking purpose**

Create the file with this opening:

```markdown
# 第 1 月数据复盘模板

## 目标

不是单纯看播放量，而是判断哪些选题最能带来收藏、评论、私信和高意向咨询。
```

- [ ] **Step 2: Add the metrics table**

Append this table:

```markdown
## 每条内容记录表

| 日期 | 平台 | 题目 | 播放 | 完播 | 点赞 | 收藏 | 转发 | 评论 | 私信 | 线下咨询线索 | 备注 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-04-07 | 视频号 | 腰椎间盘突出是不是都不用手术 |  |  |  |  |  |  |  |  |  |
```

- [ ] **Step 3: Add the weekly review questions**

Append this section:

```markdown
## 每周复盘 5 问

1. 哪 3 个题目的收藏率最高
2. 哪 3 个题目带来了最多真实问题
3. 哪种开头最容易留住用户
4. 哪类内容最容易吸引高意向患者
5. 下周应该删掉哪些低反馈选题
```

- [ ] **Step 4: Add decision rules for next month**

Append this section:

```markdown
## 调整规则

- 收藏率高的选题，延展成系列
- 评论问题多的选题，优先做第二条
- 低完播低互动内容，不重复同类表达
- 咨询质量高的内容，保留同类结构
```

- [ ] **Step 5: Review the tracker for completeness**

Check that the file covers记录、复盘、下月调整三部分。
Expected: one file is enough for首月人工复盘。

### Task 7: Final execution review

**Files:**
- Review: `docs/superpowers/assets/spine-doctor/account-profile.md`
- Review: `docs/superpowers/assets/spine-doctor/week-1-publishing-calendar.md`
- Review: `docs/superpowers/assets/spine-doctor/scripts/day-1-to-day-7-video-scripts.md`
- Review: `docs/superpowers/assets/spine-doctor/comment-reply-playbook.md`
- Review: `docs/superpowers/assets/spine-doctor/content-capture-checklist.md`
- Review: `docs/superpowers/assets/spine-doctor/month-1-metrics-tracker.md`

- [ ] **Step 1: Check spec coverage**

Confirm the execution assets cover账号定位、首周内容、评论承接、复盘机制四大模块.
Expected: every key section from the design spec maps to at least one execution file.

- [ ] **Step 2: Check naming consistency**

Confirm all files use the same account framing: `脊柱外科医生` + `全周期陪伴` + `患者科普表达`.
Expected: no file drifts into纯学术号 or 娱乐化表达。

- [ ] **Step 3: Check publishing readiness**

Confirm there is at least:

```text
1 份账号包装文案
1 份首周发布表
7 条直接可录脚本
1 份评论回复手册
1 份拍摄检查表
1 份首月复盘模板
```

Expected: the doctor can start filming immediately after this review.

- [ ] **Step 4: Record execution status**

At the bottom of `docs/superpowers/assets/spine-doctor/week-1-publishing-calendar.md`, add this block after all assets are complete:

```markdown
## 执行状态

- [ ] 账号名称已确定
- [ ] 主页简介已上线
- [ ] 首周 4 条主视频已录制
- [ ] 评论区回复模板已启用
- [ ] 首周数据已开始记录
```

Expected: the publishing calendar becomes the live execution checklist.

---

## Self-review

- **Spec coverage:** 设计稿中的定位、人设、内容支柱、首周节奏、口播方法、风险边界和成功标准均已映射到执行资产。
- **Placeholder scan:** 计划中没有 `TODO`、`TBD`、`后续补充` 这类空泛占位词。
- **Type consistency:** 全文统一使用“脊柱外科医生”“全周期陪伴”“患者科普表达”三条主线，没有混入其他账号路线。

## Notes

- 当前工作区不是 git 仓库，因此本计划不包含实际 commit 步骤；如果后续迁移到 git 仓库，可按任务完成后逐文件提交。
