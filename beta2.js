// Display preference only. The v94 app owns all training and sync state.
(() => {
  const key = 'superPaul.interface94';
  const appearance = 'superPaul.appearance94beta2';
  const url = new URL(location.href);
  const requested = url.searchParams.get('ui');
  let preference;
  try { preference = localStorage.getItem(appearance);
    if(!preference && localStorage.getItem(key)==='v94') preference='v94'; } catch {}
  const explicit = ['v94','v94beta','v94beta2'].includes(requested);
  const sheet = document.getElementById('betaStyle');
  const toggle = document.getElementById('changeUI');
  const day = document.getElementById('calendarDayDetails');
  const plan = document.querySelector('.plan-control-card');
  const calendar = document.querySelector('.calendar-card');
  const historySummary = document.createElement('div');
  historySummary.className = 'training-summary';
  historySummary.innerHTML = '<small>Kraft · Gesamt</small><div class="numbers"><div><b></b>Liegestütze</div><div><b></b>Längster Plank</div></div>';
  document.querySelector('#page-history .page-heading').after(historySummary);
  const totals = ['totalPushups','bestPlank'].map(id=>document.getElementById(id));
  function refreshTotals(){
    historySummary.querySelectorAll('b').forEach((el,i)=>el.textContent=totals[i].textContent);
  }
  const watcher = new MutationObserver(refreshTotals);
  totals.forEach(el=>watcher.observe(el,{childList:true,subtree:true,characterData:true}));
  refreshTotals();

  // Keep the original text for classic mode and any nonstandard workout.
  // Only replace known target/progress pairs. Leave other plans in their original wording.
  function addProgress(detail){
    const parts=detail.textContent.split(' · ');
    const rows=[];
    const notes=[];
    const seconds=v=>v.includes(':')?Number(v.split(':')[0])*60+Number(v.split(':')[1]):Number(v);
    for(const text of parts){
      const pair=text.match(/^(\d+(?::\d+)?)\/(\d+(?::\d+)?) (Liegestütze|Plank|Beinsätze|Sätze)$/);
      if(pair) rows.push(pair.slice(1));
      else notes.push(text);
    }
    if(!rows.length) return;
    const panel=document.createElement('div');
    panel.className='ios-progress';
    for(const [done,goal,label] of rows){
      const index=notes.indexOf(goal+' '+label);
      if(index>=0) notes.splice(index,1);
      const item=document.createElement('div');
      item.className='ios-measure';
      const metric=document.createElement('b');
      metric.textContent=done;
      const target=document.createElement('span');
      target.textContent=' / '+goal;
      const line=document.createElement('div');
      line.className='ios-line';
      line.style.setProperty('--ratio',Math.min(100,100*seconds(done)/Math.max(1,seconds(goal)))+'%');
      item.append(label,document.createElement('br'),metric,target,line);
      panel.append(item);
    }
    if(notes.length){
      const note=document.createElement('div');
      note.className='ios-note';
      note.textContent=notes.join(' · ');
      panel.append(note);
    }
    detail.classList.add('ios-replaced');
    detail.after(panel);
  }
  function formatDay(){
    for(const card of day.querySelectorAll(".calendar-event-card")){
      const target=card.classList.contains("calendar-event-strength")?"strength":"running";
      const source=document.querySelector("#page-"+target+" .season-goal");
      if(source)card.style.setProperty("--mark",source.style.getPropertyValue("--goal-icon"));
    }
    for(const card of day.querySelectorAll('.calendar-event-strength')){
      const detail=card.querySelector('p');
      const title=card.querySelector('strong');
      if(title && title.textContent===card.querySelector('.calendar-category')?.textContent)title.classList.add('same-title');
      if(detail) addProgress(detail);
      const match=detail?.textContent.match(/^(\d+) Liegestütze · (\d+:\d+) Plank · (.+)$/);
      if(!match) continue;
      const stats=document.createElement('div');
      stats.className='beta-stats';
      stats.innerHTML='<div class="numbers"><div><b></b>Liegestütze</div><div><b></b>Plank</div></div><div></div>';
      stats.querySelectorAll('b').forEach((el,i)=>el.textContent=match[i+1]);
      stats.lastElementChild.textContent=match[3];
      detail.classList.add('formatted');
      detail.after(stats);
    }
  }
  new MutationObserver(formatDay).observe(day,{childList:true});
  formatDay();
  function apply(value,save){
    if(value==='v94beta2' && !document.getElementById('appleStyle').sheet) value='v94beta';
    if(value==='v94beta' && !sheet.sheet) value='v94';
    const beta=value!=='v94';
    if(save) try {localStorage.setItem(appearance,value);} catch {}
    document.documentElement.classList.toggle('beta',value==='v94beta');
    document.documentElement.classList.toggle('ios',value==='v94beta2');
    if(beta){
      plan.before(day);
      calendar.after(plan);
    }else{
      calendar.before(plan);
      document.getElementById('calendarGrid').after(day);
    }
    toggle.value=value;
    toggle.hidden=false;
    document.querySelectorAll('.release').forEach(el=>{
      el.firstChild.textContent='SuperPaul '+value+' · ';
      const date=el.querySelector('time');
      if(date){
        date.dateTime=beta?'2026-12-30':'2026-12-29';
        date.textContent=beta?'30.12.2026':'29.12.2026';
      }
    });
  }
  if(explicit){
    url.searchParams.delete('ui');
    try{history.replaceState(history.state,'',url);}catch{}
  }
  function tint(){
    const night=document.documentElement.dataset.theme==="dark";
    document.querySelector('meta[name="theme-color"]').content=document.documentElement.classList.contains("beta")?(night?"#091813":"#f6f7f2"):(night?"#000000":"#f2f2f7");
  }
  new MutationObserver(tint).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme","class"]});
  apply(explicit?requested:(preference||'v94beta2'),explicit);
  toggle.addEventListener('change',()=>{apply(toggle.value,true);toggle.blur();});
  document.addEventListener('click',e=>{
    if(document.documentElement.matches('.beta,.ios') && e.target.closest('[data-calendar-date]') && day.getBoundingClientRect().top<0)
      day.scrollIntoView({block:'start'});
  });
})();
