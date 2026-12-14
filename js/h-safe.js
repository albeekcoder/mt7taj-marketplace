/* ============================================================
   متحتاج — طبقة توافق صغيرة (js/h-safe.js)
   React 18 يرفض style كنص ويرمي خطأ #62 فيوقف الصفحة كلها،
   فنهيّئ هنا عنصرًا آمنًا يحوّل style النصي إلى كائن قبل العرض.
   ============================================================ */
(function () {
  'use strict';

  function camelProp(prop) {
    if (prop.slice(0, 2) === '--') return prop; /* متغير CSS مخصص */
    if (prop.slice(0, 3) === '-ms') return 'ms' + prop.slice(4);
    return prop.replace(/-([a-z])/g, function (m, c) { return c.toUpperCase(); });
  }

  function cssToObject(str) {
    var out = {};
    if (!str || typeof str !== 'string') return out;
    str.split(';').forEach(function (decl) {
      var i = decl.indexOf(':');
      if (i < 0) return;
      var key = decl.slice(0, i).trim();
      var val = decl.slice(i + 1).trim();
      if (!key || !val) return;
      out[camelProp(key)] = val;
    });
    return out;
  }

  /* ينوب عن React.createElement: نفس التوقيع، لكنه يصلح style النصي */
  function hSafe(type, props) {
    var args = Array.prototype.slice.call(arguments);
    if (props && typeof props === 'object' && typeof props.style === 'string') {
      var copy = {};
      for (var k in props) {
        if (Object.prototype.hasOwnProperty.call(props, k)) copy[k] = props[k];
      }
      copy.style = cssToObject(props.style);
      args[1] = copy;
    }
    return React.createElement.apply(null, args);
  }

  window.hSafe = hSafe;
  window.MTH = window.MTH || {};
  window.MTH.css = cssToObject;
})();
