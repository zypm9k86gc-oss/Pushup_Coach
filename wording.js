// Display copy only. Keep the original text node, controls, listeners and form values.
(() => {
  const root = document.documentElement;
  const originals = new WeakMap();
  const labels = new Map([
    ['Trainingsdaten werden bei Änderungen sofort gespeichert. SuperPaul hält bei App-Nutzung bis zu 30 Kalendertage lokaler Tagesbackups vor.','SuperPaul speichert Änderungen sofort. An Tagen, an denen du die App nutzt, bleibt eine Tagessicherung bis zu 30 Tage auf diesem Gerät.'],
    ['Tagesbackups enthalten den jeweils letzten gespeicherten Stand des Tages. Vor einer Wiederherstellung wird eine zusätzliche Kopie erstellt.','Jede Tagessicherung enthält den letzten Stand des Tages. Vor dem Wiederherstellen sichert SuperPaul den aktuellen Stand.'],
    ['Du kannst deine Trainingsdaten jederzeit als Datei sichern. Das lokale Zielbild bleibt auf diesem Gerät. Wähle beim Export „In Dateien sichern“ und anschließend iCloud Drive, sofern verfügbar. Erst nach dem Speichern bestätigst du die Sicherung.','Wähle beim Export „In Dateien sichern“ und dann, falls verfügbar, iCloud Drive. Bestätige die Sicherung erst, wenn die Datei gespeichert ist. Dein Zielbild bleibt auf diesem Gerät.'],
    ['Wichtig: Bei Löschung aller Web-App-Daten können auch lokale Sicherungen verloren gehen. Eine externe Kopie schützt zusätzlich.','Wenn du alle App-Daten löschst, können auch die lokalen Sicherungen verloren gehen. Sichere deine Daten vorher als Datei.'],
    ['Offene Einheiten zum Nachholen','Verpasste Trainings'],
    ['Nächste geplante Einheiten','Nächste Trainings'],
    ['Absagen in diesem Monat','Abgesagte Trainings'],
    ['Tippe auf einen Tag, um Einheiten zu öffnen, zu verschieben oder abzusagen.','Wähle einen Tag. Du kannst das Training öffnen, verschieben oder absagen.'],
    ['Versäumte gemeinsame Kraft- und Stabilitätseinheiten sowie Läufe bleiben hier sichtbar, bis du sie nachgeholt oder abgesagt hast.','Hier siehst du verpasste Trainings, bis du sie nachholst oder absagst.'],
    ['Keine offenen, verpassten Einheiten. Alle bisherigen Trainings sind erledigt.','Du hast alle bisherigen Trainings abgeschlossen.'],
    ['An diesem Tag ist kein Training eingeplant.','Kein Training geplant.'],
    ['Keine weiteren geplanten Einheiten vorhanden.','Keine weiteren Trainings geplant.'],
    ['Ziel & Trainingsbereiche','Trainingsziele'],
    ['Offenes Training','Aktuelles Training'],
    ['Gemeinsame Einheit · Kraft & Stabilität','Kraft und Stabilität'],
    ['Training noch offen.','Noch offen'],
    ['Training ist heute fällig.','Heute geplant'],
    ['Regenerationstag.','Ruhetag'],
    ['Regenerationstag','Ruhetag'],
    ['Das letzte fällige Training ist erfüllt.','Du hast dein letztes Training abgeschlossen.'],
    ['Heute ist kein Training fällig. Das nächste Trainingsniveau wird erst am jeweiligen Trainingstag angezeigt.','Heute hast du frei. Dein nächstes Ziel siehst du am Trainingstag.'],
    ['Heute ist keine aktive Laufeinheit fällig.','Heute steht kein Lauf an.'],
    ['Alle Laufeinheiten sind erledigt.','Du hast alle Läufe abgeschlossen.'],
    ['✓ Lauftraining und Dehnroutine abgeschlossen.','Lauf und Dehnübungen abgeschlossen.'],
    ['Persönlicher Bestwert','Persönlicher Rekord'],
    ['Dein erstes erfasstes Training setzt die Marke.','Dein Rekord erscheint hier nach dem ersten Training.'],
    ['Gesamte erfasste Laufzeit','Laufzeit insgesamt'],
    ['Kraft · Gesamt','Krafttraining insgesamt'],

    ['oder Timer verwenden','Timer'],
    ['Start','Starten'],
    ['Stop & speichern','Stoppen und speichern'],
    ['Reset','Zurücksetzen'],
    ['Satz bestätigen','Satz abschließen'],
    ['Komplett','Erledigt'],
    ['Alle Sätze dieser Übung abgeschlossen.','Alle Sätze abgeschlossen.'],
    ['Alle Sätze markieren / zurücksetzen','Alle Sätze abhaken oder zurücksetzen'],
    ['Einheit speichern','Training abschließen'],
    ['Daten erfassen','Training erfassen'],
    ['Jederzeit verfügbar – auch am Regenerationstag.','Auch an Ruhetagen kannst du ein Training eintragen.'],
    ['Weitere Analysen & Läufe','Läufe und Analysen'],
    ['Persönlicher Coach','Trainingsbericht für ChatGPT'],
    ['Trainingsbericht für ChatGPT erstellen','Bericht erstellen'],
    ['Erstelle einen kostenlosen Trainingsbericht für deine persönliche Analyse in ChatGPT. Kein KI-API-Schlüssel nötig. Du entscheidest selbst, ob du den Bericht teilst.','Erstelle einen Trainingsbericht für ChatGPT. Du entscheidest, ob du ihn teilst. Dafür brauchst du keinen API-Schlüssel.'],
    ['Coaching','Trainingsplan'],
    ['Laufeinheiten & 24-Wochen-Plan','Laufplan für 24 Wochen'],
    ['Einzellauf & FIT-Datei','Einzellauf und FIT-Datei'],
    ['FIT-Training speichern','FIT-Datei speichern'],
    ['Ausdauer-Tests','Ausdauertests'],
    ['5-km-Test · Entwicklung','Fortschritt beim 5-km-Test'],
    ['Garmin-Laufhistorie','Läufe von Garmin'],
    ['Dehnroutinen','Dehnübungen'],
    ['Gesamtübersicht','Gesamtwerte'],
    ['Wochenverlauf','Wochenvergleich'],
    ['Trainingserinnerungen','Erinnerungszeiten'],
    ['Push-Einstellungen','Push-Mitteilungen'],
    ['Lege deine beiden Push-Zeiten direkt hier fest. Die Zeiten werden über OneSignal mit deinem Push-Gerät synchronisiert.','Wähle zwei Uhrzeiten für deine Erinnerungen. OneSignal synchronisiert sie mit deinem Gerät.'],
    ['Erinnerungszeiten speichern','Zeiten speichern'],
    ['Mitteilung auf diesem Gerät testen','Testmitteilung senden'],
    ['Push ist vorbereitet, aber OneSignal ist noch nicht verbunden.','OneSignal ist noch nicht verbunden.'],
    ['Bitte gültige Erinnerungszeiten auswählen.','Wähle gültige Uhrzeiten.'],
    ['Änderung noch offen. Bitte Erinnerungszeiten speichern.','Speichere die neuen Erinnerungszeiten.'],
    ['Zeiten lokal gespeichert; OneSignal-Synchronisierung ist fehlgeschlagen.','Die Zeiten sind auf diesem Gerät gespeichert. Die Synchronisierung mit OneSignal ist fehlgeschlagen.'],
    ['Mitteilungen wurden nicht erlaubt.','Mitteilungen sind für SuperPaul nicht erlaubt.'],
    ['Datensicherheit','Datensicherung'],
    ['Cloud-Sicherung','Cloud-Abgleich'],
    ['Automatische lokale Sicherung','Automatische Sicherung'],
    ['Lokale Sicherungskopien','Lokale Sicherungen'],
    ['Externe Sicherung','Sicherung als Datei'],
    ['Backup exportieren / teilen','Sicherung exportieren oder teilen'],
    ['Backup importieren','Sicherung importieren'],
    ['Tagesbackup','Tagessicherung'],
    ['Melde dich auf iPhone und Mac mit demselben Konto an. Trainingsstände werden bei Verbindung automatisch synchronisiert. Die App bleibt offline nutzbar.','Verwende auf iPhone und Mac dasselbe Konto. Sobald du online bist, synchronisiert SuperPaul deine Trainingsdaten. Du kannst auch offline trainieren.']
  ]);
  const contextual = {
    manualStrength: 'Krafttraining eintragen',
    manualFold: 'Lauf eintragen'
  };
  function rewrite(text, el) {
    if(text==='Manueller Eintrag') {
      const id=el.closest('details')?.id || document.querySelector('details.sp-screen')?.id;
      return contextual[id] || text;
    }
    if(el.id==='kneeProgram') return text.replace('Übungen der gemeinsamen Einheit · ','Training am ');
    const missed=text.match(/^(\d+) ältere offene Einheit\(en\) kannst du in der Übersicht nachholen\.$/);
    if(missed) return missed[1]==='1' ? 'In der Übersicht kannst du einen Lauf nachholen.' :
      'In der Übersicht kannst du '+missed[1]+' Läufe nachholen.';
    const step=text.match(/^Noch (.+) bis (.+)$/);
    if(step && el.closest('.milestone')) return 'Nächstes Ziel: '+step[2];
    if(/^Noch \d+ Satze offen\.$/.test(text)) return text.replace('Satze','Sätze');
    return labels.get(text) || text;
  }
  const staticUI = [
    'summary','#subTitle','#subParent','.section-title h2','.page-view > h2',
    '.entry-heading','.timer-label','#timerStart','#timerStop','#timerReset','#finishWorkout',
    '.page-heading p','.history-help','.entry-note','#page-settings button','#page-settings dt',
    '#page-running button.primary','#exportFit','#page-running .coach-report-card button',
    '.training-summary small','.due-card .label','.backup-status'
  ].join(',');
  const dynamicUI = [
    '#calendarDayDetails','#calendarNextSessions','#todayProgram','#restPanel','#runningTodayCard',
    '#historyOverdueWorkouts','#kneeProgram','#kneeBatteries','#toggleKneeDone','#strengthRecord','#runningRecord',
    '#timeMilestone','#pushMilestone','#pushStatus','#subTitle','#subParent'
  ].join(',');
  let active;
  function update(el) {
    for(const node of el.childNodes){
      if(node.nodeType!==Node.TEXT_NODE)continue;
      const saved=originals.get(node);
      if(saved && node.data===saved.shown){
        if(!active){node.data=saved.raw; originals.delete(node);}
        continue;
      }
      if(!active)continue;
      const raw=node.data, text=raw.trim();
      if(!text)continue;
      const value=rewrite(text,el);
      if(value===text)continue;
      const shown=raw.replace(text,()=>value);
      originals.set(node,{raw,shown});
      node.data=shown;
    }
  }
  function refresh(node){
    update(node);
    node.querySelectorAll('p,small,span,strong,.rest-title,.exercise-battery-hint,.battery-set-btn,.ios-measure').forEach(update);
  }
  function apply(){
    const enabled=root.classList.contains('ios');
    if(enabled===active)return;
    active=enabled;
    document.querySelectorAll(staticUI).forEach(update);
    document.querySelectorAll(dynamicUI).forEach(refresh);
    if(active && document.querySelector('#subTitle:not([hidden])')) document.title=document.getElementById('subTitle').textContent+' · SuperPaul';
  }
  const observer=new MutationObserver(records=>{
    if(!active)return;
    const changed=new Set();
    for(const record of records){
      const target=record.target.closest(dynamicUI);
      if(target)changed.add(target);
    }
    changed.forEach(refresh);
  });
  document.querySelectorAll(dynamicUI).forEach(el=>observer.observe(el,{childList:true,subtree:true}));
  new MutationObserver(apply).observe(root,{attributes:true,attributeFilter:['class']});
  apply();
})();
