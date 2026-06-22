/* ============================================================
   图片压缩 / 格式转换核心逻辑（100% 在浏览器本地运行，图片不上传）
   - 模式 1：按画质压缩（质量滑块）
   - 模式 2：压缩到指定大小（目标 KB，自动迭代逼近）
   - 模式 3：限制最大尺寸（按最长边缩放）
   - 输出格式：保持原格式 / JPEG / WebP / PNG
   ============================================================ */
(function () {
  'use strict';

  var fileInput = document.getElementById('file-input');
  var dropzone = document.getElementById('dropzone');
  var resultsEl = document.getElementById('results');
  var toolbar = document.getElementById('toolbar');
  var totalStat = document.getElementById('total-stat');
  var downloadAllBtn = document.getElementById('download-all');
  var clearBtn = document.getElementById('clear-all');

  var modeRadios = document.querySelectorAll('input[name="mode"]');
  var qualityField = document.getElementById('quality-field');
  var targetField = document.getElementById('target-field');
  var resizeField = document.getElementById('resize-field');

  var qualityInput = document.getElementById('quality');
  var qualityVal = document.getElementById('quality-val');
  var targetInput = document.getElementById('target-size');
  var targetUnit = document.getElementById('target-unit');
  var maxDimInput = document.getElementById('max-dim');
  var formatSelect = document.getElementById('format');

  if (!dropzone) return; // 非工具页

  var items = []; // { id, file, name, origSize, blob, outSize, url, status }
  var idSeq = 0;

  // i18n 取词（i18n.js 未加载时回退到 key）
  function tr(k, v) { return window.t ? window.t(k, v) : k; }

  // ---------- 工具函数 ----------
  function fmtSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  }
  function targetBytes() {
    var n = parseFloat(targetInput.value) || 0;
    return targetUnit.value === 'MB' ? n * 1024 * 1024 : n * 1024;
  }
  function chosenType(file) {
    var f = formatSelect.value;
    if (f === 'keep') {
      if (file.type === 'image/png') return 'image/png';
      if (file.type === 'image/webp') return 'image/webp';
      return 'image/jpeg';
    }
    return f;
  }
  function extFor(type) {
    return type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
  }
  function outName(name, type) {
    var base = name.replace(/\.[^.]+$/, '');
    return base + '-compressed.' + extFor(type);
  }

  function loadImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { resolve({ img: img, url: url }); };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error(tr('errRead'))); };
      img.src = url;
    });
  }

  // 读取压缩后图片的像素尺寸，用于展示"原尺寸 → 输出尺寸"
  function blobDimensions(blob) {
    return new Promise(function (resolve) {
      var url = URL.createObjectURL(blob);
      var img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); resolve({ w: img.naturalWidth, h: img.naturalHeight }); };
      img.onerror = function () { URL.revokeObjectURL(url); resolve({ w: 0, h: 0 }); };
      img.src = url;
    });
  }

  function drawToCanvas(img, w, h, type) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    var ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    // 仅 JPEG 无透明通道，给个白底，避免透明区域变黑；PNG/WebP 保留透明。
    if (type === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);
    }
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return c;
  }

  function canvasToBlob(canvas, type, quality) {
    return new Promise(function (resolve) {
      canvas.toBlob(function (b) { resolve(b); }, type, quality);
    });
  }

  // 计算缩放后的尺寸（限制最长边）
  function scaledDims(w, h, maxDim) {
    if (!maxDim || maxDim <= 0) return { w: w, h: h };
    var longest = Math.max(w, h);
    if (longest <= maxDim) return { w: w, h: h };
    var r = maxDim / longest;
    return { w: w * r, h: h * r };
  }

  // 模式 1/3：按质量（+ 可选缩放）
  async function compressByQuality(loaded, file, maxDim, quality) {
    var type = chosenType(file);
    var d = scaledDims(loaded.img.naturalWidth, loaded.img.naturalHeight, maxDim);
    var canvas = drawToCanvas(loaded.img, d.w, d.h, type);
    var q = type === 'image/png' ? undefined : quality;
    return canvasToBlob(canvas, type, q);
  }

  // 模式 2：压缩到目标大小（先二分质量，必要时缩小尺寸）
  async function compressToTarget(loaded, file, maxDim, target) {
    var type = chosenType(file);
    var ow = loaded.img.naturalWidth, oh = loaded.img.naturalHeight;
    var d = scaledDims(ow, oh, maxDim);

    // PNG 不支持质量参数，改为逐步缩小尺寸逼近
    if (type === 'image/png') {
      var scale = 1;
      var best = null;
      for (var i = 0; i < 12; i++) {
        var canvas = drawToCanvas(loaded.img, d.w * scale, d.h * scale, type);
        var blob = await canvasToBlob(canvas, type);
        best = blob;
        if (blob.size <= target) break;
        scale *= 0.85;
      }
      return best;
    }

    // JPEG / WebP：在固定尺寸下二分质量
    async function bestQualityAtDims(w, h) {
      var lo = 0.05, hi = 0.95, chosen = null, chosenBlob = null;
      var canvas = drawToCanvas(loaded.img, w, h, type);
      // 先看最高质量是否已经达标
      var hiBlob = await canvasToBlob(canvas, type, hi);
      if (hiBlob.size <= target) return hiBlob;
      for (var i = 0; i < 8; i++) {
        var mid = (lo + hi) / 2;
        var b = await canvasToBlob(canvas, type, mid);
        if (b.size <= target) { chosen = mid; chosenBlob = b; lo = mid; }
        else { hi = mid; }
      }
      // 没找到达标的，用最低质量兜底
      if (!chosenBlob) chosenBlob = await canvasToBlob(canvas, type, 0.05);
      return chosenBlob;
    }

    var w = d.w, h = d.h;
    var result = await bestQualityAtDims(w, h);
    // 若最低质量仍超标，逐步缩小尺寸再试
    var guard = 0;
    while (result.size > target && guard < 8) {
      w *= 0.85; h *= 0.85;
      result = await bestQualityAtDims(w, h);
      guard++;
    }
    return result;
  }

  function currentMode() {
    var r = document.querySelector('input[name="mode"]:checked');
    return r ? r.value : 'quality';
  }

  async function processItem(item) {
    item.status = 'processing';
    renderItem(item);
    try {
      var loaded = await loadImage(item.file);
      item.origW = loaded.img.naturalWidth;
      item.origH = loaded.img.naturalHeight;
      var maxDim = parseInt(maxDimInput.value, 10) || 0;
      var blob;
      var mode = currentMode();
      if (mode === 'target') {
        blob = await compressToTarget(loaded, item.file, maxDim, targetBytes());
      } else {
        var q = parseInt(qualityInput.value, 10) / 100;
        blob = await compressByQuality(loaded, item.file, maxDim, q);
      }
      URL.revokeObjectURL(loaded.url);
      if (item.url) URL.revokeObjectURL(item.url);
      var dim = await blobDimensions(blob);
      item.outW = dim.w;
      item.outH = dim.h;
      item.blob = blob;
      item.outSize = blob.size;
      item.outType = blob.type;
      item.url = URL.createObjectURL(blob);
      item.status = 'done';
    } catch (e) {
      item.status = 'error';
      item.error = e.message || tr('errProcess');
    }
    renderItem(item);
    updateTotals();
  }

  async function processAll() {
    toolbar.style.display = 'flex';
    for (var i = 0; i < items.length; i++) {
      if (items[i].status !== 'done') {
        await processItem(items[i]);
      }
    }
  }

  // ---------- 渲染 ----------
  function renderItem(item) {
    var el = document.getElementById('item-' + item.id);
    if (!el) {
      el = document.createElement('div');
      el.className = 'result-item';
      el.id = 'item-' + item.id;
      resultsEl.appendChild(el);
    }
    var thumb = item.url || '';
    var inner = '';
    inner += '<img class="thumb" src="' + thumb + '" alt="" />';
    inner += '<div class="meta">';
    inner += '<div class="name">' + escapeHtml(item.name) + '</div>';
    if (item.status === 'processing') {
      inner += '<div class="sizes">' + tr('processing') + '</div><div class="bar"><span style="width:60%"></span></div>';
    } else if (item.status === 'error') {
      inner += '<div class="sizes" style="color:var(--danger)">' + escapeHtml(item.error) + '</div>';
    } else if (item.status === 'done') {
      var save = item.origSize > 0 ? Math.max(0, Math.round((1 - item.outSize / item.origSize) * 100)) : 0;
      inner += '<div class="sizes">' + fmtSize(item.origSize) + '<span class="arrow">→</span>'
        + fmtSize(item.outSize) + ' <span class="save">' + tr('save', { n: save }) + '</span> '
        + '<span class="tag">' + extFor(item.outType).toUpperCase() + '</span></div>';
      if (item.outW && item.outH) {
        var dimStr = (item.origW === item.outW && item.origH === item.outH)
          ? item.origW + '×' + item.origH
          : item.origW + '×' + item.origH + ' → ' + item.outW + '×' + item.outH;
        inner += '<div class="sizes dims">' + tr('dims', { d: dimStr }) + '</div>';
      }
      inner += '<div class="bar"><span style="width:' + Math.min(100, 100 - save) + '%"></span></div>';
    } else {
      inner += '<div class="sizes">' + fmtSize(item.origSize) + ' · ' + tr('pending') + '</div>';
    }
    inner += '</div>';
    inner += '<div class="actions">';
    if (item.status === 'done') {
      inner += '<button class="btn" data-dl="' + item.id + '">' + tr('download') + '</button>';
    }
    inner += '<button class="btn secondary" data-rm="' + item.id + '">' + tr('remove') + '</button>';
    inner += '</div>';
    el.innerHTML = inner;
  }

  function updateTotals() {
    var done = items.filter(function (i) { return i.status === 'done'; });
    if (!done.length) { totalStat.textContent = ''; downloadAllBtn.disabled = true; return; }
    var orig = done.reduce(function (s, i) { return s + i.origSize; }, 0);
    var out = done.reduce(function (s, i) { return s + i.outSize; }, 0);
    var save = orig > 0 ? Math.round((1 - out / orig) * 100) : 0;
    totalStat.innerHTML = tr('totalStat', { n: done.length, a: fmtSize(orig), b: fmtSize(out), p: save });
    downloadAllBtn.disabled = false;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function download(item) {
    var a = document.createElement('a');
    a.href = item.url;
    a.download = outName(item.name, item.outType);
    document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------- 文件接收 ----------
  function addFiles(fileList) {
    var arr = Array.prototype.slice.call(fileList);
    arr.forEach(function (f) {
      if (!f.type.indexOf || f.type.indexOf('image/') !== 0) return;
      items.push({ id: ++idSeq, file: f, name: f.name, origSize: f.size, status: 'pending' });
    });
    processAll();
  }

  fileInput.addEventListener('change', function (e) { addFiles(e.target.files); fileInput.value = ''; });
  dropzone.addEventListener('click', function () { fileInput.click(); });
  ['dragenter', 'dragover'].forEach(function (ev) {
    dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.add('drag'); });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.remove('drag'); });
  });
  dropzone.addEventListener('drop', function (e) {
    if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files);
  });

  // 结果区按钮事件委托
  resultsEl.addEventListener('click', function (e) {
    var dl = e.target.getAttribute('data-dl');
    var rm = e.target.getAttribute('data-rm');
    if (dl) {
      var it = items.find(function (i) { return i.id == dl; });
      if (it && it.url) download(it);
    }
    if (rm) {
      var idx = items.findIndex(function (i) { return i.id == rm; });
      if (idx > -1) {
        if (items[idx].url) URL.revokeObjectURL(items[idx].url);
        items.splice(idx, 1);
        var node = document.getElementById('item-' + rm);
        if (node) node.remove();
        updateTotals();
        if (!items.length) toolbar.style.display = 'none';
      }
    }
  });

  downloadAllBtn.addEventListener('click', function () {
    items.filter(function (i) { return i.status === 'done'; })
      .forEach(function (it, idx) { setTimeout(function () { download(it); }, idx * 250); });
  });

  clearBtn.addEventListener('click', function () {
    items.forEach(function (i) { if (i.url) URL.revokeObjectURL(i.url); });
    items = [];
    resultsEl.innerHTML = '';
    toolbar.style.display = 'none';
    updateTotals();
  });

  // ---------- 控制区交互 ----------
  function refreshModeUI() {
    var mode = currentMode();
    qualityField.style.display = mode === 'quality' ? '' : 'none';
    targetField.style.display = mode === 'target' ? '' : 'none';
    // 缩放在所有模式都可用
    document.querySelectorAll('.radio-row label').forEach(function (l) {
      var input = l.querySelector('input');
      l.classList.toggle('active', input && input.checked);
    });
  }
  modeRadios.forEach(function (r) {
    r.addEventListener('change', function () { refreshModeUI(); if (items.length) reprocess(); });
  });
  qualityInput.addEventListener('input', function () { qualityVal.textContent = qualityInput.value; });
  [qualityInput, targetInput, targetUnit, maxDimInput, formatSelect].forEach(function (el) {
    if (el) el.addEventListener('change', function () { if (items.length) reprocess(); });
  });

  function reprocess() {
    items.forEach(function (i) { i.status = 'pending'; });
    processAll();
  }

  refreshModeUI();

  // 语言切换时，重渲已生成的结果文案
  document.addEventListener('langchange', function () {
    items.forEach(function (i) { renderItem(i); });
    updateTotals();
  });
})();
