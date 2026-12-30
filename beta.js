// Display preference only. The v94 app owns all training and sync state.
(() => {
  const key = 'superPaul.interface94';
  const url = new URL(location.href);
  const requested = url.searchParams.get('ui');
  let preference;
  try { preference = localStorage.getItem(key); } catch {}
  const explicit = ['v94','v94beta'].includes(requested);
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
  function formatDay(){
    for(const card of day.querySelectorAll('.calendar-event-strength')){
      const detail=card.querySelector('p');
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
  function apply(beta,save){
    const value=beta?'v94beta':'v94';
    if(save) try {localStorage.setItem(key,value);} catch {}
    document.documentElement.classList.toggle('beta',beta);
    if(beta){
      plan.before(day);
      calendar.after(plan);
    }else{
      calendar.before(plan);
      document.getElementById('calendarGrid').after(day);
    }
    toggle.textContent=beta?'Zurück zu v94':'v94beta testen';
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
  apply(Boolean(sheet.sheet) && (explicit?requested:preference)!=='v94',explicit);
  toggle.addEventListener('click',()=>apply(!document.documentElement.classList.contains('beta'),true));
  document.addEventListener('click',e=>{
    if(document.documentElement.classList.contains('beta') && e.target.closest('[data-calendar-date]') && day.getBoundingClientRect().top<0)
      day.scrollIntoView({block:'start'});
  });
})();
