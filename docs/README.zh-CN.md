<div align="center">

# Liteasy

**先读懂你最想知道的，再像研究者一样深入探索。**

Liteasy 是一个 AI 原生文献工作台，把文献推荐、阅读理解、批注、笔记与研究成果放进同一个
空间，让每一步理解都能追溯到来源。

[官网](https://liteasyclaw.com) · [社区](https://community.staging.liteasyclaw.com/) · [问题反馈](https://github.com/Liteasy/liteasy-app/issues)

[English](../README.md) · [简体中文](README.zh-CN.md)

</div>

---

## 关于本仓库

本仓库是 Liteasy 的**开源客户端工作区**，包含所有运行在用户设备上的代码：

| 路径 | 内容 | 技术栈 |
| --- | --- | --- |
| [`apps/desktop`](../apps/desktop) | Liteasy Desktop：核心文献阅读与科研工作台 | Tauri 2 · Rust · React · TypeScript · Fluent UI |
| [`apps/mobile`](../apps/mobile) | Liteasy Mobile：Android 端的阅读、采集、WebDAV 与账号同步 | Tauri 2 · Rust · TypeScript |
| [`extensions/browser`](../extensions/browser) | Liteasy Connector：在浏览网页时收藏文献的 Chrome / Edge 扩展 | TypeScript · WebExtensions |
| [`packages`](../packages) | 客户端共享包：阅读内核、批注同步、推荐内核、科研 Skills、共享契约与 UI Kit | TypeScript |
| [`services/review-mcp`](../services/review-mcp) | 只读 MCP 服务：读取用户从桌面端显式分享的评论快照 | Node.js · MCP |
| [`fixtures`](../fixtures) | 客户端测试使用的稳定、非个人测试数据 | JSON · PDF · 图片 |
| [`assets`](../assets) | 客户端打包使用的品牌资源 | SVG · PNG |

Liteasy Cloud 服务端（业务 API、身份服务、论坛后端、管理后台与部署）为**闭源**，位于
组织内的私有仓库。开源客户端只通过公开的 HTTPS 接口与用户自己的会话访问云端，不包含
任何服务端实现或密钥。

## 主要特性

- **顺着你的好奇心阅读**：PDF 与非 PDF 阅读、保留排版的全文翻译、选中即问的「速问」，
  以及从「作者想解决什么问题」出发、逐层追问证据的「薄读」。
- **科研 Skills**：可组合、可检查的科研技能，先看全貌再按自己的问题深入；每份产出都保留
  来源、材料覆盖范围与核验状态。
- **一个工作空间**：论文、批注、笔记、问题与研究成果放在一起，可在白板、思维导图、图谱
  与可导出文档中自由组合。
- **面向真实科研协作**：组织共享文献库、文献派发、共享批注；支持 Zotero 文献库导入、
  Markdown 与文档导出，并可通过 MCP 与外部科研智能体协作。
- **本地优先**：桌面端无需账号即可在本地模式下使用；只有在你选择登录并同步时，文献库
  才会进入云端。

## 快速开始

### 环境要求

- Node.js `22.23.2`（见 [`.nvmrc`](../.nvmrc)）
- Rust 工具链 `1.98.1` 与 Cargo（仅原生 Tauri 壳需要）
- 对应系统的 Tauri 依赖，见 [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/)

### 运行桌面端

```bash
git clone https://github.com/Liteasy/liteasy-app.git
cd liteasy-app/apps/desktop
npm ci
npm run dev          # 在隔离的本地配置中启动 Liteasy Desktop
```

只调试前端界面：

```bash
npm run dev:desktop  # Vite 开发服务器，http://127.0.0.1:1420
```

### 验证改动

```bash
cd apps/desktop
npm test
npm run ci:smoke
npm run build
npm run ci:contracts
```

Rust 宿主与发布前检查见 [`TESTING.md`](TESTING.md) 与 [`RELEASE.md`](RELEASE.md)。

## 参与贡献

欢迎提交问题、文档修订、翻译与聚焦的 Pull Request。请先阅读
[`CONTRIBUTING.md`](../CONTRIBUTING.md) 与 [`AGENTS.md`](../AGENTS.md)（面向人类与 AI
协作者的项目规范）。

## 安全

发现安全问题请私下报告，不要公开提 Issue，流程见 [`SECURITY.md`](../SECURITY.md)。

## 许可证

Liteasy 客户端代码以 [Mozilla Public License 2.0](../LICENSE) 开源。Liteasy 名称与标志
的商标使用规则见 [`TRADEMARKS.md`](../TRADEMARKS.md)。
