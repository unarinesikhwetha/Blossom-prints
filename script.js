const WA = '27764476275';
const waLink = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const $ = id => document.getElementById(id);

document.querySelectorAll('[data-wa]').forEach(a => {
  a.href = waLink(a.dataset.wa);
  a.target = '_blank';
  a.rel = 'noopener';
});

/* shopping bag and checkout */
const BP = (() => {
  const S = window.SHOP, KEY = 'bp_bag_v1';
  const money = n => 'R' + n.toFixed(2).replace(/\.00$/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const minQty = col => S.tiers[col] ? S.tiers[col][0][0] : 1;
  const unitPrice = (col, q, finish) => col === 'prog' ? S.finishes[finish]
    : [...S.tiers[col]].reverse().find(t => q >= t[0])[1];
  const product = id => S.products.find(p => p.id === id);
  const valid = l => product(l.id) && (product(l.id).col !== 'prog' || l.finish in S.finishes) && l.qty >= 1;
  let bag = [];
  const load = () => { try { bag = (JSON.parse(localStorage.getItem(KEY)) || []).filter(valid); } catch {} };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch {} };
  load();

  const lines = () => bag.map(l => {
    const p = product(l.id), unit = unitPrice(p.col, l.qty, l.finish);
    return { ...l, p, unit, sub: Math.round(unit * l.qty * 100) / 100 };
  });
  const gross = () => lines().reduce((s, l) => s + l.sub, 0);
  // A package covers its quantity of each product type (dearest units first); extras are charged normally.
  // It is applied only when it makes the order cheaper.
  const discount = () => {
    const ls = lines().sort((x, y) => y.unit - x.unit);
    let best = 0, size = 0; // the package covering the most product types wins
    S.packages.forEach(([n, price, types = ['prog', 'stick', 'choc']]) => {
      let value = 0, cost = typeof price === 'number' ? price : 0;
      for (const col of types) {
        let left = n;
        ls.filter(l => l.p.col === col).forEach(l => { const q = Math.min(left, l.qty); value += q * l.unit; left -= q; if (col === 'prog') cost += typeof price === 'object' ? q * price[l.finish] / n : q * (l.unit - Math.min(...Object.values(S.finishes))); });
        if (left) return;
      }
      if (types.length < size) return;
      if (types.length > size) { size = types.length; best = 0; }
      best = Math.max(best, Math.round((value - cost) * 100) / 100);
    });
    return best;
  };
  const total = () => Math.round((gross() - discount()) * 100) / 100;

  // The package table on the home page is filled from the same list.
  const table = document.querySelector('#tab-pack ul');
  const names = { prog: 'Programmes', stick: 'Stickers', choc: 'Chocolates' };
  if (table) table.previousElementSibling.textContent = 'Order these together and save.';
  if (table) table.innerHTML = S.packages.map(([n, price, types = ['prog', 'stick', 'choc']]) =>
    `<li><span>${types.map(t => names[t]).join(', ')} (${n} or more)</span><b>From R${price}</b></li>`).join('');

  document.body.insertAdjacentHTML('beforeend', `
  <dialog id="bag" aria-labelledby="bag-title">
    <div class="bag-head"><h2 id="bag-title">Your bag</h2><button type="button" id="bag-close" class="theme-btn" aria-label="Close bag">×</button></div>
    <p id="bag-empty" class="muted">Your bag is empty. <a href="gallery.html">Browse the collections</a>.</p>
    <ul id="bag-lines"></ul>
    <form id="checkout">
      <p class="bag-off" id="bag-off"></p>
      <p class="bag-total"><span>Grand total</span><b id="bag-sum"></b></p>
      <p class="note" id="bag-note"></p>
      <h3>Checkout</h3>
      <label>Full name <input name="name" required autocomplete="name"></label>
      <label>Contact number <input name="phone" type="tel" required autocomplete="tel"></label>
      <label>Email address (optional) <input name="email" type="email" autocomplete="email"></label>
      <label>Event type <select name="event" required><option value="">Choose one</option><option>Wedding</option><option>Lobola</option><option>Graduation</option><option>Birthday</option><option>Funeral</option><option>Church</option><option>Baby shower</option><option>Initiation ceremony</option><option>Corporate</option><option>Other</option></select></label>
      <label>Event date <input name="date" type="date" required></label>
      <label>Collection or delivery <select name="method"><option>Collection (Doornfontein)</option><option>Delivery</option></select></label>
      <label id="addr" hidden>Delivery address <textarea name="address" rows="2"></textarea></label>
      <label>Names, wording or special requests <textarea name="notes" rows="3"></textarea></label>
      <button type="submit" class="btn brick">Send Order to WhatsApp</button>
      <p class="note">WhatsApp opens with your order written out. Tap Send there to submit it.</p>
      <button type="button" class="linkbtn" id="bag-clear">Empty the bag</button>
    </form>
  </dialog>
  <p id="toast" role="status" hidden></p>`);

  const openBtn = document.createElement('button');
  openBtn.type = 'button';
  openBtn.className = 'theme-btn bag-btn';
  openBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/></svg><b></b>';
  $('theme-btn').before(openBtn);
  const dlg = $('bag'), form = $('checkout'), f = form.elements;

  function render() {
    const ls = lines(), ul = $('bag-lines');
    openBtn.querySelector('b').textContent = ls.length;
    openBtn.setAttribute('aria-label', `Open shopping bag, ${ls.length} item${ls.length === 1 ? '' : 's'}`);
    $('bag-empty').hidden = ls.length > 0;
    form.hidden = !ls.length;
    ul.innerHTML = ls.map((l, i) => `<li data-i="${i}">
      ${l.p.img ? `<img src="${l.p.img}" alt="">` : '<span class="noimg">No photo</span>'}
      <div><b>${l.p.name}</b>
        ${l.p.col === 'prog' ? `<select data-finish aria-label="Finish">${Object.keys(S.finishes).map(k => `<option${k === l.finish ? ' selected' : ''}>${k}</option>`).join('')}</select>` : ''}
        <span class="muted">${money(l.unit)} each</span>
        <div class="qty"><button type="button" data-step="-1" aria-label="Decrease quantity"${l.qty <= minQty(l.p.col) ? ' disabled' : ''}>−</button>
          <input type="number" min="${minQty(l.p.col)}" value="${l.qty}" inputmode="numeric" aria-label="Quantity of ${l.p.name}">
          <button type="button" data-step="1" aria-label="Increase quantity">+</button></div>
        <span>Subtotal <strong>${money(l.sub)}</strong></span>
        <button type="button" class="linkbtn" data-remove>Remove</button></div></li>`).join('');
    $('bag-sum').textContent = money(total());
    $('bag-note').textContent = ls.some(l => l.p.col === 'stick') ? 'Water is not included: R4 to R7 extra per bottle.' : '';
    const off = discount();
    $('bag-off').hidden = !off;
    $('bag-off').textContent = off ? `Package discount: −${money(off)} (was ${money(gross())})` : '';
  }
  const changed = () => { save(); render(); };
  const setQty = (i, q) => { bag[i].qty = Math.max(minQty(product(bag[i].id).col), q || 0); changed(); };

  function add(id, finish, qty) {
    const same = bag.find(l => l.id === id && l.finish === finish);
    if (same) same.qty += qty; else bag.push({ id, finish, qty });
    changed();
    const t = $('toast');
    t.textContent = `Added to your bag: ${qty} × ${product(id).name}`;
    t.hidden = false;
    clearTimeout(add.timer);
    add.timer = setTimeout(() => { t.hidden = true; }, 3000);
  }

  openBtn.onclick = () => { f.date.min = new Date().toLocaleDateString('en-CA'); render(); dlg.showModal(); };
  $('bag-close').onclick = () => dlg.close();
  dlg.addEventListener('click', e => {
    if (e.target === dlg) return dlg.close();
    const li = e.target.closest('li[data-i]');
    if (!li) return;
    const i = +li.dataset.i, step = e.target.dataset.step;
    if (step) {
      setQty(i, bag[i].qty + +step);
      const b = $('bag-lines').children[i].querySelector(`[data-step="${step}"]`);
      if (!b.disabled) b.focus();
    } else if ('remove' in e.target.dataset) { bag.splice(i, 1); changed(); }
  });
  $('bag-lines').addEventListener('change', e => {
    const i = +e.target.closest('li').dataset.i;
    if (e.target.matches('input')) setQty(i, parseInt(e.target.value, 10));
    else { bag[i].finish = e.target.value; changed(); }
  });
  $('bag-clear').onclick = () => { if ($('bag-clear').dataset.sure) { bag = []; delete $('bag-clear').dataset.sure; $('bag-clear').textContent = 'Empty the bag'; changed(); } else { $('bag-clear').dataset.sure = 1; $('bag-clear').textContent = 'Tap again to empty the bag'; } };
  f.method.onchange = () => { const d = f.method.value === 'Delivery'; $('addr').hidden = !d; f.address.required = d; };

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!bag.length) return;
    const v = n => f[n].value.trim();
    const online = /^https?:$/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname);
    const msg = ['*NEW ORDER: Blossom Prints*', '', `Name: ${v('name')}`, `Contact: ${v('phone')}`];
    if (v('email')) msg.push(`Email: ${v('email')}`);
    msg.push(`Event: ${v('event')}`, `Event date: ${v('date')}`, `Collection/delivery: ${v('method')}`);
    if (v('method') === 'Delivery') msg.push(`Address: ${v('address')}`);
    lines().forEach((l, i) => {
      msg.push('', `*${i + 1}. ${l.p.name}*`);
      if (l.finish) msg.push(`Finish: ${l.finish}`);
      msg.push(`${l.qty} × ${money(l.unit)} = ${money(l.sub)}`);
      msg.push(l.p.img ? `Design: ${online ? new URL(l.p.img, location.href).href : l.p.img}` : 'Design: to be discussed (no photo yet)');
    });
    if (discount()) msg.push('', `Before discount: ${money(gross())}`, `Package discount: -${money(discount())}`);
    msg.push('', `*GRAND TOTAL: ${money(total())}*`);
    if ($('bag-note').textContent) msg.push($('bag-note').textContent);
    if (online) {
      const check = new URL('index.html', location.href);
      check.searchParams.set('check', JSON.stringify(bag.map(l => [l.id, l.finish, l.qty])));
      msg.push('', `Check this order: ${check.href}`);
    }
    if (v('notes')) msg.push('', `Instructions: ${v('notes')}`);
    window.open(waLink(msg.join('\n')), '_blank', 'noopener');
  });

  // Order check: rebuilds the total from this site's prices. It never touches the visitor's own bag.
  function showCheck(raw) {
    const own = bag;
    let items = [];
    try { items = JSON.parse(raw).map(([id, finish, qty]) => ({ id, finish, qty })); } catch {}
    const ok = l => product(l.id) && Number.isInteger(l.qty) && l.qty >= minQty(product(l.id).col)
      && (product(l.id).col !== 'prog' || Object.prototype.hasOwnProperty.call(S.finishes, l.finish));
    const d = document.createElement('dialog');
    d.id = 'check';
    const say = (tag, text) => { const e = document.createElement(tag); e.textContent = text; d.append(e); };
    say('h2', 'Order check');
    if (!Array.isArray(items) || !items.length || !items.every(ok)) say('p', 'This order link is not valid. Please check the order by hand.');
    else {
      bag = items;
      lines().forEach(l => say('p', `${l.p.name}${l.p.col === 'prog' ? ` (${l.finish})` : ''}: ${l.qty} × ${money(l.unit)} = ${money(l.sub)}`));
      if (discount()) say('p', `Package discount: −${money(discount())}`);
      say('h3', `Correct total: ${money(total())}`);
      say('p', 'Worked out from the prices on the site today. Check that these items match the WhatsApp message.');
      bag = own;
    }
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn brick'; b.textContent = 'Close'; b.onclick = () => d.close();
    d.append(b);
    document.body.append(d);
    d.showModal();
  }
  const wanted = new URLSearchParams(location.search).get('check');
  if (wanted) showCheck(wanted);

  addEventListener('storage', () => { load(); render(); });
  addEventListener('pageshow', () => { load(); render(); });
  render();
  return { add, money, minQty, unitPrice };
})();

