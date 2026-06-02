# 一次性设置清单（你要做的部分）

这个项目我已经基本做好了：一个免费的图片压缩工具站 + 教程文章 + 一个可销售的数字产品。
下面是**只需要你做一次**的操作。按顺序做完，网站就能上线并具备收款能力。预计 1~3 小时。

> 所有"我做不了、必须你做"的事都在这里。涉及你的账号、身份和钱，我无法替你完成。

---

## 第 0 步：本地先看看效果（5 分钟，可选但推荐）

因为是纯静态网站，直接双击 `index.html` 就能在浏览器打开预览。
如果想用本地服务器（更接近真实环境），在 `d:\Geld` 目录执行：

```
python -m http.server 8080
```

然后浏览器访问 `http://localhost:8080`。

---

## 第 1 步：把网站发布到免费托管（必做，约 30 分钟）

推荐 **Cloudflare Pages**（免费、快、对中国访问较友好）；GitHub Pages 也可以。

### 方案 A：Cloudflare Pages（推荐）
1. 注册 GitHub 账号（若没有）：https://github.com
2. 新建一个仓库，把 `d:\Geld` 里的所有文件上传上去（可用 GitHub 网页端直接拖拽上传）。
3. 注册 Cloudflare：https://dash.cloudflare.com → 选择 **Workers & Pages** → **Create** → **Pages** → 连接你的 GitHub 仓库。
4. 构建设置：**Framework preset 选 None**，构建命令留空，输出目录填 `/`（根目录）。点部署。
5. 部署完成后会给你一个网址，形如 `https://你的项目名.pages.dev`，网站就上线了。

### 方案 B：GitHub Pages
1. 把文件传到 GitHub 仓库后，进入仓库 **Settings → Pages**。
2. Source 选 `main` 分支、`/ (root)`，保存。
3. 稍等 1~2 分钟，会给出 `https://用户名.github.io/仓库名/` 的地址。

> 上线后，把 `assets/js/config.js` 里的 `siteUrl`、以及各页面/`sitemap.xml`/`robots.txt` 中的 `https://piclite.pages.dev` 替换成你的真实网址（可让我来批量替换，把网址发我即可）。

---

## 第 2 步：开通收款 / 打赏（必做，约 20 分钟）

任选其一或都做：

- **国内最简单**：用微信或支付宝的"收款码"。把收款码图片保存为 `assets/img/wechat-qr.png`，然后在 `assets/js/config.js` 里把 `donateImage` 填成 `"assets/img/wechat-qr.png"`。"支持我们"页面就会显示收款码。
- **海外打赏**：注册 Ko-fi（https://ko-fi.com）或 Buy Me a Coffee，拿到你的主页链接，填到 `config.js` 的 `koFiUrl`。

---

## 第 3 步：上架付费数字产品（可选，约 30 分钟）

产品文件在 `product/` 文件夹，文案在 `product/LISTING.md`。

1. 用浏览器打开 `product/网页图片优化完全指南.html`，按 `Ctrl/Cmd + P` → 另存为 **PDF**。这就是要卖的商品文件。
2. 注册一个数字商品平台：
   - 海外：Gumroad / Lemon Squeezy / Payhip（推荐，自动交付、对个人友好）
   - 国内：小报童 / 知识星球 / 微信小商店
3. 新建商品，标题、描述、价格直接照抄 `product/LISTING.md`，封面用 `product/cover.svg`（可截图或转成 PNG）。
4. 上传 PDF，发布。
5. 把商品购买链接填到 `assets/js/config.js` 的 `productUrl`，工具站里的"了解资源包"按钮就会指向它。

---

## 第 4 步（后置）：接广告联盟（流量起来后再做）

等网站每天有稳定访问后，可申请 Google AdSense（https://adsense.google.com）。
通过后把你的发布商 ID 填到 `config.js` 的 `adsenseClient`，再告诉我，我帮你把广告位接进页面。
（流量太低时申请通常不通过，所以这一步放最后。）

---

## 之后的持续运营（几乎为零）

- 偶尔确认收款 / 商品销售。
- 想要新工具或新文章时，来找我说一声，我继续做（这部分我全自动）。

---

## 配置速查：`assets/js/config.js` 里你可能要改的字段

| 字段 | 作用 | 示例 |
| --- | --- | --- |
| `siteUrl` | 你的正式网址 | `https://xxx.pages.dev` |
| `donateImage` | 收款码图片路径 | `assets/img/wechat-qr.png` |
| `koFiUrl` | 海外打赏链接 | `https://ko-fi.com/xxx` |
| `productUrl` | 付费产品购买链接 | `https://xxx.gumroad.com/l/xxx` |
| `affiliates` | 联盟推荐位 | 见文件内注释 |
| `adsenseClient` | 广告发布商 ID | `ca-pub-xxxx` |

需要我帮你批量替换网址、或接入广告/联盟代码时，把对应信息发给我即可。
