# 智启 AI · 人工智能科普站

> 《HTML5 网页设计》课程期末作业  
> 作者：陈心渝 · 移动1班 · 2535130113 · 指导教师：刘春宏  
> 完成时间：2026 年 12 月

一个纯手写 HTML5 / CSS3 / 原生 JavaScript 的 AI 科普专题网站，共 **5 个页面**，无任何框架、无第三方库；除各 AI 厂商官方品牌标志外，无外部图片素材。

> 2026-12-24 更新：首页新增「主流大模型图鉴」（OpenAI / Claude / Gemini / DeepSeek + 国产新势力）；科普短片配上正版背景音乐《Faded Light》— Pylot；测验新增第 6 题；补充 SEO 元信息与 `sitemap.xml`、`robots.txt`；答辩讲稿已移出网站目录，作为单独的答辩材料提交。

**在线访问（任何网络、任意浏览器 / 手机均可打开）：<https://cxyxin317.github.io/ai-kepu/>**  
源码仓库：<https://github.com/cxyxin317/ai-kepu>（GitHub Pages 自动构建，改完 push 到 `main` 约 1 分钟生效）

---

## 一、怎么打开

**方式一（推荐）：直接访问在线地址 <https://cxyxin317.github.io/ai-kepu/>**，手机、平板、任意电脑的任意浏览器都能打开，不需要装任何东西。

**方式二（离线）：** 直接双击 `index.html`，用 Chrome / Edge 打开即可，**不需要服务器、不需要联网**。

> 页面之间用相对路径互相跳转；整个 `ai-kepu` 文件夹一起拷贝才能正常显示。

---

## 二、页面结构

| 页面 | 文件 | 主要内容 | 核心交互 |
|------|------|----------|----------|
| 首页 | `index.html` | 主视觉、AI 定义、三大能力、AI 大事记时间轴、**主流大模型图鉴**、边界与安全、CTA | Canvas 粒子神经网络、数字增长、3D 翻转卡片、滚动入场 |
| AI 原理 | `principle.html` | 三要素、一颗神经元、神经网络、下一个词预测 | **神经元实验室**（3 个滑块实时算概率）、SVG 网络动画 |
| AI 应用 | `applications.html` | 六大领域 12 个真实应用、AI 艺术画、科普短片 | 分类筛选、Canvas 生成艺术、HTML5 视频、语音朗读 |
| 认知测验 | `quiz.html` | 6 道单选题 + 昵称/邮箱表单 | 空值校验、邮箱格式、逐题解析、环形成绩单、重新测试 |
| 关于本站 | `about.html` | 项目信息、技术实现、评分对照表、目录结构、参考资料 | 锚点导航、滚动进度 |

---

## 三、目录结构

```
ai-kepu/
├── index.html            首页（Canvas 粒子网络 / 数字增长 / 3D 翻转卡 / 时间轴 / 大模型图鉴）
├── principle.html        AI 原理（神经元实验室 / 神经网络结构图 / 下一个词预测）
├── applications.html     AI 应用（分类筛选 / AI 生成艺术 / 科普短片）
├── quiz.html             AI 认知测验（表单验证 / 计分 / 逐题解析）
├── about.html            关于本站（技术实现 / 评分对照 / 参考资料）
├── css/
│   └── style.css         全站样式（约 3250 行，含自定义属性、@keyframes、3D、响应式）
├── js/
│   ├── main.js           公共脚本（导航、滚动进度、入场动画、数字增长、回到顶部）
│   ├── hero.js           首页 Canvas 粒子神经网络
│   ├── interactive.js    神经元实验室 / 神经网络 SVG / 分类筛选 / 生成艺术 / 朗读
│   └── quiz.js           测验出题、校验、计分、解析
├── assets/
│   ├── favicon.svg       网站图标（手写 SVG）
│   ├── ai-intro.mp4      原创科普短片（30 秒，Python + Pillow 逐帧生成 + 配乐《Faded Light》— Pylot）
│   └── poster.jpg        短片封面
├── README.md             本项目说明
├── sitemap.xml           站点地图（SEO）
└── robots.txt            搜索引擎抓取规则（SEO）
```

---

## 四、技术点与评分要求对照

| 课程要求 | 本项目的实现 |
|----------|--------------|
| 不少于 3 个页面、互相跳转 | 5 个 HTML 页面，顶部导航 + 面包屑 + 页脚 + CTA 全站互链 |
| ≥ 2 个 CSS 样式设置 | 字体、颜色、背景、边框、阴影、渐变文字、自定义属性、过渡动画、3D 变换 |
| ≥ 2 个 CSS 图形变形效果 | ① 3D 翻转卡片（`perspective` + `rotateY`）② Canvas 神经节点脉冲 + 环形滚动进度 ③ 按钮 / 卡片上浮、图标旋转、动态渐变 |
| ≥ 1 处基于 DOM 的原生 JS | 14 处：元素获取与样式改写、Canvas 绘制、SVG 生成与动画、分类筛选、表单校验、`textContent` 安全输出等 |
| 主题明确、弘扬核心价值观 | 主题为“人工智能科普”，强调「以人为本、善用 AI、核实信息」；无不良内容 |
| 目录清晰、命名规范、代码规范 | 语义化标签、CSS 自定义属性、BEM 风格类名、JS IIFE + `'use strict'`、无内联事件 |