/* mobile menu */
const hdr = document.querySelector('.hdr');
const menuBtn = document.querySelector('.menu-btn');
if (menuBtn) {
  menuBtn.addEventListener('click', () => {
    const open = hdr.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => hdr.classList.remove('open')));
}

/* price tabs */
const tabs = [...document.querySelectorAll('[role=tab]')];
tabs.forEach((t, idx) => {
  t.addEventListener('click', () => selectTab(t));
  t.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') selectTab(tabs[(idx + 1) % tabs.length], true);
    if (e.key === 'ArrowLeft') selectTab(tabs[(idx - 1 + tabs.length) % tabs.length], true);
  });
});
function selectTab(t, focus) {
  tabs.forEach(x => {
    const on = x === t;
    x.setAttribute('aria-selected', on);
    x.tabIndex = on ? 0 : -1;
    $(x.getAttribute('aria-controls')).hidden = !on;
  });
  if (focus) t.focus();
}

/* estimator */
if ($('estimator')) {
  const { money } = BP;
  const names = { prog: 'programmes', stick: 'bottle stickers', choc: 'chocolates' };
  let last = '';

  function estimate() {
    const p = $('est-product').value;
    const q = Math.max(0, parseInt($('est-qty').value, 10) || 0);
    $('est-format-wrap').style.display = p === 'prog' ? '' : 'none';
    let unit = null;
    if (p === 'prog') unit = +$('est-format').selectedOptions[0].dataset.price;
    else { unit = q >= BP.minQty(p) ? BP.unitPrice(p, q) : null; }

    if (!q) { $('est-out').textContent = 'R0'; $('est-note').textContent = 'Enter a quantity to see an estimate.'; last = ''; return; }
    if (unit === null) {
      $('est-out').textContent = 'From 50';
      $('est-note').textContent = 'Stickers and chocolates are priced from 50 pieces. Message us for smaller orders.';
      last = '';
      return;
    }
    const total = unit * q;
    $('est-out').textContent = money(total);
    $('est-note').textContent = p === 'prog'
      ? `Listed price: ${money(unit)} per programme for this finish.`
      : `Listed price: ${money(unit)} each at this quantity.${p === 'stick' ? ' Water is extra, R4 to R7 per bottle.' : ''}`;
    const fmt = p === 'prog' ? ` (${$('est-format').selectedOptions[0].textContent.toLowerCase()})` : '';
    last = `Hi Blossom Prints, I'd like ${q} ${names[p]}${fmt}. Your site estimates about ${money(total)}. Can you send me a quote?`;
  }
  ['est-product', 'est-format', 'est-qty'].forEach(id => $(id).addEventListener('input', estimate));
  $('est-send').addEventListener('click', () => {
    estimate();
    window.open(waLink(last || "Hi Blossom Prints, I'd like a quote please."), '_blank', 'noopener');
  });
  $('estimator').addEventListener('submit', e => e.preventDefault());
  estimate();
}

