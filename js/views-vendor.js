/* ============================================================
   متحتاج — لوحة البائع (js/views-vendor.js)
   متجري / منتجاتي / الطلبات — كلها محلية وتجريبية.
   ============================================================ */
(function () {
  'use strict';

  var MTH = (window.MTH = window.MTH || {});
  var S = MTH.store;
  var D = MTH.data;
  var useState = React.useState;

  function currentStore() {
    var u = S.get().user;
    if (!u || u.role !== 'vendor' || !u.storeId) return null;
    return S.storeById(u.storeId);
  }

  function Gate() {
    return html`<div class="page">
      <div class="card" style="margin-top:20px">
        <h3>لوحة البائع تحتاج دخول بائع</h3>
        <p class="small muted" style="margin-top:6px">سجّل الدخول بحساب البائع التجريبي (سوق البركة) أو بحساب إدارة. الصلاحيات هنا مفصولة بالواجهة فقط، ولا توجد مصادقة حقيقية.</p>
        <div class="btn-row" style="margin-top:12px">
          <a class="btn" href="#/login">تسجيل الدخول</a>
          <a class="btn ghost" href="#/">الرئيسية</a>
        </div>
      </div>
    </div>`;
  }

  function Tabs(props) {
    var items = props.items;
    return html`<div class="admin-tabs">
      ${items.map(function (it) {
        return html`<a class=${'chip' + (props.active === it.id ? ' on' : '')} key=${it.id} href=${it.href}>${it.label}</a>`;
      })}
    </div>`;
  }

  function VendorHome() {
    var st = currentStore();
    if (!st) return html`<${Gate} />`;
    var stats = S.storeStats(st.id);
    return html`<div class="page">
      <div class="page-head"><h1>لوحة البائع</h1></div>
      <${Tabs} active="home" items=${[{ id: 'home', label: 'متجري', href: '#/vendor' }, { id: 'products', label: 'منتجاتي', href: '#/vendor/products' }, { id: 'orders', label: 'الطلبات', href: '#/vendor/orders' }]} />

      <div class="card">
        <div class="between">
          <div>
            <b style="font-size:16px">${st.name}</b>
            <div class="small muted">${st.city} — ${st.area} · المالك: ${st.owner}</div>
          </div>
          <span class=${'pill ' + (st.open ? 'ok' : 'bad')}>${st.open ? 'مفتوح' : 'مغلق'}</span>
        </div>
        <p class="small muted" style="margin-top:8px">${st.desc}</p>
        <button class="btn ${st.open ? 'ghost' : ''} block" type="button" style="margin-top:12px"
          onClick=${function () { S.setStoreOpen(st.id, !st.open); MTH.toast(st.open ? 'المتجر مغلق الآن' : 'المتجر مفتوح الآن'); }}>
          ${st.open ? 'إغلاق المتجر مؤقتًا' : 'فتح المتجر'}
        </button>
      </div>

      <div class="tile-grid" style="margin-top:12px">
        <div class="stat"><div class="s-label">المنتجات</div><div class="s-value">${stats.products}</div></div>
        <div class="stat"><div class="s-label">الطلبات</div><div class="s-value">${stats.orders}</div></div>
        <div class="stat" style="grid-column:span 2"><div class="s-label">إجمالي المبيعات (محسوب من الطلبات)</div><div class="s-value">${S.money(stats.sales)}</div><div class="s-note">لا يشمل الطلبات الملغاة</div></div>
      </div>

      <div class="card" style="margin-top:12px">
        <h3>تذكير</h3>
        <p class="small muted">كل شيء هنا تجريبي ومحفوظ في متصفحك. تعديل الحالات لا يُعلم أي عميل حقيقي.</p>
      </div>
    </div>`;
  }

  var EMOJIS = ['📦', '🍚', '🫙', '🥫', '☕', '👔', '👗', '🎒', '📓', '🖊️', '📱', '🎧', '🔌', '🫖', '🧹', '🌀', '🍳', '🧺', '🕌', '🧴', '💊', '☀️', '🪛', '📏', '💡'];

  function VendorProducts() {
    var st = currentStore();
    if (!st) return html`<${Gate} />`;
    var list = S.productsOfStore(st.id);
    var s1 = useState(false);
    var showForm = s1[0];
    var setShowForm = s1[1];
    var s2 = useState(null);
    var editId = s2[0];
    var setEditId = s2[1];
    var f0 = useState('');
    var name = f0[0];
    var setName = f0[1];
    var f1 = useState('');
    var price = f1[0];
    var setPrice = f1[1];
    var f2 = useState('');
    var old = f2[0];
    var setOld = f2[1];
    var f3 = useState('food');
    var cat = f3[0];
    var setCat = f3[1];
    var f4 = useState('10');
    var stock = f4[0];
    var setStock = f4[1];
    var f5 = useState('📦');
    var emoji = f5[0];
    var setEmoji = f5[1];
    var f6 = useState('');
    var desc = f6[0];
    var setDesc = f6[1];

    function resetForm() {
      setName(''); setPrice(''); setOld(''); setStock('10'); setDesc(''); setEmoji('📦'); setEditId(null); setShowForm(false);
    }

    function startEdit(p) {
      setEditId(p.id);
      setName(p.name); setPrice(String(p.price)); setOld(p.old ? String(p.old) : '');
      setCat(p.cat); setStock(String(p.stock)); setEmoji(p.emoji); setDesc(p.desc || '');
      setShowForm(true);
    }

    function submit(e) {
      e.preventDefault();
      var data = { name: name, price: price, old: old, cat: cat, stock: stock, emoji: emoji, desc: desc, storeId: st.id, unit: 'قطعة' };
      if (editId) {
        S.updateProduct(editId, { name: data.name, price: Number(price) || 0, old: Number(old) || 0, cat: cat, stock: Number(stock) || 0, emoji: emoji, desc: desc });
        MTH.toast('تم تعديل المنتج');
      } else {
        S.addProduct(data);
        MTH.toast('أُضيف المنتج');
      }
      resetForm();
    }

    return html`<div class="page">
      <div class="page-head"><h1>منتجاتي</h1></div>
      <${Tabs} active="products" items=${[{ id: 'home', label: 'متجري', href: '#/vendor' }, { id: 'products', label: 'منتجاتي', href: '#/vendor/products' }, { id: 'orders', label: 'الطلبات', href: '#/vendor/orders' }]} />

      <div class="between" style="margin-bottom:10px">
        <b>${list.length} منتج</b>
        <button class="btn sm" type="button" onClick=${function () { if (showForm && !editId) setShowForm(false); else { resetForm(); setShowForm(true); } }}>
          ${showForm && !editId ? 'إلغاء' : '+ منتج جديد'}
        </button>
      </div>

      ${showForm ? html`<form class="card" onSubmit=${submit} style="margin-bottom:12px">
        <h3>${editId ? 'تعديل منتج' : 'منتج جديد'}</h3>
        <div class="field" style="margin-top:10px"><label>اسم المنتج</label><input class="input" required value=${name} onInput=${function (e) { setName(e.target.value); }} /></div>
        <div class="form-grid">
          <div class="field"><label>السعر (د.ع)</label><input class="input" required type="number" min="0" value=${price} onInput=${function (e) { setPrice(e.target.value); }} /></div>
          <div class="field"><label>السعر قبل الخصم (اختياري)</label><input class="input" type="number" min="0" value=${old} onInput=${function (e) { setOld(e.target.value); }} /></div>
          <div class="field"><label>القسم</label>
            <select class="input" value=${cat} onChange=${function (e) { setCat(e.target.value); }}>
              ${D.categories.map(function (c) { return html`<option value=${c.id} key=${c.id}>${c.name}</option>`; })}
            </select>
          </div>
          <div class="field"><label>المخزون</label><input class="input" type="number" min="0" value=${stock} onInput=${function (e) { setStock(e.target.value); }} /></div>
        </div>
        <div class="field"><label>رمز المنتج</label>
          <div class="opt-row">${EMOJIS.map(function (e2) { return html`<button class=${'opt' + (emoji === e2 ? ' on' : '')} key=${e2} type="button" onClick=${function () { setEmoji(e2); }}>${e2}</button>`; })}</div>
        </div>
        <div class="field"><label>وصف قصير</label><textarea class="input" value=${desc} onInput=${function (e) { setDesc(e.target.value); }}></textarea></div>
        <div class="btn-row">
          <button class="btn" type="submit">${editId ? 'حفظ التعديل' : 'إضافة المنتج'}</button>
          <button class="btn ghost" type="button" onClick=${resetForm}>إلغاء</button>
        </div>
      </form>` : null}

      <div class="card">
        ${list.length ? list.map(function (p) {
          return html`<div class="data-row" key=${p.id}>
            <span class="li-art" style="width:48px;height:48px"><img src=${MTH.ui.artOf(p)} alt="" /></span>
            <span class="dr-main">
              <b>${p.name}</b>
              <span class="small muted">${S.money(p.price)}${p.old > p.price ? ' · قبل ' + S.money(p.old) : ''} · مخزون ${p.stock}</span>
            </span>
            <span class="dr-actions">
              <button class="btn sm ghost" type="button" onClick=${function () { startEdit(p); }}>تعديل</button>
              <button class="btn sm danger" type="button" onClick=${function () {
                if (window.confirm('حذف المنتج: ' + p.name + '؟')) { S.deleteProduct(p.id); MTH.toast('حُذف المنتج'); }
              }}>حذف</button>
            </span>
          </div>`;
        }) : html`<div class="empty"><b>لا منتجات بعد</b><div class="small">أضف أول منتج من الزر أعلاه.</div></div>`}
      </div>
    </div>`;
  }

  function VendorOrders() {
    var st = currentStore();
    if (!st) return html`<${Gate} />`;
    var orders = S.get().orders.filter(function (o) {
      return (o.items || []).some(function (it) { return it.storeId === st.id; });
    });
    return html`<div class="page">
      <div class="page-head"><h1>طلبات متجري</h1></div>
      <${Tabs} active="orders" items=${[{ id: 'home', label: 'متجري', href: '#/vendor' }, { id: 'products', label: 'منتجاتي', href: '#/vendor/products' }, { id: 'orders', label: 'الطلبات', href: '#/vendor/orders' }]} />
      ${orders.length ? orders.map(function (o) {
        var mine = o.items.filter(function (it) { return it.storeId === st.id; });
        var sum = mine.reduce(function (a, it) { return a + it.price * it.qty; }, 0);
        return html`<div class="card" key=${o.id} style="margin-bottom:10px">
          <div class="between">
            <div><b>${o.id}</b><div class="small muted">${MTH.ui.fmtDate(o.createdAt)} · ${o.customer.name}</div></div>
            <span class="pill">${S.money(sum)}</span>
          </div>
          <div class="small muted" style="margin-top:6px">${mine.map(function (it) { return it.name + ' × ' + it.qty; }).join('، ')}</div>
          <div class="small muted">${o.customer.city} — ${o.customer.address}</div>
          <div class="field" style="margin-top:10px;margin-bottom:0">
            <label>حالة الطلب</label>
            <select class="input" value=${o.status} onChange=${function (e) { S.updateOrderStatus(o.id, e.target.value); MTH.toast('حُدّثت حالة ' + o.id); }}>
              ${D.allStatuses.map(function (s) { return html`<option value=${s} key=${s}>${s}</option>`; })}
            </select>
          </div>
        </div>`;
      }) : html`<div class="empty"><b>لا طلبات لهذا المتجر</b><div class="small">أنشئ طلبًا من واجهة المتجر لتراه هنا.</div></div>`}
    </div>`;
  }

  MTH.views = Object.assign(MTH.views || {}, {
    VendorHome: VendorHome,
    VendorProducts: VendorProducts,
    VendorOrders: VendorOrders
  });
})();
