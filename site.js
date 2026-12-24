(function(){
'use strict';
const S=window.FIXHUB||{banners:[],wheel:{}}, PREVIEW=!!window.FIXHUB_PREVIEW, PRICES=window.FIXHUB_PRICES||[];
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>[...r.querySelectorAll(q)];
const icon=(id,style)=>'<svg aria-hidden="true"'+(style?' style="'+style+'"':'')+'><use href="#'+id+'"/></svg>';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
// Shop time is always Pacific, wherever the visitor is.
const now=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Los_Angeles'}));
const OPEN=6, CLOSE=21, CLOSED_DAY=3;

/* ---------- menus ---------- */
const menu=$('#menu'), mbtn=$('#menuBtn'), wide=matchMedia('(min-width:1025px)');
const setOpen=(li,on)=>{li.classList.toggle('open',on);$('.menu-top',li).setAttribute('aria-expanded',on)};
const closeAll=not=>$$('.menu>li.open').forEach(li=>li!==not&&setOpen(li,false));
if(menu){
  $$('.menu>li').forEach(li=>{
    const top=$('.menu-top',li); if(!top) return;
    let timer;
    li.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&wide.matches){clearTimeout(timer);closeAll(li);setOpen(li,true)}});
    li.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&wide.matches)timer=setTimeout(()=>setOpen(li,false),180)});
    let pointer='';
    top.addEventListener('pointerdown',e=>pointer=e.pointerType);
    top.addEventListener('click',()=>{
      const mouse=pointer==='mouse'&&wide.matches; pointer='';
      const on=mouse?true:!li.classList.contains('open');   // a mouse already opened it by hovering
      closeAll(li);setOpen(li,on);
    });
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){const o=$('.menu>li.open');closeAll();if(o)$('.menu-top',o).focus()}});
  document.addEventListener('click',e=>{if(!e.target.closest('header'))closeAll()});
  menu.addEventListener('focusout',e=>{if(wide.matches&&e.relatedTarget&&!menu.contains(e.relatedTarget))closeAll()});
  mbtn.addEventListener('click',()=>{const on=menu.classList.toggle('show');mbtn.setAttribute('aria-expanded',on)});
}

/* ---------- open now + today's hours ---------- */
(function(){
  const d=now.getDay(),h=now.getHours()+now.getMinutes()/60,day=d!==CLOSED_DAY,open=day&&h>=OPEN&&h<CLOSE;
  const msg=open?'Open now until 9 PM':day&&h<OPEN?'Opens today at 6 AM':'Closed. Opens '+(d===CLOSED_DAY-1?'Thursday':'tomorrow')+' at 6 AM';
  $$('[data-status]').forEach(el=>{$('.dot',el).classList.add(open?'open':'closed');$('.txt',el).textContent=msg});
  $$('.hours-table tr[data-d="'+d+'"]').forEach(r=>r.classList.add('today'));
  $$('[data-year]').forEach(el=>el.textContent=now.getFullYear());
})();

/* ---------- holiday banner ---------- */
function pickBanner(){
  const md=String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
  return S.banners.find(b=>b.always||(b.from<=b.to?md>=b.from&&md<=b.to:md>=b.from||md<=b.to));
}
function showBanner(b){
  if(!b) return;
  $$('[data-promo]').forEach(el=>el.textContent=b.title);
  const s=$('.season'); if(!s) return;
  s.style.setProperty('--c',b.color);s.style.setProperty('--c2',b.color2);
  $('h2',s).textContent=b.title;$('p',s).textContent=b.text;
  const spots=[[3,8,54],[17,62,34],[33,-12,46],[48,70,58],[61,6,30],[70,58,40],[82,-14,72],[93,60,60]];
  $('.season-art',s).innerHTML=spots.map(([x,y,z],i)=>icon('d-'+b.art,'left:'+x+'%;top:'+y+'%;width:'+z+'px;height:'+z+'px;transform:rotate('+(i*23-40)+'deg)')).join('');
}
showBanner(pickBanner());
const pick=$('#pvSeason');
if(pick){
  const cur=pickBanner();
  pick.innerHTML=S.banners.map(b=>'<option value="'+b.id+'"'+(b===cur?' selected':'')+'>'+esc(b.name)+'</option>').join('');
  pick.addEventListener('change',()=>showBanner(S.banners.find(b=>b.id===pick.value)));
}

