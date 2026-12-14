/* ============================================================
   متحتاج — واجهة المتجر (js/views-shop.js)
   كل الشاشات التي يراها العميل. مبنية على React 18 UMD + htm.
   ============================================================ */
(function () {
  'use strict';

  var MTH = (window.MTH = window.MTH || {});
  var S = MTH.store;
  var D = MTH.data;
  var useState = React.useState;
  var useMemo = React.useMemo;
  var useEffect = React.useEffect;

  var artCache = {};

  function artOf(p) {
    var key = p.emoji + '|' + (p.art ? p.art.join(',') : '');
    if (!artCache[key]) {
      var a = p.art || ['#e0f2fe', '#7dd3fc'];
      artCache[key] = MTH.art.svg(p.emoji, a[0], a[1]);
    }
    return artCache[key];
  }

  function storeArt(s) {
    var key = 'store|' + s.icon + '|' + (s.art ? s.art.join(',') : '');
    if (!artCache[key]) {
      var a = s.art || ['#0b63d6', '#38bdf8'];
      artCache[key] = MTH.art.svg(s.icon, a[0], a[1], 160);
    }
    return artCache[key];
  }

  function fmtDate(iso) {
    try {
      return new Intl.DateTimeFormat('ar-IQ-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));
    } catch (e) {
      return String(iso).slice(0, 10);
    }
  }

  function approvedStore(id) {
    var s = S.storeById(id);
    return s && s.approval === 'approved' ? s : null;
  }

  function visibleProducts() {
    return S.get().products.filter(function (p) { return !!approvedStore(p.storeId); });
  }

  function sortProducts(list, sort) {
    var arr = list.slice();
    if (sort === 'price-asc') arr.sort(function (a, b) { return a.price - b.price; });
    else if (sort === 'price-desc') arr.sort(function (a, b) { return b.price - a.price; });
    else if (sort === 'rating') arr.sort(function (a, b) { return b.rating - a.rating; });
    else arr.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
    return arr;
  }

  function searchProducts(list, q) {
    var term = String(q || '').trim().toLowerCase();
    if (!term) return list;
    return list.filter(function (p) {
      var s = S.storeById(p.storeId);
      var hay = (p.name + ' ' + (p.desc || '') + ' ' + (s ? s.name + ' ' + s.city : '')).toLowerCase();
      return hay.indexOf(term) >= 0;
    });
  }

  /* ---------- مكوّنات مشتركة ---------- */

  function DemoNote(props) {
    return html`<div class="demo-strip">
      <span aria-hidden="true">⚠️</span>
      <span>${props.text || 'نسخة تجريبية: كل الأسماء والأسعار والمتاجر وهمية، والدخول والدفع والطلبات لا تُنفَّذ فعليًا. لا تُدخل بيانات دفع حقيقية.'}</span>
    </div>`;
  }

  function Stars(props) {
    var r = Number(props.rating) || 0;
    var n = Number(props.reviews) || 0;
    if (!r) return html`<span class="p-rate muted">لا تقييمات بعد</span>`;
    return html`<span class="p-rate">★ ${r.toFixed(1)}${n ? ' (' + n + ')' : ''}</span>`;
  }

  function ProductCard(props) {
    var p = props.p;
    var st = S.storeById(p.storeId);
    var fav = S.isFav(p.id);
    var off = S.discountOf(p.price, p.old);
    return html`<article class="product-card">
      <div class="p-art" onClick=${function () { MTH.go('/product/' + p.id); }}>
        <img src=${artOf(p)} alt=${p.name} loading="lazy" />
        ${off ? html`<span class="p-off">−${off}%</span>` : null}
        <button class="p-fav" type="button" title="المفضلة"
          onClick=${function (e) { e.stopPropagation(); S.toggleFav(p.id); MTH.toast(fav ? 'أُزيل من المفضلة' : 'أُضيف إلى المفضلة'); }}>${fav ? '❤️' : '🤍'}</button>
      </div>
      <div class="p-body" onClick=${function () { MTH.go('/product/' + p.id); }}>
        <div class="p-name">${p.name}</div>
        <div class="p-store">${st ? st.name : 'متجر محذوف'}</div>
        <div class="p-prices">
          <span class="p-price">${S.money(p.price)}</span>
          ${p.old && p.old > p.price ? html`<span class="p-old">${S.money(p.old)}</span>` : null}
        </div>
        <div class="between">
          <${Stars} rating=${p.rating} reviews=${p.reviews} />
          ${st && !st.open ? html`<span class="pill bad">مغلق</span>` : null}
        </div>
      </div>
    </article>`;
  }

  function StoreCard(props) {
    var s = props.s;
    return html`<a class="store-card" href=${'#/store/' + s.id}>
      <span class="store-logo"><img src=${storeArt(s)} alt="" width="52" height="52" style="border-radius:13px" /></span>
      <span class="store-meta">
        <b>${s.name}</b>
        <span>${s.city} — ${s.area}</span>
        <span>${s.open ? 'يستقبل طلبات الآن' : 'مغلق مؤقتًا'} · ${s.reviews ? '★ ' + s.rating + ' (' + s.reviews + ')' : 'جديد'}</span>
      </span>
      <span class=${'status-pill ' + (s.open ? 'open' : 'closed')}>${s.open ? 'مفتوح' : 'مغلق'}</span>
    </a>`;
  }

  function Empty(props) {
    return html`<div class="empty">
      <div class="e-ico">${props.icon || '📦'}</div>
      <b>${props.title || 'لا يوجد شيء هنا بعد'}</b>
      <div class="small">${props.text || ''}</div>
      ${props.action ? html`<div style="margin-top:12px"><a class="btn sm ghost" href=${props.href || '#/'}>${props.action}</a></div>` : null}
    </div>`;
  }

  function PageHead(props) {
    return html`<div class="page-head">
      <button class="back" type="button" title="رجوع" onClick=${function () { if (history.length > 1) history.back(); else MTH.go('/'); }}>‹</button>
      <h1>${props.title}</h1>
    </div>`;
  }

  function SearchBox(props) {
    var st = useState(props.value || '');
    var v = st[0];
    var setV = st[1];
    return html`<form class="searchbar" onSubmit=${function (e) {
      e.preventDefault();
      MTH.go('/search?q=' + encodeURIComponent(v.trim()));
    }}>
      <span class="s-icon" aria-hidden="true">🔍</span>
      <input type="search" value=${v} placeholder=${props.placeholder || 'ابحث عن منتج أو متجر…'}
        onInput=${function (e) { setV(e.target.value); if (props.onInput) props.onInput(e.target.value); }} />
    </form>`;
  }

  /* ---------- الرئيسية ---------- */

  function HomeView() {
    var st = S.get();
    var prods = visibleProducts();
    var featured = prods.filter(function (p) { return p.featured; }).slice(0, 6);
    var latest = sortProducts(prods, 'newest').slice(0, 8);
    var openStores = st.stores.filter(function (s) { return s.approval === 'approved' && s.open; }).slice(0, 4);
    return html`<div class="page">
      <div class="hero-search"><${SearchBox} /></div>

      <section class="banner">
        <h1>تسوّق بكل سهولة من متاجر متحتاج</h1>
        <p>متاجر محلية في مدينة واحدة، سلة واحدة، وطلب واحد. هذه نسخة تجريبية للعرض فقط.</p>
        <a class="banner-cta" href="#/products">تصفّح المنتجات ←</a>
      </section>

      <${DemoNote} />

      <section class="section">
        <div class="section-head">
          <h2>الأقسام</h2>
          <a class="more" href="#/categories">كل الأقسام ←</a>
        </div>
        <div class="cat-grid">
          ${D.categories.map(function (c) {
            return html`<a class="cat-tile" key=${c.id} href=${'#/category/' + c.id}>
              <span class="cat-ico" style=${'background:' + c.art[0]}>${c.icon}</span>
              <b>${c.name}</b>
            </a>`;
          })}
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <h2>متاجر مفتوحة الآن</h2>
          <a class="more" href="#/stores">كل المتاجر ←</a>
        </div>
        <div class="store-list">
          ${openStores.map(function (s) { return html`<${StoreCard} s=${s} key=${s.id} />`; })}
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <h2>منتجات مميزة</h2>
          <span class="sub">عليها خصم أو مطلوبة أكثر</span>
        </div>
        <div class="product-grid">
          ${featured.map(function (p) { return html`<${ProductCard} p=${p} key=${p.id} />`; })}
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <h2>أحدث المنتجات</h2>
          <a class="more" href="#/products">الكل ←</a>
        </div>
        <div class="product-grid">
          ${latest.map(function (p) { return html`<${ProductCard} p=${p} key=${p.id} />`; })}
        </div>
      </section>
    </div>`;
  }

  /* ---------- الأقسام ---------- */

  function CategoriesView() {
    var prods = visibleProducts();
    return html`<div class="page">
      <${PageHead} title="الأقسام" />
      <div class="cat-grid">
        ${D.categories.map(function (c) {
          var n = prods.filter(function (p) { return p.cat === c.id; }).length;
          return html`<a class="cat-tile" key=${c.id} href=${'#/category/' + c.id} style="min-height:112px">
            <span class="cat-ico" style=${'background:' + c.art[0]}>${c.icon}</span>
            <b>${c.name}</b>
            <span class="small muted">${n} منتج</span>
          </a>`;
        })}
      </div>
    </div>`;
  }

  function CategoryView(props) {
    var c = S.categoryById(props.id);
    if (!c) return html`<${NotFoundView} />`;
    var list = sortProducts(visibleProducts().filter(function (p) { return p.cat === c.id; }), 'newest');
    return html`<div class="page">
      <${PageHead} title=${c.name} />
      <div class="card">
        <div class="row">
          <span class="cat-ico" style=${'background:' + c.art[0]}>${c.icon}</span>
          <div>
            <b>${c.name}</b>
            <div class="small muted">${c.desc}</div>
          </div>
        </div>
      </div>
      <div class="section-head" style="margin-top:16px"><h2>${list.length} منتج</h2></div>
      ${list.length ? html`<div class="product-grid">
        ${list.map(function (p) { return html`<${ProductCard} p=${p} key=${p.id} />`; })}
      </div>` : html`<${Empty} icon="🍽️" title="لا توجد منتجات في هذا القسم" text="جرّب قسمًا آخر أو أضف منتجات من لوحة البائع." action="كل المنتجات" href="#/products" />`}
    </div>`;
  }

  /* ---------- المتاجر ---------- */

  function StoresView() {
    var st = S.get();
    var s1 = useState('');
    var q = s1[0];
    var setQ = s1[1];
    var s2 = useState('all');
    var status = s2[0];
    var setStatus = s2[1];
    var list = st.stores.filter(function (s) {
      if (s.approval !== 'approved') return false;
      if (status === 'open' && !s.open) return false;
      if (status === 'closed' && s.open) return false;
      if (q.trim()) {
        var hay = (s.name + ' ' + s.city + ' ' + s.area).toLowerCase();
        if (hay.indexOf(q.trim().toLowerCase()) < 0) return false;
      }
      return true;
    });
    return html`<div class="page">
      <${PageHead} title="المتاجر" />
      <div class="searchbar">
        <span class="s-icon">🔍</span>
        <input type="search" placeholder="ابحث باسم المتجر أو المنطقة…" value=${q} onInput=${function (e) { setQ(e.target.value); }} />
      </div>
      <div class="chips">
        ${[['all', 'الكل'], ['open', 'مفتوح الآن'], ['closed', 'مغلق']].map(function (it) {
          return html`<button class=${'chip' + (status === it[0] ? ' on' : '')} key=${it[0]}
            onClick=${function () { setStatus(it[0]); }}>${it[1]}</button>`;
        })}
      </div>
      ${list.length ? html`<div class="store-list">
        ${list.map(function (s) { return html`<${StoreCard} s=${s} key=${s.id} />`; })}
      </div>` : html`<${Empty} icon="🏪" title="ما لقينا متجرًا مطابقًا" text="جرّب اسمًا آخر أو أزل الفلتر." />`}
    </div>`;
  }

  function StoreView(props) {
    var st = S.storeById(props.id);
    if (!st || st.approval !== 'approved') return html`<${NotFoundView} />`;
    var list = sortProducts(S.productsOfStore(st.id), 'newest');
    var waText = encodeURIComponent('مرحبًا، وجدت متجر ' + st.name + ' على منصة متحتاج وأرغب بالاستفسار عن منتج.');
    var wa = 'https://wa.me/?text=' + waText;
    return html`<div class="page">
      <${PageHead} title="تفاصيل المتجر" />
      <div class="card">
        <div class="row">
          <span class="store-logo" style="width:64px;height:64px"><img src=${storeArt(st)} alt="" width="64" height="64" style="border-radius:16px" /></span>
          <div style="min-width:0">
            <b style="font-size:17px">${st.name}</b>
            <div class="small muted">${st.city} — ${st.area} · منذ ${st.since}</div>
            <div class="row" style="gap:6px">
              <${Stars} rating=${st.rating} reviews=${st.reviews} />
              <span class=${'status-pill ' + (st.open ? 'open' : 'closed')}>${st.open ? 'مفتوح' : 'مغلق'}</span>
            </div>
          </div>
        </div>
        <p class="small muted" style="margin-top:10px">${st.desc}</p>
        <div class="btn-row" style="margin-top:12px">
          <a class="btn ghost" href=${wa} target="_blank" rel="noopener noreferrer">💬 واتساب المتجر</a>
          <a class="btn" href="#/products">تصفّح المنتجات</a>
        </div>
        <div class="small muted" style="margin-top:8px">زر واتساب يفتح واتساب لاختيار جهة الاتصال — رقم المتجر غير مربوط في النسخة التجريبية.</div>
      </div>

      <div class="section-head" style="margin-top:18px"><h2>منتجات المتجر (${list.length})</h2></div>
      ${list.length ? html`<div class="product-grid">
        ${list.map(function (p) { return html`<${ProductCard} p=${p} key=${p.id} />`; })}
      </div>` : html`<${Empty} icon="📦" title="لا منتجات معروضة بعد" text="هذا المتجر لم يضف منتجات حتى الآن." />`}
    </div>`;
  }

  /* ---------- المنتجات والفلاتر ---------- */

  function ProductsView(props) {
    var q0 = props.query || {};
    var s1 = useState(q0.q || '');
    var q = s1[0];
    var setQ = s1[1];
    var s2 = useState(q0.cat || '');
    var cat = s2[0];
    var setCat = s2[1];
    var s3 = useState('all');
    var area = s3[0];
    var setArea = s3[1];
    var s4 = useState(false);
    var openOnly = s4[0];
    var setOpenOnly = s4[1];
    var s5 = useState('newest');
    var sort = s5[0];
    var setSort = s5[1];

    var list = useMemo(function () {
      var arr = visibleProducts();
      if (cat) arr = arr.filter(function (p) { return p.cat === cat; });
      if (area !== 'all') arr = arr.filter(function (p) { var st = S.storeById(p.storeId); return st && st.city === area; });
      if (openOnly) arr = arr.filter(function (p) { var st = S.storeById(p.storeId); return st && st.open; });
      arr = searchProducts(arr, q);
      return sortProducts(arr, sort);
    }, [q, cat, area, openOnly, sort, S.get().products.length]);

    var cities = [];
    S.get().stores.forEach(function (s) { if (cities.indexOf(s.city) < 0) cities.push(s.city); });

    return html`<div class="page">
      <${PageHead} title="كل المنتجات" />
      <div class="searchbar">
        <span class="s-icon">🔍</span>
        <input type="search" placeholder="ابحث بالاسم أو الوصف…" value=${q} onInput=${function (e) { setQ(e.target.value); }} />
      </div>
      <div class="chips">
        <button class=${'chip' + (cat === '' ? ' on' : '')} onClick=${function () { setCat(''); }}>كل الأقسام</button>
        ${D.categories.map(function (c) {
          return html`<button class=${'chip' + (cat === c.id ? ' on' : '')} key=${c.id} onClick=${function () { setCat(c.id); }}>${c.icon} ${c.name}</button>`;
        })}
      </div>
      <div class="card" style="padding:12px">
        <div class="form-grid">
          <div class="field" style="margin:0">
            <label>المنطقة</label>
            <select class="input" value=${area} onChange=${function (e) { setArea(e.target.value); }}>
              <option value="all">كل المناطق</option>
              ${cities.map(function (c) { return html`<option value=${c} key=${c}>${c}</option>`; })}
            </select>
          </div>
          <div class="field" style="margin:0">
            <label>الترتيب</label>
            <select class="input" value=${sort} onChange=${function (e) { setSort(e.target.value); }}>
              <option value="newest">الأحدث</option>
              <option value="price-asc">السعر: الأقل أولًا</option>
              <option value="price-desc">السعر: الأعلى أولًا</option>
              <option value="rating">الأعلى تقييمًا</option>
            </select>
          </div>
        </div>
        <label class="row" style="margin-top:10px;font-size:13.5px">
          <input type="checkbox" checked=${openOnly} onChange=${function (e) { setOpenOnly(e.target.checked); }} />
          المتاجر المفتوحة فقط
        </label>
      </div>
      <div class="section-head" style="margin-top:14px"><h2>${list.length} نتيجة</h2></div>
      ${list.length ? html`<div class="product-grid">
        ${list.map(function (p) { return html`<${ProductCard} p=${p} key=${p.id} />`; })}
      </div>` : html`<${Empty} icon="🔍" title="ما لقينا منتجًا مطابقًا" text="جرّب كلمة أوسع أو أزل بعض الفلاتر." action="إعادة الضبط" href="#/products" />`}
    </div>`;
  }

  function SearchView(props) {
    var q = (props.query && props.query.q) || '';
    var list = sortProducts(searchProducts(visibleProducts(), q), 'newest');
    return html`<div class="page">
      <${PageHead} title="نتائج البحث" />
      <${SearchBox} value=${q} />
      <div class="section-head" style="margin-top:14px">
        <h2>${list.length} نتيجة</h2>
        <span class="sub">${q ? 'عن: ' + q : ''}</span>
      </div>
      ${list.length ? html`<div class="product-grid">
        ${list.map(function (p) { return html`<${ProductCard} p=${p} key=${p.id} />`; })}
      </div>` : html`<${Empty} icon="🔎" title="لا نتائج" text="جرّب اسمًا آخر مثل «أرز» أو «سماعة»." action="كل المنتجات" href="#/products" />`}
    </div>`;
  }

  function ProductView(props) {
    var p = S.productById(props.id);
    if (!p) return html`<${NotFoundView} />`;
    var st = S.storeById(p.storeId);
    var s1 = useState(p.sizes ? p.sizes[0] : null);
    var size = s1[0];
    var setSize = s1[1];
    var s2 = useState(p.colors ? p.colors[0] : null);
    var color = s2[0];
    var setColor = s2[1];
    var s3 = useState(1);
    var qty = s3[0];
    var setQty = s3[1];
    var s4 = useState(0);
    var shot = s4[0];
    var setShot = s4[1];
    var off = S.discountOf(p.price, p.old);
    var fav = S.isFav(p.id);
    var a = p.art || ['#e0f2fe', '#7dd3fc'];
    var shots = [
      MTH.art.svg(p.emoji, a[0], a[1]),
      MTH.art.svg(p.emoji, a[1], a[0]),
      MTH.art.svg(p.emoji, '#f1f5f9', a[1])
    ];

    return html`<div class="page">
      <${PageHead} title="تفاصيل المنتج" />
      <div class="gallery"><img src=${shots[shot]} alt=${p.name} /></div>
      <div class="thumbs">
        ${shots.map(function (src, i) {
          return html`<button class=${shot === i ? 'on' : ''} key=${i} onClick=${function () { setShot(i); }}><img src=${src} alt=${'صورة ' + (i + 1)} /></button>`;
        })}
        <span class="small muted" style="align-self:center">صور توضيحية (تجريبية)</span>
      </div>

      <div class="price-box">
        <div class="now">${S.money(p.price)}</div>
        ${p.old && p.old > p.price ? html`<div class="was">
          <span class="p-old">${S.money(p.old)}</span>
          <span class="pill bad">−${off}%</span>
        </div>` : null}
      </div>

      <h2 style="font-size:17px;margin-top:10px">${p.name}</h2>
      <div class="row" style="margin-top:6px">
        <${Stars} rating=${p.rating} reviews=${p.reviews} />
        <span class="small muted">${p.unit} · المتوفر: ${p.stock}</span>
      </div>

      <div class="card" style="margin-top:12px">
        <a href=${'#/store/' + p.storeId} class="row" style="color:inherit">
          <span class="store-logo"><img src=${storeArt(st)} alt="" width="52" height="52" style="border-radius:13px" /></span>
          <span class="store-meta">
            <b>${st.name}</b>
            <span>${st.city} — ${st.area} · ${st.open ? 'مفتوح الآن' : 'مغلق حاليًا'}</span>
          </span>
          <span class=${'pill ' + (st.open ? 'ok' : 'bad')}>${st.open ? 'مفتوح' : 'مغلق'}</span>
        </a>
      </div>

      ${p.sizes ? html`<div class="field" style="margin-top:14px">
        <label>المقاس</label>
        <div class="opt-row">
          ${p.sizes.map(function (v) { return html`<button class=${'opt' + (size === v ? ' on' : '')} key=${v} onClick=${function () { setSize(v); }}>${v}</button>`; })}
        </div>
      </div>` : null}

      ${p.colors ? html`<div class="field">
        <label>اللون</label>
        <div class="opt-row">
          ${p.colors.map(function (v) { return html`<button class=${'opt' + (color === v ? ' on' : '')} key=${v} onClick=${function () { setColor(v); }}>${v}</button>`; })}
        </div>
      </div>` : null}

      <div class="field">
        <label>الكمية</label>
        <div class="qty" style="width:max-content">
          <button type="button" onClick=${function () { setQty(Math.max(1, qty - 1)); }}>−</button>
          <span>${qty}</span>
          <button type="button" onClick=${function () { setQty(Math.min(99, qty + 1)); }}>+</button>
        </div>
      </div>

      <div class="card">
        <h3>الوصف</h3>
        <p class="small">${p.desc || 'لا يوجد وصف لهذا المنتج.'}</p>
      </div>

      <div class="card">
        <h3>التوصيل والدفع</h3>
        <ul class="small muted" style="display:grid;gap:4px">
          <li>التوصيل من المتجر إلى عنوانك داخل المحافظة — تجريبي.</li>
          <li>رسوم التوصيل ${S.money(S.get().settings.shippingFee)}، ومجانًا للطلبات فوق ${S.money(S.get().settings.freeShippingAbove)}.</li>
          <li>الدفع في هذه النسخة تجريبي فقط (لا يوجد خصم فعلي ولا بطاقات).</li>
        </ul>
      </div>

      <div class="floating-buy">
        <button class="btn ghost" style="flex:0 0 auto" type="button" onClick=${function () {
          S.toggleFav(p.id);
          MTH.toast(fav ? 'أُزيل من المفضلة' : 'أُضيف إلى المفضلة');
        }}>${fav ? '❤️' : '🤍'}</button>
        <button class="btn grad" style="flex:1" type="button" disabled=${!st.open}
          onClick=${function () {
            S.addToCart(p.id, qty, { size: size, color: color });
            MTH.toast('أُضيف للسلة: ' + p.name);
          }}>${st.open ? 'أضف إلى السلة' : 'المتجر مغلق حاليًا'}</button>
      </div>
    </div>`;
  }

  /* ---------- السلة والطلب ---------- */

  function CartView() {
    var t = S.cartTotals();
    return html`<div class="page">
      <${PageHead} title="السلة" />
      ${t.items.length ? html`<div>
        <div class="card">
          ${t.items.map(function (l) {
            return html`<div class="line-item" key=${l.key}>
              <span class="li-art"><img src=${artOf({ emoji: l.emoji, art: l.art })} alt="" /></span>
              <span class="li-body">
                <b>${l.name}</b>
                <span class="small muted">${l.storeName}${l.size ? ' · ' + l.size : ''}${l.color ? ' · ' + l.color : ''}</span>
                <div class="row" style="margin-top:6px">
                  <span class="qty">
                    <button type="button" onClick=${function () { S.setQty(l.key, l.qty - 1); }}>−</button>
                    <span>${l.qty}</span>
                    <button type="button" onClick=${function () { S.setQty(l.key, l.qty + 1); }}>+</button>
                  </span>
                  <b style="color:var(--blue-700);font-size:14px">${S.money(l.lineTotal)}</b>
                  <button class="btn sm ghost" type="button" style="margin-inline-start:auto" onClick=${function () { S.removeLine(l.key); MTH.toast('حُذف من السلة'); }}>حذف</button>
                </div>
              </span>
            </div>`;
          })}
        </div>
        <div class="card" style="margin-top:12px">
          <div class="totals">
            <div class="t-row"><span>المجموع الفرعي</span><b>${S.money(t.subtotal)}</b></div>
            <div class="t-row"><span>التوصيل</span><b>${t.shipping ? S.money(t.shipping) : 'مجانًا'}</b></div>
            <div class="t-row total"><span>الإجمالي</span><span>${S.money(t.total)}</span></div>
          </div>
          <a class="btn grad block" style="margin-top:12px" href="#/checkout">متابعة إلى إتمام الطلب</a>
          <a class="btn ghost block" style="margin-top:8px" href="#/products">أكمل التسوق</a>
        </div>
        <${DemoNote} text="هذه سلة تجريبية محفوظة في جهازك فقط، ولا يوجد دفع أو شحن فعلي." />
      </div>` : html`<${Empty} icon="🛒" title="سلتك فارغة" text="أضف منتجات من المتاجر لتظهر هنا." action="تصفّح المنتجات" href="#/products" />`}
    </div>`;
  }

  function CheckoutView() {
    var user = S.get().user;
    var addr = S.get().addresses[0] || {};
    var s1 = useState(user ? user.name : (addr.name || ''));
    var name = s1[0];
    var setName = s1[1];
    var s2 = useState(user ? user.phone : (addr.phone || ''));
    var phone = s2[0];
    var setPhone = s2[1];
    var s3 = useState(addr.city || 'بغداد');
    var city = s3[0];
    var setCity = s3[1];
    var s4 = useState(addr.address || '');
    var address = s4[0];
    var setAddress = s4[1];
    var s5 = useState('');
    var note = s5[0];
    var setNote = s5[1];
    var s6 = useState(D.paymentMethods[0]);
    var payment = s6[0];
    var setPayment = s6[1];
    var t = S.cartTotals();

    if (!t.items.length) {
      return html`<div class="page">
        <${PageHead} title="إتمام الطلب" />
        <${Empty} icon="🛒" title="لا يوجد شيء لإتمامه" text="سلتك فارغة، أضف منتجًا أولًا." action="تصفّح المنتجات" href="#/products" />
      </div>`;
    }

    function submit(e) {
      e.preventDefault();
      var order = S.placeOrder({ name: name, phone: phone, city: city, address: address, note: note, payment: payment });
      if (order) MTH.go('/order/' + order.id + '?new=1');
    }

    return html`<div class="page">
      <${PageHead} title="إتمام الطلب" />
      <form onSubmit=${submit}>
        <div class="card">
          <h3>عنوان التوصيل</h3>
          <div class="form-grid" style="margin-top:10px">
            <div class="field"><label>الاسم الكامل</label><input class="input" required value=${name} onInput=${function (e) { setName(e.target.value); }} placeholder="مثال: خالد البيك" /></div>
            <div class="field"><label>رقم الهاتف</label><input class="input" required value=${phone} onInput=${function (e) { setPhone(e.target.value); }} placeholder="07XX XXX XXXX" inputMode="tel" /></div>
            <div class="field"><label>المحافظة</label>
              <select class="input" value=${city} onChange=${function (e) { setCity(e.target.value); }}>
                ${D.governorates.map(function (c) { return html`<option value=${c} key=${c}>${c}</option>`; })}
              </select>
            </div>
            <div class="field"><label>العنوان التفصيلي</label><input class="input" required value=${address} onInput=${function (e) { setAddress(e.target.value); }} placeholder="المنطقة — الشارع — أقرب علامة" /></div>
          </div>
          <div class="field" style="margin-top:4px"><label>ملاحظة للمتجر (اختياري)</label><input class="input" value=${note} onInput=${function (e) { setNote(e.target.value); }} placeholder="مثال: يرجى الاتصال قبل التسليم" /></div>
        </div>

        <div class="card">
          <h3>طريقة الدفع</h3>
          <div class="stack" style="margin-top:8px">
            ${D.paymentMethods.map(function (m) {
              return html`<label class="row" key=${m} style="font-size:14px">
                <input type="radio" name="pay" checked=${payment === m} onChange=${function () { setPayment(m); }} />
                ${m}
              </label>`;
            })}
          </div>
          <div class="small muted" style="margin-top:8px">لا يوجد حقل بطاقة ولا دفع حقيقي. الدفع هنا تجريبي ولا يُخصم أي مبلغ.</div>
        </div>

        <div class="card">
          <h3>ملخص الطلب (${t.items.length} منتج)</h3>
          <div class="stack" style="margin-top:8px">
            ${t.items.map(function (l) {
              return html`<div class="between small" key=${l.key}>
                <span>${l.name} × ${l.qty}</span>
                <b>${S.money(l.lineTotal)}</b>
              </div>`;
            })}
          </div>
          <div class="totals" style="margin-top:10px">
            <div class="t-row"><span>المجموع الفرعي</span><b>${S.money(t.subtotal)}</b></div>
            <div class="t-row"><span>التوصيل</span><b>${t.shipping ? S.money(t.shipping) : 'مجانًا'}</b></div>
            <div class="t-row total"><span>الإجمالي</span><span>${S.money(t.total)}</span></div>
          </div>
        </div>

        <button class="btn grad block" type="submit" style="margin-top:12px">تأكيد الطلب (تجريبي)</button>
      </form>
      <${DemoNote} text="تأكيد الطلب ينشئ طلبًا تجريبيًا في طلباتك فقط. لا يُرسَل إلى أي متجر ولا يوجد دفع." />
    </div>`;
  }

  function OrderView(props) {
    var order = null;
    S.get().orders.forEach(function (o) { if (o.id === props.id) order = o; });
    if (!order) return html`<${NotFoundView} />`;
    var t = S.orderTotals(order);
    var steps = D.orderStatuses;
    var idx = steps.indexOf(order.status);
    var cancelled = order.status === 'ملغي';
    var isNew = props.query && props.query.new === '1';
    return html`<div class="page">
      <${PageHead} title=${isNew ? 'تم إنشاء طلبك' : 'تفاصيل الطلب'} />
      ${isNew ? html`<div class="card" style="border-color:#bbf7d0;background:#f0fdf4">
        <b style="color:#166534">✅ طلبك سُجّل تجريبيًا</b>
        <p class="small" style="margin-top:4px">رقم الطلب ${order.id}. لا يوجد دفع أو شحن حقيقي في هذه النسخة.</p>
      </div>` : null}

      <div class="card" style="margin-top:12px">
        <div class="between">
          <div>
            <b>${order.id}</b>
            <div class="small muted">${fmtDate(order.createdAt)}</div>
          </div>
          <span class=${'pill ' + (cancelled ? 'bad' : idx >= 3 ? 'ok' : 'warn')}>${order.status}</span>
        </div>
      </div>

      <div class="card">
        <h3>حالة الطلب</h3>
        ${cancelled ? html`<p class="small" style="color:var(--danger)">تم إلغاء هذا الطلب.</p>` : html`<div class="timeline" style="margin-top:10px">
          ${steps.map(function (s, i) {
            var cls = i < idx ? 'done' : i === idx ? 'current' : '';
            return html`<div class=${'tl-step ' + cls} key=${s}>
              <span class="tl-dot"><i></i>${i < steps.length - 1 ? html`<s></s>` : null}</span>
              <span class="tl-body"><b>${s}</b></span>
            </div>`;
          })}
        </div>`}
      </div>

      <div class="card">
        <h3>المنتجات</h3>
        ${order.items.map(function (it, i) {
          return html`<div class="line-item" key=${i}>
            <span class="li-art"><img src=${artOf({ emoji: it.emoji || '📦', art: ['#e0f2fe', '#7dd3fc'] })} alt="" /></span>
            <span class="li-body">
              <b>${it.name}</b>
              <span class="small muted">${S.storeById(it.storeId) ? S.storeById(it.storeId).name : ''}${it.size ? ' · ' + it.size : ''}${it.color ? ' · ' + it.color : ''}</span>
            </span>
            <span style="text-align:center"><span class="small muted">× ${it.qty}</span><br /><b class="small">${S.money(it.price * it.qty)}</b></span>
          </div>`;
        })}
        <div class="totals" style="margin-top:10px">
          <div class="t-row"><span>المجموع الفرعي</span><b>${S.money(t.subtotal)}</b></div>
          <div class="t-row"><span>التوصيل</span><b>${t.shipping ? S.money(t.shipping) : 'مجانًا'}</b></div>
          <div class="t-row total"><span>الإجمالي</span><span>${S.money(t.total)}</span></div>
        </div>
      </div>

      <div class="card">
        <h3>التوصيل والدفع</h3>
        <p class="small">${order.customer.name} · ${order.customer.phone}</p>
        <p class="small muted">${order.customer.city} — ${order.customer.address}</p>
        <p class="small" style="margin-top:8px">طريقة الدفع: ${order.payment}</p>
        ${order.note ? html`<p class="small muted">ملاحظة: ${order.note}</p>` : null}
      </div>

      <div class="btn-row" style="margin-top:12px">
        <a class="btn ghost" href="#/orders">كل طلباتي</a>
        <a class="btn" href="#/products">أكمل التسوق</a>
      </div>
    </div>`;
  }

  function OrdersView() {
    var list = S.ordersForUser();
    return html`<div class="page">
      <${PageHead} title="طلباتي" />
      ${list.length ? html`<div class="stack">
        ${list.map(function (o) {
          var t = S.orderTotals(o);
          return html`<a class="card" key=${o.id} href=${'#/order/' + o.id} style="color:inherit;display:block">
            <div class="between">
              <b>${o.id}</b>
              <span class=${'pill ' + (o.status === 'ملغي' ? 'bad' : o.status === 'تم التسليم' ? 'ok' : 'warn')}>${o.status}</span>
            </div>
            <div class="small muted" style="margin-top:4px">${fmtDate(o.createdAt)} · ${t.count} منتج · ${S.money(t.total)}</div>
            <div class="small" style="margin-top:6px;color:var(--ink-2)">${o.items.map(function (i) { return i.name; }).join('، ')}</div>
          </a>`;
        })}
      </div>` : html`<${Empty} icon="🧾" title="ما عندك طلبات بعد" text="أول طلب تجريبي يظهر هنا مباشرة." action="تصفّح المنتجات" href="#/products" />`}
    </div>`;
  }

  function FavoritesView() {
    var ids = S.get().favorites;
    var list = visibleProducts().filter(function (p) { return ids.indexOf(p.id) >= 0; });
    return html`<div class="page">
      <${PageHead} title="المفضلة" />
      ${list.length ? html`<div class="product-grid">
        ${list.map(function (p) { return html`<${ProductCard} p=${p} key=${p.id} />`; })}
      </div>` : html`<${Empty} icon="🤍" title="المفضلة فارغة" text="اضغط القلب على أي منتج لتحفظه هنا." action="تصفّح المنتجات" href="#/products" />`}
    </div>`;
  }

  function NotificationsView() {
    var list = S.get().notifications;
    useEffect(function () { S.markAllRead(); }, []);
    return html`<div class="page">
      <${PageHead} title="الإشعارات" />
      ${list.length ? html`<div class="stack">
        ${list.map(function (n) {
          return html`<div class="card" key=${n.id} style=${n.read ? '' : 'border-color:#bfdbfe;background:#f8fbff'}">
            <div class="between">
              <b style="font-size:14px">${n.title}</b>
              <span class="small muted">${fmtDate(n.date)}</span>
            </div>
            <p class="small muted" style="margin-top:4px">${n.body}</p>
          </div>`;
        })}
      </div>` : html`<${Empty} icon="🔔" title="لا إشعارات" text="ستظهر هنا تحديثات الطلبات." />`}
    </div>`;
  }

  /* ---------- الحساب ---------- */

  function ProfileView() {
    var st = S.get();
    var user = st.user;
    var orders = S.ordersForUser();
    var roleLabel = user ? (user.role === 'vendor' ? 'بائع' : user.role === 'admin' ? 'إدارة' : 'عميل') : '';
    return html`<div class="page">
      <${PageHead} title="حسابي" />
      ${user ? html`<div class="card">
        <div class="between">
          <div>
            <b style="font-size:16px">${user.name}</b>
            <div class="small muted">${user.phone} · ${roleLabel}</div>
          </div>
          <span class="pill">${roleLabel}</span>
        </div>
      </div>` : html`<div class="card">
        <b>أنت غير مسجّل الدخول</b>
        <p class="small muted" style="margin-top:4px">سجّل دخولك التجريبي لمتابعة الطلبات والمفضلة، أو أنشئ حسابًا جديدًا.</p>
        <div class="btn-row" style="margin-top:10px">
          <a class="btn" href="#/login">تسجيل الدخول</a>
          <a class="btn ghost" href="#/register">إنشاء حساب</a>
        </div>
      </div>`}

      <div class="card">
        <div class="stack">
          <a class="between" style="color:inherit" href="#/orders"><span>🧾 طلباتي</span><span class="small muted">${orders.length}</span></a>
          <a class="between" style="color:inherit" href="#/favorites"><span>🤍 المفضلة</span><span class="small muted">${st.favorites.length}</span></a>
          <a class="between" style="color:inherit" href="#/notifications"><span>🔔 الإشعارات</span><span class="small muted">${st.notifications.length}</span></a>
          <a class="between" style="color:inherit" href="#/cart"><span>🛒 السلة</span><span class="small muted">${S.cartCount()}</span></a>
        </div>
      </div>

      ${user && (user.role === 'vendor' || user.role === 'admin') ? html`<div class="card">
        <h3>لوحة العمل</h3>
        <p class="small muted">صلاحياتك التجريبية تفتح هذه الشاشات.</p>
        <div class="btn-row" style="margin-top:10px">
          ${user.role === 'vendor' ? html`<a class="btn soft" href="#/vendor">لوحة البائع</a>` : null}
          ${user.role === 'admin' ? html`<a class="btn soft" href="#/admin">لوحة الإدارة</a>` : null}
        </div>
      </div>` : null}

      <div class="card">
        <h3>الدعم والمعلومات</h3>
        <div class="stack" style="margin-top:8px">
          <a style="color:inherit" href="#/contact">اتصل بنا</a>
          <a style="color:inherit" href="#/about">من نحن</a>
          <a style="color:inherit" href="#/privacy">سياسة الخصوصية</a>
          <a style="color:inherit" href="#/terms">الشروط والأحكام</a>
        </div>
      </div>

      ${user ? html`<div class="stack" style="margin-top:12px">
        <button class="btn ghost block" type="button" onClick=${function () { S.logout(); MTH.toast('تم تسجيل الخروج'); MTH.go('/'); }}>تسجيل الخروج</button>
      </div>` : null}

      <div class="card">
        <h3>إعادة ضبط النسخة التجريبية</h3>
        <p class="small muted">يمسح السلة والطلبات والحساب من هذا الجهاز ويرجع البيانات الأصلية.</p>
        <button class="btn ghost block" type="button" style="margin-top:8px" onClick=${function () {
          if (window.confirm('إعادة ضبط كل البيانات المحلية؟')) { S.resetAll(); MTH.toast('أُعيد ضبط البيانات التجريبية'); MTH.go('/'); }
        }}>إعادة الضبط</button>
      </div>

      <${DemoNote} />
    </div>`;
  }

  function LoginView() {
    var s1 = useState('');
    var phone = s1[0];
    var setPhone = s1[1];
    var s2 = useState('');
    var pass = s2[0];
    var setPass = s2[1];

    function doLogin(acc) {
      S.login(acc);
      MTH.toast('أهلًا ' + acc.name);
      if (acc.role === 'vendor') MTH.go('/vendor');
      else if (acc.role === 'admin') MTH.go('/admin');
      else MTH.go('/profile');
    }

    function submit(e) {
      e.preventDefault();
      var found = null;
      D.demoAccounts.forEach(function (a) { if (a.phone === phone.replace(/\s/g, '')) found = a; });
      if (!found) found = { role: 'customer', name: 'عميل تجريبي', phone: phone };
      doLogin(found);
    }

    return html`<div class="page">
      <${PageHead} title="تسجيل الدخول" />
      <form class="card" onSubmit=${submit}>
        <div class="field"><label>رقم الهاتف</label><input class="input" required value=${phone} onInput=${function (e) { setPhone(e.target.value); }} placeholder="07XX XXX XXXX" inputMode="tel" /></div>
        <div class="field"><label>كلمة المرور</label><input class="input" type="password" required value=${pass} onInput=${function (e) { setPass(e.target.value); }} placeholder="أي كلمة — تجريبي" /></div>
        <button class="btn grad block" type="submit">دخول</button>
        <div class="small muted center" style="margin-top:8px">لا يوجد تحقق حقيقي من كلمة المرور في النسخة التجريبية.</div>
      </form>

      <div class="section-head" style="margin-top:16px"><h2>دخول سريع (حسابات تجريبية)</h2></div>
      <div class="stack">
        ${D.demoAccounts.map(function (a) {
          return html`<button class="card" key=${a.role} type="button" style="text-align:start;cursor:pointer" onClick=${function () { doLogin(a); }}>
            <div class="between">
              <b>${a.label}</b>
              <span class="pill">${a.role}</span>
            </div>
            <div class="small muted" style="margin-top:4px">${a.name} · ${a.phone}</div>
            <div class="small muted">${a.hint}</div>
          </button>`;
        })}
      </div>
      <div class="center" style="margin-top:12px"><a href="#/register">ليس لديك حساب؟ أنشئ حسابًا تجريبيًا</a></div>
    </div>`;
  }

  function RegisterView() {
    var s1 = useState('');
    var name = s1[0];
    var setName = s1[1];
    var s2 = useState('');
    var phone = s2[0];
    var setPhone = s2[1];
    var s3 = useState('');
    var pass = s3[0];
    var setPass = s3[1];
    var s4 = useState('بغداد');
    var city = s4[0];
    var setCity = s4[1];

    function submit(e) {
      e.preventDefault();
      S.login({ role: 'customer', name: name, phone: phone });
      S.saveAddress({ name: name, phone: phone, city: city, address: 'يُحدَّث لاحقًا' });
      MTH.toast('أُنشئ حساب تجريبي باسم ' + name);
      MTH.go('/profile');
    }

    return html`<div class="page">
      <${PageHead} title="إنشاء حساب" />
      <form class="card" onSubmit=${submit}>
        <div class="field"><label>الاسم</label><input class="input" required value=${name} onInput=${function (e) { setName(e.target.value); }} placeholder="اسمك الكامل" /></div>
        <div class="field"><label>رقم الهاتف</label><input class="input" required value=${phone} onInput=${function (e) { setPhone(e.target.value); }} placeholder="07XX XXX XXXX" inputMode="tel" /></div>
        <div class="field"><label>كلمة المرور</label><input class="input" type="password" required value=${pass} onInput=${function (e) { setPass(e.target.value); }} placeholder="كلمة مرور تجريبية" /></div>
        <div class="field"><label>المحافظة</label>
          <select class="input" value=${city} onChange=${function (e) { setCity(e.target.value); }}>
            ${D.governorates.map(function (c) { return html`<option value=${c} key=${c}>${c}</option>`; })}
          </select>
        </div>
        <button class="btn grad block" type="submit">إنشاء الحساب</button>
      </form>
      <${DemoNote} text="الحساب محفوظ في هذا المتصفح فقط. لا تُدخل كلمة مرور حقيقية تستخدمها في مكان آخر." />
    </div>`;
  }

  /* ---------- صفحات ثابتة ---------- */

  function ContactView() {
    var s1 = useState('');
    var name = s1[0];
    var setName = s1[1];
    var s2 = useState('');
    var phone = s2[0];
    var setPhone = s2[1];
    var s3 = useState('');
    var msg = s3[0];
    var setMsg = s3[1];

    function submit(e) {
      e.preventDefault();
      S.saveContactMessage({ name: name, phone: phone, msg: msg });
      setMsg('');
      MTH.toast('وصلت رسالتك (تجريبي)');
    }

    return html`<div class="page">
      <${PageHead} title="اتصل بنا" />
      <form class="card" onSubmit=${submit}>
        <div class="field"><label>الاسم</label><input class="input" required value=${name} onInput=${function (e) { setName(e.target.value); }} /></div>
        <div class="field"><label>رقم الهاتف</label><input class="input" required value=${phone} onInput=${function (e) { setPhone(e.target.value); }} inputMode="tel" /></div>
        <div class="field"><label>رسالتك</label><textarea class="input" required value=${msg} onInput=${function (e) { setMsg(e.target.value); }} placeholder="اكتب استفسارك أو ملاحظتك"></textarea></div>
        <button class="btn block" type="submit">إرسال</button>
        <div class="small muted center" style="margin-top:8px">الرسالة تُحفظ محليًا للعرض فقط؛ لا يوجد بريد فعلي في النسخة التجريبية.</div>
      </form>
    </div>`;
  }

  function AboutView() {
    return html`<div class="page">
      <${PageHead} title="من نحن" />
      <div class="card">
        <h3>متحتاج</h3>
        <p class="small">منصة سوق إلكتروني تجمع متاجر محلية صغيرة في واجهة واحدة: قسم واحد، سلة واحدة، وتوصيل من المتجر إلى عنوانك. الفكرة أن يجد المشتري ما يحتاجه قريبًا منه، وأن يجد صاحب المتجر واجهة بسيطة يدير بها منتجاته وطلباته.</p>
        <p class="small muted" style="margin-top:8px">هذه المرحلة الأولى نسخة تجريبية (Demo): البيانات وهمية، الدفع غير مفعّل، ولا يوجد خادم خلفي. الهدف منها تجربة الواجهة والتدفّق الكامل من التصفح إلى إنشاء الطلب.</p>
      </div>
      <div class="card">
        <h3>ما الذي يعمل فعلًا في هذه النسخة؟</h3>
        <ul class="small" style="display:grid;gap:6px;margin-top:8px">
          <li>البحث الفوري والفلترة بالقسم والمنطقة وحالة المتجر.</li>
          <li>سلة ومفضلة محفوظة في المتصفح، مع حساب المجموع والتوصيل.</li>
          <li>إنشاء طلب تجريبي يظهر في «طلباتي» وتغيير حالته من لوحة البائع أو الإدارة.</li>
          <li>لوحة بائع (منتجات وطلبات وإحصاء) ولوحة إدارة (موافقات متاجر وإحصاءات وإعدادات).</li>
        </ul>
      </div>
      <div class="card">
        <h3>ما هو تجريبي؟</h3>
        <p class="small muted">كل المتاجر والمنتجات والأسعار والتقييمات أسماء وهمية أُنشئت للعرض. لا يوجد دفع، ولا شحن، ولا حسابات حقيقية، والصور رسومات SVG مولّدة داخل الصفحة.</p>
      </div>
    </div>`;
  }

  function PrivacyView() {
    return html`<div class="page">
      <${PageHead} title="سياسة الخصوصية" />
      <div class="card">
        <h3>النسخة التجريبية لا تجمع بيانات</h3>
        <p class="small">هذه النسخة تعمل بالكامل داخل متصفحك: السلة والمفضلة والطلبات والحساب التجريبي تُحفظ في localStorage على جهازك فقط، ولا تُرسَل إلى أي خادم.</p>
      </div>
      <div class="card">
        <h3>ما نحفظه محليًا</h3>
        <ul class="small" style="display:grid;gap:6px">
          <li>السلة والمفضلة.</li>
          <li>الطلبات التي تنشئها في النسخة التجريبية.</li>
          <li>بيانات الحساب التجريبي (الاسم والهاتف والدور).</li>
          <li>الإعدادات التي تغيّرها في لوحة الإدارة.</li>
        </ul>
        <p class="small muted" style="margin-top:8px">يمكنك مسح كل ذلك من «حسابي ← إعادة ضبط النسخة التجريبية»، أو بمسح بيانات الموقع من المتصفح.</p>
      </div>
      <div class="card">
        <h3>ما لا نطلبه أبدًا</h3>
        <p class="small">لا نطلب بيانات بطاقة، ولا أرقامًا سرية، ولا كلمات مرور حقيقية. لا تُدخل أيًا منها في هذه النسخة التجريبية.</p>
      </div>
    </div>`;
  }

  function TermsView() {
    return html`<div class="page">
      <${PageHead} title="الشروط والأحكام" />
      <div class="card">
        <h3>نسخة عرض تجريبية</h3>
        <p class="small">هذا الموقع عرض توضيحي (Demo) لمنصة متحتاج، ويُقدَّم «كما هو» لأغراض العرض والتقييم فقط. لا يُنشئ أي علاقة تجارية، ولا يلزم أي طرف بأي التزام.</p>
      </div>
      <div class="card">
        <h3>البيانات والأسعار</h3>
        <p class="small">جميع المتاجر والمنتجات والأسعار والتقييمات والأرقام وهمية وتستخدم لتجربة الواجهة. لا يوجد شراء أو بيع أو دفع أو شحن فعلي، ولا تُعتبر الأسعار عروضًا حقيقية.</p>
      </div>
      <div class="card">
        <h3>الاستخدام المقبول</h3>
        <p class="small">لا تُدخل بيانات شخصية حقيقية أو بيانات دفع في هذه النسخة، ولا تستخدمها لإيهام أحد بوجود متجر أو طلب فعلي.</p>
      </div>
    </div>`;
  }

  function NotFoundView() {
    return html`<div class="page">
      <div class="empty" style="margin-top:20px">
        <div class="e-ico">🧭</div>
        <b style="font-size:30px">404</b>
        <div class="small" style="margin-top:6px">الصفحة التي طلبتها غير موجودة في متحتاج.</div>
        <div style="margin-top:14px"><a class="btn" href="#/">العودة للرئيسية</a></div>
      </div>
    </div>`;
  }

  MTH.views = Object.assign(MTH.views || {}, {
    Home: HomeView,
    Categories: CategoriesView,
    Category: CategoryView,
    Stores: StoresView,
    Store: StoreView,
    Products: ProductsView,
    Search: SearchView,
    Product: ProductView,
    Cart: CartView,
    Checkout: CheckoutView,
    Order: OrderView,
    Orders: OrdersView,
    Favorites: FavoritesView,
    Notifications: NotificationsView,
    Profile: ProfileView,
    Login: LoginView,
    Register: RegisterView,
    Contact: ContactView,
    About: AboutView,
    Privacy: PrivacyView,
    Terms: TermsView,
    NotFound: NotFoundView
  });

  MTH.ui = {
    DemoNote: DemoNote,
    Stars: Stars,
    ProductCard: ProductCard,
    StoreCard: StoreCard,
    Empty: Empty,
    PageHead: PageHead,
    SearchBox: SearchBox,
    artOf: artOf,
    storeArt: storeArt,
    fmtDate: fmtDate,
    visibleProducts: visibleProducts,
    sortProducts: sortProducts,
    searchProducts: searchProducts
  };
})();
