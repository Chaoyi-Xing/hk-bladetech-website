(() => {
  const el = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const items = JSON.parse(el('quote-products').textContent);
  const item = items.find(p=>p.sku === params.get('inquiry'));
  const category = el('quote-category'), qty = el('quantity'), part = el('quote-part');
  const categories = {granulator:'Granulator Blades', shredder:'Shredder Blocks', circular:'Circular / Slitter Knives', corrugated:'Corrugated Knives'};
  const cat = item ? item.category_slug : params.get('cat');
  const unit = item && item.unit==='Box' ? 'boxes' : 'pieces';
  const query = (params.get('q') || '').replace(/[\r\n]/g,' ').trim().slice(0,100);
  if (Object.hasOwn(categories,cat)) category.value = categories[cat];
  if (item) {
    el('catalog-sku').value = item.sku;
    el('quote-unit').value = unit;
    el('unit-label').textContent = 'Quantity ('+unit+')';
    el('selected-product').textContent = item.title;
    el('selection').hidden = false;
    if (/^[1-9]\d{0,8}$/.test(params.get('qty'))) qty.value = params.get('qty');
    part.value = item.sku;
  } else if (query) {
    part.value = query;
    category.value = 'Custom / OEM Manufacturing';
  }
  function updateLinks() {
    const lines = [];
    if (item) {
      const summary = item.sku + (qty.value && qty.validity.valid ? ' · '+qty.value+' '+unit : '');
      el('selected-detail').textContent = summary;
      lines.push(item.title,summary);
    } else if (query) lines.push(query);
    lines.push('Machine model / drawing reference: ', 'Delivery city and country: ');
    const body = encodeURIComponent(['Please quote the following blade:',...lines].join('\r\n'));
    const subject = encodeURIComponent('Blade enquiry'+(item?' - '+item.sku:''));
    document.querySelectorAll('.blade-contact-page a[href^="mailto:"]').forEach(a=>a.href='mailto:info@hk-bladetech.com?subject='+subject+'&body='+body);
    document.querySelectorAll('.blade-contact-page a[href^="https://wa.me/"]').forEach(a=>a.href='https://wa.me/85259319285?text='+body);
  }
  qty.addEventListener('input', updateLinks);
  updateLinks();
})();