---

## 五、素材与原创说明

- **全部代码**：HTML、CSS、JavaScript 均为本人逐行手写，未使用 Bootstrap、Vue、jQuery 等任何第三方框架或库。
- **全部文字**：科普内容为本人查阅公开资料（MDN、W3C、图灵 1950 年论文、达特茅斯会议资料、诺贝尔奖官网、DeepMind AlphaFold 介绍等）后用自己的话重新组织，未整段摘抄。
- **全部图形**：网站图标、背景网格、图标 emoji 为系统自带；神经网络结构图与品牌标志为手写内联 SVG；AI 艺术画由页面里的 Canvas 代码实时绘制。
- **科普短片**：`assets/ai-intro.mp4` 的画面由本人编写的 Python 脚本逐帧生成（30 秒，1280×720，24fps，H.264 + AAC）；背景音乐为 Pylot 的《Faded Light》（专辑《Solai》），音乐版权归原作者与发行方所有，仅用于课程作业的非商业展示。
- **大模型数据**：首页「主流大模型图鉴」的型号与排名整理自 IT之家、央广网、Anthropic / OpenAI 等公开资料（2026 年 12 月），页面下方已标注来源。
- **无外部依赖**：除短片背景音乐外无外部素材，不联网也能完整浏览。

---

## 六、完成情况自检

- [x] 5 个页面互跳正常，导航当前项高亮
- [x] 首页 Canvas 粒子网络、数字增长、翻转卡片、时间轴动画
- [x] 原理页神经元实验室滑块实时计算（`z = w·x + b → Sigmoid`）
- [x] 应用页分类筛选、生成艺术（4 种风格）、30 秒短片、语音朗读
- [x] 测验页 6 道题：空提交拦截、邮箱格式校验、逐题解析、环形成绩、重新测试
- [x] 首页「主流大模型图鉴」：4 张主卡 + 8 张国产新势力 + 6 条选型建议 + 来源标注
- [x] 短片配乐《Faded Light》— Pylot（30 秒，带淡入淡出）
- [x] SEO：每页 description / keywords / author / Open Graph / JSON-LD，站点地图与 robots.txt
- [x] 1440 / 1080 / 920 / 640 四档响应式，手机端导航折叠
- [x] 键盘可操作，`prefers-reduced-motion` 降级动画


## 上线与收录（SEO）

站点是纯静态页面，**不需要服务器**，任何静态托管都能放：GitHub Pages、Gitee Pages、Cloudflare Pages、Netlify、Vercel 或学校/学院服务器。

1. 把整个 `ai-kepu` 文件夹传到托管平台（如 GitHub Pages 的仓库根目录，或 `docs/` 目录）。
2. 已部署到 GitHub Pages：**<https://cxyxin317.github.io/ai-kepu/>**（仓库 `cxyxin317/ai-kepu`）。`sitemap.xml` 的 5 个 `<loc>`、`robots.txt` 的 `Sitemap:` 行、5 个页面的 `rel="canonical"` / `og:url` / `og:image` / `twitter:image` 均已写成该线上地址；以后若更换域名或子路径，这几处要同步替换。
3. 到搜索引擎的站长平台提交网址（提交后一般 1～7 天才会收录）：
   - Bing Webmaster Tools：https://www.bing.com/webmasters
   - Google Search Console：https://search.google.com/search-console
   - 百度搜索资源平台：https://ziyuan.baidu.com
   - 360 站长平台：https://zhanzhang.so.com
4. 已做的站内 SEO：每页独立 `title` / `description` / `keywords` / `author`、Open Graph、Twitter Card、JSON-LD 结构化数据、语义化标题层级（h1→h2→h3）、图片 `alt`、`lang="zh-CN"`、`sitemap.xml`、`robots.txt`、移动端适配、可访问性（aria）。

> 注意：搜索引擎只收录“公网能访问到的网址”。本地 `file:///D:/vsc/ai-kepu/index.html` 只能自己预览，不会被任何浏览器或搜索引擎“搜到”。

- **品牌标志**：`assets/logos/` 下的 12 个厂商图标（OpenAI、Anthropic、Google Gemini、DeepSeek、通义千问、Kimi、智谱、豆包、MiniMax、腾讯混元、百度文心、可灵）取自各厂商官方网站公开的 favicon / 品牌图标，仅用于识别与介绍，版权归各厂商所有；其余图形、插画、图标均为原创或代码生成。
