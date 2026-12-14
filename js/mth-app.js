/* ============================================================
   متحتاج — الهيكل والراوتر (js/mth-app.js)
   راوتر hash داخلي بلا أي مكتبة إضافية + شريط تنقل سفلي.
   ============================================================ */
(function () {
  'use strict';

  var MTH = (window.MTH = window.MTH || {});
  var S = MTH.store;
  var useState = React.useState;
  var useEffect = React.useEffect;

  var toastTimer = null;

  MTH.toast = function (text) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = text;
    el.hidden = false;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
      setTimeout(function () { el.hidden = true; }, 250);
    }, 2200);
  };

  MTH.go = function (path) {
    var target = '#' + path;
    if (location.hash === target) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    location.hash = target;
  };

  /* ---------- قراءة المسار ---------- */

  function parseHash() {
    var raw = String(location.hash || '#/').replace(/^#/, '');
    var qi = raw.indexOf('?');
    var path = qi >= 0 ? raw.slice(0, qi) : raw;
    var qs = qi >= 0 ? raw.slice(qi + 1) : '';
    var query = {};
    if (qs) {
      qs.split('&').forEach(function (pair) {
        if (!pair) return;
        var kv = pair.split('=');
        query[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' '));
      });
    }
    if (!path) path = '/';
    var seg = path.split('/').filter(function (x) { return x.length > 0; });
    return { path: path, seg: seg, query: query };
  }

  function resolve(seg) {
    var V = MTH.views;
    var a = seg[0] || '';
    var b = seg[1] || '';

    if (!a) return { Comp: V.Home, title: 'متحتاج — سوق إلكتروني' };
    if (a === 'categories') return { Comp: V.Categories, title: 'الأقسام' };
    if (a === 'category') return { Comp: V.Category, title: 'قسم', id: b };
    if (a === 'stores') return { Comp: V.Stores, title: 'المتاجر' };
    if (a === 'store') return { Comp: V.Store, title: 'متجر', id: b };
    if (a === 'products') return { Comp: V.Products, title: 'المنتجات' };
    if (a === 'product') return { Comp: V.Product, title: 'منتج', id: b };
    if (a === 'search') return { Comp: V.Search, title: 'البحث' };
    if (a === 'cart') return { Comp: V.Cart, title: 'السلة' };
    if (a === 'checkout') return { Comp: V.Checkout, title: 'إتمام الطلب' };
    if (a === 'orders') return { Comp: V.Orders, title: 'طلباتي' };
    if (a === 'order') return { Comp: V.Order, title: 'تفاصيل الطلب', id: b };
    if (a === 'favorites') return { Comp: V.Favorites, title: 'المفضلة' };
    if (a === 'notifications') return { Comp: V.Notifications, title: 'الإشعارات' };
    if (a === 'profile') return { Comp: V.Profile, title: 'حسابي' };
    if (a === 'login') return { Comp: V.Login, title: 'تسجيل الدخول' };
    if (a === 'register') return { Comp: V.Register, title: 'إنشاء حساب' };
    if (a === 'contact') return { Comp: V.Contact, title: 'اتصل بنا' };
    if (a === 'about') return { Comp: V.About, title: 'من نحن' };
    if (a === 'privacy') return { Comp: V.Privacy, title: 'الخصوصية' };
    if (a === 'terms') return { Comp: V.Terms, title: 'الشروط' };

    if (a === 'vendor') {
      if (b === 'products') return { Comp: V.VendorProducts, title: 'منتجاتي' };
      if (b === 'orders') return { Comp: V.VendorOrders, title: 'طلبات المتجر' };
      return { Comp: V.VendorHome, title: 'لوحة البائع' };
    }
    if (a === 'admin') {
      if (b === 'stores') return { Comp: V.AdminStores, title: 'المتاجر' };
      if (b === 'products') return { Comp: V.AdminProducts, title: 'المنتجات' };
      if (b === 'orders') return { Comp: V.AdminOrders, title: 'الطلبات' };
      if (b === 'settings') return { Comp: V.AdminSettings, title: 'الإعدادات' };
      return { Comp: V.AdminHome, title: 'لوحة الإدارة' };
    }

    return { Comp: V.NotFound, title: 'صفحة غير موجودة' };
  }

  /* ---------- شريط علوي وتنقل ---------- */

  function TopBar() {
    var unread = S.unreadCount();
    return html`<header class="topbar">
      <div class="topbar-inner">
        <a class="brand" href="#/">
          <img src="logo.svg" alt="متحتاج" width="34" height="34" />
          <span>متحتاج<small>سوق إلكتروني · نسخة تجريبية</small></span>
        </a>
        <div class="topbar-actions">
          <button class="icon-btn" type="button" title="بحث" onClick=${function () { MTH.go('/search'); }}>🔍</button>
          <button class="icon-btn" type="button" title="الإشعارات" onClick=${function () { MTH.go('/notifications'); }}>
            🔔
            ${unread ? html`<span class="badge-dot">${unread > 9 ? '9+' : unread}</span>` : null}
          </button>
        </div>
      </div>
    </header>`;
  }

  function BottomNav(props) {
    var count = S.cartCount();
    var a = props.seg[0] || '';
    var isHome = a === '';
    var items = [
      { id: 'cart', label: 'السلة', icon: '🛒', href: '#/cart', on: a === 'cart' || a === 'checkout', badge: count },
      { id: 'stores', label: 'المتاجر', icon: '🏪', href: '#/stores', on: a === 'stores' || a === 'store' },
      { id: 'home', label: 'الرئيسية', icon: '🏠', href: '#/', on: isHome },
      { id: 'orders', label: 'طلباتي', icon: '🧾', href: '#/orders', on: a === 'orders' || a === 'order' },
      { id: 'profile', label: 'حسابي', icon: '👤', href: '#/profile', on: a === 'profile' || a === 'login' || a === 'register' }
    ];
    return html`<nav class="bottom-nav" aria-label="تنقل أساسي">
      <div class="bottom-nav-inner">
        ${items.map(function (it) {
          return html`<a class=${'nav-item' + (it.on ? ' on' : '')} key=${it.id} href=${it.href} aria-current=${it.on ? 'page' : 'false'}>
            <span class="ni" aria-hidden="true">${it.icon}</span>
            <span>${it.label}</span>
            ${it.badge ? html`<span class="nav-badge">${it.badge > 9 ? '9+' : it.badge}</span>` : null}
          </a>`;
        })}
      </div>
    </nav>`;
  }

  function Footer() {
    return html`<footer class="footer">
      <div class="wrap">
        <b style="color:var(--ink)">متحتاج</b> — سوق إلكتروني عربي.
        <div class="small muted" style="margin-top:4px">نسخة تجريبية للعرض فقط: بيانات وهمية، بلا دفع أو شحن أو حسابات حقيقية.</div>
        <div class="f-links">
          <a href="#/about">من نحن</a>
          <a href="#/contact">اتصل بنا</a>
          <a href="#/privacy">الخصوصية</a>
          <a href="#/terms">الشروط</a>
          <a href="#/vendor">لوحة البائع</a>
          <a href="#/admin">الإدارة</a>
        </div>
        <div class="small">© 2026 متحتاج — نسخة تجريبية</div>
      </div>
    </footer>`;
  }

  /* ---------- التطبيق ---------- */

  function App() {
    var h = useState(location.hash || '#/');
    var hash = h[0];
    var setHash = h[1];
    var t = useState(0);
    var tick = t[1];

    useEffect(function () {
      var unsub = S.subscribe(function () { tick(function (v) { return v + 1; }); });
      function onHash() {
        setHash(location.hash || '#/');
        window.scrollTo(0, 0);
      }
      window.addEventListener('hashchange', onHash);
      return function () {
        unsub();
        window.removeEventListener('hashchange', onHash);
      };
    }, []);

    var route = parseHash();
    var match = resolve(route.seg);
    var Comp = match.Comp;

    useEffect(function () {
      document.title = (match.title ? match.title + ' · ' : '') + 'متحتاج';
    }, [hash]);

    return html`<div class="app">
      <${TopBar} />
      <main class="wrap" key=${hash + '|' + tick}>
        ${Comp ? html`<${Comp} id=${match.id} query=${route.query} seg=${route.seg} />` : html`<div class="page"><div class="empty">الصفحة غير متوفرة</div></div>`}
      </main>
      <${Footer} />
      <${BottomNav} seg=${route.seg} />
    </div>`;
  }

  function boot() {
    var root = document.getElementById('root');
    if (!root) return;
    try {
      ReactDOM.createRoot(root).render(html`<${App} />`);
    } catch (e) {
      root.innerHTML = '<div class="boot"><p>تعذّر تحميل التطبيق. تأكد من اتصال الإنترنت لتحميل مكتبات React من CDN.</p></div>';
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
