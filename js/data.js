/* ============================================================
   متحتاج — البيانات التجريبية (js/data.js)
   كل الأسماء والأرقام والأسعار هنا وهمية وتستخدم للعرض فقط.
   لا توجد أي بيانات دفع أو أسرار أو بيانات شخصية حقيقية.
   ============================================================ */
(function () {
  'use strict';

  var MTH = (window.MTH = window.MTH || {});

  /* ---------- أدوات رسم الصور (SVG مضمّن — بلا ملفات خارجية) ---------- */

  function svgArt(emoji, c1, c2, size) {
    var s = size || 240;
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + s + ' ' + s + '" width="' + s + '" height="' + s + '">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + c1 + '"/>' +
      '<stop offset="1" stop-color="' + c2 + '"/>' +
      '</linearGradient></defs>' +
      '<rect width="' + s + '" height="' + s + '" fill="url(#g)"/>' +
      '<circle cx="' + (s * 0.82) + '" cy="' + (s * 0.18) + '" r="' + (s * 0.22) + '" fill="#ffffff" opacity="0.16"/>' +
      '<circle cx="' + (s * 0.15) + '" cy="' + (s * 0.85) + '" r="' + (s * 0.18) + '" fill="#ffffff" opacity="0.10"/>' +
      '<text x="' + (s / 2) + '" y="' + (s * 0.62) + '" font-size="' + (s * 0.4) + '" text-anchor="middle">' + emoji + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  /* ---------- الأقسام ---------- */

  var categories = [
    { id: 'food', name: 'المواد الغذائية', icon: '🥫', art: ['#e0f2fe', '#7dd3fc'], desc: 'معلبات، أرز، زيوت، ومستلزمات المطبخ اليومية' },
    { id: 'clothes', name: 'الملابس والأزياء', icon: '👕', art: ['#ede9fe', '#c4b5fd'], desc: 'ملابس رجالية ونسائية وأطفال وأحذية' },
    { id: 'electronics', name: 'الأجهزة الكهربائية', icon: '🔌', art: ['#fef3c7', '#fcd34d'], desc: 'أجهزة منزلية وأدوات كهربائية صغيرة' },
    { id: 'phones', name: 'الهواتف والإكسسوارات', icon: '📱', art: ['#d1fae5', '#6ee7b7'], desc: 'هواتف، شواحن، سماعات، وكفرات' },
    { id: 'home', name: 'مستلزمات المنزل', icon: '🏠', art: ['#cffafe', '#67e8f9'], desc: 'أدوات مطبخ وتنظيم ومفروشات' },
    { id: 'school', name: 'الأدوات المدرسية', icon: '✏️', art: ['#e0e7ff', '#a5b4fc'], desc: 'دفاتر، أقلام، حقائب، وقرطاسية' },
    { id: 'health', name: 'الصحة والعناية', icon: '💊', art: ['#fee2e2', '#fca5a5'], desc: 'مستلزمات صحية وعناية شخصية' },
    { id: 'tools', name: 'الأدوات والعدد', icon: '🛠️', art: ['#e2e8f0', '#94a3b8'], desc: 'عدد يدوية ومستلزمات صيانة وتركيب' }
  ];

  /* ---------- المتاجر ---------- */

  var stores = [
    {
      id: 's1', name: 'سوق البركة', icon: '🛒', art: ['#0b63d6', '#38bdf8'],
      city: 'بغداد', area: 'الكرادة', open: true, rating: 4.6, reviews: 312,
      approval: 'approved', since: '2023', phone: '0770 000 0001',
      owner: 'أبو أحمد', desc: 'بقالة ومستلزمات منزلية بأسعار الجملة، توصيل داخل الكرادة والمناطق القريبة.'
    },
    {
      id: 's2', name: 'النور للإلكترونيات', icon: '💡', art: ['#1d4ed8', '#60a5fa'],
      city: 'بغداد', area: 'الجادرية', open: true, rating: 4.4, reviews: 198,
      approval: 'approved', since: '2022', phone: '0770 000 0002',
      owner: 'مصطفى كريم', desc: 'هواتف وأجهزة كهربائية صغيرة مع ضمان محلّي ومحاكاة تجريبية للدفع.'
    },
    {
      id: 's3', name: 'أزياء الياسمين', icon: '👗', art: ['#7c3aed', '#c4b5fd'],
      city: 'البصرة', area: 'العشار', open: true, rating: 4.5, reviews: 143,
      approval: 'approved', since: '2024', phone: '0770 000 0003',
      owner: 'ياسمين علي', desc: 'ملابس نسائية ورجالية وملابس أطفال، مقاسات من S إلى XL.'
    },
    {
      id: 's4', name: 'بيت المستلزمات', icon: '🏠', art: ['#0f766e', '#5eead4'],
      city: 'الموصل', area: 'حي الجامعة', open: false, rating: 4.1, reviews: 76,
      approval: 'approved', since: '2023', phone: '0770 000 0004',
      owner: 'عمر الحدباوي', desc: 'أدوات مطبخ ومفروشات منزلية. المتجر مغلق مؤقتًا لتدوير المخزون.'
    },
    {
      id: 's5', name: 'صيدلية الحياة', icon: '💊', art: ['#b91c1c', '#f87171'],
      city: 'أربيل', area: 'عنكاوا', open: true, rating: 4.7, reviews: 421,
      approval: 'approved', since: '2021', phone: '0770 000 0005',
      owner: 'د. هجرة سالم', desc: 'مستلزمات صحية وعناية شخصية. الأدوية التي تحتاج وصفة غير معروضة إطلاقًا.'
    },
    {
      id: 's6', name: 'مكتبة القلم', icon: '📚', art: ['#4338ca', '#a5b4fc'],
      city: 'النجف', area: 'حي الحسين', open: true, rating: 4.3, reviews: 164,
      approval: 'approved', since: '2022', phone: '0770 000 0006',
      owner: 'حسن الجابري', desc: 'قرطاسية وأدوات مدرسية وحقائب لجميع المراحل.'
    },
    {
      id: 's7', name: 'أدوات الرافدين', icon: '🛠️', art: ['#334155', '#94a3b8'],
      city: 'كربلاء', area: 'حي رمضان', open: true, rating: 4.2, reviews: 91,
      approval: 'approved', since: '2023', phone: '0770 000 0007',
      owner: 'كريم الطائي', desc: 'عدد يدوية ومستلزمات صيانة للبيت والسيارة.'
    },
    {
      id: 's8', name: 'أسواق الأمانة', icon: '🏪', art: ['#0891b2', '#67e8f9'],
      city: 'ذي قار', area: 'الناصرية', open: false, rating: 4.0, reviews: 58,
      approval: 'approved', since: '2024', phone: '0770 000 0008',
      owner: 'أم محمد', desc: 'مواد غذائية بالجملة. مغلق حاليًا، والطلبات تُجدول لليوم التالي.'
    },
    {
      id: 's9', name: 'متجر الأنبار الإلكتروني', icon: '📺', art: ['#1e40af', '#93c5fd'],
      city: 'الأنبار', area: 'الرمادي', open: false, rating: 0, reviews: 0,
      approval: 'pending', since: '2026', phone: '0770 000 0009',
      owner: 'سعد الدليمي', desc: 'طلب انضمام جديد قيد المراجعة من إدارة متحتاج.'
    }
  ];

  /* ---------- المنتجات ---------- */

  var products = [
    { id: 'p1', name: 'أرز بسمتي فاخر 5 كغم', storeId: 's1', cat: 'food', price: 42000, old: 50000, rating: 4.6, reviews: 128, emoji: '🍚', art: ['#e0f2fe', '#7dd3fc'], featured: true, stock: 45, unit: 'كيس 5 كغم', createdAt: '2026-11-20', desc: 'أرز بسمتي طويل الحبة، معبأ حديثًا، مناسب للتمن والوجبات العائلية.' },
    { id: 'p2', name: 'زيت دوار الشمس 1.8 لتر', storeId: 's1', cat: 'food', price: 12500, old: 15000, rating: 4.4, reviews: 96, emoji: '🫙', art: ['#fef9c3', '#fde047'], featured: false, stock: 88, unit: 'عبوة 1.8 لتر', createdAt: '2026-11-18', desc: 'زيت نباتي للطبخ والقلي، عبوة كبيرة تكفي أسرة لمدة أسبوعين.' },
    { id: 'p3', name: 'معجون طماطم 800 غرام', storeId: 's1', cat: 'food', price: 6000, old: 0, rating: 4.2, reviews: 54, emoji: '🥫', art: ['#fee2e2', '#fca5a5'], featured: false, stock: 120, unit: 'علبة 800 غرام', createdAt: '2026-11-12', desc: 'معجون طماطم مركز بدون ألوان صناعية.' },
    { id: 'p4', name: 'قهوة عربية محمصة 500 غرام', storeId: 's8', cat: 'food', price: 18000, old: 0, rating: 4.8, reviews: 210, emoji: '☕', art: ['#fed7aa', '#fdba74'], featured: true, stock: 30, unit: 'كيس 500 غرام', createdAt: '2026-12-01', desc: 'قهوة عربية محمصة على الخشب، مع هيل مطحون داخل الكيس.' },
    { id: 'p5', name: 'قميص قطني رجالي', storeId: 's3', cat: 'clothes', price: 35000, old: 45000, rating: 4.3, reviews: 76, emoji: '👔', art: ['#e0e7ff', '#a5b4fc'], featured: false, sizes: ['S', 'M', 'L', 'XL'], colors: ['أبيض', 'أزرق', 'رمادي'], stock: 24, unit: 'قطعة', createdAt: '2026-11-25', desc: 'قميص قطن 100%، قصة مريحة، مناسب للعمل والمناسبات.' },
    { id: 'p6', name: 'فستان صيفي نسائي', storeId: 's3', cat: 'clothes', price: 48000, old: 0, rating: 4.5, reviews: 61, emoji: '👗', art: ['#fce7f3', '#f9a8d4'], featured: true, sizes: ['S', 'M', 'L'], colors: ['وردي', 'أزرق', 'أبيض'], stock: 16, unit: 'قطعة', createdAt: '2026-12-03', desc: 'فستان قطن خفيف بقصة واسعة، مناسب للأجواء الحارة.' },
    { id: 'p7', name: 'حقيبة مدرسية للأطفال', storeId: 's6', cat: 'school', price: 27000, old: 33000, rating: 4.4, reviews: 88, emoji: '🎒', art: ['#cffafe', '#67e8f9'], featured: false, colors: ['أزرق', 'أحمر'], stock: 37, unit: 'قطعة', createdAt: '2026-11-08', desc: 'حقيبة مقاومة للماء مع حجرتين وزجاجة ماء مرفقة.' },
    { id: 'p8', name: 'طقم دفاتر 5 قطع', storeId: 's6', cat: 'school', price: 7500, old: 0, rating: 4.1, reviews: 42, emoji: '📓', art: ['#e0e7ff', '#c7d2fe'], featured: false, stock: 150, unit: 'طقم 5 دفاتر', createdAt: '2026-10-30', desc: 'دفاتر 96 ورقة بغلاف مقوّى، مناسب لجميع المراحل.' },
    { id: 'p9', name: 'أقلام حبر أزرق 10 حبات', storeId: 's6', cat: 'school', price: 3000, old: 0, rating: 4.0, reviews: 33, emoji: '🖊️', art: ['#dbeafe', '#93c5fd'], featured: false, stock: 200, unit: 'علبة 10 أقلام', createdAt: '2026-10-22', desc: 'أقلام حبر جاف بسن 0.7 ملم، كتابة ناعمة.' },
    { id: 'p10', name: 'هاتف ذكي 128 جيجا', storeId: 's2', cat: 'phones', price: 465000, old: 520000, rating: 4.7, reviews: 315, emoji: '📱', art: ['#d1fae5', '#6ee7b7'], featured: true, colors: ['أسود', 'أزرق'], stock: 9, unit: 'قطعة', createdAt: '2026-11-28', desc: 'شاشة 6.5 بوصة، بطارية 5000 مللي أمبير، مساحة 128 جيجا. ضمان محلّي سنة.' },
    { id: 'p11', name: 'سماعة بلوتوث لاسلكية', storeId: 's2', cat: 'phones', price: 65000, old: 80000, rating: 4.5, reviews: 198, emoji: '🎧', art: ['#dcfce7', '#86efac'], featured: true, colors: ['أبيض', 'أسود'], stock: 22, unit: 'قطعة', createdAt: '2026-12-05', desc: 'سماعة داخل الأذن مع علبة شحن، تشغيل حتى 5 ساعات متواصلة.' },
    { id: 'p12', name: 'شاحن سريع 25 واط', storeId: 's2', cat: 'phones', price: 18500, old: 0, rating: 4.3, reviews: 120, emoji: '🔌', art: ['#dbeafe', '#93c5fd'], featured: false, stock: 60, unit: 'قطعة', createdAt: '2026-11-15', desc: 'شاحن بمنفذ USB-C، يحمي البطارية من الحرارة الزائدة.' },
    { id: 'p13', name: 'غلاية كهربائية 1.7 لتر', storeId: 's2', cat: 'electronics', price: 32000, old: 0, rating: 4.4, reviews: 73, emoji: '🫖', art: ['#fef3c7', '#fcd34d'], featured: false, stock: 18, unit: 'قطعة', createdAt: '2026-11-05', desc: 'غلاية ستانلس ستيل بإيقاف تلقائي عند الغليان.' },
    { id: 'p14', name: 'مكنسة كهربائية صغيرة', storeId: 's2', cat: 'electronics', price: 120000, old: 145000, rating: 4.2, reviews: 45, emoji: '🧹', art: ['#e2e8f0', '#cbd5e1'], featured: false, stock: 7, unit: 'قطعة', createdAt: '2026-10-28', desc: 'مكنسة محمولة للسيارة والبيت، مع ثلاث فوهات مختلفة.' },
    { id: 'p15', name: 'مروحة سقفية ثلاثية السرعة', storeId: 's4', cat: 'electronics', price: 85000, old: 0, rating: 4.0, reviews: 29, emoji: '🌀', art: ['#cffafe', '#67e8f9'], featured: false, stock: 5, unit: 'قطعة', createdAt: '2026-09-19', desc: 'مروحة سقفية بهيكل معدَني وريش كبيرة، تركيب بسيط.' },
    { id: 'p16', name: 'طقم أواني مطبخ 12 قطعة', storeId: 's4', cat: 'home', price: 95000, old: 115000, rating: 4.6, reviews: 88, emoji: '🍳', art: ['#fef3c7', '#fbbf24'], featured: true, stock: 11, unit: 'طقم 12 قطعة', createdAt: '2026-11-22', desc: 'أواني ستانلس ستيل غير لاصقة، مقاومة للحرارة ومناسبة لكل أنواع المواقد.' },
    { id: 'p17', name: 'منظم أدراج بلاستيكي', storeId: 's4', cat: 'home', price: 9000, old: 0, rating: 4.1, reviews: 37, emoji: '🧺', art: ['#e0f2fe', '#7dd3fc'], featured: false, stock: 44, unit: 'قطعة', createdAt: '2026-10-12', desc: 'منظم قابل للتعديل، يساعد على ترتيب الأدراج والمطبخ.' },
    { id: 'p18', name: 'سجادة صلاة مبطنة', storeId: 's1', cat: 'home', price: 22000, old: 0, rating: 4.7, reviews: 142, emoji: '🕌', art: ['#ccfbf1', '#5eead4'], featured: true, stock: 26, unit: 'قطعة', createdAt: '2026-12-02', desc: 'سجادة بإسفنج متوسط الكثافة، سهلة الطي، وألوان هادئة.' },
    { id: 'p19', name: 'شامبو للشعر الجاف 400 مل', storeId: 's5', cat: 'health', price: 14000, old: 0, rating: 4.3, reviews: 64, emoji: '🧴', art: ['#fee2e2', '#fca5a5'], featured: false, stock: 52, unit: 'عبوة 400 مل', createdAt: '2026-11-09', desc: 'شامبو لطيف بخلاصة الألوفيرا، مناسب للاستخدام اليومي.' },
    { id: 'p20', name: 'فيتامين د3 60 كبسولة', storeId: 's5', cat: 'health', price: 16500, old: 20000, rating: 4.5, reviews: 157, emoji: '💊', art: ['#fef9c3', '#fde047'], featured: true, stock: 70, unit: 'عبوة 60 كبسولة', createdAt: '2026-11-30', desc: 'مكمل غذائي يحتاج استشارة الصيدلي قبل الاستخدام، ولا يغني عن الوصفة الطبية.' },
    { id: 'p21', name: 'واقي شمس 50+', storeId: 's5', cat: 'health', price: 19000, old: 0, rating: 4.4, reviews: 52, emoji: '☀️', art: ['#ffedd5', '#fdba74'], featured: false, stock: 31, unit: 'أنبوب 50 مل', createdAt: '2026-10-25', desc: 'حماية عالية من الشمس، خفيف على البشرة ولا يترك أثرًا أبيض.' },
    { id: 'p22', name: 'طقم مفكات 6 قطع', storeId: 's7', cat: 'tools', price: 15000, old: 0, rating: 4.4, reviews: 39, emoji: '🪛', art: ['#e2e8f0', '#94a3b8'], featured: false, stock: 40, unit: 'طقم 6 قطع', createdAt: '2026-11-02', desc: 'مفكات مسطحة ومربعة بمقابض مانعة للانزلاق.' },
    { id: 'p23', name: 'شريط قياس 5 أمتار', storeId: 's7', cat: 'tools', price: 4500, old: 0, rating: 4.2, reviews: 21, emoji: '📏', art: ['#dbeafe', '#93c5fd'], featured: false, stock: 65, unit: 'قطعة', createdAt: '2026-10-16', desc: 'شريط قياس معدني بقفل تلقائي وغطاء مطاطي.' },
    { id: 'p24', name: 'مصباح LED طوارئ قابل للشحن', storeId: 's7', cat: 'tools', price: 13500, old: 16000, rating: 4.3, reviews: 58, emoji: '💡', art: ['#fef3c7', '#fcd34d'], featured: false, stock: 48, unit: 'قطعة', createdAt: '2026-11-14', desc: 'يعمل حتى 8 ساعات بشحنة واحدة، مناسب لانقطاع الكهرباء.' }
  ];

  /* ---------- حالات الطلب ---------- */

  var orderStatuses = ['قيد المراجعة', 'قيد التجهيز', 'تم الشحن', 'تم التسليم'];
  var allStatuses = orderStatuses.concat(['ملغي']);

  /* ---------- طلبات مقترحة تجريبية (بذرة أول تشغيل) ---------- */

  var orders = [
    {
      id: 'MT-260001', createdAt: '2026-12-11T10:24:00.000Z', status: 'تم التسليم', payment: 'الدفع عند الاستلام',
      customer: { name: 'خالد البيك', phone: '0770 123 4567', city: 'بغداد', address: 'الكرادة — شارع 62 — بناية 14' },
      items: [
        { pid: 'p1', name: 'أرز بسمتي فاخر 5 كغم', storeId: 's1', price: 42000, qty: 2, emoji: '🍚' },
        { pid: 'p2', name: 'زيت دوار الشمس 1.8 لتر', storeId: 's1', price: 12500, qty: 1, emoji: '🫙' }
      ],
      shipping: 5000, note: ''
    },
    {
      id: 'MT-260002', createdAt: '2026-12-13T16:40:00.000Z', status: 'قيد التجهيز', payment: 'الدفع عند الاستلام',
      customer: { name: 'خالد البيك', phone: '0770 123 4567', city: 'بغداد', address: 'الكرادة — شارع 62 — بناية 14' },
      items: [
        { pid: 'p11', name: 'سماعة بلوتوث لاسلكية', storeId: 's2', price: 65000, qty: 1, emoji: '🎧', color: 'أسود' }
      ],
      shipping: 0, note: 'يرجى الاتصال قبل التسليم'
    },
    {
      id: 'MT-260003', createdAt: '2026-12-14T08:05:00.000Z', status: 'قيد المراجعة', payment: 'تحويل يدوي (تجريبي)',
      customer: { name: 'مريم العزاوي', phone: '0770 555 1212', city: 'أربيل', address: 'عنكاوا — حي الربيع — دار 9' },
      items: [
        { pid: 'p20', name: 'فيتامين د3 60 كبسولة', storeId: 's5', price: 16500, qty: 1, emoji: '💊' },
        { pid: 'p19', name: 'شامبو للشعر الجاف 400 مل', storeId: 's5', price: 14000, qty: 2, emoji: '🧴' }
      ],
      shipping: 5000, note: ''
    }
  ];

  /* ---------- الإشعارات ---------- */

  var notifications = [
    { id: 'n1', title: 'تم تسليم طلبك MT-260001', body: 'وصلك طلب الأرز والزيت. نتمنى تكون تجربة موفقة.', date: '2026-12-11T18:10:00.000Z', read: false, type: 'order' },
    { id: 'n2', title: 'طلبك MT-260002 قيد التجهيز', body: 'سوق النور للإلكترونيات بدأ بتجهيز السماعة.', date: '2026-12-13T17:02:00.000Z', read: false, type: 'order' },
    { id: 'n3', title: 'خصم 20% على السماعات', body: 'عرض تجريبي لفترة محدودة من النور للإلكترونيات.', date: '2026-12-13T09:00:00.000Z', read: true, type: 'promo' },
    { id: 'n4', title: 'مرحبًا بك في متحتاج', body: 'هذه نسخة تجريبية : البيانات أسماء وأسعار وهمية، ولا يوجد دفع أو شحن حقيقي.', date: '2026-12-10T08:00:00.000Z', read: true, type: 'system' }
  ];

  /* ---------- الحسابات التجريبية ---------- */

  var demoAccounts = [
    { role: 'customer', name: 'خالد البيك', phone: '07701234567', label: 'حساب عميل', hint: 'تسوق، سلة، طلبات ومفضلة' },
    { role: 'vendor', name: 'أبو أحمد — سوق البركة', phone: '07707654321', label: 'حساب بائع', hint: 'متجر s1: منتجات وطلبات وإحصاء' },
    { role: 'admin', name: 'إدارة متحتاج', phone: '07700000001', label: 'حساب إدارة', hint: 'موافقات المتاجر وكل البيانات' }
  ];

  var governorates = ['بغداد', 'البصرة', 'أربيل', 'الموصل', 'النجف', 'كربلاء', 'السليمانية', 'ذي قار', 'الأنبار', 'بابل', 'ديالى', 'واسط'];

  var paymentMethods = ['الدفع عند الاستلام', 'تحويل يدوي (تجريبي)'];

  var settings = {
    shippingFee: 5000,
    freeShippingAbove: 100000,
    requireStoreApproval: true,
    demoMode: true,
    supportPhone: '0770 000 0000',
    supportEmail: 'support@example.invalid'
  };

  MTH.data = {
    categories: categories,
    stores: stores,
    products: products,
    orders: orders,
    notifications: notifications,
    demoAccounts: demoAccounts,
    governorates: governorates,
    paymentMethods: paymentMethods,
    orderStatuses: orderStatuses,
    allStatuses: allStatuses,
    settings: settings
  };

  MTH.art = { svg: svgArt };
})();
