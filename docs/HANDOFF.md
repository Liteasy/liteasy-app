# Liteasy 新人交接与上手指南

> 给第一次参与 Liteasy 的开发者（包括新加入的同学）。读完这份文档并按命令跑一遍，你应该能知道：这个仓库在干嘛、代码怎么组织、本地怎么跑起来、怎么和服务器对接、怎么提 PR、怎么发版，以及遇到问题找谁。

- 最后更新：2027-01-02
- 唯一主仓库：<https://github.com/Liteasy/liteasy-app>
- 旧仓库 `Hash012/Liteasy` 只是历史来源，**不要在那里开新分支或新 PR**。
- 更细的架构/开发/测试/发布规则分别见 [`ARCHITECTURE.md`](ARCHITECTURE.md)、[`DEVELOPMENT.md`](DEVELOPMENT.md)、[`TESTING.md`](TESTING.md)、[`RELEASE.md`](RELEASE.md)。

## 1. 这个仓库是干嘛的

Liteasy 是一个 AI 原生文献工作台，把文献推荐、阅读理解、批注、笔记与研究成果放进同一个空间，让每一步理解都能追溯到来源。

本仓库是 Liteasy 的**开源客户端工作区**，包含所有运行在用户设备上的代码：桌面端、Android 端、浏览器扩展、客户端共享包，以及一个只读的 Review MCP 服务。

**不包含什么：**

- 业务 API、身份服务、Intuecho 论坛后端、管理后台、官网、部署基础设施都不在这里；
- 它们位于私有仓库 `Liteasy/platform`，只对组织内有权限的维护者开放；
- 本仓库不包含任何服务端实现、数据库迁移或生产密钥。

客户端通过公开的 HTTPS 接口和用户自己的会话访问云端；桌面端也可以在**完全本地、不登录**的配置下运行。

## 2. 代码怎么组织

| 路径 | 内容 | 技术栈 |
| --- | --- | --- |
| [`apps/desktop`](../apps/desktop) | 桌面端主工作台：阅读、批注、笔记、推荐、科研 Skills、导出 | Tauri 2 · Rust · React · TypeScript · Fluent UI |
| [`apps/mobile`](../apps/mobile) | Android 端：阅读、采集、WebDAV、账号同步 | Tauri 2 · Rust · TypeScript |
| [`extensions/browser`](../extensions/browser) | Chrome / Edge 扩展：浏览网页时采集文献 | TypeScript · WebExtensions |
| [`packages`](../packages) | 客户端共享领域包：阅读内核、批注同步、推荐、科研 Skills、共享契约、UI Kit 等 | TypeScript |
| [`services/review-mcp`](../services/review-mcp) | 只读 MCP 服务：读取用户显式分享的评论快照 | Node.js · MCP |
| [`fixtures`](../fixtures) | 测试使用的稳定、非个人夹具 | JSON · PDF · 图片 |
| [`docs`](.) | 架构、开发、测试、发布与交接文档 | Markdown |
| [`.github`](../.github) | CI/CD workflow、脚本与仓库协作模板 | GitHub Actions |

依赖方向（完整规则见 [`AGENTS.md`](../AGENTS.md)）：

```text
apps/*  →  packages/*（只能使用公开类型与契约）
apps/desktop: layout → controllers → features → shared types / clients
Review MCP: 只读本地快照，不写回桌面应用
```

注意：桌面端不 import `services/` 或 `extensions/`，feature 不 import app shell，生产代码不依赖测试夹具。

## 3. 第一天：本地跑起来

### 环境要求

- Node.js `22.23.2`（根目录 `.nvmrc` 和 `apps/desktop/.nvmrc` 都锁定了这个版本）
- Rust `1.98.1` + Cargo（只改前端界面可以先不装，跑原生 Tauri 壳时需要）
- Tauri 系统依赖，见 <https://v2.tauri.app/start/prerequisites/>
- 跑浏览器测试需要 Playwright Chromium（见下方命令）

每个 app/package 使用自己的 lockfile，进入对应目录后执行 `npm ci`。

### 桌面端（最常用）

```bash
git clone https://github.com/Liteasy/liteasy-app.git
cd liteasy-app/apps/desktop
npm ci
npm run dev
```

`npm run dev` 会在隔离的**本地模式**配置里启动原生壳和 Vite：不需要账号，也不需要后端，数据存在本地配置目录中。

只调试前端界面：

```bash
npm run dev:desktop   # Vite dev server: http://127.0.0.1:1420
```

### 提交前验证

按改动范围选最小充分集合（完整说明见 [`TESTING.md`](TESTING.md)）：

```bash
cd apps/desktop
npm test                 # Vitest 单元/组件测试
npm run ci:smoke         # 模块大小写、Tauri 资源、i18n
npm run build            # 资源检查、schema 生成、tsc、Vite 构建
npm run ci:contracts     # 必须在干净 commit 上跑：生成物和 lockfile 无残留
npm run ci:ui            # UI 边界与组件契约
npx playwright install chromium
npm run ci:ui-browser    # Playwright 浏览器套件
```

