# Round 02 · GitHub 插画 UI 提示词研究

本轮目标从「卡通贴纸」转向 **插画感 × 苹果式留白**。检索 GitHub 后，筛选出以下高星且内容可核验的提示词 / 设计规则来源；只吸收方法与约束，不复制其中的第三方图片、Logo 或页面资产。

| 来源 | Stars | 固定提交 | 我们提取的规则 |
| --- | ---: | --- | --- |
| [TonnyWong1052/UI-Prompt](https://github.com/TonnyWong1052/UI-Prompt) | 420 | `306f90c` | 109 组 UI 风格配方。重点阅读 `minimalism`、`handDrawnSketch`、`paperCutout`、`organic-flow`、`softUI`：先锁定风格名，再写硬约束、颜色、字体、圆角与组件配方，避免一句「做得插画一点」导致风格漂移。 |
| [DexZane/awesome-web-prompts](https://github.com/DexZane/awesome-web-prompts) | 404 · MIT | `d928f49` | 阅读 `shelf-hero`、`moo-moo-oat-milk`、`cozy-paws`、`stillmind` 等提示词。可迁移的是「让一个物件成为页面主角」「暖纸底与叙事性静物」「插画世界与排版克制之间的张力」。原仓库多为桌面端精确复刻，本项目只借用视觉方法。 |
| [originaleric/dig-ui-skill](https://github.com/originaleric/dig-ui-skill) | 211 · Apache-2.0 | `0973fd0` | prompt-as-code 设计系统：把 `concept-minimal`、`paper-infographic`、`cozy-arcade` 等风格拆成可执行 token 与 block，而不是堆装饰。用于本轮每套方案的色板、网格、图形母题与禁区。 |
| [AnxForever/stylekit](https://github.com/AnxForever/stylekit) | 1,079 · MIT | `4d210e7` | 继续保留 `apple-style` 的克制留白、细腻阴影与清晰层级；减少上一版大量使用的 `kawaii-minimal` 粉彩弹跳与 Claymorphism 软糖感，只留下温度。 |
| [YouMind-OpenLab/awesome-gpt-image-2](https://github.com/YouMind-OpenLab/awesome-gpt-image-2) | 10,427 | `70ecdec` | 万级图像提示词库的「插画 / App 网页设计 / 极简」分类。借鉴其插画提示词结构：画种与媒介 → 配色 → 构图 → 光线 → 材质 → 明确不想要的效果。该库主要面向位图生成，因此只用于插画语言研究，不直接决定移动端信息架构。 |

## 从提示词到本轮设计

上一版的问题不是「不够可爱」，而是可爱占据了信息层级：粗描边、表情脸、高饱和暖色、厚阴影和大面积软糖圆角一起出现，视觉噪音过高。

本轮把视觉拆成两层：

1. **界面骨架是 Apple 式的**：系统无衬线正文、清晰数字层级、很少的阴影、1 px 发丝线和大量留白。只有品牌字标 / 情绪标题使用衬线，作为编辑感对比。
2. **插画是编辑出版式的**：静物、窗景、海岸、剪纸四种不同画种；画面里不出现大眼睛、腮红、拟人表情和 Emoji。

四套方向实际使用的提示词配方：

- **A 一勺 Spoonful**：`quiet editorial still life / uncoated warm paper / two-ink risograph illustration / terracotta + olive + honey / Georgia italic + humanist sans / Apple-like negative space / no mascot, no thick outlines`
- **B 慢慢 mellow**：`airy botanical illustration / morning window light / mist white + eucalyptus sage + butter accent / soft geometric paper-cut / rounded humanist typography / calm Apple spacing / no glossy 3D, no candy gradient`
- **C 小岛 Islet**：`quiet coastal editorial illustration / sea-glass + deep navy + apricot / soft sun and wave geometry / crisp white cards / warm serif display / serene vacation mood / no nautical clip-art`
- **D 小籽 PIP**：`Swiss modernist UI / cut-paper screen-print still life / off-white, ink black, vermilion, forest green, mustard / bold grotesk + hard grid / tiny decisive accent shapes / witty seed metaphor / no rounded cartoon mascot`

## Logo 探索方式

Logo 采用 imagegen skill 中 `logo-brand` 的约束思路：先定义「单一隐喻、一个主形、两到三种颜色、必须能在 32 px 下成立、不要文字以外的装饰」。

本轮会话没有启用内置位图生成工具，环境中也没有 `OPENAI_API_KEY`，因此没有切换到需要额外授权的 CLI fallback；四个 Logo 均以可无限放大的原创 SVG 矢量路径制作，并直接放进真实界面验证缩小后的识别度。这个方式对 Logo 比生成式位图更合适，后续选中后可以直接产出 SVG 母版、单色版、App Icon 与启动图。
