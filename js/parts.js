(()=>{
 const get=id=>document.getElementById('part-'+id);
 const q=get('q'),family=get('family'),source=get('source');
 const norm=s=>s.toLowerCase().replace(/[×*]/g,'x').replace(/[^a-z0-9]/g,'');
 const rows=Array.from(get('list').children,r=>[r,norm(r.dataset.terms)]);
 const params=new URLSearchParams(location.search);
 q.value=(params.get('q')||'').slice(0,100);
 for(const el of [family,source])el.value=params.get(el.id)||'';
 function filter(){
  const words=q.value.trim().split(/\s+/).map(norm).filter(Boolean);
  let n=0;
  for(const [row,terms] of rows){
   row.hidden=!!((family.value&&family.value!==row.dataset.cat)||(source.value&&source.value!==row.dataset.kind)||(q.value.trim()&&!words.length)||!words.every(w=>terms.includes(w)));
   if(!row.hidden)n++;
  }
  get('count').textContent=n+(n===1?' record':' records');
  get('empty').hidden=n>0;
  get('ask').href='/contact/?q='+encodeURIComponent(q.value.trim());
  const args=new URLSearchParams();
  if(q.value)args.set('q',q.value);
  for(const el of [family,source])if(el.value)args.set(el.id,el.value);
  history.replaceState(null,'',location.pathname+(args.size?'?'+args:''));
 }
 get('clear').onclick=()=>{q.value=source.value=family.value='';filter();q.focus()};
 q.oninput=family.onchange=source.onchange=filter;
 filter();
})();
