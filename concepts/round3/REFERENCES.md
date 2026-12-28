# Round 03 · 参考拆解与动效开源选型

## 1. 三张参考图各学什么

### 图一：形状角色 / 斜眼 Logo

可迁移的不是某几个具体图形，而是背后的系统：

- **一个颜色 + 一个基础形状 = 一个角色**；角色首先在 24–48 px 下成立。
- 五官极简：多数只有两枚倾斜的圆角豆眼，靠眼睛角度、眉眼和形体变化表达情绪。
- 基础形可以延展成圆形、椭圆、软方块、三角、六边形、云朵、水滴、星形、心形、手提袋；同一套眼睛语言把所有形状统一成一个家族。
- 2D 平涂用于 Logo、Tab、空状态；毛绒 / 果冻 / 软糖材质用于开屏、Hero 与庆祝时刻，形成「同一角色的两种渲染等级」。

本轮三个原创品牌都遵守这套规则，但不复制参考中的任何角色：

- **妥妥 TOMO**：橙色不规则软方块 + 两枚奶油色斜豆眼；其他模块用粉、紫、青的形状承担提醒和状态。
- **咕噜 Gulu**：蓝青渐变软水滴 + 奶油色斜眼；身体略不对称，局部高光与太阳色小圆点增加活泼感。
- **噗噗 Puff**：桃粉—奶油黄—薰衣草渐变的毛绒团子 + 深紫斜眼；毛绒边缘由湍流位移与柔焦制作，缩小后仍保持清晰轮廓。

### 图二：扁平插画风 UI

- 插画不是一张独立 Banner，而是界面的第一视觉层：蓝绿渐变天空 / 室内 / 场景占上半屏，白色圆角内容面板从下方覆盖并轻微重叠。
- 插画用干净的矢量色块、少量明暗分面、偏暖的明黄、珊瑚、薄荷与深海军蓝轮廓；信息卡片与场景共享同一组色。
- 界面使用白色或浅蓝容器、圆形图标气泡、胶囊主按钮、渐变描边与柔和长阴影。
- 重点学习 **咕噜 Gulu**：海蓝插画场景 + 白色上拉面板 + 珊瑚吸管 / 明黄太阳 / 扁平玻璃杯；不是照搬人物，而是把零食袋、水杯、金币、植物与品牌角色组成原创日常小岛。

### 图三：现代色块 / 粗字重 / 胶囊控件

- 大面积粉紫、蓝紫或雾白底；卡片用高饱和紫、粉、橙、薄荷做信息分区，黑色粗体压住甜度。
- 字体对比明显：标题粗、字号大、行距紧；辅助信息小而克制。
- 大量圆形 / 胶囊按钮、深色 Active Pill、圆环进度、数字大而清楚。
- 动效应像弹簧玩具：卡片按压轻微挤压、选中项果冻回弹、数字滚动，不是全屏漂浮。
- 重点学习 **妥妥 TOMO** 的色块节奏；**噗噗 Puff** 则把同一节奏柔化成粉彩渐变与毛绒触感。

## 2. GitHub 动效组件选型

Stars 为 2026-12-28 查询值；固定提交为当日默认分支 HEAD。

| 项目 | Stars | License | 固定提交 | 适配判断 | 计划用途 |
| --- | ---: | --- | --- | --- | --- |
| [software-mansion/react-native-reanimated](https://github.com/software-mansion/react-native-reanimated) | 11,176 | MIT | `7aa72b3` | Expo SDK 58 已固定兼容版本 4.7.1，项目已安装 | 主引擎：卡片弹簧入场、共享元素、果冻按压、数字与进度过渡、视差 |
| [lottie-react-native/lottie-react-native](https://github.com/lottie-react-native/lottie-react-native) | 17,231 | Apache-2.0 | `5450bcf` | Expo SDK 58 bundled 版本 `~7.5.0`，Expo Go 带原生模块 | 矢量动效：达标纸屑、空状态、水波加载、Puff 星光轨迹；只使用原创或兼容许可 JSON |
| [Shopify/react-native-skia](https://github.com/Shopify/react-native-skia) | 8,827 | MIT | `28bc9b2` | Expo bundled 版本 `2.14.0`，Expo Go 带原生模块 | Gulu 水杯波浪、渐变流动、轻量片上绘制；若 Gulu 未入选则不引入 |
| [software-mansion/react-native-gesture-handler](https://github.com/software-mansion/react-native-gesture-handler) | 6,820 | MIT | `64dc5f6` | 项目已安装 `~3.3.0` | 滑动吃掉库存、拖动饮水量、Pull-to-refresh、带阻力的卡片手势 |
| [motiondivision/motion](https://github.com/motiondivision/motion) | 37,578 | MIT | `95c12c6` | Web 端 Motion；React Native 生产端不直接使用 | 仅用于设计评审用的 Web 可交互原型、页面转场与 hover 演示 |
| [pmndrs/react-spring](https://github.com/pmndrs/react-spring) | 29,424 | MIT | `40c3ce8` | 支持 RN，但会与 Reanimated 形成两套动画引擎 | 记录为备选，不在正式 App 同时引入 |
| [oblador/react-native-animatable](https://github.com/oblador/react-native-animatable) | 9,916 | MIT | — | 最近更新停在 2023，能力已被 Reanimated 覆盖 | 不采用 |

### 结论

正式 App 采用 **Reanimated 4 + Gesture Handler 3** 作为所有常规交互引擎；需要设计师可直接编辑的矢量时间线动画时引入 **Lottie React Native**；只有选中 **咕噜 Gulu**、确实需要连续水波着色器时才引入 **Skia**。不会为了「用了开源库」同时堆叠多个功能重叠的动画依赖。

## 3. 三套方案的动效配方

### 妥妥 TOMO

- 进入：Bento 卡片按 40 ms 错峰 `FadeInDown.springify()`，Hero 共享元素从 Logo 度量到标题卡。
- 按压：`scale 1 → 0.96 → 1.02 → 1` 的 spring，橙色小团子身体同步 squash。
- 喝水达标：Lottie 播放 700 ms 的几何彩纸与星形纸片；数字 900 → 1800 使用滚动数字。
- 手势：账本分类环可拖动旋转；货架卡片左滑「吃掉一份」，右滑编辑。

### 咕噜 Gulu

- Hero：Skia 画连续水面与反光，杯子内水位 650 ms 缓动；上方金币、太阳、小气泡以不同速度视差漂浮。
- 页面进入：白色 Sheet 从底部 36 px 上滑并轻微过冲，插画留在背后的蓝绿场景保持 1.03 倍缓慢推近。
- 按钮：亮蓝胶囊 hover/press 时阴影收紧；Lottie 波纹从中心扩散。
- 喝水：拖动杯子倾斜，水量变化时波浪真实上浮；达标时 Gulu 小水滴从杯中弹出。

### 噗噗 Puff

- 角色待机：2.8 秒呼吸循环，纵向 0 → -4 px，渐变高光缓慢偏移。
- 按压：Reanimated `withSequence(withSpring(...))` 做挤压拉伸，像捏软糖；松手回弹略过冲。
- 卡片：粉彩渐变随滚动产生 4% 色相 / 位置偏移，避免大面积持续高耗运动。
- 达标：Lottie 星点围成小圈，Puff 从杯中探头；可配合轻触觉。

所有循环动效将尊重系统「减弱动态效果」；核心信息与操作不依赖动画完成。
