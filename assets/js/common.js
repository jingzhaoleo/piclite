/* 公共脚本：移动端导航、页脚年份、配置驱动的变现位渲染。 */
(function () {
  // 移动端导航切换
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () { nav.classList.toggle('open'); });
  }

  // 页脚年份
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  var cfg = window.SITE_CONFIG || {};
  function tr(k) { return window.t ? window.t(k) : k; }

  // 渲染联盟推荐位（出现在页面 #affiliate-slot 容器内）
  function renderAffiliates() {
    var slot = document.getElementById('affiliate-slot');
    if (!slot || !Array.isArray(cfg.affiliates) || !cfg.affiliates.length) return;
    var html = '<div class="section"><h2>' + tr('affiliateTitle') + '</h2><div class="grid">';
    cfg.affiliates.forEach(function (a) {
      html += '<a class="card link" href="' + a.url + '" target="_blank" rel="nofollow sponsored noopener">'
        + '<h3>' + a.name + '</h3><p>' + (a.note || '') + '</p></a>';
    });
    html += '</div><p class="affiliate-note">' + tr('affiliateNote') + '</p></div>';
    slot.innerHTML = html;
  }
  renderAffiliates();
  document.addEventListener('langchange', renderAffiliates);

  // 付费产品 CTA 链接填充
  document.querySelectorAll('[data-product-link]').forEach(function (el) {
    if (cfg.productUrl) { el.setAttribute('href', cfg.productUrl); }
    else { el.setAttribute('href', 'support.html'); }
  });
})();