Rust 宿主检查：

```bash
cd apps/desktop
cargo check --locked --all-targets --no-default-features --manifest-path src-tauri/Cargo.toml
npm run build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

### 其他模块

```bash
# Mobile（Android 原生构建还需要 JDK 17、Android SDK/NDK 和 Rust Android target）
cd apps/mobile
npm ci && npm test && npm run build
# 更多见 apps/mobile/README.md

# Browser connector
cd extensions/browser
npm ci && npm test && npm run build && npm run package

# Review MCP
cd services/review-mcp
npm ci && npm test
```

共享 `packages/*` 通过各 app 的测试套件覆盖；改到共享包时记得同时跑相关 app 的测试。

## 4. 和服务器怎么对接

本地默认是 local-only 配置，不连服务器。要使用登录、模型网关、组织、论坛等云端功能，在构建时通过以下 `VITE_*` 变量指定环境（见 [`DEVELOPMENT.md`](DEVELOPMENT.md)）：

| 变量 | 作用 |
| --- | --- |
| `VITE_LITEASY_CLOUD_URL` | 业务 API base URL |
| `VITE_LITEASY_IDENTITY_URL` | 身份 / OIDC issuer URL |
| `VITE_FORUM_API_URL` | 社区论坛 API base URL |
| `VITE_FORUM_WEB_URL` | 社区论坛 Web URL |

当前正式对外入口（2027-01-02 核对，5 个入口均返回 200）：

| 服务 | 地址 |
| --- | --- |
| 官网 / 申请表 / 安装包 / 视频 | `https://staging.liteasyclaw.com/` |
| 社区论坛（Intuecho） | `https://community.staging.liteasyclaw.com/` |
| 业务 API | `https://api.staging.liteasyclaw.com` |
| 身份认证 / OIDC issuer | `https://auth.staging.liteasyclaw.com/realms/liteasy` |
| 管理后台 | `https://admin.staging.liteasyclaw.com/` |

说明：

- `VITE_*` 会被打进客户端 bundle，**绝对不能放任何密钥**；密钥/Token 由用户登录后持有，模型 provider key 存在系统凭据库中。
- `VITE_LITEASY_IDENTITY_URL` 使用上面的 OIDC issuer 地址（`https://auth.staging.liteasyclaw.com/realms/liteasy`）。
- 域名中的 `staging` 前缀是当前正式入口的一部分，客户端和登录配置已经写入；不要自行改成不带前缀的域名。
- 测试账号/管理员账号向维护者申请；不要猜地址或共用个人账号。
- 想连线上环境但没有账号，或者需要私有仓库 `Liteasy/platform` 的权限，找第 7 节的维护者。
- 旧域名 `liteasyclaw.com` / `community.liteasyclaw.com` 目前不是有效入口。

## 5. 怎么部署、怎么发布

先明确边界：**本仓库只生产客户端产物，不部署服务器**。服务端部署、网关、数据库和官网发布配置都在私有仓库 `Liteasy/platform`，由有权限的维护者操作。

### 客户端 CI

| Workflow | 触发 | 作用 |
| --- | --- | --- |
| `Desktop CI` | push / PR / 手动 | 核心门禁：L1 配置/类型/契约检查 + Playwright UI 契约；带 `[windows-installer]`、PR 标签或手动 `build-installer=true` 时才跑完整桌面测试和 Windows 安装包 |
| `Mobile Android` | mobile / packages / 自身 workflow 改动 | Android 前端测试、浏览器测试、Rust/JVM 检查和 APK 产物 |
| `Desktop platform candidates` | 手动或 `[macos-installer]` | Linux/macOS 候选包（内部验证用，未签名） |
| `Build Windows installer` | 手动 | 从任意分支构建 Windows NSIS 安装包 |

### 发布新版本（客户端）

1. 合并范围冻结：只合已 review 的 PR，确认 `main` 的 `Desktop CI` 是绿的。
2. 同时改 5 个桌面版本号文件（`package.json`、`package-lock.json` 根条目、`Cargo.toml`、`Cargo.lock` 对应包、`tauri.conf.json`），规则见 [`RELEASE.md`](RELEASE.md)。
3. 在 release commit 上跑完 `npm ci`、`npm test`、`npm run build`、`npm run ci:contracts`，并按 `TESTING.md` 跑 Rust 检查。
4. 用 `windows-installer.yml` 手动构建，或在最终 commit message 加 `[windows-installer]` / 给 PR 打标签；确认产出 `Liteasy-windows-x64-installer` 且安装-启动 smoke test 通过。
5. 发布负责人把安装包上传到下载桶，核对公开下载的 SHA-256，更新私有仓库里的官网下载配置并重建 gateway；记录 PR、commit、workflow run、产物 hash 和回滚点。
6. macOS 候选包使用临时签名，公开分发前仍需要 Developer ID 签名/公证和真机安装验证。

### 服务端部署

- 入口在私有仓库 `Liteasy/platform` 的 `deployment/` 与 `docs/operations/`；
- 部署环境、服务器登录、密钥和发布窗口由维护者管理，不要在公开仓库或群里贴密钥；
- 需要参与服务端开发/部署时，先找维护者开通私有仓库权限并索取对应 runbook。

## 6. 怎么协作开发

1. 大改动先在 issue 或 GitHub Discussions 里对齐范围；小修可以直接开 PR。
2. 从最新 `main` 切分支，一个 PR 只做一件事；分支名示例：`feat/quick-ask-highlight`、`fix/pdf-empty-page-crash`、`docs/dev-setup`。
3. 按改动范围跑上面的验证命令；PR 描述里写清楚改了什么、怎么验证、有什么已知限制。
4. 提交 PR，等待 `Desktop CI ready` 通过并请求 review。
5. 维护者通过 squash merge 合并；`main` 已开启分支保护：禁止直接 push / force push，要求 linear history，要求 `Desktop CI ready` 通过。
6. 遵守 [`CONTRIBUTING.md`](../CONTRIBUTING.md)、[`CODE_OF_CONDUCT.md`](../CODE_OF_CONDUCT.md) 和 [`AGENTS.md`](../AGENTS.md)；commit 建议带 `Signed-off-by`（`git commit -s`）。

协作入口：

- 问题反馈 / 功能建议：<https://github.com/Liteasy/liteasy-app/issues>
- 讨论区：<https://github.com/Liteasy/liteasy-app/discussions>
- 新手任务：<https://github.com/Liteasy/liteasy-app/labels/good%20first%20issue>
- 代码审查归属：`.github/CODEOWNERS` 当前指向组织团队 `@Liteasy/admin`（后续如新建 maintainers 团队会迁移）

## 7. 遇到问题找谁

组织当前维护者（`@Liteasy/admin` 团队成员）：

- [@Hash012](https://github.com/Hash012)
- [@Exyeus](https://github.com/Exyeus)
- [@ycl-berserk](https://github.com/ycl-berserk)
- [@Marks-L](https://github.com/Marks-L)

按问题类型：

| 问题 | 渠道 |
| --- | --- |
| 使用问题 / 功能建议 | GitHub Issues / Discussions 或社区论坛 |
| 新人上手、任务认领、PR review | 群里 @ 维护者或直接在 PR 里 request review |
| 私有仓库权限、staging 账号、部署 | 私聊维护者，不要公开发密钥 |
| 安全漏洞 | 按 [`SECURITY.md`](../SECURITY.md) 私下报告 |
| 行为准则问题 | 按 [`CODE_OF_CONDUCT.md`](../CODE_OF_CONDUCT.md) 联系维护者 |

## 8. 常见坑与已知限制

- **Node 版本不对**：先 `node --version` 确认是 `22.23.2`；`npm ci` 报 lockfile/engine 错误多半是版本不对。
- **Playwright 找不到浏览器**：在 `apps/desktop` 下执行 `npx playwright install chromium`。
- **Vite 1420 端口被占**：停掉已有 dev server，或直接给 vite 传 `--port`。
- **`ci:contracts` 失败**：它要求干净 commit，且生成 schema/lockfile 不能有未提交改动；先 commit 再跑。
- **Rust 默认特性测试找不到前端**：先在 `apps/desktop` 跑 `npm run build`，再跑 `cargo test`。
- **完整 Desktop CI 约 15–20 分钟**：主要是 L1 Playwright 浏览器契约；日常改 UI 可先本地跑对应 spec，节省等待时间。
- **部分旧文档/脚本仍带旧 monorepo 路径**：仓库拆分自 `Hash012/Liteasy`，少量 fixture README 和可选评估脚本还可能引用旧路径；遇到时优先以本仓库路径为准并顺手修掉（见 `good first issue`）。
- **官网/社区地址都带 `staging.` 前缀**：这是当前正式对外入口，不是临时测试地址；不带前缀的旧域名目前不可用。
- **旧仓库仍可能存在旧分支/PR**：以 `Liteasy/liteasy-app` 为准，不要在 `Hash012/Liteasy` 上继续开发。

## 9. 新人第一周清单

- [ ] 跑通 `apps/desktop` 的 `npm ci`、`npm run dev`、`npm test`、`npm run ci:smoke`
- [ ] 读 [`ARCHITECTURE.md`](ARCHITECTURE.md) 和 [`AGENTS.md`](../AGENTS.md)
- [ ] 注册/登录 staging 社区论坛，确认能访问 staging 环境
- [ ] 在 `good first issue` 里挑一个任务并留言认领（不确定就直接在群里问）
- [ ] 提第一个小 PR，跑通 CI，请维护者 review
- [ ] 跑通后在本指南或对应模块文档里补充你踩过的坑（欢迎 PR）
