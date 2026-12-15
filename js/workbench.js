(()=>{
 const desk=document.querySelector('.desk'), zh=document.documentElement.lang.startsWith('zh');
 const u=desk?JSON.parse(document.getElementById('measure-labels').textContent):null;
 const t=(en,cn)=>zh?cn:en;
 const el=id=>document.getElementById(id), f=el('measure'), shape=el('shape'), units=el('units');
 const labels=['a','b','thick','holes','pitch','bore','count','density'];
 const dims=['a','b','thick','pitch','bore'];
 const fmt=n=>Number(n.toPrecision(7)).toString();
 const number=id=>Number(el(id).value);
 const kg=n=>(n<0.001?fmt(n*1000)+' g':Number(n.toFixed(4))+' kg');
 const email=zh?'cnbladetech@163.com':'info@hk-bladetech.com';
 const sizes=zh?[]:JSON.parse(el('sizes').textContent);
 let lastUnit='mm';
 function update(){
  const ring=shape.value==='ring',block=shape.value==='block',bar=!ring&&!block;
  const unit=units.value;
  if(desk){
   for(const b of f.querySelectorAll('[data-kind]'))b.setAttribute('aria-pressed',b.dataset.kind===shape.value);
   const hints=ring?[150,80,4]:block?[40,40,20]:[400,80,18];
   ['a','b','thick'].forEach((id,i)=>el(id).placeholder=unit==='mm'?hints[i]:(hints[i]/25.4).toFixed(3));
  }
  el('a-name').textContent=ring?(u?u.od:t('Outside diameter','外径')):block?(u?u.side:t('Side','边长')):(u?u.a:t('Length','长度'));
  el('b-name').textContent=ring?(u?u.id:t('Inside diameter','内径')):(u?u.b:t('Width','宽度'));
  function show(id,on){el(id).disabled=!on;el(id).parentElement.hidden=!on}
  show('b',!block);show('holes',bar);show('pitch',bar&&number('holes')>1);show('bore',block||(bar&&number('holes')>0));
  const a=number('a'),b=block?a:number('b'),th=number('thick'),qty=number('count');
  const holes=block?1:number('holes'),pitch=number('pitch'),d=number('bore');
  let error='';
  if(!f.checkValidity())error=(u?u.invalid:t('Check the highlighted values. Quantities and hole counts must be whole numbers.','请检查数值范围，数量和孔数须为整数。'));
  else if(ring&&a&&b>=a)error=(u?u.invalid:t('Inside diameter must be smaller than outside diameter.','内径必须小于外径。'));
  else if(!ring&&holes&&d&&((a&&d>=a)||(b&&d>=b)))error=(u?u.invalid:t('Hole diameter must fit inside the blank.','孔径不能大于或等于刀身长宽。'));
  else if(bar&&holes>1&&pitch&&((a&&pitch*(holes-1)+d>=a)||pitch<=d))error=(u?u.invalid:t('The holes overlap or extend beyond the blank. Check spacing.','孔位重叠或超出刀身，请核对孔距和孔径。'));
  if(desk && error)f.querySelector('.desk-extra').open=true;
  const val=id=>el(id).value||'____';
  const svgVal=id=>el(id).value?fmt(number(id)):'—';
  const tag=(x,y,s)=>'<text x="'+x+'" y="'+y+'" fill="#143754" font-family="Arial,sans-serif" font-size="17" text-anchor="middle">'+s+'</text>';
  const dot=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="white" stroke="#224f72" stroke-width="2"/>';
  let svg='',marks='';
  if(ring){
    svg=dot(235,124,82)+dot(235,124,36);
    marks=tag(235,27,'OD '+svgVal('a'))+tag(235,130,'ID '+svgVal('b'));
  }else{
    const x=block?145:44,w=block?168:338,y=block?42:70,h=block?168:110;
    svg='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="#dbeaf5" stroke="#204e70" stroke-width="2"/>';
    const n=Number.isInteger(holes)&&holes>0&&holes<=100?holes:0;
    for(let j=0;j<n;j++)svg+=dot(x+w*(j+1)/(n+1),125,block?30:Math.min(13,w/(n+1)/3));
    marks=tag(x+w/2,y-12,'L '+svgVal('a'))+tag(433,131,'W '+svgVal(block?'a':'b'));
    if(n)marks+=tag(x+w/2,block?202:201,(block?'':n+' × ')+'Ø '+svgVal('bore')+(n>1?'   P '+svgVal('pitch'):''));
  }
  el('sketch').innerHTML=svg+marks+tag(250,237,'T '+svgVal('thick')+'  ·  '+unit);
  if(!desk)el('tip').textContent=ring?t('Add a side view for the bevel, keyway and bolt pattern.','请另附侧视图，标注刃向、键槽和安装孔。'):block?t('Single centre hole shown. Note the thread and face profile separately.','示意图按单中心孔绘制，螺纹和刀面形状请另注。'):t('Holes shown in one evenly spaced row. Add a sketch for slots, offsets or multiple rows.','按单排等距圆孔示意。长槽孔、偏孔或多排孔请另附草图。');
  const area=ring?Math.PI*(a*a-b*b)/4:a*b;
  const mass=area*th*(unit==='in'?25.4**3:1)*number('density')/1e6;
  const valid=!error&&a&&b&&th&&mass>0;
  if(!zh){
   const mm=[a,b,th].map(n=>unit==='in'?n*25.4:n);
   const same=sizes.filter(([id,name,kind,...dims])=>kind===shape.value&&dims.every((v,i)=>v&&Math.abs(v-mm[i])<=0.1));
   const out=el('similar');
   out.textContent=valid?(same.length?(u?.similar||'Similar dimensions (within 0.1 mm). Verify holes, profile and fit separately.'):(u?.custom||'No close catalog dimensions. Send a sketch for review.')):'';
   if(valid)for(const [id,name] of same){
    const a=document.createElement('a');a.href=(desk?.dataset.base||'')+'/products/'+id+'/';a.textContent=name;
    out.append(document.createElement('br'),a);
   }
  }
  el('one').textContent=valid?kg(mass):'—';
  el('total').textContent=valid&&qty?kg(mass*qty):'—';
  el('measure-error').textContent=error;
  const lines=[shape.selectedOptions[0].text+' · '+unit,(u?u.model:t('Machine','型号'))+'  '+val('model')];
  for(const id of labels)if(!el(id).disabled)lines.push(el(id+'-name').textContent+'  '+val(id));
  lines.push((u?u.note:t('Notes','备注'))+'  '+val('remarks'));
  if(valid)lines.push((u?u.one:t('Estimated blank weight per piece','单件毛坯估重'))+'  '+kg(mass));
  el('summary').textContent=lines.join('\n');
  el('draft').href='mailto:'+email+'?subject='+encodeURIComponent((u?u.quote:t('Blade RFQ','刀片询价'))+' · '+lines[0])+'&body='+encodeURIComponent(lines.join('\r\n'));
  el('draft').hidden=!!error;
  el('save').disabled=!!error;el('copy-sheet').disabled=!!error;
  el('copy-sheet').textContent=(u?u.copy:t('Copy text','复制规格'));
 }
 const initial=new URLSearchParams(location.search).get('shape');
 if(['bar','ring','block'].includes(initial))shape.value=initial;
 if(desk){
   for(const b of f.querySelectorAll('[data-kind]'))b.onclick=()=>{
     if(b.dataset.kind===shape.value)return;
     shape.value=b.dataset.kind;
     shape.dispatchEvent(new Event('input',{bubbles:true}));
   };
   const ref=new URLSearchParams(location.search).get('ref');
   if(ref)el('model').value=ref.slice(0,70);
 }
 f.onsubmit=e=>e.preventDefault();
 f.oninput=e=>{
   if(e.target===units&&lastUnit!==units.value){
    for(const id of dims)if(el(id).value)el(id).value=fmt(number(id)*(lastUnit==='mm'?1/25.4:25.4));
    lastUnit=units.value;
   }
   if(e.target!==el('model')&&u&&el('model').value===u.example)el('model').value='';
   if(e.target===shape){
    for(const id of [...dims,'holes'])el(id).value='';
    if(desk)f.querySelector('.desk-extra').open=false;
   }
   update();
 };
 f.onreset=()=>{const keep=shape.value;setTimeout(()=>{shape.value=keep;lastUnit=units.value;update()},0)};
 el('example').onclick=()=>{
   lastUnit=units.value='mm';
   const sample={bar:[400,80,18,4,90,12],block:[40,'',20,'','',12],ring:[150,80,4,'','','']}[shape.value];
   ['a','b','thick','holes','pitch','bore'].forEach((id,i)=>el(id).value=sample[i]);
   el('count').value=10;el('density').value=7.85;
   if(!desk||!el('model').value)el('model').value=(u?u.example:t('Example only','示例尺寸'));update();
 };
 el('save').onclick=()=>window.print();
 el('copy-sheet').onclick=async e=>{
   const b=e.currentTarget;
   try{await navigator.clipboard.writeText(el('summary').textContent);b.textContent=(u?u.copied:t('Copied','已复制'))}
   catch{getSelection().selectAllChildren(el('summary'));b.textContent=(u?u.manual:t('Copy selection','请手动复制'))}
 };
 update();
})();
