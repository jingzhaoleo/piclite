/* ============================================================
   轻量级中英文切换引擎（零依赖）
   - 可见文本：用 [data-lang="zh"] / [data-lang="en"] 双块 + CSS 显隐
   - 标题/描述：每页定义 window.PAGE_META = { zh:{...}, en:{...} }
   - 下拉选项 / placeholder：用 data-i18n-zh/-en、data-ph-zh/-en 属性
   - JS 动态文案：用 window.t('key', {n:1}) 取词
   - 语言存 localStorage，切换时派发 'langchange' 事件
   ============================================================ */
(function () {
  'use strict';

  var DICT = {
    zh: {
      langToggle: 'EN',
      processing: '处理中…',
      pending: '待处理',
      save: '省 {n}%',
      dims: '尺寸 {d} px',
      download: '下载',
      remove: '移除',
      errRead: '无法读取图片',
      errProcess: '处理失败',
      totalStat: '已处理 {n} 张 · 共 {a} → {b} · <strong>总计节省 {p}%</strong>',
      affiliateTitle: '相关推荐',
      affiliateNote: '部分链接为合作推广链接，你的点击/购买可能为本站带来佣金，价格不受影响。'
    },
    en: {
      langToggle: '中文',
      processing: 'Processing…',
      pending: 'Pending',
      save: 'saved {n}%',
      dims: 'Size {d} px',
      download: 'Download',
      remove: 'Remove',
      errRead: 'Cannot read image',
      errProcess: 'Processing failed',
      totalStat: 'Processed {n} · {a} → {b} · <strong>saved {p}% total</strong>',
      affiliateTitle: 'Recommended',
      affiliateNote: 'Some links are affiliate links; your click/purchase may earn us a commission at no extra cost to you.'
    }
  };

  function getLang() {
    var l = localStorage.getItem('lang');
    return l === 'en' ? 'en' : 'zh';
  }

  function t(key, vars) {
    var lang = getLang();
    var s = (DICT[lang] && DICT[lang][key]) || (DICT.zh[key]) || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
      });
    }
    return s;
  }

  function applyLang() {
    var lang = getLang();
    var root = document.documentElement;
    root.lang = lang === 'en' ? 'en' : 'zh-CN';
    root.classList.remove('lang-zh', 'lang-en');
    root.classList.add('lang-' + lang);

    // 标题与描述
    var meta = window.PAGE_META;
    if (meta && meta[lang]) {
      if (meta[lang].title) document.title = meta[lang].title;
      var desc = document.querySelector('meta[name="description"]');
      if (desc && meta[lang].desc) desc.setAttribute('content', meta[lang].desc);
    }

    // 属性型文本（下拉选项等）
    document.querySelectorAll('[data-i18n-zh]').forEach(function (el) {
      var v = el.getAttribute('data-i18n-' + lang);
      if (v != null) el.textContent = v;
    });
    // placeholder
    document.querySelectorAll('[data-ph-zh]').forEach(function (el) {
      var v = el.getAttribute('data-ph-' + lang);
      if (v != null) el.setAttribute('placeholder', v);
    });

    // 切换按钮文案
    document.querySelectorAll('[data-lang-toggle]').forEach(function (btn) {
      btn.textContent = t('langToggle');
    });

    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
  }

  function setLang(l) {
    localStorage.setItem('lang', l === 'en' ? 'en' : 'zh');
    applyLang();
  }

  function toggle() { setLang(getLang() === 'en' ? 'zh' : 'en'); }

  // 暴露
  window.i18n = { getLang: getLang, setLang: setLang, toggle: toggle, apply: applyLang };
  window.t = t;

  // 绑定切换按钮
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-lang-toggle]') : null;
    if (btn) { e.preventDefault(); toggle(); }
  });

  // 初始化（DOM 就绪后应用一次，确保标题/选项/按钮同步）
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyLang);
  } else {
    applyLang();
  }
})();
