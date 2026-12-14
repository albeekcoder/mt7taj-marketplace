/* ============================================================
   متحتاج — إصلاحات الواجهة (js/views-fix.js)
   شاشة الإشعارات في views-shop.js فيها علامة تنصيص زائدة بعد
   style=${...} فكان htm يقرأ بقية القالب ككائن ابن، وReact يرمي
   الخطأ #31 فتفرغ الصفحة. نعيد تعريف الشاشة هنا بشكل صحيح.
   ============================================================ */
(function () {
  'use strict';

  var MTH = (window.MTH = window.MTH || {});
  var S = MTH.store;
  var useEffect = React.useEffect;

  function fmtDate(iso) {
    try {
      return new Intl.DateTimeFormat('ar-IQ-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));
    } catch (e) {
      return String(iso).slice(0, 10);
    }
  }

  function NotificationsView() {
    var list = S.get().notifications;
    useEffect(function () { S.markAllRead(); }, []);
    return html`<div class="page">
      <div class="page-head">
        <button class="back" type="button" title="رجوع" onClick=${function () { if (history.length > 1) history.back(); else MTH.go('/'); }}>‹</button>
        <h1>الإشعارات</h1>
      </div>
      ${list.length ? html`<div class="stack">
        ${list.map(function (n) {
          return html`<div class="card" key=${n.id} style=${n.read ? null : { borderColor: '#bfdbfe', background: '#f8fbff' }}>
            <div class="between">
              <b style=${{ fontSize: '14px' }}>${n.title}</b>
              <span class="small muted">${fmtDate(n.date)}</span>
            </div>
            <p class="small muted" style=${{ marginTop: '4px' }}>${n.body}</p>
          </div>`;
        })}
      </div>` : html`<div class="empty">
        <div class="e-ico">🔔</div>
        <b>لا إشعارات</b>
        <div class="small">ستظهر هنا تحديثات الطلبات.</div>
      </div>`}
    </div>`;
  }

  MTH.views = MTH.views || {};
  MTH.views.Notifications = NotificationsView;
})();
