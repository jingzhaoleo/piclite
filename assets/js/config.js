/* ============================================================
   站点配置 —— 你（站长）只需要改这一个文件即可完成变现设置。
   详见根目录的 SETUP.md。
   ============================================================ */
window.SITE_CONFIG = {
  // 站点上线后的正式网址（用于 SEO / 分享），部署后替换。
  siteUrl: "https://piclite.liujz0430.workers.dev",

  // 打赏 / 收款：把下面任意一个填上就会在「支持我们」页显示。
  // 1) 收款码图片：把图片放到 assets/img/ 下，并填写相对路径，例如 "assets/img/wechat-qr.png"
  donateImage: "", // 微信/支付宝收款码图片路径（留空则显示占位提示）
  // 2) 海外打赏链接（可选）：Ko-fi / Buy Me a Coffee 等
  koFiUrl: "", // 例如 "https://ko-fi.com/yourname"

  // 付费数字产品的购买链接（Gumroad / Lemon Squeezy / 自建）。
  productUrl: "", // 例如 "https://yourname.gumroad.com/l/image-pack"

  // 联盟营销链接（可选，做相关产品推荐分佣）。留空则不显示。
  affiliates: [
    // { name: "推荐的云存储", url: "https://...", note: "海量图片备份" }
  ],

  // 广告联盟代码占位：流量达标后申请 AdSense 等，把代码贴到下面（高级，可后置）。
  adsenseClient: "" // 例如 "ca-pub-XXXXXXXXXXXX"
};
