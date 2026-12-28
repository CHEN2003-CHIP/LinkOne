# 设计提示词研究与落地说明

> **v1.1 最终落地更新**：正式 App 已采用 Round 03 的 **妥妥 TOMO** 方向。最终视觉以 `concepts/round3/` 的参考拆解、Logo 规则与动效选型为准；下文保留 Round 01 的设计研究作为迭代记录。最终核心：粉紫画布 `#DDDCFF`、墨黑粗字重 `#17171C`、橙色软方块角色 `#FF7A2F`、粉色 `#FF62A5`、薄荷 `#26CFC1`、奶油黄 `#FFD65C`、紫色曲线 `#8D7BFF`；食物图标改为无拟人表情的扁平矢量，喝水页使用 Skia + Accelerometer + Reanimated + Lottie。

小满的界面不是套用现成模板，而是从两个高质量开源提示词 / 设计规范仓库中提炼规则，再针对「记账 × 零食库存 × 喝水」重新组合。

## 参考来源

1. **mustafakendiguzel/claude-code-ui-agents** — `prompts/ui-design/mobile-design-philosophy.md`，MIT License。
   - 仓库：https://github.com/mustafakendiguzel/claude-code-ui-agents
   - 固定版本：`e224ca06d45fcbfdb05c581cc2257967a891ea79`
   - 核心提示：从 Purpose、Hierarchy、Context、Accessibility、Performance 五个维度检查每个元素；触控目标 iOS ≥44 pt / Android ≥48 dp；底部标签不超过 5 个；优先底部面板；每次操作提供明确反馈；正文至少 16 px 的移动端可读性；动画只改变 transform / opacity。

2. **AnxForever/stylekit** — 视觉风格令牌库，MIT License。
   - 仓库：https://github.com/AnxForever/stylekit/tree/dev
   - 固定版本：`4d210e7724952dc55af62c2fab5b5a66e66841e8`
   - 参考风格：`apple-style`、`kawaii-minimal`、`claymorphism`。
   - Apple Style 的克制：充足留白、清晰层级、细腻阴影、系统字体、圆角与低干扰配色。
   - Kawaii Minimal 的温柔：暖白底、低饱和粉彩、大圆角、弹跳 / 果冻式按压反馈、信息优先于装饰。
   - Claymorphism 的触感：柔软内高光、厚实圆角、像捏一下会回弹的控件。该风格仅少量用于图标底托和主按钮，避免整屏过度拟物。

## 最终视觉方向：Warm Cupertino × Collectible Sticker

把 Apple 式排版与卡通收藏贴纸放在同一个系统里：

- **骨架是克制的**：四个底部入口、统一 8 pt 间距、暖象牙白画布、可可色文字、24–32 px 大圆角、低透明度阴影。
- **内容是可爱的**：24 个原创矢量食物贴纸与吉祥物「满满」全部由本项目自绘，统一深棕描边、豆豆眼、腮红和高光，不依赖平台 Emoji，因此在 iOS / Android / Web 上保持一致。
- **反馈是柔软的**：卡片按下缩放 0.975，吉祥物缓慢上下漂浮，水杯水位用 720 ms 缓动上升，达标时出现庆祝吉祥物与轻触觉反馈。
- **信息不卖萌**：金额、日期、库存数量、到期状态保持高对比；状态同时使用颜色、文字和小图标，不只靠颜色表达。
- **触控为拇指设计**：主要新增按钮位于右下或页面底部，快捷喝水卡片足够大，表单用底部抽屉，重要操作有二次确认。

## 色彩与字体令牌

| 角色 | 色值 | 用途 |
| --- | --- | --- |
| 暖象牙白 | `#FFF8EF` | 页面主背景 |
| 可可墨色 | `#2D241F` | 标题与正文主色 |
| 蜜桃橙 | `#FF8A65` | 主动作、账本曲线、到期提醒 |
| 薄荷青 | `#55C7B8` | 饮水进度、收入、成功状态 |
| 奶油黄 | `#FFD36E` | 零食货架、温暖提示 |
| 莓果粉 | `#F58FA8` | 甜品、备注、卡通点缀 |

中文字体采用系统圆润无衬线回退（iOS PingFang SC / Android sans-serif），数字与金额开启等宽数字特性；字重层级控制在 400 / 600–700 / 800 三档。

## 从提示词到实现

| 提示词原则 | 小满里的实现 |
| --- | --- |
| Purpose：每个元素必须有存在理由 | 首页只聚合今日支出、今日饮水与临期预警；装饰性圆点不承载业务信息 |
| Hierarchy：一眼看懂主任务 | 货架页首屏直接是商品柜；账本页把结余和趋势置顶；喝水页把水位与大数字放在同一视觉中心 |
| Touch：44 pt 以上目标 | 所有 Pressable 按钮最小高度 38–54，图标按钮 44×44，主要表单操作固定在底部 |
| Feedback：100 ms 内有回应 | Pressable 即时缩放、Toast 确认、金额与图表即时更新、成功轻触觉 |
| Progressive disclosure | 过期、数量价格和条码放进商品详情抽屉；分类明细在环形图卡片中按需展开 |
| Accessibility | 图标按钮与食物货位提供中文 `accessibilityLabel`，状态包含文字；正文对比度满足 AA |
| Performance | 食物图标为纯矢量；图表用 SVG Path；吉祥物与水杯动画使用 Animated，列表状态切换不做重型模糊 |
| Offline first | 所有核心数据本地持久化，通知由系统本地调度，Web 仅模拟扫码流程 |

## 原创资产

- `src/components/SnackIcon.tsx`：24 个可复用食物贴纸组件。
- `src/components/Mascot.tsx`：吉祥物「满满」的 5 种情绪（hello / snack / drink / celebrate / sleepy）与漂浮包装。
- `assets/icon-source.svg` 等：由项目 SVG 源文件栅格化生成的应用图标、Android 自适应前景、Android 单色主题图标、启动图与 favicon。