/* ---------- sending forms ----------
   On the live site each form posts to the web host, which emails the shop.
   In the preview nothing is sent. */
async function send(name,data){
  if(PREVIEW) return 'preview';
  const r=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({'form-name':name,...data})});
  if(!r.ok) throw new Error('send failed');
  return 'sent';
}
const NOTSENT='Preview only. Nothing was sent. On the live site this goes to the shop.';
const FAILED='Sorry, that didn\'t go through. Please call or text us at (909) 926-7271.';
$$('form[data-send]').forEach(f=>f.addEventListener('submit',async e=>{
  e.preventDefault();
  const out=$('.form-ok',f),btn=$('[type=submit]',f),data=Object.fromEntries(new FormData(f));
  btn.disabled=true;
  try{const r=await send(f.dataset.send,data);out.textContent=r==='preview'?NOTSENT:f.dataset.done;if(r!=='preview')f.reset()}
  catch(err){out.textContent=FAILED}
  out.classList.add('show');btn.disabled=false;
}));

/* ---------- Google reviews backup ---------- */
(function(){
  const w=$('.g-widget'); if(!w) return;
  const fb=$('.review-fallback'); let tries=0;
  // Show the backup until the live widget has really filled in.
  const t=setInterval(()=>{
    const c=w.firstElementChild,ok=c&&c.offsetHeight>60;
    if(ok){fb.hidden=true;clearInterval(t)} else if(++tries>40)clearInterval(t);
  },500);
})();