/* reviews (demo: saved in this browser only) */
if ($('review-form')) {
  const KEY = 'bp_reviews_v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const save = list => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} };
  const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);

  function card(r, sample) {
    const li = document.createElement('li');
    li.className = 'rc' + (sample ? ' sample' : '');
    if (sample) { const f = document.createElement('span'); f.className = 'flag'; f.textContent = 'SAMPLE'; li.append(f); }
    const st = document.createElement('div'); st.className = 'st'; st.textContent = stars(r.rating);
    st.setAttribute('aria-label', r.rating + ' out of 5 stars');
    const bq = document.createElement('blockquote'); bq.textContent = r.text;
    const ft = document.createElement('footer');
    const b = document.createElement('b'); b.textContent = r.name;
    const ev = document.createElement('span'); ev.textContent = r.event;
    ft.append(b, ev);
    if (r.date) { const d = document.createElement('span'); d.textContent = r.date; ft.append(d); }
    li.append(st, bq, ft);
    return li;
  }

  function render() {
    const list = load();
    const ul = $('rv-list');
    ul.innerHTML = '';
    if (!list.length) {
      for (let k = 0; k < 3; k++) ul.append(card({ rating: 5, text: "Your client's review goes here. Short and sweet or a full story, both look great.", name: 'Client name', event: 'Event type' }, true));
      $('avg').textContent = '0.0';
      $('avg-meta').innerHTML = '<span class="st">☆☆☆☆☆</span><br>No reviews yet. Be the first.';
      return;
    }
    list.slice().reverse().forEach(r => ul.append(card(r)));
    const avg = list.reduce((s, r) => s + r.rating, 0) / list.length;
    $('avg').textContent = avg.toFixed(1);
    $('avg-meta').innerHTML = `<span class="st">${stars(Math.round(avg))}</span><br>${list.length} review${list.length > 1 ? 's' : ''}`;
  }

  $('review-form').addEventListener('submit', e => {
    e.preventDefault();
    const rating = +(document.querySelector('input[name=rating]:checked') || {}).value;
    if (!rating) { $('rv-msg').textContent = 'Please choose a star rating.'; $('rv-msg').hidden = false; return; }
    const list = load();
    list.push({
      name: $('r-name').value.trim().slice(0, 40),
      event: $('r-event').value,
      rating,
      text: $('r-text').value.trim().slice(0, 600),
      date: new Date().toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' })
    });
    save(list);
    e.target.reset();
    $('rv-msg').textContent = 'Thank you for your review!';
    $('rv-msg').hidden = false;
    render();
  });
  render();
}

/* light / dark toggle */
const themeBtn = $('theme-btn');
if (themeBtn) themeBtn.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('bp_theme', next); } catch {}
});
