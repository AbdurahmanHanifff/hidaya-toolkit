/* Small UI pieces: WheelPicker, PrayerDial and the Qibla caption. They only mirror values into existing
   inputs; all calculations stay where they were. */
(function(){
  const $=id=>document.getElementById(id);

  /* A snap-scrolling wheel. It writes a value only after the person touches the wheel itself. */
  function WheelPicker({values,label,vertical,get,set}){
    const el=document.createElement('div');
    el.className='wheel'+(vertical?' v':''); el.tabIndex=0; el.setAttribute('role','listbox'); el.setAttribute('aria-label',label);
    el.innerHTML=values.map(v=>'<div role="option" data-v="'+v[0]+'">'+v[1]+'</div>').join('');
    const items=[...el.children]; let touched=false, timer;
    const mark=i=>items.forEach((x,n)=>{ x.classList.toggle('on',n===i); x.setAttribute('aria-selected',n===i); });
    const centre=(i,smooth)=>{ const x=items[i]; if(!x) return; el.scrollTo(vertical?{top:x.offsetTop-(el.clientHeight-x.offsetHeight)/2,behavior:smooth?'smooth':'auto'}:{left:x.offsetLeft-(el.clientWidth-x.offsetWidth)/2,behavior:smooth?'smooth':'auto'}); };
    const index=()=>values.findIndex(v=>String(v[0])===String(get()));
    const choose=i=>{ mark(i); if(String(get())!==String(values[i][0])) set(values[i][0]); };
    const nearest=()=>{ const mid=vertical?el.scrollTop+el.clientHeight/2:el.scrollLeft+el.clientWidth/2;
      let best=0,d=Infinity; items.forEach((x,i)=>{ const c=vertical?x.offsetTop+x.offsetHeight/2:x.offsetLeft+x.offsetWidth/2; if(Math.abs(c-mid)<d){d=Math.abs(c-mid);best=i;} }); return best; };
    ['pointerdown','wheel','touchstart'].forEach(t=>el.addEventListener(t,()=>{touched=true;},{passive:true}));
    el.addEventListener('scroll',()=>{ if(!touched) return; clearTimeout(timer); timer=setTimeout(()=>choose(nearest()),140); },{passive:true});
    el.addEventListener('click',e=>{ const i=items.indexOf(e.target.closest('[role=option]')); if(i<0) return; touched=false; choose(i); centre(i,true); });
    el.addEventListener('keydown',e=>{ const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key]; if(!step) return; e.preventDefault(); touched=false;
      const i=Math.max(0,Math.min(values.length-1,index()+step)); choose(i); centre(i,true); });
    el.sync=()=>{ touched=false; const i=index(); mark(i); if(i>=0) centre(i); };
    new ResizeObserver(()=>{ if(el.clientWidth) el.sync(); }).observe(el);
    return el;
  }

  function fire(input,value){ input.value=value; input.dispatchEvent(new Event('input',{bubbles:true})); }
  function weights(id,label){
    const input=$(id); if(!input) return;
    const list=[]; for(let g=0;g<=200;g++) list.push(g); for(let g=205;g<=1000;g+=5) list.push(g);
    const w=WheelPicker({values:list.map(g=>[g,g+'g']),label,get:()=>input.value,set:v=>fire(input,v)});
    input.closest('.row').after(w); input.addEventListener('change',w.sync);
  }

  function currencyWheel(){
    const sel=$('countrySearch'); if(!sel||!sel.options.length) return;
    const pick=code=>[...sel.options].find(o=>o.textContent.includes('('+code+')'));
    const codes=['USD','EUR','GBP','GYD','CAD','SAR','AED','TTD'].filter(pick);
    const current=()=>{ const m=/\(([A-Z]{3})\)/.exec((sel.selectedOptions[0]||{}).textContent||''); return m?m[1]:''; };
    const w=WheelPicker({values:codes.map(c=>[c,c]),label:'Quick currency',get:current,set:c=>{ sel.value=pick(c).value; sel.dispatchEvent(new Event('change',{bubbles:true})); }});
    sel.closest('.row').after(w); sel.addEventListener('change',w.sync);
  }

  /* Jama'ah offset drums. A clock time typed by hand is left alone. */
  function jamaahWheels(){
    const rows=$('mqRows'); if(!rows) return;
    const build=()=>rows.querySelectorAll('input[id^="mqj-"]').forEach(input=>{
      if(input.dataset.wheel) return; input.dataset.wheel='1';
      const values=[['','off']]; for(let m=5;m<=60;m+=5) values.push(['+'+m,'+'+m+'m']);
      const w=WheelPicker({values,vertical:true,label:input.getAttribute('aria-label')+' offset',get:()=>input.value.replace(/\s/g,''),set:v=>fire(input,v)});
      const box=document.createElement('div'); box.className='jcell'; input.before(box); box.append(input,w); input.addEventListener('change',w.sync);
    });
    new MutationObserver(build).observe(rows,{childList:true}); build();
  }

  /* PrayerDial: tap a name to see its time today. */
  function prayerDial(){
    const dial=$('dial'); if(!dial) return;
    dial.addEventListener('click',e=>{ const b=e.target.closest('button[data-p]'); if(!b||typeof validLoc!=='function'||!validLoc(cur)) return;
      const t=timesFor(dayAt(0)).t, v=t[b.dataset.p.toLowerCase()];
      $('dialInfo').textContent=b.dataset.p+' today: '+(isFinite(v)?hm(v):'not available here'); });
  }

  function qiblaCaption(){
    const deg=$('qiblaDeg'), cap=$('qiblaCap'); if(!deg||!cap) return;
    const dirs=['N','NE','E','SE','S','SW','W','NW'];
    const draw=()=>{ const d=parseFloat(deg.textContent), ok=isFinite(d);
      cap.textContent=ok?Math.round(d)+'° '+dirs[Math.round(d/45)%8]+' · Kaaba direction':'Set your location to see the direction';
      $('arrow').classList.toggle('off',!ok); $('qiblaStatus').textContent=ok?'Location status: set':'Location status: not set'; };
    new MutationObserver(draw).observe(deg,{childList:true,characterData:true,subtree:true}); draw();
  }

  function zakatExtras(){
    const mode=$('zMode'), net=$('netState'), label=$('nisabLabel'); if(!mode) return;
    const draw=()=>{ const m=typeof madhab==='string'?madhab:(typeof load==='function'&&load('madhab'))||'hanafi';
      mode.textContent=m.charAt(0).toUpperCase()+m.slice(1)+' school · Threshold: '+($('btnGold').classList.contains('active')?'Gold':'Silver')+' Nisab'; };
    new MutationObserver(draw).observe(label,{childList:true,characterData:true,subtree:true}); mode.addEventListener('click',()=>openSettings()); draw();
    const online=()=>{ net.textContent=navigator.onLine?'Online: prices can update.':'Offline: using the prices saved on this device.'; };
    addEventListener('online',online); addEventListener('offline',online); online();
  }

  addEventListener('load',()=>{ weights('goldGrams','Gold weight in grams'); weights('silverGrams','Silver weight in grams'); currencyWheel(); jamaahWheels(); prayerDial(); qiblaCaption(); zakatExtras(); });
})();