/* ---------- schedule a repair ---------- */
(function(){
  const root=$('#scheduler'); if(!root) return;
  const IPHONES=['iPhone 18 Pro Max','iPhone 18 Pro','iPhone 17 Pro Max','iPhone 17 Pro','iPhone 17','iPhone 17e','iPhone Air','iPhone 16 Pro Max','iPhone 16 Pro','iPhone 16 Plus','iPhone 16','iPhone 16e','iPhone 15 Pro Max','iPhone 15 Pro','iPhone 15 Plus','iPhone 15','iPhone 14 Pro Max','iPhone 14 Pro','iPhone 14 Plus','iPhone 14','iPhone SE (2022)','iPhone 13 Pro Max','iPhone 13 Pro','iPhone 13 Mini','iPhone 13','iPhone 12 Pro Max','iPhone 12 Pro','iPhone 12 Mini','iPhone 12','iPhone SE (2020)','iPhone 11 Pro Max','iPhone 11 Pro','iPhone 11','iPhone XS Max','iPhone XS','iPhone XR','iPhone X','iPhone 8 Plus','iPhone 8'];
  const PH=['Cracked screen','Battery','Charging port','Back glass','Camera','Won\'t turn on','Water damage','Something else'];
  const DEV={
    phone:{name:'Phone',icon:'v-phone',brands:['iPhone','Samsung','Google Pixel','Motorola','OnePlus','Other'],issues:PH},
    tablet:{name:'Tablet',icon:'v-tablet',brands:['iPad','Samsung','Other'],issues:['Cracked screen','Battery','Charging','Won\'t turn on','Water damage','Something else']},
    computer:{name:'Computer',icon:'v-laptop',brands:['Apple','Windows PC','Other'],issues:['Broken screen','Running slow','Battery','Won\'t turn on','Water damage','Something else']},
    console:{name:'Game console',icon:'v-console',brands:['PlayStation','Xbox','Nintendo','Other'],issues:['HDMI port','Overheating','Loud fan','Power','Disc drive','Something else']},
    watch:{name:'Smart watch',icon:'v-watch',brands:['Apple Watch','Galaxy Watch','Other'],issues:['Cracked screen','Battery','Won\'t turn on','Something else']},
    other:{name:'Something else',icon:'v-other',brands:[],issues:['Broken','Won\'t turn on','Data recovery','Not sure']}
  };
  const HOW={shop:['i-walk','Bring it to the shop','8300 Utica Ave, Suite 195'],mobile:['i-car','Come to me','Our mobile repair comes to your home or office in Rancho Cucamonga'],dropbox:['i-box','Use the drop box','Leave it in our secure drop box, 6 AM to 9 PM']};
  const a={}, STEPS=['device','details','issue','how','when','contact']; let i=0;
  const q=new URLSearchParams(location.search);
  if(DEV[q.get('device')]){a.device=q.get('device');i=1;const b=q.get('brand');if(DEV[a.device].brands.includes(b))a.brand=b}
  if(HOW[q.get('how')])a.how=q.get('how');
  if(q.get('issue'))a.wantIssue=q.get('issue');
  const body=$('#stepBody'),err=$('#stepErr'),next=$('#stepNext'),back=$('#stepBack'),bar=$('.progress');
  const dayName=d=>d.toLocaleDateString('en-US',{weekday:'short'}), dayNum=d=>d.toLocaleDateString('en-US',{month:'short',day:'numeric'});
  const hr=h=>(h%12||12)+' '+(h<12?'AM':'PM');
  const issues=()=>a.issue||[];   // a repair can have several problems
  const opt=(k,v,html,cls)=>'<button type="button" class="opt '+(cls||'')+'" data-k="'+k+'" data-v="'+esc(v)+'" aria-pressed="'+(k==='issue'?issues().includes(v):a[k]===v)+'">'+html+'</button>';
  function price(){
    // Only show prices when every picked problem has one.
    const r=issues().map(x=>PRICES.find(p=>p.model===a.model&&p.repair===x));
    return r.length&&r.every(Boolean)?r.map(p=>(r.length>1?p.repair+' ':'')+'$'+p.price).join(', '):'';
  }
  function days(){
    const out=[]; const d=new Date(now.getFullYear(),now.getMonth(),now.getDate());
    while(out.length<12){ if(d.getDay()!==CLOSED_DAY&&!(d.toDateString()===now.toDateString()&&now.getHours()>=CLOSE-1))out.push(new Date(d)); d.setDate(d.getDate()+1)}
    return out;
  }
  const VIEW={
    device(){return '<h2>What needs fixing?</h2><p>Pick your device to get started.</p><div class="opts">'+Object.entries(DEV).map(([k,v])=>opt('device',k,icon(v.icon)+v.name)).join('')+'</div>'},
    details(){
      const d=DEV[a.device]; let h='<h2>Which '+(a.device==='other'?'device':d.name.toLowerCase())+' is it?</h2><p>Not sure about the model? Take your best guess, or leave it blank.</p>';
      if(d.brands.length)h+='<div class="opts">'+d.brands.map(b=>opt('brand',b,esc(b))).join('')+'</div>';
      if(!d.brands.length||a.brand)h+='<div class="field" style="margin-top:22px"><label for="s-model">Model'+(a.device==='other'?'':' (optional)')+'</label>'+
        (a.brand==='iPhone'?'<select id="s-model"><option value="">I\'m not sure</option>'+IPHONES.map(m=>'<option'+(a.model===m?' selected':'')+'>'+m+'</option>').join('')+'</select>'
        :'<input id="s-model" value="'+esc(a.model||'')+'" placeholder="'+(a.device==='other'?'What is it?':'Brand and model')+'">')+'</div>';
      return h;
    },
    issue(){return '<h2>What\'s wrong with it?</h2><p>Pick everything that applies. We\'ll check it before any work starts.</p><div class="opts two">'+DEV[a.device].issues.map(x=>opt('issue',x,esc(x))).join('')+'</div><div class="field" style="margin-top:22px"><label for="s-notes">Anything else we should know? (optional)</label><textarea id="s-notes">'+esc(a.notes||'')+'</textarea></div>'},
    how(){return '<h2>How should we get your device?</h2><p>All three have the same 60-day warranty.</p><div class="opts one">'+Object.entries(HOW).map(([k,v])=>opt('how',k,icon(v[0])+'<span>'+v[1]+'<small>'+v[2]+'</small></span>')).join('')+'</div>'+
      (a.how==='mobile'?'<div class="field" style="margin-top:22px"><label for="s-address">Address for the visit</label><input id="s-address" autocomplete="street-address" value="'+esc(a.address||'')+'"></div>':'')},
    when(){
      const ds=days(); if(!a.day)a.day=ds[0].toDateString();
      let h='<h2>When works for you?</h2><p>We\'ll contact you to confirm the time. We\'re closed Wednesdays.</p><div class="days">'+ds.map(d=>opt('day',d.toDateString(),dayName(d)+'<small>'+dayNum(d)+'</small>')).join('')+'</div>';
      if(a.how!=='dropbox'){
        const today=a.day===now.toDateString(); h+='<div class="times">';
        for(let t=OPEN;t<CLOSE;t++)if(!today||t>now.getHours())h+=opt('time',hr(t),hr(t));
        h+='</div>';
      }
      return h;
    },
    contact(){return '<h2>Where can we reach you?</h2><p>We\'ll only use this to talk about your repair.</p><div class="fields">'+
      '<div class="field"><label for="s-name">Name</label><input id="s-name" autocomplete="name" value="'+esc(a.name||'')+'"></div>'+
      '<div class="field"><label for="s-phone">Phone</label><input id="s-phone" type="tel" autocomplete="tel" value="'+esc(a.phone||'')+'"></div>'+
      '<div class="field"><label for="s-email">Email (optional)</label><input id="s-email" type="email" autocomplete="email" value="'+esc(a.email||'')+'"></div>'+
      '<div class="field"><label for="s-code">Discount code (optional)</label><input id="s-code" autocapitalize="characters" value="'+esc(a.code||'')+'"></div>'+
      '<div class="field full"><label for="s-pref">Best way to reach you</label><select id="s-pref">'+['Text','Call','Email'].map(x=>'<option'+(a.pref===x?' selected':'')+'>'+x+'</option>').join('')+'</select></div></div>'}
  };
  const grab=()=>['model','notes','address','name','phone','email','code','pref'].forEach(k=>{const el=$('#s-'+k);if(el)a[k]=el.value.trim()});
  function check(){
    const s=STEPS[i];
    if(s==='device'&&!a.device)return 'Pick a device to continue.';
    if(s==='details'&&DEV[a.device].brands.length&&!a.brand)return 'Pick a brand to continue.';
    if(s==='details'&&a.device==='other'&&!a.model)return 'Tell us what the device is.';
    if(s==='issue'&&!issues().length)return 'Pick at least one problem to continue.';
    if(s==='how'&&!a.how)return 'Pick how you\'d like to get it to us.';
    if(s==='how'&&a.how==='mobile'&&!a.address)return 'Enter the address for the visit.';
    if(s==='when'&&a.how!=='dropbox'&&!a.time)return 'Pick a time to continue.';
    if(s==='contact'){
      if(!a.name)return 'Enter your name.';
      if((a.phone||'').replace(/\D/g,'').length<10)return 'Enter a phone number with area code.';
      if(a.email&&!/^\S+@\S+\.\S+$/.test(a.email))return 'That email doesn\'t look right.';
      if(a.pref==='Email'&&!a.email)return 'Enter your email, or pick Text or Call.';
    }
    return '';
  }
  function rows(){
    const d=a.device&&DEV[a.device],r=[];
    if(d)r.push(['Device',[a.brand&&a.brand!=='Other'&&!(a.model||'').startsWith(a.brand)?a.brand:'',a.model].filter(Boolean).join(' ')||(a.brand==='Other'?d.name:a.brand)||d.name]);
    if(issues().length)r.push([issues().length>1?'Problems':'Problem',issues().join(', ')]);
    if(a.how)r.push(['How',HOW[a.how][1]]);
    if(a.day&&i>=4)r.push(['When',dayName(new Date(a.day))+', '+dayNum(new Date(a.day))+(a.time&&a.how!=='dropbox'?' at '+a.time:'')]);
    return r;
  }
  function side(){
    const r=rows(),p=price();
    $('#sumList').innerHTML=(r.length?r:[['Device','Not picked yet']]).concat(issues().length?[['Price',p?p:'Free quote before any work starts']]:[]).map(x=>'<div><dt>'+x[0]+'</dt><dd>'+esc(x[1])+'</dd></div>').join('');
  }
  function draw(focus){
    body.innerHTML=VIEW[STEPS[i]]();err.textContent='';back.hidden=i===0;next.textContent=i===STEPS.length-1?'Request this appointment':'Continue';
    bar.innerHTML=STEPS.map((s,n)=>'<i class="'+(n<=i?'on':'')+'"></i>').join('');bar.setAttribute('aria-label','Step '+(i+1)+' of '+STEPS.length);
    side();
    if(focus){const h=$('h2',body);h.tabIndex=-1;h.focus({preventScroll:true});h.style.outline='none';const y=root.getBoundingClientRect().top;if(y<0)scrollBy({top:y-100})}
  }
  body.addEventListener('click',e=>{
    const b=e.target.closest('.opt'); if(!b) return; grab();
    const k=b.dataset.k,v=b.dataset.v;
    if(k==='device'&&a.device!==v){a.brand=a.model=a.issue=undefined}
    if(k==='brand'&&a.brand!==v)a.model=undefined;
    if(k==='day'&&a.day!==v)a.time=undefined;
    if(k==='issue')a.issue=issues().includes(v)?issues().filter(x=>x!==v):[...issues(),v];
    else a[k]=v;
    if(k==='device'){i++;if(a.wantIssue&&DEV[v].issues.includes(a.wantIssue))a.issue=[a.wantIssue];draw(true)}
    else{draw();const again=$$('.opt',body).find(o=>o.dataset.k===k&&o.dataset.v===v);if(again)again.focus({preventScroll:true})}
  });
  body.addEventListener('change',()=>{grab();side()});
  back.addEventListener('click',()=>{grab();i--;draw(true)});
  $('#schedForm').addEventListener('submit',async e=>{
    e.preventDefault();grab();const m=check();if(m){err.textContent=m;return}
    if(i<STEPS.length-1){i++;if(STEPS[i]==='issue'&&a.wantIssue&&DEV[a.device].issues.includes(a.wantIssue)&&!a.issue)a.issue=[a.wantIssue];draw(true);return}
    next.disabled=true;
    const r=Object.fromEntries(rows().map(([k,v])=>[k==='Problems'?'problem':k.toLowerCase(),v]));
    try{
      const res=await send('schedule',{...r,address:a.how==='mobile'?a.address:'',notes:a.notes||'',name:a.name,phone:a.phone,email:a.email||'',code:a.code||'',contact_by:a.pref,'bot-field':$('#s-bot').value});
      root.innerHTML='<div class="done" tabindex="-1"><h2>'+(res==='preview'?'This is what customers will see':'We got your request')+'</h2><p>Thanks, '+esc(a.name)+'. We\'ll '+({Text:'text',Call:'call',Email:'email'}[a.pref])+' you to confirm.</p><dl style="display:grid;gap:10px;margin:22px 0">'+rows().map(x=>'<div><dt style="color:var(--ink-2);font-size:.88rem">'+x[0]+'</dt><dd style="font-weight:700">'+esc(x[1])+'</dd></div>').join('')+'</dl><p>Need to change something? Call or text <a href="tel:+19099267271" style="font-weight:700;color:var(--red)">(909) 926-7271</a>.</p>'+(res==='preview'?'<p class="sample-note">'+NOTSENT+'</p>':'')+'</div>';
      $('.done',root).focus();
    }catch(x){err.textContent=FAILED;next.disabled=false}
  });
  draw();
})();

