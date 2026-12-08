# Domuna 个人作品集

[访问网站](https://domuna.github.io/) · [项目列表](https://domuna.github.io/#work) · [GitHub Pages 发布记录](https://github.com/Domuna/domuna.github.io/actions)

这是一个使用原生 HTML、CSS 和 JavaScript 的静态作品集。首页的产品概念图用于介绍设计方向。项目卡片、预览弹窗和详情页使用实际软件截图、看板或分析图表。

| 项目 | 展示内容 |
| --- | --- |
| [Recall Garden](https://domuna.github.io/projects/recall-garden/) | 离线 Windows 像素知识岛、59 秒实录、设计迭代和候选版交付记录 |
| [AI Data Analysis Agent](https://domuna.github.io/projects/ai-data-analysis-agent/) | Streamlit 数据探查、报告和 Plotly 图表 |
| [E-commerce Behavior Analysis](https://domuna.github.io/projects/ecommerce-behavior-analysis/) | 三张 Power BI 看板、抽样方法和统计口径 |
| [Campus QA Data Analysis](https://domuna.github.io/projects/campus-qa-data-analysis/) | 校园问答类别和时间趋势图、文本建模方法及复现边界 |

## 本地预览

无需安装网站依赖，也无需构建。已有 Python 3 时，可在仓库根目录运行以下命令。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

打开 [本地首页](http://127.0.0.1:8000/)。项目弹窗通过 HTTP 读取详情页，使用 HTTP 地址验证。演示视频的定位播放可用支持 HTTP Range 的静态服务器验证。

## 工程结构

- `index.html`、`styles.css`、`script.js` 提供首页、响应式项目网格、分类筛选、项目预览、移动菜单和滚动反馈。
- `projects/<slug>/index.html` 是可直接访问的独立案例。案例共用 `projects/case-study.css`，Recall Garden 的媒体和架构图使用自己的样式文件。
- `assets/` 保存公开的实际截图和演示。Recall Garden 的 Windows 安装版与便携版由 [GitHub Release](https://github.com/Domuna/Recall-Garden/releases/tag/v1.0.0-rc.1) 分发。
- `sitemap.xml`、`robots.txt` 和页面的 canonical、Open Graph 标签使用正式域名。`.nojekyll` 让 Pages 直接发布静态文件。

## 更新项目

1. 在首页增加项目卡片，填写 `data-categories`，把卡片链接指向对应详情页。各筛选项的数量从卡片自动计算。
2. 在详情页用 `data-case-preview` 标记预览摘要，并以属性值作为预览小标题。用 `data-case-gallery` 标记包含原图链接、图片和图注的 `figure` 或图库容器，用 `data-case-action` 标记应在弹窗展示的页面入口。首页预览直接复用这些内容。
3. 添加实际媒体，核对项目的 canonical、分享图和站点地图。检查桌面、平板和移动端的筛选、弹窗、详情跳转及视频。

## GitHub Pages

正式站点由 `Domuna/domuna.github.io` 的 `main` 分支根目录发布，Pages 来源为 **Deploy from a branch**。推送后在 **Actions** 查看 **pages build and deployment** 任务，确认部署成功后直接访问正式首页和更新过的案例页。
