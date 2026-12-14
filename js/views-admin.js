/* ============================================================
   متحتاج — لوحة الإدارة (js/views-admin.js)
   إحصاءات / متاجر وموافقات / منتجات / طلبات / إعدادات
   ============================================================ */
(function () {
  'use strict';

  var MTH = (window.MTH = window.MTH || {});
  var S = MTH.store;
  var D = MTH.data;
  var useState = React.useState;

  function isAdmin() {
    var u = S.get().user;
    return !!u && u.role === 'admin';
  }

  function Gate() {
    return html`<div class="page">
      <div class="card" style="margin-top:20px">
        <h3>لوحة الإدارة تحتاج دخول إدارة</h3>
        <p class="small muted" style="margin-top:6px">سجّل الدخول بحساب الإدارة التجريبي. الفصل بين الأدوار هنا في الواجهة فقط.</p>
        <div class="btn-row" style="margin-top:12px">
          <a class="btn" href="#/login">تسجيل الدخول</a>
          <a class="btn ghost" href="#/">الرئيسية</a>
        </div>
      </div>
    </div>`;
  }

  function Tabs(props) {
    return html`<div class="admin-tabs">
      ${props.items.map(function (it) {
        return html`<a class=${'chip' + (props.active === it.id ? ' on' : '')} key=${it.id} href=${it.href}>${it.label}</a>`;
      })}
    </div>`;
  }

  var TABS = [
    { id: 'home', label: 'نظرة عامة', href: '#/admin' },
    { id: 'stores', label: 'المتاجر', href: '#/admin/stores' },
    { id: 'products', label: 'المنتجات', href: '#/admin/products' },
    { id: 'orders', label: 'الطلبات', href: '#/admin/orders' },
    { id: 'settings', label: 'الإعدادات', href: '#/admin/settings' }
  ];

  function AdminHome() {
    if (!isAdmin()) return html`<${Gate} />`;
    var st = S.stats();
    var pending = S.pendingStores();
    return html`<div class="page">
      <div class="page-head"><h1>لوحة الإدارة</h1></div>
      <${Tabs} active="home" items=${TABS} />
      <div class="tile-grid">
        <div class="stat"><div class="s-label">المتاجر</div><div class="s-value">${st.stores}</div><div class="s-note">${st.approvedStores} معتمد</div></div>
        <div class="stat"><div class="s-label">المنتجات</div><div class="s-value">${st.products}</div><div class="s-note">في كل المتاجر</div></div>
        <div class="stat"><div class="s-label">الطلبات</div><div class="s-value">${st.orders}</div><div class="s-note">تجريبية</div></div>
        <div class="stat"><div class="s-label">إجمالي المبيعات</div><div class="s-value" style="font-size:16px">${S.money(st.sales)}</div><div class="s-note">بدون الملغاة</div></div>
      </div>

      <div class="section-head" style="margin-top:16px"><h2>طلبات انضمام (${pending.length})</h2></div>
      ${pending.length ? pending.map(function (s) {
        return html`<div class="card" key=${s.id} style="margin-bottom:10px">
          <div class="between">
            <div><b>${s.name}</b><div class="small muted">${s.city} — ${s.area} · ${s.owner}</div></div>
            <span class="pill warn">قيد المراجعة</span>
          </div>
          <p class="small muted" style="margin-top:6px">${s.desc}</p>
          <div class="btn-row" style="margin-top:10px">
            <button class="btn sm" type="button" onClick=${function () { S.setStoreApproval(s.id, 'approved'); MTH.toast('تم اعتماد ' + s.name); }}>اعتماد</button>
            <button class="btn sm danger" type="button" onClick=${function () { S.setStoreApproval(s.id, 'rejected'); MTH.toast('رُفض ' + s.name); }}>رفض</button>
          </div>
        </div>`;
      }) : html`<div class="card small muted">لا طلبات انضمام معلقة الآن.</div>`}

      <div class="card" style="margin-top:12px">
        <h3>ملاحظة صلاحيات</h3>
        <p class="small muted">العميل يرى المتجر، والبائع يرى متجره فقط، والإدارة ترى الكل. هذا الفصل في الواجهة فقط وليس مصادقة حقيقية، ولا يوجد خادم يفرضه.</p>
      </div>
    </div>`;
  }

  function AdminStores() {
    if (!isAdmin()) return html`<${Gate} />`;
    var stores = S.get().stores;
    return html`<div class="page">
      <div class="page-head"><h1>المتاجر</h1></div>
      <${Tabs} active="stores" items=${TABS} />
      <div class="card">
        ${stores.map(function (s) {
          return html`<div class="data-row" key=${s.id}>
            <span class="dr-main">
              <b>${s.name}</b>
              <span class="small muted">${s.city} — ${s.area} · ${s.owner}</span>
            </span>
            <span class=${'pill ' + (s.approval === 'approved' ? 'ok' : s.approval === 'pending' ? 'warn' : 'bad')}>
              ${s.approval === 'approved' ? 'معتمد' : s.approval === 'pending' ? 'معلق' : 'مرفوض'}
            </span>
            <span class="dr-actions">
              ${s.approval !== 'approved' ? html`<button class="btn sm" type="button" onClick=${function () { S.setStoreApproval(s.id, 'approved'); MTH.toast('اعتُمد المتجر'); }}>اعتماد</button>` : null}
              ${s.approval === 'approved' ? html`<button class="btn sm ghost" type="button" onClick=${function () { S.setStoreOpen(s.id, !s.open); MTH.toast(s.open ? 'أُغلق المتجر' : 'فُتح المتجر'); }}>${s.open ? 'إغلاق' : 'فتح'}</button>` : null}
              ${s.approval !== 'rejected' ? html`<button class="btn sm danger" type="button" onClick=${function () { S.setStoreApproval(s.id, 'rejected'); MTH.toast('رُفض المتجر'); }}>رفض</button>` : null}
            </span>
          </div>`;
        })}
      </div>
    </div>`;
  }

  function AdminProducts() {
    if (!isAdmin()) return html`<${Gate} />`;
    var list = S.get().products;
    return html`<div class="page">
      <div class="page-head"><h1>المنتجات (${list.length})</h1></div>
      <${Tabs} active="products" items=${TABS} />
      <div class="card">
        ${list.map(function (p) {
          var s = S.storeById(p.storeId);
          return html`<div class="data-row" key=${p.id}>
            <span class="dr-main">
              <b>${p.name}</b>
              <span class="small muted">${s ? s.name : '—'} · ${S.money(p.price)} · مخزون ${p.stock}</span>
            </span>
            <span class="dr-actions">
              <button class="btn sm danger" type="button" onClick=${function () {
                if (window.confirm('حذف المنتج: ' + p.name + '؟')) { S.deleteProduct(p.id); MTH.toast('حُذف المنتج'); }
              }}>حذف</button>
            </span>
          </div>`;
        })}
      </div>
    </div>`;
  }

  function AdminOrders() {
    if (!isAdmin()) return html`<${Gate} />`;
    var orders = S.get().orders;
    return html`<div class="page">
      <div class="page-head"><h1>الطلبات (${orders.length})</h1></div>
      <${Tabs} active="orders" items=${TABS} />
      ${orders.map(function (o) {
        var t = S.orderTotals(o);
        return html`<div class="card" key=${o.id} style="margin-bottom:10px">
          <div class="between">
            <div><b>${o.id}</b><div class="small muted">${MTH.ui.fmtDate(o.createdAt)} · ${o.customer.name}</div></div>
            <span class="pill">${S.money(t.total)}</span>
          </div>
          <div class="small muted" style="margin-top:6px">${o.items.map(function (it) { return it.name + ' × ' + it.qty; }).join('، ')}</div>
          <div class="field" style="margin-top:10px;margin-bottom:0">
            <label>تحديث الحالة</label>
            <select class="input" value=${o.status} onChange=${function (e) { S.updateOrderStatus(o.id, e.target.value); MTH.toast('حُدّثت حالة ' + o.id); }}>
              ${D.allStatuses.map(function (s) { return html`<option value=${s} key=${s}>${s}</option>`; })}
            </select>
          </div>
        </div>`;
      })}
    </div>`;
  }

  function AdminSettings() {
    if (!isAdmin()) return html`<${Gate} />`;
    var st = S.get().settings;
    var s1 = useState(String(st.shippingFee));
    var fee = s1[0];
    var setFee = s1[1];
    var s2 = useState(String(st.freeShippingAbove));
    var free = s2[0];
    var setFree = s2[1];

    function save(e) {
      e.preventDefault();
      S.updateSettings({ shippingFee: Number(fee) || 0, freeShippingAbove: Number(free) || 0 });
      MTH.toast('حُفظت الإعدادات (محليًا)');
    }

    return html`<div class="page">
      <div class="page-head"><h1>الإعدادات</h1></div>
      <${Tabs} active="settings" items=${TABS} />
      <form class="card" onSubmit=${save}>
        <h3>التوصيل</h3>
        <div class="form-grid" style="margin-top:10px">
          <div class="field"><label>رسوم التوصيل (د.ع)</label><input class="input" type="number" min="0" value=${fee} onInput=${function (e) { setFee(e.target.value); }} /></div>
          <div class="field"><label>توصيل مجاني فوق (د.ع)</label><input class="input" type="number" min="0" value=${free} onInput=${function (e) { setFree(e.target.value); }} /></div>
        </div>
        <button class="btn block" type="submit">حفظ الإعدادات</button>
      </form>

      <div class="card">
        <h3>البيانات</h3>
        <p class="small muted">إعادة الضبط تُرجع المتاجر والمنتجات والطلبات والإعدادات إلى حالتها الأصلية، وتمسح السلة والمفضلة والحساب.</p>
        <button class="btn ghost block" type="button" style="margin-top:10px" onClick=${function () {
          if (window.confirm('إعادة ضبط كل البيانات المحلية؟')) { S.resetAll(); MTH.toast('أُعيد ضبط البيانات'); MTH.go('/'); }
        }}>إعادة ضبط البيانات التجريبية</button>
      </div>

      <${'div'} class="demo-strip">⚠️ <span>لوحة الإدارة تجريبية: لا تُغيّر أي شيء حقيقي، وكل التعديلات محفوظة في متصفحك فقط.</span></div>
    </div>`;
  }

  MTH.views = Object.assign(MTH.views || {}, {
    AdminHome: AdminHome,
    AdminStores: AdminStores,
    AdminProducts: AdminProducts,
    AdminOrders: AdminOrders,
    AdminSettings: AdminSettings
  });
})();
