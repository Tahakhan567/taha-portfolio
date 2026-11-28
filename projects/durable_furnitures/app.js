/* ===== DURABLE FURNITURES – app.js (simplified) ===== */

$(function () {

  // Active nav link
  var page = location.pathname.split('/').pop() || 'index.html';
  $('.navbar-nav .nav-link[href="' + page + '"]').addClass('active');

  // Scroll reveal
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) $(e.target).addClass('visible'); });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(function (el) { obs.observe(el); });

  // FAQ toggle
  $('.faq-question').on('click', function () {
    var open = $(this).hasClass('open');
    $('.faq-question, .faq-answer').removeClass('open');
    if (!open) { $(this).addClass('open'); $(this).next('.faq-answer').addClass('open'); }
  });

  // Contact form
  $('#contactForm').on('submit', function (e) {
    e.preventDefault();
    $(this).hide();
    $('#formSuccess').removeClass('d-none').show();
  });

  // Hero scroll
  $('.hero-scroll').on('click', function () {
    $('html,body').animate({ scrollTop: $('#statsBar').offset().top }, 600);
  });

  // Cart init
  loadCart(); renderCart(); updateBadge();

  // Cart open/close
  $('#cartBtn, #cartBtnMobile').on('click', function () {
    $('#cartSidebar, #cartOverlay').addClass('show');
    $('body').css('overflow', 'hidden');
  });
  $('#cartClose, #cartOverlay').on('click', closeCart);

  // Product modal
  injectModal();
  $(document).on('click', '.product-card', openModal);
  $(document).on('click', '#pdModalOverlay, #pdModalClose', closeModal);
  $(document).on('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
});

// ===== CART =====
var cart = [];

