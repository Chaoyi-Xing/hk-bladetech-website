(()=>{
 const $=id=>document.getElementById(id),args=new URLSearchParams(location.search);
 const order=document.querySelector('.local-order');
 if(order){
   const qty=order.elements.qty;
   if(/^[1-9]\d{0,6}$/.test(args.get('qty')))qty.value=args.get('qty');
   qty.oninput=()=>{
    if(!qty.value||!qty.validity.valid)return;
    for(const link of document.querySelectorAll('.lang-menu a')){
     const url=new URL(link.href);url.searchParams.set('qty',qty.value);link.href=url.href;
    }
   };
 }
 const f=$('local-form');
 if(f){
  const fields=f.elements;
  const item=JSON.parse($('local-items').textContent).find(([sku])=>sku===args.get('inquiry'));
  if(item){
   fields.part_number.value=item[1]+' · '+item[0];
   fields.catalog_sku.value=item[0]; fields.unit.value=item[3];
   if($('local-unit').textContent!==item[2])$('local-unit').textContent+=' ('+item[2]+')';
   if(/^[1-9]\d{0,6}$/.test(args.get('qty')))fields.quantity.value=args.get('qty');
   fields.part_number.oninput=()=>{
    if(fields.part_number.value!==item[1]+' · '+item[0]){
      fields.catalog_sku.value='';fields.unit.value='';
      $('local-unit').textContent=$('local-unit').textContent.split(' (')[0];
    }
   };
  }else fields.part_number.value=(args.get('q')||'').slice(0,150);
  function sync(){
   const text=encodeURIComponent([document.querySelector('h1').textContent,fields.part_number.value,$('local-unit').textContent+' '+fields.quantity.value,fields.destination.value,fields.material.value,fields.message.value].join('\r\n'));
   $('local-email').href='mailto:info@hk-bladetech.com?subject=RFQ&body='+text;
   $('local-wa').href='https://wa.me/85259319285?text='+text;
  }
  f.oninput=sync;sync();
 }
 if(!$('query'))return;
 const q=$('query'), tabs=[...document.querySelectorAll('[data-filter]')],swap=$('swap-list').pathname;
 const norm=s=>s.toLowerCase().replace(/[×*]/g,'x').normalize('NFD').replace(/[^a-z0-9ıđ]/g,'');
 const rows=[...document.querySelectorAll('[data-family]')].map(r=>[r,norm(r.dataset.term),norm(r.dataset.term.replace(/\.00\b/g,''))]);
 let cat=tabs.some(a=>a.dataset.filter===args.get('cat'))?args.get('cat'):'all';
 q.value=(args.get('q')||'').slice(0,100);
 function filter(){
  const words=q.value.trim().split(/\s+/).map(norm).filter(Boolean);
  let count=0;
  for(const [row,text,short] of rows){
   row.hidden=(cat!=='all'&&cat!==row.dataset.family)||!words.every(w=>text.includes(w)||short.includes(w));
   if(!row.hidden)count++;
  }
  for(const t of tabs)if(t.dataset.filter===cat)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current');
  $('num').textContent=count;$('no-matches').hidden=count>0;
  $('local-ask').search='?q='+encodeURIComponent(q.value);
  const params=new URLSearchParams();
  if(cat!=='all')params.set('cat',cat);
  if(q.value)params.set('q',q.value);
  const search=params.size?'?'+params:'';
  $('swap-list').href=swap+search;
  history.replaceState(null,'',location.pathname+search);
  document.querySelectorAll('.lang-menu a').forEach(a=>a.search=search);
 }
 for(const a of tabs)a.onclick=e=>{e.preventDefault();cat=a.dataset.filter;filter()};
 q.oninput=filter;$('reset').onclick=()=>{cat='all';q.value='';filter();q.focus()};
 filter();
})();
