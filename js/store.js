/* ============================================================
   متحتاج — الحالة والحسابات (js/store.js)
   الحالة كلها محفوظة في localStorage فقط (لا خادم، لا حساب حقيقي).
   ============================================================ */
(function () {
  'use strict';

  var MTH = (window.MTH = window.MTH || {});
  var D = MTH.data;
  var KEY = 'mt7taj.v1';

  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  function defaults() {
    var cart = [];
    var seedOrders = clone(D.orders);
    return {
      version: 1,
      cart: cart,
      favorites: ['p16', 'p11'],
      orders: seedOrders,
      products: clone(D.products),
      stores: clone(D.stores),
      notifications: clone(D.notifications),
      user: null,
      settings: clone(D.settings),
      addresses: [
        { id: 'a1', label: 'المنزل', name: 'خالد البيك', phone: '0770 123 4567', city: 'بغداد', address: 'الكرادة — شارع 62 — بناية 14' }
      ],
      lastOrderId: null,
      contactMessages: []
    };
  }

  var state = load();
  var listeners = [];

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1) return defaults();
      var base = defaults();
      return Object.assign(base, parsed);
    } catch (e) {
      return defaults();
    }
  }

  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      /* التخزين ممتلئ أو معطّل: نستمر في الذاكرة فقط */
    }
  }

  function emit() {
    persist();
    listeners.forEach(function (fn) {
      try { fn(state); } catch (e) { /* لا نسمح لخطأ مشترك أن يعطّل البقية */ }
    });
  }

  /* ---------- أدوات عامة ---------- */

  function money(n) {
    var v = Number(n) || 0;
    var s = Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return s + ' د.ع';
  }

  function discountOf(price, old) {
    if (!old || old <= price) return 0;
    return Math.round((1 - price / old) * 100);
  }

  function pad(n, len) {
    var s = String(n);
    while (s.length < len) s = '0' + s;
    return s;
  }

  function nextOrderId() {
    var max = 260000;
    state.orders.forEach(function (o) {
      var m = /MT-(\d+)/.exec(o.id);
      if (m && Number(m[1]) > max) max = Number(m[1]);
    });
    return 'MT-' + (max + 1);
  }

  function productById(id) {
    for (var i = 0; i < state.products.length; i++) {
      if (state.products[i].id === id) return state.products[i];
    }
    return null;
  }

  function storeById(id) {
    for (var i = 0; i < state.stores.length; i++) {
      if (state.stores[i].id === id) return state.stores[i];
    }
    return null;
  }

  function categoryById(id) {
    for (var i = 0; i < D.categories.length; i++) {
      if (D.categories[i].id === id) return D.categories[i];
    }
    return null;
  }

  function productsOfStore(storeId) {
    return state.products.filter(function (p) { return p.storeId === storeId; });
  }

  /* ---------- السلة ---------- */

  function lineKey(l) {
    return l.pid + '|' + (l.size || '') + '|' + (l.color || '');
  }

  function addToCart(pid, qty, opts) {
    var o = opts || {};
    var line = { pid: pid, qty: Math.max(1, Number(qty) || 1), size: o.size || null, color: o.color || null };
    var key = lineKey(line);
    var found = null;
    for (var i = 0; i < state.cart.length; i++) {
      if (lineKey(state.cart[i]) === key) { found = state.cart[i]; break; }
    }
    if (found) found.qty += line.qty;
    else state.cart.push(line);
    emit();
    return true;
  }

  function setQty(key, qty) {
    var q = Number(qty) || 0;
    state.cart = state.cart.filter(function (l) {
      if (lineKey(l) !== key) return true;
      if (q <= 0) return false;
      l.qty = Math.min(99, q);
      return true;
    });
    emit();
  }

  function removeLine(key) {
    state.cart = state.cart.filter(function (l) { return lineKey(l) !== key; });
    emit();
  }

  function clearCart() {
    state.cart = [];
    emit();
  }

  function cartCount() {
    return state.cart.reduce(function (s, l) { return s + l.qty; }, 0);
  }

  function cartTotals() {
    var subtotal = 0;
    var items = [];
    state.cart.forEach(function (l) {
      var p = productById(l.pid);
      if (!p) return;
      var st = storeById(p.storeId);
      var lineTotal = p.price * l.qty;
      subtotal += lineTotal;
      items.push({
        key: lineKey(l), pid: l.pid, qty: l.qty, size: l.size, color: l.color,
        name: p.name, price: p.price, old: p.old, emoji: p.emoji, art: p.art,
        lineTotal: lineTotal, storeId: p.storeId, storeName: st ? st.name : ''
      });
    });
    var shipFree = subtotal >= state.settings.freeShippingAbove && subtotal > 0;
    var shipping = subtotal === 0 || shipFree ? 0 : state.settings.shippingFee;
    return { items: items, subtotal: subtotal, shipping: shipping, shipFree: shipFree, total: subtotal + shipping };
  }

  function toggleFav(pid) {
    var i = state.favorites.indexOf(pid);
    if (i >= 0) state.favorites.splice(i, 1);
    else state.favorites.push(pid);
    emit();
    return i < 0;
  }

  function isFav(pid) { return state.favorites.indexOf(pid) >= 0; }

  /* ---------- الإشعارات ---------- */

  function notify(title, body, type) {
    state.notifications.unshift({
      id: 'n' + Date.now() + Math.floor(Math.random() * 1000),
      title: title, body: body, type: type || 'system',
      date: new Date().toISOString(), read: false
    });
  }

  function markAllRead() {
    state.notifications.forEach(function (n) { n.read = true; });
    emit();
  }

  function unreadCount() {
    return state.notifications.filter(function (n) { return !n.read; }).length;
  }

  /* ---------- الطلبات ---------- */

  function orderTotals(order) {
    var subtotal = 0;
    (order.items || []).forEach(function (it) { subtotal += it.price * it.qty; });
    var shipping = Number(order.shipping) || 0;
    return { subtotal: subtotal, shipping: shipping, total: subtotal + shipping, count: (order.items || []).length };
  }

  function placeOrder(info) {
    var t = cartTotals();
    if (!t.items.length) return null;
    var order = {
      id: nextOrderId(),
      createdAt: new Date().toISOString(),
      status: 'قيد المراجعة',
      payment: info.payment || D.paymentMethods[0],
      customer: {
        name: info.name, phone: info.phone, city: info.city, address: info.address
      },
      items: t.items.map(function (l) {
        return { pid: l.pid, name: l.name, storeId: l.storeId, price: l.price, qty: l.qty, emoji: l.emoji, size: l.size, color: l.color };
      }),
      shipping: t.shipping,
      note: info.note || ''
    };
    state.orders.unshift(order);
    state.lastOrderId = order.id;
    state.cart = [];
    notify('تم إنشاء طلبك ' + order.id, 'الطلب تجريبي ولم يُنفذ أي دفع أو شحن حقيقي.', 'order');
    emit();
    return order;
  }

  function ordersForUser() {
    return state.orders.filter(function (o) {
      if (!state.user) return o.customer && o.customer.name === 'خالد البيك';
      return o.customer && o.customer.name === state.user.name;
    });
  }

  function updateOrderStatus(orderId, status) {
    var found = null;
    state.orders.forEach(function (o) {
      if (o.id === orderId) { o.status = status; found = o; }
    });
    if (found) {
      notify('تحديث حالة الطلب ' + orderId, 'الحالة الحالية: ' + status, 'order');
      emit();
    }
    return found;
  }

  /* ---------- الحساب ---------- */

  function login(account) {
    state.user = { name: account.name, phone: account.phone, role: account.role, storeId: account.storeId || null };
    emit();
    return state.user;
  }

  function logout() {
    state.user = null;
    emit();
  }

  /* ---------- إدارة المنتجات والمتاجر (لوحات البائع والإدارة) ---------- */

  function nextProductId() {
    var max = 0;
    state.products.forEach(function (p) {
      var m = /^p(\d+)$/.exec(p.id);
      if (m) max = Math.max(max, Number(m[1]));
    });
    return 'p' + (max + 1);
  }

  function addProduct(data) {
    var p = {
      id: nextProductId(),
      name: data.name,
      storeId: data.storeId,
      cat: data.cat,
      price: Number(data.price) || 0,
      old: Number(data.old) || 0,
      rating: 0,
      reviews: 0,
      emoji: data.emoji || '📦',
      art: ['#e0f2fe', '#7dd3fc'],
      featured: false,
      stock: Number(data.stock) || 0,
      unit: data.unit || 'قطعة',
      createdAt: new Date().toISOString().slice(0, 10),
      desc: data.desc || ''
    };
    state.products.unshift(p);
    notify('منتج جديد أُضيف', p.name, 'system');
    emit();
    return p;
  }

  function updateProduct(id, patch) {
    var p = productById(id);
    if (!p) return null;
    Object.keys(patch).forEach(function (k) { p[k] = patch[k]; });
    emit();
    return p;
  }

  function deleteProduct(id) {
    state.products = state.products.filter(function (p) { return p.id !== id; });
    emit();
  }

  function setStoreOpen(id, open) {
    var s = storeById(id);
    if (!s) return null;
    s.open = !!open;
    emit();
    return s;
  }

  function setStoreApproval(id, approval) {
    var s = storeById(id);
    if (!s) return null;
    s.approval = approval;
    if (approval !== 'approved') s.open = false;
    emit();
    return s;
  }

  function pendingStores() {
    return state.stores.filter(function (s) { return s.approval === 'pending'; });
  }

  /* ---------- الإعدادات والتواصل ---------- */

  function updateSettings(patch) {
    Object.keys(patch).forEach(function (k) { state.settings[k] = patch[k]; });
    emit();
  }

  function saveContactMessage(msg) {
    state.contactMessages.push({ id: 'c' + Date.now(), at: new Date().toISOString(), msg: msg });
    notify('وصلتك رسالة تواصل', 'الرسالة محفوظة محليًا في النسخة التجريبية فقط.', 'system');
    emit();
  }

  function saveAddress(addr) {
    state.addresses.unshift(Object.assign({ id: 'a' + Date.now() }, addr));
    emit();
  }

  function stats() {
    var sales = 0;
    var count = state.orders.length;
    state.orders.forEach(function (o) {
      if (o.status !== 'ملغي') sales += orderTotals(o).total;
    });
    return {
      stores: state.stores.length,
      approvedStores: state.stores.filter(function (s) { return s.approval === 'approved'; }).length,
      pending: pendingStores().length,
      products: state.products.length,
      orders: count,
      sales: sales,
      users: 3
    };
  }

  function storeStats(storeId) {
    var prods = productsOfStore(storeId);
    var orders = state.orders.filter(function (o) {
      return (o.items || []).some(function (it) { return it.storeId === storeId; });
    });
    var sales = 0;
    orders.forEach(function (o) {
      if (o.status === 'ملغي') return;
      (o.items || []).forEach(function (it) {
        if (it.storeId === storeId) sales += it.price * it.qty;
      });
    });
    return { products: prods.length, orders: orders.length, sales: sales };
  }

  function resetAll() {
    state = defaults();
    emit();
  }

  MTH.store = {
    get: function () { return state; },
    subscribe: function (fn) {
      listeners.push(fn);
      return function () { listeners = listeners.filter(function (f) { return f !== fn; }); };
    },
    money: money,
    discountOf: discountOf,
    pad: pad,
    lineKey: lineKey,
    productById: productById,
    storeById: storeById,
    categoryById: categoryById,
    productsOfStore: productsOfStore,
    addToCart: addToCart,
    setQty: setQty,
    removeLine: removeLine,
    clearCart: clearCart,
    cartCount: cartCount,
    cartTotals: cartTotals,
    toggleFav: toggleFav,
    isFav: isFav,
    notify: notify,
    markAllRead: markAllRead,
    unreadCount: unreadCount,
    orderTotals: orderTotals,
    placeOrder: placeOrder,
    ordersForUser: ordersForUser,
    updateOrderStatus: updateOrderStatus,
    login: login,
    logout: logout,
    addProduct: addProduct,
    updateProduct: updateProduct,
    deleteProduct: deleteProduct,
    setStoreOpen: setStoreOpen,
    setStoreApproval: setStoreApproval,
    pendingStores: pendingStores,
    updateSettings: updateSettings,
    saveContactMessage: saveContactMessage,
    saveAddress: saveAddress,
    stats: stats,
    storeStats: storeStats,
    resetAll: resetAll
  };
})();