function loadCart() {
  try { cart = JSON.parse(localStorage.getItem('df_cart')) || []; } catch (e) { cart = []; }
}
function saveCart() {
  try { localStorage.setItem('df_cart', JSON.stringify(cart)); } catch (e) {}
}
function addToCart(brand, name, price, badge) {
  var item = cart.find(function (i) { return i.name === name; });
  if (item) item.qty++; else cart.push({ brand: brand, name: name, price: price, badge: badge, qty: 1 });
  saveCart(); renderCart(); updateBadge();
  showToast('🛒 "' + name + '" added to cart!');
  $('#cartSidebar, #cartOverlay').addClass('show');
  $('body').css('overflow', 'hidden');
}
function removeFromCart(name) {
  cart = cart.filter(function (i) { return i.name !== name; });
  saveCart(); renderCart(); updateBadge();
}
function changeQty(name, delta) {
  var item = cart.find(function (i) { return i.name === name; });
  if (item) { item.qty += delta; if (item.qty <= 0) { removeFromCart(name); return; } }
  saveCart(); renderCart(); updateBadge();
}
function renderCart() {
  var $b = $('#cartBody');
  if (!$b.length) return;
  if (!cart.length) {
    $b.html('<div class="cart-empty"><i class="bi bi-cart3"></i><p>Your cart is empty</p><a href="brands.html" class="btn-primary-custom" style="padding:10px 24px;font-size:.88rem;margin-top:12px;">Browse Products</a></div>');
    $('#cartFooter').hide(); return;
  }
  var html = '', total = 0;
  cart.forEach(function (item) {
    var p = parseInt(item.price.replace(/\D/g, ''));
    total += p * item.qty;
    var n = item.name.replace(/'/g, "\\'");
    html += '<div class="cart-item">' +
      '<div class="cart-item-img"><i class="bi bi-sofa"></i></div>' +
      '<div class="cart-item-info"><div class="cart-item-name">' + item.name + '</div>' +
      '<div class="cart-item-brand"><span class="brand-badge ' + item.badge + '" style="position:static;font-size:.68rem;padding:2px 8px">' + item.brand + '</span></div>' +
      '<div class="qty-control">' +
      '<button class="qty-btn" onclick="changeQty(\'' + n + '\',-1)"><i class="bi bi-dash"></i></button>' +
      '<span class="qty-num">' + item.qty + '</span>' +
      '<button class="qty-btn" onclick="changeQty(\'' + n + '\',1)"><i class="bi bi-plus"></i></button>' +
      '</div></div>' +
      '<div style="text-align:right"><div class="cart-item-price">' + item.price + '</div>' +
      '<button class="cart-item-remove" onclick="removeFromCart(\'' + n + '\')"><i class="bi bi-trash3"></i></button>' +
      '</div></div>';
  });
  $b.html(html);
  $('#cartTotal').text('Rs.' + total.toLocaleString('en-IN'));
  $('#cartFooter').show();
}
function updateBadge() {
  var c = cart.reduce(function (s, i) { return s + i.qty; }, 0);
  $('#cartBadge').text(c).toggleClass('show', c > 0);
}
function closeCart() {
  $('#cartSidebar, #cartOverlay').removeClass('show');
  $('body').css('overflow', '');
}

// ===== TOAST =====
function showToast(msg) {
  $('#toastMsg').text(msg);
  $('#toast').addClass('show');
  setTimeout(function () { $('#toast').removeClass('show'); }, 3200);
}

// ===== FILTERS =====
function filterBrand(brand) {
  $('.product-card-wrap').each(function () {
    $(this).toggleClass('hidden', brand !== 'all' && $(this).data('brand') !== brand);
  });
  $('.filter-btn').removeClass('active');
  $('.filter-btn[data-brand="' + brand + '"]').addClass('active');
}
function filterCategory(cat) {
  $('.product-card-wrap').each(function () {
    $(this).toggleClass('hidden', cat !== 'all' && $(this).data('category') !== cat);
  });
  $('.cat-filter-btn').removeClass('active');
  $('.cat-filter-btn[data-cat="' + cat + '"]').addClass('active');
}

// ===== COMPARE =====
var compareItems = [];
function addToCompare(brand, name, price, material, category) {
  if (compareItems.length >= 4) { showToast('⚠️ Maximum 4 products compared!'); return; }
  if (compareItems.find(function (i) { return i.name === name; })) { showToast('Already in comparison!'); return; }
  compareItems.push({ brand: brand, name: name, price: price, material: material, category: category });
  showToast('📊 "' + name + '" added to compare!');
}
function clearCompare() { compareItems = []; showToast('Comparison cleared!'); }

// ===== MODAL =====
function injectModal() {
  if ($('#pdModal').length) return;
  $('body').append(
    '<div id="pdModal"><div id="pdModalOverlay"></div>' +
    '<div id="pdModalBox"><button id="pdModalClose"><i class="bi bi-x-lg"></i></button>' +
    '<div id="pdModalBody"></div></div></div>'
  );
  $('<style>').text(
    '#pdModal{display:none;position:fixed;inset:0;z-index:9999}' +
    '#pdModal.show{display:block}' +
    '#pdModalOverlay{position:absolute;inset:0;background:rgba(15,14,12,.75);backdrop-filter:blur(4px);animation:pdFadeIn .25s ease}' +
    '#pdModalBox{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) scale(.95);background:#fff;border-radius:20px;width:min(900px,95vw);max-height:90vh;overflow-y:auto;box-shadow:0 30px 80px rgba(0,0,0,.35);animation:pdSlideIn .3s cubic-bezier(.34,1.56,.64,1) forwards}' +
    '@keyframes pdFadeIn{from{opacity:0}to{opacity:1}}' +
    '@keyframes pdSlideIn{from{opacity:0;transform:translate(-50%,-50%) scale(.92)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}' +
    '#pdModalClose{position:sticky;top:14px;left:100%;margin-right:14px;display:flex;width:36px;height:36px;border:none;border-radius:50%;background:rgba(26,26,46,.08);color:#1a1a2e;font-size:1rem;align-items:center;justify-content:center;cursor:pointer;transition:background .2s,transform .2s;float:right}' +
    '#pdModalClose:hover{background:#1a1a2e;color:#fff;transform:rotate(90deg)}' +
    '#pdModalBody{display:grid;grid-template-columns:1fr 1fr;gap:0;padding:0}' +
    '.pd-img-col{padding:28px 20px 28px 28px}.pd-img-wrap{position:relative;border-radius:14px;overflow:hidden;background:#f9f6f0}' +
    '.pd-main-img{width:100%;height:310px;object-fit:cover;display:block;transition:transform .4s ease}' +
    '.pd-img-wrap:hover .pd-main-img{transform:scale(1.04)}' +
    '.pd-brand-badge{position:absolute;top:12px;left:12px;color:#fff;font-size:.72rem;font-weight:700;letter-spacing:1px;text-transform:uppercase;padding:4px 12px;border-radius:20px}' +
    '.pd-discount-badge{position:absolute;top:12px;right:12px;background:#e74c3c;color:#fff;font-size:.7rem;font-weight:700;padding:4px 10px;border-radius:20px}' +
    '.pd-thumb-row{display:flex;gap:8px;margin-top:10px}.pd-thumb{width:70px;height:55px;border-radius:8px;overflow:hidden;cursor:pointer;border:2px solid transparent;transition:border-color .2s}' +
    '.pd-thumb.active{border-color:#c9a96e}.pd-thumb img{width:100%;height:100%;object-fit:cover}' +
    '.pd-info-col{padding:28px 28px 28px 20px;display:flex;flex-direction:column;gap:12px}' +
    '.pd-eyebrow{font-size:.75rem;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0}' +
    '.pd-title{font-family:Georgia,"Times New Roman",serif;font-size:1.6rem;font-weight:900;color:#1a1a2e;line-height:1.2;margin:0}' +
    '.pd-stars{color:#f59e0b;font-size:.95rem}.pd-rating-count{color:#6b6b7b;font-size:.8rem}' +
    '.pd-price-row{display:flex;align-items:baseline;gap:10px}' +
    '.pd-price{font-family:Georgia,"Times New Roman",serif;font-size:1.8rem;font-weight:900;color:#1a1a2e}' +
    '.pd-original{font-size:1rem;color:#aaa;text-decoration:line-through}.pd-summary{color:#6b6b7b;font-size:.9rem;line-height:1.6;margin:0}' +
    '.pd-specs{display:grid;grid-template-columns:1fr 1fr;gap:10px;background:#f9f6f0;border-radius:12px;padding:14px}' +
    '.pd-spec-item{display:flex;align-items:center;gap:9px}.pd-spec-item>i{font-size:1.1rem;color:#c9a96e;flex-shrink:0}' +
    '.pd-spec-item span{display:block;font-size:.7rem;color:#6b6b7b;text-transform:uppercase;letter-spacing:.5px}' +
    '.pd-spec-item strong{display:block;font-size:.85rem;color:#1a1a2e;font-weight:600}' +
    '.pd-features{display:flex;flex-wrap:wrap;gap:6px}' +
    '.pd-features .pd-pill{background:#fff;border:1px solid #e8e0d0;color:#1a1a2e;font-size:.75rem;font-weight:500;padding:4px 12px;border-radius:20px;display:inline-flex;align-items:center;gap:5px}' +
    '.pd-features .pd-pill i{color:#c9a96e}.pd-actions{display:flex;gap:10px}' +
    '.pd-btn-cart{flex:1;background:#1a1a2e;color:#fff;border:none;border-radius:10px;padding:13px 18px;font-size:.88rem;font-weight:600;cursor:pointer;transition:background .2s,transform .15s;display:flex;align-items:center;justify-content:center}' +
    '.pd-btn-cart:hover{background:#c9a96e;transform:translateY(-1px)}' +
    '.pd-btn-compare{flex:1;background:transparent;color:#1a1a2e;border:2px solid #e8e0d0;border-radius:10px;padding:13px 18px;font-size:.88rem;font-weight:600;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center}' +
    '.pd-btn-compare:hover{border-color:#c9a96e;color:#c9a96e}.pd-download-row{display:flex;gap:10px}' +
    '.pd-btn-download{flex:1;border:none;border-radius:10px;padding:10px 14px;font-size:.82rem;font-weight:600;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:6px}' +
    '.pd-btn-pdf{background:#fff0f0;color:#c0392b;border:1.5px solid #f5c6c6}.pd-btn-pdf:hover{background:#c0392b;color:#fff}' +
    '.pd-btn-word{background:#f0f4ff;color:#2563eb;border:1.5px solid #c3d0f8}.pd-btn-word:hover{background:#2563eb;color:#fff}' +
    '.pd-trust{display:flex;flex-wrap:wrap;gap:12px}.pd-trust span{font-size:.75rem;color:#6b6b7b;display:flex;align-items:center;gap:5px}.pd-trust i{color:#c9a96e}' +
    '@media(max-width:640px){#pdModalBody{grid-template-columns:1fr}.pd-img-col{padding:20px 16px 10px}.pd-info-col{padding:10px 16px 20px}.pd-main-img{height:220px}.pd-title{font-size:1.3rem}.pd-price{font-size:1.5rem}}'
  ).appendTo('head');
}

function openModal() {
  var $card = $(this);
  if ($(event.target).closest('button, a').length) return;
  var $wrap = $card.closest('.product-card-wrap');
  var name     = $card.find('.product-name').text().trim();
  var price    = $card.find('.product-price').text().trim();
  var original = $card.find('.product-original-price').text().trim();
  var imgSrc   = $card.find('.product-img').attr('src') || '';
  var brand    = $wrap.data('brand') || '';
  var category = $wrap.data('category') || '';

  var shortDesc = { sofa:'Premium quality sofa with modern design.', bed:'Solid wood bed with elegant finish.', dining:'Premium wood dining set.', storage:'Modular storage with secure locks.', office:'Ergonomic office chair.' };
  var summary  = $card.find('.product-summary').text().trim() || shortDesc[category] || 'Premium Quality Furniture.';
  var material = summary.split(',')[0].trim();

  var brandColor = { Durian:'#c0392b', Godrej:'#27ae60', Nilkamal:'#2980b9', HomeTown:'#8e44ad' }[brand] || '#c9a96e';
  var badgeClass = { Durian:'durian-badge', Godrej:'godrej-badge', Nilkamal:'nilkamal-badge', HomeTown:'hometown-badge' }[brand] || 'durian-badge';
  var catLabel   = { sofa:'Sofas & Seating', bed:'Bedroom', dining:'Dining', storage:'Storage & Wardrobe', office:'Office Furniture' }[category] || category;

  var discHtml = '';
  if (original) {
    var disc = Math.round((parseInt(original.replace(/\D/g, '')) - parseInt(price.replace(/\D/g, ''))) / parseInt(original.replace(/\D/g, '')) * 100);
    if (disc > 0) discHtml = '<span class="pd-discount-badge">' + disc + '% OFF</span>';
  }

  var nb = escQ(name), bb = escQ(brand), pb = escQ(price), cb = escQ(category), mb = escQ(material);

  $('#pdModalBody').html(
    '<div class="pd-img-col">' +
      '<div class="pd-img-wrap">' +
        '<img src="' + imgSrc + '" class="pd-main-img" alt="' + name + '"/>' +
        '<span class="pd-brand-badge" style="background:' + brandColor + '">' + brand + '</span>' + discHtml +
      '</div>' +
      '<div class="pd-thumb-row">' +
        '<div class="pd-thumb active"><img src="' + imgSrc + '" alt=""/></div>' +
        '<div class="pd-thumb"><img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=120&q=70" alt=""/></div>' +
        '<div class="pd-thumb"><img src="https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=120&q=70" alt=""/></div>' +
      '</div>' +
    '</div>' +
    '<div class="pd-info-col">' +
      '<p class="pd-eyebrow" style="color:' + brandColor + '">' + brand + ' · ' + catLabel + '</p>' +
      '<h2 class="pd-title">' + name + '</h2>' +
      '<div class="pd-stars">★★★★<span style="color:#ccc">★</span> <span class="pd-rating-count">(4.2 · 138 reviews)</span></div>' +
      '<div class="pd-price-row"><span class="pd-price">' + price + '</span>' + (original ? '<span class="pd-original">' + original + '</span>' : '') + '</div>' +
      '<p class="pd-summary">' + summary + '</p>' +
      '<div class="pd-specs">' +
        '<div class="pd-spec-item"><i class="bi bi-box-seam"></i><div><span>Material</span><strong>' + material + '</strong></div></div>' +
        '<div class="pd-spec-item"><i class="bi bi-tag"></i><div><span>Category</span><strong>' + catLabel + '</strong></div></div>' +
        '<div class="pd-spec-item"><i class="bi bi-shield-check"></i><div><span>Warranty</span><strong>5 Years</strong></div></div>' +
        '<div class="pd-spec-item"><i class="bi bi-truck"></i><div><span>Delivery</span><strong>Free · 7–10 days</strong></div></div>' +
      '</div>' +
      '<div class="pd-features">' + getFeatures(brand, category) + '</div>' +
      '<div class="pd-actions">' +
        '<button class="pd-btn-cart" onclick="addToCart(\'' + bb + '\',\'' + nb + '\',\'' + pb + '\',\'' + badgeClass + '\');closeModal()"><i class="bi bi-bag-plus me-2"></i>Add to Cart</button>' +
        '<button class="pd-btn-compare" onclick="addToCompare(\'' + bb + '\',\'' + nb + '\',\'' + pb + '\',\'' + mb + '\',\'' + cb + '\')"><i class="bi bi-bar-chart-line me-2"></i>Compare</button>' +
      '</div>' +
      '<div class="pd-download-row">' +
        '<button class="pd-btn-download pd-btn-pdf" onclick="dlPDF(\'' + nb + '\',\'' + bb + '\',\'' + pb + '\',\'' + cb + '\',\'' + mb + '\')"><i class="bi bi-file-earmark-pdf-fill me-2"></i>Download PDF</button>' +
        '<button class="pd-btn-download pd-btn-word" onclick="dlWord(\'' + nb + '\',\'' + bb + '\',\'' + pb + '\',\'' + cb + '\',\'' + mb + '\')"><i class="bi bi-file-earmark-word-fill me-2"></i>Download Word</button>' +
      '</div>' +
      '<div class="pd-trust">' +
        '<span><i class="bi bi-award"></i> Certified Quality</span>' +
        '<span><i class="bi bi-arrow-counterclockwise"></i> 30-Day Returns</span>' +
        '<span><i class="bi bi-headset"></i> 24/7 Support</span>' +
      '</div>' +
    '</div>'
  );

  $('#pdModal').addClass('show');
  $('body').css('overflow', 'hidden');

  $('#pdModalBody .pd-thumb').on('click', function () {
    var src = $(this).find('img').attr('src').replace('w=120', 'w=700');
    $('#pdModalBody .pd-main-img').attr('src', src);
    $('#pdModalBody .pd-thumb').removeClass('active');
    $(this).addClass('active');
  });
}

function closeModal() {
  $('#pdModal').removeClass('show');
  $('body').css('overflow', '');
}

function escQ(s) {
  return String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

// ===== PRODUCT FEATURES =====
function getFeatures(brand, category) {
  var base = {
    sofa:    [['bi-gem','Premium Upholstery'],['bi-arrows-angle-expand','Space Saving'],['bi-droplet-half','Stain Resistant'],['bi-tools','Easy Assembly']],
    bed:     [['bi-moon-stars','Orthopedic Support'],['bi-box-seam','Storage Option'],['bi-shield-check','Anti-termite'],['bi-rulers','King/Queen Size']],
    dining:  [['bi-people','6–8 Seater'],['bi-moisture','Scratch Resistant'],['bi-brush','Easy Clean'],['bi-clipboard-check','ISI Certified']],
    storage: [['bi-lock','Secure Locks'],['bi-grid-3x3-gap','Modular Design'],['bi-shield-shaded','Waterproof Finish'],['bi-boxes','Large Capacity']],
    office:  [['bi-bicycle','Ergonomic Design'],['bi-arrow-up-down','Height Adjustable'],['bi-wind','Breathable Mesh'],['bi-lightning','Quick Delivery']]
  };
  var extra = {
    Durian:   [['bi-patch-check','10-Year Warranty'],['bi-gem','Imported Materials']],
    Godrej:   [['bi-award','ISI Certified'],['bi-recycle','Eco-Friendly']],
    Nilkamal: [['bi-wallet2','Best Value'],['bi-clock-history','7-Day Trial']],
    HomeTown: [['bi-house-check','Home Décor Match'],['bi-palette','Custom Colors']]
  };
  return (base[category] || base['sofa']).concat(extra[brand] || [])
    .map(function (p) { return '<span class="pd-pill"><i class="bi ' + p[0] + '"></i>' + p[1] + '</span>'; }).join('');
}

// ===== PRODUCT DATA HELPER =====
function getProductData(name, brand, price, category, material) {
  var catNames = { sofa:'Sofas & Seating', bed:'Bedroom', dining:'Dining', storage:'Storage & Wardrobe', office:'Office Furniture' };
  var features = {
    sofa:    ['Premium upholstery finish','High-density foam cushions','Solid wood frame','Scratch resistant legs','Waterproof surface coating','Easy assembly'],
    bed:     ['Solid wood structure','Hydraulic storage system','Anti-termite protection','Orthopedic support','Comfortable headboard'],
    dining:  ['6-seater arrangement','Premium wood construction','Scratch resistant tabletop','Waterproof coating','Easy maintenance'],
    storage: ['Modular design','Secure locking system','Waterproof finish','Large capacity','Smooth sliding drawers'],
    office:  ['Ergonomic posture support','Adjustable armrests','Breathable mesh back','Height adjustment','Lumbar support']
  };
  var brandExtra = {
    Durian:   ['10-Year warranty','Imported premium materials','Free installation service'],
    Godrej:   ['ISI certified','Eco-friendly manufacturing','5-year warranty'],
    Nilkamal: ['Best value for money','7-day free return','After-sales service'],
    HomeTown: ['Custom colour options','Interior design support','EMI available']
  };
  return {
    name: name, brand: brand, price: price,
    category: catNames[category] || category,
    material: material,
    warranty: brand === 'Durian' ? '10 Years' : '5 Years',
    delivery: 'Free delivery – 7 to 10 working days',
    returns: '30-day hassle-free return policy',
    features: (features[category] || features['sofa']).concat(brandExtra[brand] || [])
  };
}

// ===== PDF DOWNLOAD =====
function dlPDF(name, brand, price, category, material) {
  if (typeof window.jspdf === 'undefined') {
    var s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    s.onload = function () { _makePDF(name, brand, price, category, material); };
    document.head.appendChild(s);
  } else { _makePDF(name, brand, price, category, material); }
}

function _makePDF(name, brand, price, category, material) {
  var d = getProductData(name, brand, price, category, material);
  var bc = { Durian:[192,57,43], Godrej:[39,174,96], Nilkamal:[41,128,185], HomeTown:[142,68,173] }[brand] || [201,169,110];
  var doc = new window.jspdf.jsPDF({ unit:'mm', format:'a4' });
  var W = 210, H = 297, m = 18, y = 0;

  doc.setFillColor.apply(doc, bc); doc.rect(0, 0, W, 38, 'F');
  doc.setTextColor(255,255,255); doc.setFontSize(20); doc.setFont('helvetica','bold');
  doc.text('DURABLE FURNITURES', m, 16);
  doc.setFontSize(9); doc.setFont('helvetica','normal');
  doc.text('Product Specification Sheet', m, 24);
  doc.text('www.durablefurnitures.pk  |  +92 300 1234567', m, 31);
  doc.setFillColor(255,255,255); doc.roundedRect(W-m-32, 8, 30, 12, 3, 3, 'F');
  doc.setTextColor.apply(doc, bc); doc.setFontSize(9); doc.setFont('helvetica','bold');
  doc.text(brand.toUpperCase(), W-m-17, 16, { align:'center' });

  y = 50;
  doc.setTextColor(26,26,46); doc.setFontSize(18); doc.setFont('helvetica','bold');
  var splitName = doc.splitTextToSize(d.name, W-m*2);
  doc.text(splitName, m, y); y += splitName.length * 9 + 4;
  doc.setFillColor.apply(doc, bc); doc.roundedRect(m, y, 50, 11, 3, 3, 'F');
  doc.setTextColor(255,255,255); doc.setFontSize(11); doc.setFont('helvetica','bold');
  doc.text(d.price, m+25, y+7.5, { align:'center' }); y += 18;

  doc.setDrawColor(220,215,205); doc.setLineWidth(0.5); doc.line(m, y, W-m, y); y += 8;
  doc.setTextColor.apply(doc, bc); doc.setFontSize(11); doc.setFont('helvetica','bold');
  doc.text('QUICK SPECIFICATIONS', m, y); y += 7;

  [['Category',d.category],['Material',d.material],['Warranty',d.warranty],['Delivery',d.delivery],['Returns',d.returns],['Brand',d.brand]].forEach(function (sp) {
    doc.setFillColor(249,246,240); doc.rect(m, y, W-m*2, 7, 'F');
    doc.setFont('helvetica','bold'); doc.setFontSize(8); doc.setTextColor(120,110,100);
    doc.text(sp[0].toUpperCase(), m+2, y+4);
    doc.setFont('helvetica','normal'); doc.setTextColor(26,26,46); doc.setFontSize(9);
    doc.text(sp[1], m+58, y+4); y += 7;
  });
  y += 6;

  doc.setDrawColor(220,215,205); doc.line(m, y, W-m, y); y += 8;
  doc.setTextColor.apply(doc, bc); doc.setFontSize(11); doc.setFont('helvetica','bold');
  doc.text('DETAILED FEATURES', m, y); y += 8;
  doc.setFont('helvetica','normal'); doc.setFontSize(9); doc.setTextColor(40,40,60);
  d.features.forEach(function (feat) {
    if (!feat) return;
    if (y > H-30) { doc.addPage(); y = 20; }
    doc.setFillColor.apply(doc, bc); doc.circle(m+2, y-1.2, 1.2, 'F');
    var lines = doc.splitTextToSize(feat, W-m*2-10);
    doc.text(lines, m+6, y); y += lines.length * 5.5 + 1;
  });

  doc.setFillColor.apply(doc, bc); doc.rect(0, H-18, W, 18, 'F');
  doc.setTextColor(255,255,255); doc.setFontSize(8); doc.setFont('helvetica','normal');
  doc.text('Durable Furnitures  |  14, Furniture Market, Karachi – 75600  |  hello@durablefurnitures.pk', W/2, H-9, { align:'center' });
  doc.save(d.name.replace(/\s+/g, '_') + '_Details.pdf');
  showToast('📄 PDF downloaded for ' + d.name + '!');
}

// ===== WORD DOWNLOAD =====
function dlWord(name, brand, price, category, material) {
  var d = getProductData(name, brand, price, category, material);
  var color = { Durian:'#c0392b', Godrej:'#27ae60', Nilkamal:'#2980b9', HomeTown:'#8e44ad' }[brand] || '#c9a96e';
  var rows = d.features.map(function (f) { return f ? '<li style="margin-bottom:5px;font-size:13px;">' + f + '</li>' : ''; }).join('');
  var specs = [['Category',d.category],['Material',d.material],['Brand',d.brand],['Price',d.price],['Warranty',d.warranty],['Delivery',d.delivery],['Returns',d.returns]]
    .map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('');

  var html = '<!DOCTYPE html><html><head><meta charset="UTF-8"/><style>' +
    'body{font-family:Arial,sans-serif;margin:40px}.header{background:' + color + ';color:#fff;padding:24px 28px}' +
    '.header h1{margin:0;font-size:22px}.badge{background:#fff;color:' + color + ';font-weight:700;font-size:10px;padding:3px 12px;border-radius:12px;margin-top:8px;display:inline-block}' +
    '.price{background:' + color + ';color:#fff;display:inline-block;padding:6px 20px;border-radius:6px;font-size:15px;font-weight:700;margin:18px 0}' +
    'table{width:100%;border-collapse:collapse;margin:14px 0}th,td{padding:9px 12px;border:1px solid #e8e0d0;font-size:12px}' +
    'th{background:#f9f6f0;font-size:10px;text-transform:uppercase;color:#888}td:first-child{font-weight:600;width:130px;background:#fafaf8;color:#555}' +
    'h3{font-size:12px;text-transform:uppercase;color:' + color + ';margin:22px 0 8px;border-bottom:2px solid ' + color + ';padding-bottom:4px}' +
    '.footer{margin-top:36px;padding-top:12px;border-top:2px solid ' + color + ';font-size:10px;color:#888;text-align:center}' +
    '</style></head><body>' +
    '<div class="header"><h1>DURABLE FURNITURES</h1><p>Product Specification Sheet</p><span class="badge">' + brand.toUpperCase() + '</span></div>' +
    '<h2 style="margin:20px 0 6px">' + d.name + '</h2><div class="price">' + d.price + '</div>' +
    '<h3>Quick Specifications</h3><table><tr><th>Field</th><th>Details</th></tr>' + specs + '</table>' +
    '<h3>Detailed Features</h3><ul>' + rows + '</ul>' +
    '<div class="footer">Durable Furnitures | 14, Furniture Market, Karachi – 75600 | +92 300 1234567</div>' +
    '</body></html>';

  var blob = new Blob(['<html xmlns:o="urn:schemas-microsoft-com:office:office">' + html.replace('<html>', '')], { type:'application/msword' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name.replace(/\s+/g, '_') + '_Details.doc';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  showToast('📝 Word file downloaded for ' + name + '!');
}