/* ---------- spin the wheel ---------- */
(function(){
  const w=S.wheel; if(!w||!w.prizes||!(w.live||PREVIEW)||$('#scheduler')) return;
  const P=w.prizes,n=P.length,seg=360/n,cols=['#d7262b','#15171c','#f3e4d2'],txt=['#fff','#fff','#15171c'];
  const pt=(deg,r)=>{const t=(deg-90)*Math.PI/180;return (100+r*Math.cos(t)).toFixed(2)+' '+(100+r*Math.sin(t)).toFixed(2)};
  const wrap=s=>{const o=[''];s.split(' ').forEach(x=>{const l=o.length-1;if((o[l]+' '+x).trim().length>11&&o[l])o.push(x);else o[l]=(o[l]+' '+x).trim()});return o};
  const disc=P.map((p,k)=>{const L=wrap(p.label);return '<path d="M100 100 L'+pt(k*seg,96)+' A96 96 0 0 1 '+pt((k+1)*seg,96)+' Z" fill="'+cols[k%3]+'"/><g transform="rotate('+((k+.5)*seg)+' 100 100)"><text x="100" y="'+(34-(L.length-1)*4)+'" text-anchor="middle" font-size="10" font-weight="800" fill="'+txt[k%3]+'">'+L.map((l,j)=>'<tspan x="100" dy="'+(j?11:0)+'">'+esc(l)+'</tspan>').join('')+'</text></g>'}).join('');
  const tab=document.createElement('button');tab.type='button';tab.className='spin-tab';tab.innerHTML='Spin <br>&amp; save';document.body.append(tab);
  const dlg=document.createElement('dialog');dlg.className='spin';dlg.setAttribute('aria-labelledby','spinT');
  dlg.innerHTML='<button class="spin-x" type="button" aria-label="Close">&times;</button><div class="spin-in"><div class="wheel"><div class="pin"></div><svg viewBox="0 0 200 200" role="img" aria-label="Prize wheel"><circle cx="100" cy="100" r="99" fill="#15171c"/><g class="disc">'+disc+'</g><circle cx="100" cy="100" r="14" fill="#fff" stroke="#15171c" stroke-width="4"/></svg></div><div id="spinSide"><h2 id="spinT">Spin for a discount</h2><p style="margin-top:8px;color:var(--ink-2)">Enter your email, then spin. Every spin wins.</p><form novalidate><div class="field"><label for="spinEmail">Email</label><input id="spinEmail" type="email" autocomplete="email" required></div><button class="btn btn-red" type="submit">Spin the wheel</button><p class="err" style="margin:0" role="alert"></p><p class="fine">By spinning, you agree to get emails from Fix Hub. Unsubscribe any time. One spin per person.</p>'+(PREVIEW?'<p class="sample-note" style="margin:0">Preview: sample prizes. Emails aren\'t saved.</p>':'')+'</form></div></div>';
  document.body.append(dlg);
  const open=()=>{if(!dlg.open){dlg.showModal();store.set('fh-spin-seen','1')}};
  tab.addEventListener('click',open);
  $('.spin-x',dlg).addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  if(store.get('fh-spin-won')&&!PREVIEW)tab.hidden=true;
  // Phones only get the side tab: Google can rank pages lower for pop-ups that cover the screen.
  if(matchMedia('(min-width:861px)').matches&&!store.get('fh-spin-seen'))setTimeout(()=>{if(!$('.menu>li.open')&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))open()},(PREVIEW?6:w.delaySeconds)*1000);
  $('.wheel',dlg).addEventListener('click',()=>{const f=$('form',dlg);if(f&&!$('[type=submit]',f).disabled)f.requestSubmit()});
  $('form',dlg).addEventListener('submit',async e=>{
    e.preventDefault();const mail=$('#spinEmail',dlg).value.trim(),er=$('.err',dlg),b=$('[type=submit]',dlg);
    if(!/^\S+@\S+\.\S+$/.test(mail)){er.textContent=mail?'Enter a valid email to spin.':'Enter your email to spin.';$('#spinEmail',dlg).focus();return}
    er.textContent='';b.disabled=true;
    let r=Math.random()*P.reduce((t,p)=>t+p.chance,0),k=0;while((r-=P[k].chance)>0&&k<n-1)k++;
    const prize=P[k];
    try{await send('spin',{email:mail,prize:prize.label,code:prize.code})}catch(x){er.textContent='That didn\'t go through. Please try again.';b.disabled=false;return}
    const quick=matchMedia('(prefers-reduced-motion:reduce)').matches;
    // Turn the drawing itself, frame by frame, so it spins the same in every browser.
    const disc=$('.disc',dlg),end=360*6-(k+.5)*seg,t0=performance.now(),turn=a=>disc.setAttribute('transform','rotate('+a.toFixed(2)+' 100 100)');
    if(quick)turn(end);else(function step(){const p=Math.min(1,(performance.now()-t0)/4200);turn(end*(1-Math.pow(1-p,4)));if(p<1)requestAnimationFrame(step)})();
    setTimeout(()=>{
      turn(end);store.set('fh-spin-won',prize.code);
      const side=$('#spinSide');side.innerHTML='<h2 tabindex="-1" style="outline:none">You won '+esc(prize.label)+'</h2><p style="margin-top:8px;color:var(--ink-2)">Show this code in the shop, or enter it when you book.</p><div class="win-code">'+esc(prize.code)+'</div><br><a class="btn btn-red" href="'+document.body.dataset.schedule+'">Schedule a repair</a>'+(PREVIEW?'<br><span class="sample-note">Preview: sample prize</span>':'');
      $('h2',side).focus();
    },quick?100:4400);
  });
})();
})();
