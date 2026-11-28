(function () {
  'use strict';

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const on = (el, ev, fn) => { if (el) el.addEventListener(ev, fn); };
  const rs = n => 'Rs. ' + Number(n).toLocaleString('en-US');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const COLORS = ['#9CAE9B', '#5C3A29', '#C9D3C8', '#8A6A58', '#D9CDB4'];

  let toastTimer;
  function toast(msg) {
    const t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
  }

  /* ---------- demo data (illustrative) ---------- */
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const SALES = [12000, 15000, 18000, 22000, 25000, 28000];      // = 120,000
  const COGS = [5000, 6000, 8000, 10000, 10000, 11000];          // = 50,000
  const OPEX = [6000, 7000, 7000, 8000, 8000, 9000];             // = 45,000
  const profitOf = i => SALES[i] - COGS[i] - OPEX[i];            // total = 25,000

  let products = [
    { name: 'Wireless Earbuds', cat: 'Audio', sup: 'SoundPro Traders', cost: 1800, price: 2800, qty: 45 },
    { name: 'Smart Watches', cat: 'Wearables', sup: 'TimeTech Supply', cost: 3500, price: 5200, qty: 8 },
    { name: 'Mobile Accessories', cat: 'Accessories', sup: 'GadgetHub', cost: 250, price: 550, qty: 120 },
    { name: 'Home Utility Products', cat: 'Home', sup: 'HomeEase Wholesale', cost: 400, price: 850, qty: 0 },
    { name: 'Bluetooth Speaker', cat: 'Audio', sup: 'SoundPro Traders', cost: 2200, price: 3400, qty: 22 }
  ];

  const orders = [
    { id: 'IE-1001', product: 'Wireless Earbuds', customer: 'Ali Raza', date: '2026-06-02', amount: 2800, pay: 'Paid', status: 'Completed' },
    { id: 'IE-1002', product: 'Smart Watches', customer: 'Sana Malik', date: '2026-06-05', amount: 5200, pay: 'Paid', status: 'Completed' },
    { id: 'IE-1003', product: 'Mobile Accessories', customer: 'Usman Tariq', date: '2026-06-09', amount: 1100, pay: 'Pending', status: 'Pending' },
    { id: 'IE-1004', product: 'Home Utility Products', customer: 'Maryam Noor', date: '2026-06-12', amount: 1700, pay: 'Refunded', status: 'Cancelled' },
    { id: 'IE-1005', product: 'Bluetooth Speaker', customer: 'Hamza Sheikh', date: '2026-06-15', amount: 3400, pay: 'Paid', status: 'Completed' },
    { id: 'IE-1006', product: 'Wireless Earbuds', customer: 'Fatima Zahra', date: '2026-06-18', amount: 5600, pay: 'Pending', status: 'Pending' },
    { id: 'IE-1007', product: 'Mobile Accessories', customer: 'Bilal Ahmed', date: '2026-06-21', amount: 550, pay: 'Paid', status: 'Completed' },
    { id: 'IE-1008', product: 'Smart Watches', customer: 'Zainab Iqbal', date: '2026-06-24', amount: 5200, pay: 'Paid', status: 'Completed' }
  ];

  const campaigns = [
    { name: 'Instagram Product Campaign', platform: 'Instagram', budget: 8000, spent: 7200, reach: 98000, clicks: 2900, status: 'Performing well' },
    { name: 'Facebook Sales Campaign', platform: 'Facebook', budget: 7000, spent: 6800, reach: 84000, clicks: 2200, status: 'On track' },
    { name: 'Google Shopping Campaign', platform: 'Google', budget: 6000, spent: 6000, reach: 63000, clicks: 1760, status: 'Needs review' }
  ];

  const activity = [
    ['fa-cart-shopping', 'New order received', 'IE-1008 · 2 hours ago'],
    ['fa-boxes-stacked', 'Inventory updated', 'Smart Watches stock changed · Yesterday'],
    ['fa-bullhorn', 'Marketing campaign launched', 'Instagram Product Campaign · 2 days ago'],
    ['fa-file-lines', 'Monthly report generated', 'June 2026 summary · 5 days ago']
  ];

  const statusClass = s => ({ Completed: 'good', Paid: 'good', 'In Stock': 'good', Pending: 'warn', 'Low Stock': 'warn', Cancelled: 'bad', Refunded: 'bad', 'Out of Stock': 'bad' }[s] || '');
  const badge = s => `<span class="status ${statusClass(s)}">${esc(s)}</span>`;

  /* ---------- charts ---------- */
  const charts = {};
  function makeChart(id, config) {
    const el = $('#' + id);
    if (!el || typeof Chart === 'undefined') return;
    if (charts[id]) charts[id].destroy();
    config.options = Object.assign({ responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#5C3A29' } } } }, config.options || {});
    charts[id] = new Chart(el, config);
  }
  function initHeroChart() {
    makeChart('heroChart', { type: 'line', data: { labels: MONTHS, datasets: [{ label: 'Sales (demo)', data: SALES, borderColor: '#5C3A29', backgroundColor: 'rgba(156,174,155,.35)', fill: true, tension: .35 }] }, options: { plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { display: false } } } });
  }
  function initDashCharts() {
    makeChart('salesChart', { type: 'bar', data: { labels: MONTHS, datasets: [{ label: 'Sales (Rs.)', data: SALES, backgroundColor: '#9CAE9B', borderRadius: 6 }] } });
    makeChart('expChart', { type: 'doughnut', data: { labels: ['Marketing', 'Website', 'Packaging & ops', 'Other'], datasets: [{ data: [20000, 12000, 8000, 5000], backgroundColor: COLORS }] } });
    makeChart('perfChart', { type: 'line', data: { labels: MONTHS, datasets: [{ label: 'Est. net profit (Rs.)', data: MONTHS.map((_, i) => profitOf(i)), borderColor: '#5C3A29', backgroundColor: 'rgba(92,58,41,.1)', fill: true, tension: .3 }] } });
  }
  function initInvestmentChart() {
    makeChart('budgetChart', { type: 'doughnut', data: { labels: ['Product purchasing', 'Website development', 'Marketing', 'Packaging & operations', 'Other'], datasets: [{ data: [50000, 12000, 20000, 8000, 5000], backgroundColor: COLORS }] } });
  }
  function initMarketingChart() {
    makeChart('mktChart', { type: 'bar', data: { labels: campaigns.map(c => c.platform), datasets: [{ label: 'Clicks (demo)', data: campaigns.map(c => c.clicks), backgroundColor: '#9CAE9B', borderRadius: 6 }] } });
  }
  function initReportChart() {
    makeChart('revChart', { type: 'bar', data: { labels: MONTHS, datasets: [{ label: 'Revenue', data: SALES, backgroundColor: '#9CAE9B', borderRadius: 6 }, { label: 'Purchases + expenses', data: MONTHS.map((_, i) => COGS[i] + OPEX[i]), backgroundColor: '#5C3A29', borderRadius: 6 }] } });
  }

  /* ---------- website navigation ---------- */
  function initSiteNav() {
    const burger = $('#burger'), links = $('#navLinks');
    const closeMenu = () => { links && links.classList.remove('open'); burger && burger.setAttribute('aria-expanded', 'false'); };
    on(burger, 'click', () => {
      const open = links.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
    });
    $$('a[href^="#"]').forEach(a => on(a, 'click', e => {
      const id = a.getAttribute('href');
      if (id.length > 1 && !a.hasAttribute('data-open-dashboard')) {
        const target = $(id);
        if (target) { e.preventDefault(); showSite(); setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 30); }
      } else if (id === '#') e.preventDefault();
      closeMenu();
    }));
    $$('[data-open-dashboard]').forEach(b => on(b, 'click', e => { e.preventDefault(); closeMenu(); showDashboard(); }));
    $$('[data-toast]').forEach(b => on(b, 'click', e => { e.preventDefault(); toast(b.dataset.toast); }));
    // active link on scroll
    const sections = ['home', 'services', 'how', 'about', 'contact'].map(id => $('#' + id)).filter(Boolean);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => entries.forEach(en => {
        if (en.isIntersecting) $$('#navLinks>a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
      }), { rootMargin: '-45% 0px -50% 0px' });
      sections.forEach(s => io.observe(s));
    }
  }

  /* ---------- site / dashboard switching ---------- */
  function showDashboard() {
    $('#site').hidden = true; $('#dashboard').hidden = false;
    window.scrollTo(0, 0); switchView('overview');
  }
  function showSite() {
    if ($('#site').hidden) { $('#dashboard').hidden = true; $('#site').hidden = false; initHeroChart(); }
  }
  function switchView(name) {
    $$('.view').forEach(v => v.hidden = v.id !== 'view-' + name);
    $$('#sideNav button').forEach(b => b.classList.toggle('active', b.dataset.view === name));
    $('#sidebar').classList.remove('open');
    window.scrollTo(0, 0);
    if (name === 'overview') initDashCharts();
    if (name === 'investment') initInvestmentChart();
    if (name === 'marketing') initMarketingChart();
    if (name === 'reports') { initReportChart(); renderReport(); }
  }
  function initDashboardNav() {
    $$('#sideNav button').forEach(b => on(b, 'click', () => switchView(b.dataset.view)));
    on($('#backToSite'), 'click', () => { showSite(); window.scrollTo(0, 0); });
    on($('#sideToggle'), 'click', () => $('#sidebar').classList.toggle('open'));
    on($('#notifBtn'), 'click', () => toast('You have 2 demo notifications: new order and monthly report.'));
    on($('#saveSettings'), 'click', () => toast('Settings saved (demo only, not stored).'));
    on($('#today'), 'x', () => {});
    const d = $('#today'); if (d) d.textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const od = $('#ordDate'); if (od) od.textContent = 'Today: ' + new Date().toLocaleDateString('en-GB');
    on($('#supportChat'), 'click', openChat);
    on($('[data-goto-contact]'), 'click', goContact);
    on($('#globalSearch'), 'keydown', e => {
      if (e.key !== 'Enter') return;
      const q = e.target.value.trim(); if (!q) return;
      const hit = products.some(p => p.name.toLowerCase().includes(q.toLowerCase()));
      switchView(hit ? 'inventory' : 'orders');
      const box = hit ? $('#invSearch') : $('#ordSearch'); box.value = q; box.dispatchEvent(new Event('input'));
    });
  }

  /* ---------- overview tables ---------- */
  function renderOverview() {
    const ro = $('#recentOrders');
    if (ro) ro.innerHTML = orders.slice(-5).reverse().map(o => `<tr><td>${o.id}</td><td>${esc(o.product)}</td><td>${esc(o.customer)}</td><td>${o.date}</td><td>${rs(o.amount)}</td><td>${badge(o.status)}</td></tr>`).join('');
    const ac = $('#activity');
    if (ac) ac.innerHTML = activity.map(a => `<li><i class="fa-solid ${a[0]}"></i><div>${a[1]}<small>${a[2]}</small></div></li>`).join('');
  }

  /* ---------- inventory ---------- */
  const stockOf = q => q === 0 ? 'Out of Stock' : q <= 10 ? 'Low Stock' : 'In Stock';
  function renderCategories() {
    const sel = $('#invCategory'); if (!sel) return;
    const cur = sel.value;
    const cats = [...new Set(products.map(p => p.cat))].sort();
    sel.innerHTML = '<option value="">All categories</option>' + cats.map(c => `<option>${esc(c)}</option>`).join('');
    sel.value = cats.includes(cur) ? cur : '';
    const dl = $('#catList'); if (dl) dl.innerHTML = cats.map(c => `<option value="${esc(c)}">`).join('');
  }
  function renderInventory() {
    const body = $('#invBody'); if (!body) return;
    const q = ($('#invSearch').value || '').toLowerCase(), cat = $('#invCategory').value, st = $('#invStock').value;
    const rows = products.filter(p => (!q || p.name.toLowerCase().includes(q) || p.sup.toLowerCase().includes(q)) && (!cat || p.cat === cat) && (!st || stockOf(p.qty) === st));
    body.innerHTML = rows.length ? rows.map(p => `<tr><td><span class="thumb"><i class="fa-solid fa-box"></i></span></td><td><strong>${esc(p.name)}</strong><br><small>${esc(p.cat)}</small></td><td>${esc(p.sup)}</td><td>${rs(p.cost)}</td><td>${rs(p.price)}</td><td>${p.qty}</td><td>${badge(stockOf(p.qty))}</td></tr>`).join('') : '<tr><td colspan="7">No products match your filters. Clear the filters or add a product.</td></tr>';
  }
  function initInventory() {
    ['#invSearch', '#invCategory', '#invStock'].forEach(s => { on($(s), 'input', renderInventory); on($(s), 'change', renderInventory); });
    const modal = $('#productModal');
    const close = () => { modal.hidden = true; };
    on($('#addProductBtn'), 'click', () => { modal.hidden = false; $('#pName').focus(); });
    on($('#closeModal'), 'click', close);
    on(modal, 'click', e => { if (e.target === modal) close(); });
    on(document, 'keydown', e => { if (e.key === 'Escape') { close(); closeChat(); } });
    on($('#productForm'), 'submit', e => {
      e.preventDefault();
      const p = { name: $('#pName').value.trim(), cat: $('#pCat').value.trim(), sup: $('#pSup').value.trim(), cost: +$('#pCost').value, price: +$('#pPrice').value, qty: +$('#pQty').value };
      if (!p.name || !p.cat || !p.sup || isNaN(p.cost) || isNaN(p.price) || isNaN(p.qty)) { toast('Please fill in every field.'); return; }
      products.push(p); e.target.reset(); close(); renderCategories(); renderInventory();
      toast(`"${p.name}" added to inventory.`);
    });
  }

  /* ---------- orders ---------- */
  function renderOrders() {
    const body = $('#ordBody'); if (!body) return;
    const q = ($('#ordSearch').value || '').toLowerCase(), st = $('#ordStatus').value;
    const rows = orders.filter(o => (!st || o.status === st) && (!q || [o.id, o.product, o.customer].some(v => v.toLowerCase().includes(q))));
    body.innerHTML = rows.length ? rows.map(o => `<tr><td>${o.id}</td><td>${esc(o.product)}</td><td>${esc(o.customer)}</td><td>${o.date}</td><td>${rs(o.amount)}</td><td>${badge(o.pay)}</td><td>${badge(o.status)}</td></tr>`).join('') : '<tr><td colspan="7">No orders match your search.</td></tr>';
    const done = orders.filter(o => o.status === 'Completed');
    $('#orderKpis').innerHTML = [['Total Orders', orders.length], ['Completed', done.length], ['Pending', orders.filter(o => o.status === 'Pending').length], ['Cancelled', orders.filter(o => o.status === 'Cancelled').length], ['Sales (completed, sample list)', rs(done.reduce((s, o) => s + o.amount, 0))]].map(k => `<div class="card kpi"><small>${k[0]}</small><b>${k[1]}</b></div>`).join('');
  }
  function initOrders() { ['#ordSearch', '#ordStatus'].forEach(s => { on($(s), 'input', renderOrders); on($(s), 'change', renderOrders); }); }

  /* ---------- marketing ---------- */
  function renderCampaigns() {
    const el = $('#campaigns'); if (!el) return;
    el.innerHTML = campaigns.map(c => `<article class="card camp"><span class="tag">Demo data</span><h4>${c.name}</h4><p><span>Platform</span><b>${c.platform}</b></p><p><span>Budget</span><b>${rs(c.budget)}</b></p><p><span>Spent</span><b>${rs(c.spent)}</b></p><p><span>Reach</span><b>${c.reach.toLocaleString()}</b></p><p><span>Clicks</span><b>${c.clicks.toLocaleString()}</b></p><p><span>Status</span>${badge(c.status === 'Needs review' ? 'Pending' : 'Completed').replace(/>.*</, '>' + c.status + '<')}</p></article>`).join('');
  }

  /* ---------- financial reports ---------- */
  function reportRows() {
    const sel = $('#reportMonth'); const m = sel ? sel.value : 'all';
    const idx = m === 'all' ? MONTHS.map((_, i) => i) : [MONTHS.indexOf(m)];
    return idx.map(i => ({ month: MONTHS[i] + ' 2026', revenue: SALES[i], cogs: COGS[i], opex: OPEX[i], profit: profitOf(i) }));
  }
  function renderReport() {
    const sel = $('#reportMonth');
    if (sel && !sel.options.length) sel.innerHTML = '<option value="all">All months (Jan–Jun)</option>' + MONTHS.map(m => `<option value="${m}">${m} 2026</option>`).join('');
    const rows = reportRows();
    const sum = k => rows.reduce((s, r) => s + r[k], 0);
    $('#reportBody').innerHTML = rows.map(r => `<tr><td>${r.month}</td><td>${rs(r.revenue)}</td><td>${rs(r.cogs)}</td><td>${rs(r.opex)}</td><td>${rs(r.profit)}</td></tr>`).join('') + (rows.length > 1 ? `<tr><td><strong>Total</strong></td><td><strong>${rs(sum('revenue'))}</strong></td><td><strong>${rs(sum('cogs'))}</strong></td><td><strong>${rs(sum('opex'))}</strong></td><td><strong>${rs(sum('profit'))}</strong></td></tr>` : '');
    const mktShare = sum('opex') * (20000 / 45000);
    $('#reportKpis').innerHTML = [['Total Investment', rs(500000)], ['Revenue', rs(sum('revenue'))], ['Operating Expenses', rs(sum('opex'))], ['Product Purchasing Costs', rs(sum('cogs'))], ['Marketing Costs (approx. share)', rs(Math.round(mktShare))], ['Estimated Net Profit / Loss', rs(sum('profit'))]].map(k => `<div class="card kpi"><small>${k[0]}</small><b>${k[1]}</b></div>`).join('');
  }
  function downloadCSV() {
    const rows = reportRows();
    const lines = [['Month', 'Revenue (Rs.)', 'Product purchases (Rs.)', 'Operating expenses (Rs.)', 'Estimated net profit (Rs.)'], ...rows.map(r => [r.month, r.revenue, r.cogs, r.opex, r.profit]), ['Note: illustrative demo figures; estimates only']];
    const csv = lines.map(l => l.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a'); a.href = url; a.download = 'investedge-financial-report.csv';
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    toast('CSV report downloaded.');
  }
  function initReports() {
    on($('#reportMonth'), 'change', renderReport);
    on($('#csvBtn'), 'click', downloadCSV);
    on($('#printBtn'), 'click', () => window.print());
  }

  /* ---------- contact form ---------- */
  function initContactForm() {
    const form = $('#contactForm'); if (!form) return;
    const setErr = (id, msg) => { const f = $('#' + id); const e = f.parentElement.querySelector('.err'); f.classList.toggle('invalid', !!msg); if (e) e.textContent = msg; return !msg; };
    on(form, 'submit', e => {
      e.preventDefault();
      let ok = true;
      ok = setErr('cName', $('#cName').value.trim() ? '' : 'Enter your full name.') && ok;
      ok = setErr('cEmail', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#cEmail').value.trim()) ? '' : 'Enter a valid email address.') && ok;
      ok = setErr('cService', $('#cService').value ? '' : 'Choose a service.') && ok;
      ok = setErr('cMsg', $('#cMsg').value.trim() ? '' : 'Enter a message.') && ok;
      const s = $('#formSuccess'); s.hidden = !ok;
      if (ok) { form.reset(); toast('Form validated. Prototype only: nothing was sent.'); } else toast('Please fix the highlighted fields.');
    });
  }

  /* ---------- chatbot ---------- */
  const ANSWERS = {
    'How does InvestEdge work?': 'You share your business idea and budget, we plan the business with you, source products, build and support your online store, and you monitor sales, expenses and inventory in the Investor Dashboard.',
    'How can I start an online business?': 'Start by using Get Started or the Contact form. The team discusses your goals and budget, then proposes a plan covering products, store setup and marketing. Results depend on market conditions and costs, so nothing is guaranteed.',
    'What services do you provide?': 'Product sourcing, e-commerce website development, digital marketing and management, and an Investor Dashboard for tracking investment, sales, expenses and inventory.',
    'How can I track my investment?': 'Open the Investor Dashboard. My Investment shows allocated capital, spending and remaining budget, and Financial Reports shows revenue, expenses and estimated profit. All figures here are demo data.',
    'How can I contact the team?': 'Use the Contact Our Team button below to jump to the contact form. Direct contact details are placeholders in this prototype.'
  };
  const FALLBACKS = [
    [/hello|hi\b|hey/i, 'Hello! Ask me about our services, how to start, or the dashboard.'],
    [/price|cost|fee/i, 'Pricing is not set in this prototype. Please use Contact Our Team to discuss your budget.'],
    [/profit|return|guarantee/i, 'InvestEdge does not guarantee profits or returns. Performance depends on market conditions, costs and sales.'],
    [/dashboard|track/i, ANSWERS['How can I track my investment?']],
    [/service|sourcing|marketing|website/i, ANSWERS['What services do you provide?']],
    [/contact|email|phone/i, ANSWERS['How can I contact the team?']]
  ];
  function addMsg(text, who) {
    const b = $('#chatBody'); if (!b) return null;
    const d = document.createElement('div'); d.className = 'msg ' + who;
    if (who === 'bot' && text === '…') { d.classList.add('typing'); d.innerHTML = '<span></span><span></span><span></span>'; } else d.textContent = text;
    b.appendChild(d); b.scrollTop = b.scrollHeight; return d;
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    addMsg(q, 'user');
    const t = addMsg('…', 'bot');
    setTimeout(() => {
      if (t) t.remove();
      const hit = FALLBACKS.find(f => f[0].test(q));
      addMsg(ANSWERS[q] || (hit ? hit[1] : 'I am a prototype assistant with predefined answers. Try one of the suggested questions, or tap Contact Our Team.'), 'bot');
    }, 800);
  }
  function openChat() { const c = $('#chat'); if (c) { c.hidden = false; $('#chatInput').focus(); } }
  function closeChat() { const c = $('#chat'); if (c) c.hidden = true; }
  function goContact() {
    closeChat(); showSite();
    setTimeout(() => { const c = $('#contact'); if (c) c.scrollIntoView({ behavior: 'smooth' }); }, 40);
  }
  function initChat() {
    addMsg('Welcome to InvestEdge! I can help you understand our services, learn how to start an online business, and guide you through the investor dashboard.', 'bot');
    $('#chips').innerHTML = Object.keys(ANSWERS).map(q => `<button type="button">${q}</button>`).join('');
    $$('#chips button').forEach(b => on(b, 'click', () => ask(b.textContent)));
    on($('#chatFab'), 'click', () => $('#chat').hidden ? openChat() : closeChat());
    on($('#chatClose'), 'click', closeChat);
    on($('#contactTeam'), 'click', goContact);
    on($('#chatForm'), 'submit', e => { e.preventDefault(); const i = $('#chatInput'); ask(i.value); i.value = ''; });
  }

  /* ---------- init ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    initSiteNav(); initDashboardNav(); initContactForm(); initChat();
    initInventory(); initOrders(); initReports();
    renderOverview(); renderCategories(); renderInventory(); renderOrders(); renderCampaigns();
    initHeroChart();
  });
})();
