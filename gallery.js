(function () {
  const S = window.SHOP;
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };
  const picture = (src, alt) => { const i = el('img'); i.src = src; i.alt = alt; i.loading = 'lazy'; return i; };

  const slot = document.getElementById('hero-slot');
  if (slot) slot.replaceChildren(picture('images/gallery/weddings/weddings-1.jpg', 'Custom printing by Blossom Prints'));

  const covers = () => S.collections.map(c => {
    const a = el('a', 'cover');
    a.href = 'gallery.html?c=' + c.id;
    const n = S.products.filter(p => p.col === c.id).length;
    a.append(picture('images/gallery/' + c.cover, c.title), el('h3', '', c.title), el('span', 'muted', n + ' designs'));
    return a;
  });
  const home = document.getElementById('home-covers');
  if (home) home.replaceChildren(...covers());

  const grid = document.getElementById('g-grid');
  if (!grid) return;
  const $ = id => document.getElementById(id);
  const lb = $('lb');
  let shown = [], cur = 0, filter = 'All';

  function showPhoto(i) {
    cur = (i + shown.length) % shown.length;
    $('lb-img').src = shown[cur].img;
    $('lb-img').alt = shown[cur].name;
    $('lb-cap').textContent = `${shown[cur].name}   ${cur + 1} / ${shown.length}`;
  }
  function zoom(p) {
    const b = el('button', 'zoom');
    b.type = 'button';
    b.setAttribute('aria-label', 'Enlarge ' + p.name);
    b.append(picture(p.img, p.name));
    b.onclick = () => { showPhoto(shown.indexOf(p)); lb.showModal(); };
    return b;
  }

  function productCard(p) {
    const card = el('article', 'prod');
    const price = el('p', 'price');
    const qty = el('input');
    const min = BP.minQty(p.col);
    Object.assign(qty, { type: 'number', min, step: 1, value: min, inputMode: 'numeric' });
    let finish = null;
    const fields = el('div', 'fields');
    if (p.col === 'prog') {
      finish = el('select');
      Object.entries(S.finishes).forEach(([f, v]) => finish.add(new Option(`${f} (${BP.money(v)})`, f)));
      const l = el('label', '', 'Finish'); l.append(finish); fields.append(l);
    }
    const ql = el('label', '', min > 1 ? `Quantity (minimum ${min})` : 'Quantity'); ql.append(qty); fields.append(ql);
    const update = () => {
      const q = Math.max(min, parseInt(qty.value, 10) || min);
      const unit = BP.unitPrice(p.col, q, finish && finish.value);
      price.textContent = `${BP.money(unit)} each`;
      return q;
    };
    qty.oninput = update;
    if (finish) finish.onchange = update;
    const add = el('button', 'btn brick', 'Add to Bag');
    add.type = 'button';
    add.onclick = () => {
      qty.value = update();
      BP.add(p.id, finish ? finish.value : '', +qty.value);
    };
    update();
    card.append(p.img ? zoom(p) : el('div', 'noimg', 'Photo coming soon'), el('h3', '', p.name),
      el('p', 'muted', S.notes[p.col]), price, fields, add);
    return card;
  }

  function render() {
    const c = new URLSearchParams(location.search).get('c');
    const col = S.collections.find(x => x.id === c);
    const chips = $('g-chips');
    chips.replaceChildren();
    grid.replaceChildren();
    $('g-back').hidden = !col && c !== 'more';
    $('g-more').hidden = !!col || c === 'more';
    $('g-title').textContent = col ? col.title : c === 'more' ? 'More printed pieces' : 'Our collections';
    $('g-meta').textContent = col ? 'Choose a design, set your quantity and add it to your bag.'
      : c === 'more' ? 'Ask us for a quote on any of these.' : 'Open a collection to see its designs.';
    document.title = $('g-title').textContent + ' | Blossom Prints';
    if (c === 'more') {
      grid.className = 'pgrid';
      shown = S.more.map(f => ({ img: 'images/gallery/' + f, name: 'Blossom Prints work' }));
      grid.append(...shown.map(zoom));
      return;
    }
    if (!col) { grid.className = 'covers'; grid.append(...covers()); return; }
    const all = S.products.filter(p => p.col === col.id);
    ['All', ...new Set(all.map(p => p.event))].forEach(ev => {
      const b = el('button', '', ev);
      b.type = 'button';
      b.setAttribute('aria-pressed', ev === filter);
      b.onclick = () => { filter = ev; render(); };
      chips.append(b);
    });
    const list = all.filter(p => filter === 'All' || p.event === filter);
    shown = list.filter(p => p.img);
    grid.className = 'pgrid';
    grid.append(...list.map(productCard));
  }

  const go = url => { history.pushState(null, '', url); filter = 'All'; render(); scrollTo(0, 0); };
  grid.addEventListener('click', e => {
    const a = e.target.closest('a.cover');
    if (a) { e.preventDefault(); go(a.getAttribute('href')); }
  });
  $('g-back').onclick = () => go('gallery.html');
  addEventListener('popstate', () => { filter = 'All'; render(); });
  $('lb-close').onclick = () => lb.close();
  $('lb-prev').onclick = () => showPhoto(cur - 1);
  $('lb-next').onclick = () => showPhoto(cur + 1);
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') showPhoto(cur + 1);
    if (e.key === 'ArrowLeft') showPhoto(cur - 1);
  });
  render();
})();
