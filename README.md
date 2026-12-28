# 妥妥 TOMO · 口袋生活管家

> 把零食库存、手动记账与喝水习惯，装进一个温柔又可爱的离线口袋。

[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2058-2D241F?logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-55C7B8?logo=react&logoColor=white)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-FF8A65?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![License](https://img.shields.io/badge/License-MIT-FFD36E)](#license)

**妥妥**是一款离线优先的 iOS / Android 应用：用饱和色块、粗字重、胶囊控件与原创形状角色组成的治愈系生活 App：橙色软方块妥妥陪你管理零食保质期、手动记账与喝水。界面采用粉紫画布、扁平矢量插画和克制的苹果式留白。

- **Android 安装包**：[GitHub Releases](https://github.com/CHEN2003-CHIP/LinkOne/releases/latest)（`tomo-android-v1.1.0-arm64.apk`，53.56 MB，Android 7.0+ arm64-v8a）
- **Web 离线预览包**：同一 Releases 页的 `tomo-web-v1.1.0.zip`（2.55 MB）
- **产品需求文档**：[docs/PRD.md](docs/PRD.md)
- **设计提示词研究**：[docs/DESIGN_RESEARCH.md](docs/DESIGN_RESEARCH.md)
- **仓库**：[CHEN2003-CHIP/LinkOne](https://github.com/CHEN2003-CHIP/LinkOne)

## 界面预览

| 今日 | 零食货架 | 小账本 | 喝水小站 |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/01-today.png" width="220" alt="今日页" /> | <img src="docs/screenshots/02-shelf.png" width="220" alt="零食货架" /> | <img src="docs/screenshots/03-ledger.png" width="220" alt="账本" /> | <img src="docs/screenshots/04-water.png" width="220" alt="喝水" /> |

更多截图：[支出分类环图与流水](docs/screenshots/03b-ledger-breakdown.png)、[扫码录入](docs/screenshots/06-scanner.png)、[入库表单](docs/screenshots/07-add-food.png)、[达标庆祝](docs/screenshots/08-water-achieved.png)、[设置](docs/screenshots/05-settings.png)。

## 功能

### 零食与食物库存

- 两层粉紫画布上的深色展示货架，按到期紧急程度展示原创扁平矢量食物插画；不止传统零食，还覆盖牛奶、酸奶、面包、水果、鸡蛋、速食、坚果、饮料等 10 类食物。
- 内置 24 个自绘矢量图标、16 个常吃快捷预设；支持名称、图标、分类、数量、单位、购买日、到期日、存放位置、价格与备注。
- 新鲜 / 快到期 / 已过期 / 已吃完四种状态；货架和清单两种视图，支持搜索、状态筛选与类别筛选。
- 商品详情可快捷「吃掉 1 份」、编辑、删除、归零后归档，也可把吃完的食物重新放回货架。
- **真实相机扫码**（iOS / Android）：扫描 EAN / UPC / Code 128 / QR；随包内置 7 个离线示例条码，命中后自动填表。未命中的条码会保留编码并要求手动补全，补全结果会记在本机供下次直接识别。Web 预览提供可点击的示例条码。
- **到期本地提醒**：默认覆盖提前 7 / 3 / 1 天与到期当天 09:00，可调最多提前 1–30 天；库存、数量、到期日和提醒设置变化时自动重建系统通知计划。

### 手动记账

- 只支持手动录入；支出 / 收入、金额（以「分」为整数保存）、分类、账户、日期与备注。
- 月度支出、收入、结余和环比文案；按日平滑面积趋势曲线，可点按或拖动查看每日金额。
- 分类支出环图、占比图例与展开全部类别；点击分类即可筛选流水。
- 账单按日期分组、显示每日小计；可搜索、按收支筛选，支持编辑与二次确认删除。

### 喝水记录与提醒

- Skia 实时水面 + 加速度计：倾斜或轻晃手机，杯中水面会产生惯性、波浪与坡度；达到目标时叠加 Lottie 彩纸动效。
- 快捷 200 / 300 / 500 ml 与 1–2000 ml 自定义记录；可撤销最近一杯或删除任意记录。
- 最近 7 天达标柱图、连续达标天数；今天尚未结束不会提前打断连续记录。
- 达标时出现庆祝吉祥物与动画反馈。
- 目标 800–5000 ml 可调，并可按体重 × 30 ml 估算；提醒可设起止时间和 1 / 2 / 3 小时间隔。

### 今日与设置

- 今日聚合临期预警、今日支出、饮水进度与货架小报，三个快捷动作直达常用操作。
- 全部数据只保存在设备本机（AsyncStorage）；没有账号、广告、埋点或上传逻辑。
- 首次启动载入一组可直接清空或重置的示例内容，方便立即体验图表与完整货架。

## 技术栈

- **Expo SDK 58 / React Native 0.88 / React 19 / TypeScript strict**
- **Expo Router**：`src/app/` 文件路由，自定义浮动底部标签栏 + 设置页。
- **AsyncStorage**：带 schema 版本的本地持久化与损坏数据安全回退。
- **Expo Camera**：原生条码扫描；Web 使用交互式预览。
- **Expo Notifications**：一次性到期日期通知与每日喝水通知；Android 独立通知渠道。
- **React Native SVG**：原创扁平食物插画、形状角色、趋势曲线与环图。
- **React Native Skia + Reanimated 4 + Lottie + Expo Sensors**：倾杯晃动水面、弹簧反馈、共享元件与达标庆祝。
- **Expo Haptics / Linear Gradient / Splash Screen / System UI**：反馈、视觉与原生启动体验。
- **Vitest + Playwright Core**：业务纯函数单测与真实浏览器端到端验证。

## 本地运行

要求 Node.js 20+（开发时使用 Node 24）、npm，以及 iOS / Android 对应原生工具链。

```bash
npm ci
npm run web        # 浏览器预览，默认 http://localhost:8081
npm run android    # 已连接 Android 设备或模拟器时直接运行
npm run ios        # macOS + Xcode 环境
```

生产检查：

```bash
npm run typecheck
npm run lint
npm test
npm run export:web
```

端到端测试与截图脚本需要先启动静态预览服务：

```bash
npx expo export --platform web --output-dir dist
python -m http.server 4173 --directory dist
node scripts/e2e.mjs              # 13 组真实交互断言
node scripts/capture-preview.mjs  # 重新生成 docs/screenshots
```

脚本默认使用 Windows 已安装的 Microsoft Edge；其他系统请把 `scripts/*.mjs` 中的 `executablePath` 改成 Chromium / Edge 路径，或改成 Playwright 内置浏览器。

## 原生构建

仓库采用 Expo Continuous Native Generation，不提交 `android/` 与 `ios/` 生成目录。根目录 `app.json` 是原生配置唯一来源。

### Android

```bash
npx expo prebuild --platform android --no-install
cd android
./gradlew :app:assembleRelease
```

需要标准 OpenJDK 17（Oracle JDK / Microsoft OpenJDK 等）、Android SDK 37.0、Build Tools 37.0.0、NDK 27.1.12297006、CMake 3.31.6。Windows 本地构建时，在生成的 ndroid/gradle.properties 末尾加入 ndroid.cmakeVersion=3.31.6，并把项目与 
ode_modules 放在较短的全英文路径（如 C:\\xm），以避开旧版 Ninja 的对象路径长度限制；GraalVM 的 jlink 可能与 Android Gradle Plugin 不兼容，建议使用标准 JDK。当前 GitHub Release 中的 APK 使用本地 release 签名配置生成，适合直接安装体验；上架 Google Play 前请在 EAS 或本地配置自己的长期 release keystore。

### iOS

iOS 原生工程必须在 macOS + Xcode 上编译签名。推荐使用 Expo Build 云构建：

```bash
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios
```

`eas.json` 已包含 development / preview / production 配置。相机、通知与启动图配置已写入 `app.json` 并由 config plugin 自动生成。

> Windows 提示：若项目路径包含中文或其他非 ASCII 字符，Expo SDK 58 的预构建 glob 可能无法正确定位生成的 `MainApplication.kt`。请把仓库克隆或复制到纯英文路径后再运行原生 prebuild / Gradle；Web 开发与 TypeScript 不受影响。

## 目录结构

```text
src/
  app/                  Expo Router 页面
    (tabs)/             index 今日 · shelf 货架 · ledger 账本 · water 喝水
    settings.tsx        昵称、提醒、目标、体重估算、数据管理
    _layout.tsx         离线状态、通知调度、全局 Toast
  components/           原创图标、吉祥物、表单、扫码、图表、通用 UI
  data/                 食物 / 分类 / 条码目录与首次启动示例
  domain/               纯业务逻辑：日期、库存到期、金额统计、饮水与连续天数
  services/             本地通知权限、渠道、计划重建
  store/                AsyncStorage 状态层与所有写操作
  theme.ts              色彩、圆角、阴影、字体令牌
assets/                 图标与启动图 SVG 源 / PNG 产物
 docs/                   PRD、设计研究、真实界面截图
 tests/                  Vitest 单元测试
 scripts/               截图、图标生成、Playwright 端到端验证
```

## 验证记录

- `tsc --noEmit`：通过（strict）。
- `expo lint`：通过（0 error / 0 warning）。
- `vitest run`：3 个测试文件、21 项纯逻辑测试全部通过。
- Playwright 端到端：13 组流程通过，0 个页面错误 / 控制台错误；覆盖库存新增、吃完归档、已知 / 未知扫码、账单增改删、饮水快捷 / 自定义 / 撤销 / 删除 / 达标、刷新持久化、设置目标与提醒。
- `expo export --platform web`：生产构建通过。
- Android `:app:assembleRelease`：`BUILD SUCCESSFUL`，arm64-v8a APK 56,162,823 字节；`aapt` 校验应用名「妥妥」、包名 `com.xiaoman.pocket`、versionCode 2、versionName 1.1.0、minSdk 24、targetSdk 36；APK Signature Scheme v2 与 zipalign 校验通过。
- APK SHA-256：`77774A9471B22CBEDF9003306C2302C103608612153C45E9EA2A34890E704F6E`。

### 当前边界

- 扫码识别的是预包装商品条码，不直接 OCR 任意保质期喷码；到期日始终由用户确认。
- 通知是系统本地调度，不依赖服务器。首次启用需要授权；Web 预览只保存提醒偏好，不发送系统通知。
- iOS 共用同一 Expo / React Native 源码与配置，但 Windows 无法生成签名 IPA；仓库已提供 EAS 配置用于 macOS 或云端构建。
- 示例账单、库存与饮水是首次启动的演示内容，可在「设置 → 数据与隐私」彻底清空。

## 设计研究

界面规则提炼自两个 MIT 开源仓库：`mustafakendiguzel/claude-code-ui-agents` 的移动设计哲学提示词，以及 `AnxForever/stylekit` 的 Apple Style / Kawaii Minimal / Claymorphism 令牌。具体固定版本、应用方式与原创资产说明见 [docs/DESIGN_RESEARCH.md](docs/DESIGN_RESEARCH.md)。

## License

[MIT](LICENSE) © 2026 CHEN2003-CHIP







