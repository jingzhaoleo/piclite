# 轻图 PicLite — 免费在线图片压缩工具站

一个**零依赖、纯静态**的图片工具网站：所有图片压缩/转换都在浏览器本地完成，不上传服务器。
本项目是「Geld 赚钱计划」第一步的落地成果，目标是用免费工具积累搜索流量，再通过打赏、付费数字产品、联盟/广告变现。

## 它能做什么

- 批量压缩 JPG / PNG / WebP（数量不限）
- "压缩到指定大小"（如 100KB / 200KB），自动迭代逼近
- 按画质压缩、按最长边缩放
- 格式互转（JPEG / WebP / PNG）
- 100% 本地处理，保护隐私

## 目录结构

```
Geld/
├─ index.html                  首页（含 SEO 文案、FAQ）
├─ tools/
│  └─ image-compressor.html    核心工具页 + SEO 落地内容
├─ blog/
│  ├─ index.html               教程列表
│  ├─ compress-image-to-100kb.html   SEO 文章：压缩到100KB
│  └─ jpg-png-webp-difference.html   SEO 文章：格式区别
├─ support.html                支持/打赏/付费产品入口
├─ about.html / privacy.html   关于 / 隐私
├─ product/                    付费数字产品（指南 + 封面 + 上架文案）
│  ├─ 网页图片优化完全指南.html   打印另存为 PDF 即为商品
│  ├─ cover.svg                封面图
│  └─ LISTING.md               上架标题/描述/定价建议
├─ assets/
│  ├─ css/style.css            样式
│  └─ js/
│     ├─ config.js             ★ 变现配置（你只改这个文件）
│     ├─ common.js             公共脚本
│     └─ compressor.js         压缩核心逻辑
├─ sitemap.xml / robots.txt    SEO
├─ _headers / .nojekyll        托管配置
├─ SETUP.md                    ★ 你要做的一次性设置清单
└─ README.md
```

## 快速开始（本地预览）

直接双击 `index.html`，或在本目录运行：

```
python -m http.server 8080
```

访问 http://localhost:8080

## 上线与变现

请看 **[SETUP.md](SETUP.md)**——里面是只需做一次的发布、收款、上架步骤。

## 技术说明

- 无构建步骤、无 npm 依赖，可直接部署到任意静态托管（Cloudflare Pages / GitHub Pages / Netlify）。
- 压缩使用浏览器原生 Canvas + `toBlob`，离线可用。
- 配置集中在 `assets/js/config.js`，无需改动业务代码即可完成变现设置。
