(() => {
  'use strict';
  const D = window.ISP10_DATA;
  const STORE = 'isp10-b2-unidad' + D.unit.number + '-v1';
  const main = document.getElementById('main');
  main.dataset.unit = String(D.unit.number);
  const side = document.getElementById('sidebar');
  const scrim = document.getElementById('mobile-scrim');
  let state = {results:{},drafts:{},draftBanks:{},writings:{},previousResults:{},resultHistory:{}};

  function load() {
    try {const old = JSON.parse(localStorage.getItem(STORE) || '{}');state={results:old.results||{},drafts:old.drafts||{},draftBanks:old.draftBanks||{},writings:old.writings||{},previousResults:old.previousResults||{},resultHistory:old.resultHistory||{}};} catch(e) {}
  }
  function save() { try {localStorage.setItem(STORE,JSON.stringify(state));} catch(e) {} }
  function escapeHTML(s) {return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function speak(msg) {document.getElementById('live-region').textContent=msg;}
  function iconArrow(){return '<span aria-hidden="true">↗</span>';}
  function currentRoute(){try{return decodeURIComponent((location.hash||'#inicio').slice(1)).split('/')[0];}catch(_){return 'inicio';}}
  function lessonInfo(id){return D.lessons.find(x=>x.id===id);}
  // Las notas se vinculan a las preguntas concretas con las que se obtuvieron.
  // No se atribuye una nota de una edición anterior al nuevo banco de preguntas.
  function bankSignature(id,full=false){const p=D.pages[id];const value=JSON.stringify(!full&&p.coreQuestions?p.coreQuestions.map(i=>p.questions[i]):p.questions);let hash=2166136261;for(let i=0;i<value.length;i++){hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619);}return (hash>>>0).toString(36);}
  function resultFor(id){const r=state.results[id];return r?.total===(D.pages[id]?.coreQuestions?.length??D.pages[id]?.questions.length)&&r.bank===bankSignature(id)?r:null;}
  function oldResultFor(id){const r=state.results[id];return r&&typeof r.total==='number'&&!resultFor(id)?r:null;}
  function completion(){const graded=D.lessons.filter(l=>!D.pages[l.id]?.production);const count=graded.filter(l=>state.results[l.id]&&state.results[l.id].total>0).length;const current=graded.filter(l=>resultFor(l.id)).length;return {count,current,total:graded.length,percent:Math.round(count/Math.max(1,graded.length)*100)};}
  function updateProgress(){document.querySelectorAll('[data-lesson-done]').forEach(el=>{const id=el.dataset.lessonDone;el.hidden=!(resultFor(id)||oldResultFor(id));el.textContent=resultFor(id)?'✓':'↺';el.title=resultFor(id)?'Corregido con los ejercicios actuales':'Corregido con ejercicios anteriores; nota conservada';});}
  function lessonLabel(l){return escapeHTML(l.title);}
  function navInit(){document.getElementById('lesson-nav').innerHTML=D.lessons.map(l=>`<a href="#${l.id}" data-nav="${l.id}" class="nav-link"><span class="nav-icon">${l.icon}</span><span>${lessonLabel(l)}</span><span class="nav-check" data-lesson-done="${l.id}" hidden>✓</span></a>`).join('');}
  function closeMenu(){side.classList.remove('open');scrim.hidden=true;document.getElementById('open-menu').setAttribute('aria-expanded','false');}
  function showMenu(){side.scrollTop=0;side.classList.add('open');scrim.hidden=false;document.getElementById('open-menu').setAttribute('aria-expanded','true');}
  function navigate(){window.ISP10_GREEK?.closeHint();let route=currentRoute();if(!['inicio','proximas','recursos',...D.lessons.map(l=>l.id)].includes(route))route='inicio';document.querySelectorAll('[data-nav]').forEach(a=>{const active=a.dataset.nav===route;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});const lesson=lessonInfo(route);document.getElementById('trail-current').textContent='Unidad '+D.unit.number+': '+(lesson?.title||(route==='proximas'?'Programa completo':route==='recursos'?'Recursos complementarios':'Inicio'));document.title=`${lesson?.title||(route==='proximas'?'Programa completo':route==='recursos'?'Recursos complementarios':'Aula de español B2')} – ISP10`;
    if(route==='inicio')main.innerHTML=renderHome();else if(route==='proximas')main.innerHTML=renderUpcoming();else if(route==='recursos')main.innerHTML=window.ISP10_RESOURCES;else main.innerHTML=renderLesson(route);
    const hero=main.querySelector('.hero');if(hero)hero.setAttribute('data-unit-number',String(D.unit.number).padStart(2,'0'));
    initVocabulary();if(lesson){window.ISP10_GREEK?.addHints(main);initQuiz(route);initWritings();initExtraActivities();}bindLocalButtons();updateProgress();closeMenu();window.scrollTo(0,0);main.focus({preventScroll:true});}
  function renderHome(){if(D.unit.number!==1)return renderGenericHome();const c=completion();return `
    <section class="hero"><div class="hero-content"><h1>El español se aprende practicando<span style="color:#f9ad86">.</span></h1><p>Gramática, vocabulario y actividades con corrección para preparar la unidad 1 de ISP10.</p><a class="button button-light" href="#${D.lessons.find(l=>!resultFor(l.id))?.id||'repaso'}">${c.count?'Continuar estudiando':'Empezar la unidad'} ${iconArrow()}</a></div><span class="hero-symbol" aria-hidden="true">¿</span></section>
    <div class="section-heading"><h2>Unidad 1: Vidas anónimas</h2></div>
    <div class="card-grid">
      <a class="tile" href="#formas"><div class="tile-icon">✳</div><h3>Domina el subjuntivo</h3><p>Compara tiempos y modos para expresar deseos, hipótesis, opiniones y emociones.</p><div class="tile-footer"><span>4 lecciones</span><span>Explorar →</span></div></a>
      <a class="tile warm" href="#vocabulario"><div class="tile-icon">☷</div><h3>Amplía tu léxico</h3><p>Expresiones para hablar de solidaridad, viajes, trabajo, vocación y literatura.</p><div class="tile-footer"><span>${D.vocabulary.length} expresiones</span><span>Explorar →</span></div></a>
      <a class="tile blue" href="#lectura"><div class="tile-icon">▤</div><h3>Lee, escribe y argumenta</h3><p>Un relato original, comprensión lectora y actividades de escritura.</p><div class="tile-footer"><span>1 lección</span><span>Explorar →</span></div></a>
      <a class="tile gold" href="#repaso"><div class="tile-icon">✓</div><h3>Pon a prueba lo aprendido</h3><p>${D.pages.repaso.questions.length} preguntas integradoras con corrección y explicaciones inmediatas.</p><div class="tile-footer"><span>${D.pages.repaso.questions.length} preguntas</span><span>Ir al repaso →</span></div></a>
    </div>
    <div class="section-heading"><h2>Itinerario de aprendizaje</h2></div><div class="lesson-list">${D.lessons.map(l=>`<a class="lesson-row" href="#${l.id}"><span class="list-index">${l.index}</span><span><strong>${escapeHTML(l.title)}</strong>${Number(D.unit.number)===4?(l.short?`<small>${escapeHTML(l.short)}</small>`:''):`<small>${escapeHTML(l.short)}. ${l.minutes} min aprox.</small>`}</span><span class="list-tail" title="${resultFor(l.id)?'Corregido con esta edición':oldResultFor(l.id)?'Corregido con una edición anterior':'Pendiente'}">${resultFor(l.id)?'✓':oldResultFor(l.id)?'↺':'→'}</span></a>`).join('')}</div>
    <div class="notice warm"><strong>Cómo utilizar esta página:</strong> lee las explicaciones, resuelve las actividades y pulsa «Corregir». ✓ indica corrección actual y ↺ un resultado anterior conservado. Los datos se guardan localmente en el navegador. Este material complementa el manual y no sustituye las tareas, audios ni instrucciones oficiales de la asignatura.</div>
    <div class="section-heading"><h2>Mis resultados</h2></div><div class="rule-card"><p>${c.count?`Has corregido ${c.count} de ${c.total} bloques en alguna versión; ${c.current} con las preguntas actuales. Los resultados antiguos se conservan y se distinguen de los nuevos.`:'Todavía no has corregido ningún bloque completo de ejercicios.'}</p><button class="button button-outline button-small" id="export-progress" type="button">↓ Exportar mi progreso</button> <button class="button button-danger button-small" id="reset-progress" type="button">Reiniciar resultados</button></div>`;}
  function renderGenericHome(){const u=D.unit;return `<section class="hero"><div class="hero-content"><h1>${u.number===3?'':`Unidad ${u.number}: `}${escapeHTML(u.title)}</h1>${D.lessons.length?`<a class="button button-light" href="#${D.lessons[0].id}">Empezar la unidad →</a>`:'<p>Próximamente. Todavía no se han publicado materiales para esta unidad.</p>'}</div><span class="hero-symbol" aria-hidden="true">¿</span></section>${D.lessons.length?`<div class="section-heading"><h2>Lecciones</h2></div><div class="lesson-list">${D.lessons.map(l=>`<a class="lesson-row" href="#${l.id}">${l.index?`<span class="list-index">${escapeHTML(l.index)}</span>`:""}<span><strong>${escapeHTML(l.title)}</strong>${l.short?`<small>${escapeHTML(l.short)}</small>`:""}</span><span class="list-tail">→</span></a>`).join('')}</div>${D.unit.number===3?'':`<div class="rule-card"><h2>Mis resultados</h2><p>${completion().count} de ${completion().total} ${Number(D.unit.number)===5?'bloques con corrección automática completados. Las producciones escrita y oral se revisan aparte.':'bloques corregidos.'}</p><button class="button button-outline button-small" id="export-progress" type="button">↓ Exportar mi progreso</button> <button class="button button-danger button-small" id="reset-progress" type="button">Reiniciar resultados</button></div>`}`:''}<p><a href="#proximas">Ver las 12 unidades →</a></p>`;}
  function renderUpcoming(){return `<h1 class="page-title">Las 12 unidades de ISP10</h1><p class="lead">Las unidades se irán incorporando durante el curso.</p><div class="card-grid">${Array.from({length:12},(_,i)=>{const n=i+1,u=window.ISP10_COURSE.units[n],ready=!!u?.lessons?.length;return `<a class="tile" href="?unit=${n}#inicio"><div class="tile-icon">${String(n).padStart(2,'0')}</div><h3>${escapeHTML(u?.unit?.title||'Unidad '+n)}</h3><p>${ready?'Material disponible':'Próximamente'}</p><div class="tile-footer"><span>Unidad ${n}</span><span>Ver →</span></div></a>`}).join('')}</div>`;}
  function renderLesson(id){const l=lessonInfo(id),p=D.pages[id],idx=D.lessons.findIndex(x=>x.id===id);const next=D.lessons[idx+1];return `<div class="chapter-header"><h1 class="page-title">${lessonLabel(l)}</h1>${p.introduction?`<p class="lead">${escapeHTML(p.introduction)}</p>`:""}${[4,5].includes(Number(D.unit.number))?'':`<div class="chapter-meta"><span class="meta-chip">◷ ${l.minutes} min aprox.</span><span class="meta-chip">◈ ${p.questions.length+(p.openGroups||[]).reduce((n,g)=>n+g.items.length,0)} ejercicios</span></div>`}</div>${p.blocks}${renderQuiz(id,p)}${p.writing?renderWritings(p.writing):''}<a class="route-next" href="#${next?.id||'inicio'}"><div><span>${next?'Siguiente bloque':'Has llegado al final'}</span><strong>${next?lessonLabel(next):'Volver al inicio'}</strong></div><span class="arrow">→</span></a>`;}
  function renderActivityQuestions(p,d){
    const item=(q,i)=>`<div class="question" data-qnum="${i}"><div class="question-top"><span class="question-num">${String(i+1).padStart(2,'0')}</span><div class="question-body"><div class="question-prompt">${escapeHTML(q.q)}</div>${q.sentenceJoin?`<div class="join-cues">${q.joinContext?`<p class="exercise-note">${escapeHTML(q.joinContext)}</p>`:""}<p><strong>Inicio:</strong> ${escapeHTML(q.joinStart)}${q.joinTarget?` <span class="join-target">Forma: ${escapeHTML(q.joinTarget)}</span>`:""}</p></div>`:""}${q.type==='choice'?`<div class="options" role="radiogroup" aria-label="Pregunta ${i+1}">${q.options.map((op,j)=>`<label class="option"><input type="radio" name="q${i}" value="${j}" ${String(d[i]??'')===String(j)?'checked':''}><span>${escapeHTML(op)}</span></label>`).join('')}</div>`:`<input class="answer-input" type="text" name="q${i}" value="${escapeHTML(d[i]??'')}" placeholder="Escribe aquí tu respuesta" aria-label="Respuesta a la pregunta ${i+1}" autocomplete="off" spellcheck="false">`}${q.sentenceJoin?`<button class="button button-outline button-small join-check" type="button" data-check-question="${i}" aria-label="Comprobar la respuesta ${i+1}">Comprobar</button>`:""}<div class="feedback" data-feedback="${i}" hidden></div></div></div></div>`;
    if(!p.activityOrder)return p.questions.map((q,i)=>(p.exerciseGroups?.[i]?`<h3 class="exercise-group-title">${escapeHTML(p.exerciseGroups[i])}</h3>`:'')+item(q,i)).join('');
    const starts=Object.keys(p.exerciseGroups).map(Number).sort((a,b)=>a-b);
    return p.activityOrder.map((g,gi)=>{
      let body='';
      if(g.open){
        const group=p.openGroups.find(x=>x.title===g.title);
        body=group.items.map((q,i)=>{
          const key='open-'+currentRoute()+'-'+gi+'-'+i;
          return `<div class="question"><div class="question-top"><span class="question-num">${i+1}</span><div class="question-body"><div class="question-prompt">${escapeHTML(q.q)}</div><textarea class="reflection-box" rows="3" data-open-answer="${key}" aria-label="Respuesta abierta ${i+1}" placeholder="Escribe tu respuesta…">${escapeHTML(state.writings[key]||'')}</textarea><details><summary>Consultar respuesta modelo</summary><p>${escapeHTML(q.model)}</p></details></div></div></div>`;
        }).join('');
      }else{
        const j=starts.findIndex(i=>p.exerciseGroups[i]===g.title), from=starts[j],to=starts[j+1]??p.questions.length;
        body=p.questions.slice(from,to).map((q,i)=>item(q,from+i)).join('');
      }
      return `<section class="activity-group"><h3 class="exercise-group-title">${escapeHTML(g.title)}</h3>${p.readingGroups?.[g.title]?`<div class="example">${p.readingGroups[g.title]}</div>`:''}${body}</section>`;
    }).join('');
  }
  function initExtraActivities(){
    main.querySelectorAll('[data-open-answer]').forEach(el=>el.addEventListener('input',()=>{state.writings[el.dataset.openAnswer]=el.value;save();}));
    const target=main.querySelector('[data-conjugator]'), stems=D.pages[currentRoute()]?.conjugator;
    if(!target||!stems?.length)return;
    target.innerHTML='<label for="unit4-conjugator">Selecciona un verbo</label><select class="answer-input" id="unit4-conjugator">'+stems.map(([v],i)=>'<option value="'+i+'">'+escapeHTML(v)+'</option>').join('')+'</select><div id="unit4-conjugation" style="overflow-x:auto"></div>';
    const select=target.querySelector('select'), output=target.querySelector('#unit4-conjugation');
    const render=()=>{
      const stem=stems[Number(select.value)][1], accented=stem.slice(0,-1)+({'a':'á','e':'é','i':'í','o':'ó','u':'ú'}[stem.slice(-1)]||stem.slice(-1));
      output.innerHTML='<table><thead><tr><th>Persona</th><th>Forma en -ra</th><th>Forma en -se</th></tr></thead><tbody>'+['Yo','Tú','Él / Ella / Usted','Nosotros/as','Vosotros/as','Ellos / Ustedes'].map((p,i)=>'<tr><td>'+p+'</td><td><strong style="color:#36836c">'+(i===3?accented:stem)+['ra','ras','ra','ramos','rais','ran'][i]+'</strong></td><td><strong style="color:#527ba3">'+(i===3?accented:stem)+['se','ses','se','semos','seis','sen'][i]+'</strong></td></tr>').join('')+'</tbody></table>';
    };select.addEventListener('change',render);render();
  }
  function renderQuiz(id,p){if(p.mount)return "";if(p.coreQuestions)return renderSelectedQuiz(id,p);const r=resultFor(id),old=oldResultFor(id),d=state.draftBanks[id]===bankSignature(id)?state.drafts[id]||{}:{};return `<section class="exercise-panel" id="practica"><div class="exercise-head"><div><h2>${escapeHTML(p.exerciseTitle)}</h2></div>${r?`<div class="score-label" title="Último intento completo con estas preguntas">${r.score}/${r.total} (${Math.round(r.score/r.total*100)} %)</div>`:''}</div>${old?`<div class="notice warm legacy-notice"><strong>Resultado conservado de una edición anterior:</strong> ${old.score}/${old.total}. El banco de preguntas ha cambiado; esta nota no se presenta como resultado de los ejercicios actuales. Puedes volver a realizar el bloque para actualizarla.</div>`:''}<p class="exercise-note">${escapeHTML(p.exerciseNote)}</p><form class="quiz-form" data-quiz="${id}" novalidate>${renderActivityQuestions(p,d)}<div class="exercise-actions"><button class="button" type="submit">✓ Corregir respuestas</button><button class="button button-outline" type="button" data-reset-quiz="${id}">↻ Empezar de nuevo</button><span class="exercise-summary" role="status"></span></div></form></section>`;}

  function selectedQuestionIndices(p,extra=false){
    const core=new Set(p.coreQuestions);
    return p.questions.map((_,i)=>i).filter(i=>extra?!core.has(i):core.has(i));
  }
  function archiveSelectedResult(id){
    state.resultHistory=state.resultHistory||{};
    const history=state.resultHistory[id]||[];
    for(const previous of [state.previousResults[id],state.results[id]]){
      if(previous&&!history.some(item=>JSON.stringify(item)===JSON.stringify(previous)))history.push(previous);
    }
    state.resultHistory[id]=history;
    state.previousResults[id]=state.results[id];
  }
  function renderSelectedActivities(p,d,extra=false){
    const indices=new Set(selectedQuestionIndices(p,extra));
    const starts=Object.keys(p.exerciseGroups).map(Number).sort((a,b)=>a-b);
    let groupNumber=0,questionNumber=0;
    const item=(q,i)=>{
      const number=++questionNumber,scope=extra?'práctica adicional':'recorrido principal';
      return '<div class="question" data-qnum="'+i+'"><div class="question-top"><span class="question-num">'+String(number).padStart(2,'0')+'</span><div class="question-body"><div class="question-prompt">'+escapeHTML(q.q)+'</div>'+(q.type==='choice'?'<div class="options" role="radiogroup" aria-label="Pregunta '+number+' ('+scope+')">'+q.options.map((op,j)=>'<label class="option"><input type="radio" name="q'+i+'" value="'+j+'" '+(String(d[i]??'')===String(j)?'checked':'')+'><span>'+escapeHTML(op)+'</span></label>').join('')+'</div>':'<input class="answer-input" type="text" name="q'+i+'" value="'+escapeHTML(d[i]??'')+'" placeholder="Escribe aquí tu respuesta" aria-label="Respuesta a la pregunta '+number+' ('+scope+')" autocomplete="off" spellcheck="false">')+'<div class="feedback" data-feedback="'+i+'" hidden></div></div></div></div>';
    };
    return p.activityOrder.map((g,gi)=>{
      let body='';
      if(g.open){
        const group=p.openGroups.find(x=>x.title===g.title),core=new Set(p.coreOpen[g.title]||[]);
        const items=group.items.map((q,i)=>({q,i})).filter(({i})=>extra?!core.has(i):core.has(i));
        body=items.map(({q,i},j)=>{
          // Original group/item positions remain the storage keys in both views.
          const key='open-'+currentRoute()+'-'+gi+'-'+i;
          return '<div class="question"><div class="question-top"><span class="question-num">'+(j+1)+'</span><div class="question-body"><div class="question-prompt">'+escapeHTML(q.q)+'</div><textarea class="reflection-box" rows="3" data-open-answer="'+key+'" aria-label="Respuesta abierta '+(j+1)+' ('+(extra?'práctica adicional':'recorrido principal')+')" placeholder="Escribe tu respuesta…">'+escapeHTML(state.writings[key]||'')+'</textarea><details><summary>Consultar respuesta modelo</summary><p>'+escapeHTML(q.model)+'</p></details></div></div></div>';
        }).join('');
      }else{
        const j=starts.findIndex(i=>p.exerciseGroups[i]===g.title),from=starts[j],to=starts[j+1]??p.questions.length;
        body=p.questions.slice(from,to).map((q,i)=>indices.has(from+i)?item(q,from+i):'').join('');
      }
      if(!body)return '';
      const title=(++groupNumber)+'. '+g.title.replace(/^\d+\.\s*/,'');
      return '<section class="activity-group"><h3 class="exercise-group-title">'+escapeHTML(title)+'</h3>'+(p.readingGroups?.[g.title]?'<div class="example">'+p.readingGroups[g.title]+'</div>':'')+body+'</section>';
    }).join('');
  }
  function renderSelectedQuiz(id,p){
    const r=resultFor(id),old=oldResultFor(id);
    // The full bank is unchanged: drafts keep their original question indices/signature.
    const d=state.draftBanks[id]===bankSignature(id,true)?state.drafts[id]||{}:{};
    return '<section class="exercise-panel" id="practica"><div class="exercise-head"><div><h2>'+escapeHTML(p.exerciseTitle)+'</h2><p class="exercise-note">Recorrido principal</p></div>'+(r?'<div class="score-label" title="Último intento completo del recorrido principal">'+r.score+'/'+r.total+' ('+Math.round(r.score/r.total*100)+' %)</div>':'')+'</div>'+(old?'<div class="notice warm legacy-notice"><strong>Resultado conservado de una edición anterior:</strong> '+old.score+'/'+old.total+'. Ahora la nota corresponde al recorrido principal reducido. Tu resultado anterior se conserva y no se presenta como nota de esta selección.</div>':'')+'<p class="exercise-note">'+escapeHTML(p.exerciseNote)+'</p><form class="quiz-form" data-quiz="'+id+'" novalidate><div class="core-activities">'+renderSelectedActivities(p,d)+'</div><div class="exercise-actions"><button class="button" type="submit">✓ Corregir respuestas</button><button class="button button-outline" type="button" data-reset-quiz="'+id+'">↻ Empezar de nuevo</button><span class="exercise-summary primary-summary" role="status"></span></div><details class="additional-practice"><summary>Práctica adicional (opcional)</summary><p class="exercise-note">Elige estas actividades si quieres reforzar un punto concreto. Sus respuestas se guardan en este navegador y su corrección no modifica la nota del recorrido principal.</p>'+renderSelectedActivities(p,d,true)+'<div class="exercise-actions"><button class="button button-outline" type="submit" data-practice-scope="extra">Corregir práctica adicional</button><button class="button button-outline" type="button" data-reset-extra>Reiniciar práctica adicional</button><span class="exercise-summary additional-summary" role="status"></span></div></details></form></section>';
  }
  function initSelectedQuiz(id){
    const form=main.querySelector('.quiz-form'),p=D.pages[id];if(!form)return;
    const saveDraft=()=>{
      const draft={};p.questions.forEach((q,i)=>{const input=form.querySelector('[name="q'+i+'"]:checked')||form.querySelector('input[type="text"][name="q'+i+'"]');if(input)draft[i]=input.value;});
      state.drafts[id]=draft;state.draftBanks[id]=bankSignature(id,true);save();
    };
    form.addEventListener('input',e=>{
      if(e.target.matches('[data-open-answer]'))return;
      const changed=e.target.closest('[data-qnum]');
      if(changed){changed.classList.remove('correct','incorrect');changed.querySelector('.feedback').hidden=true;const summary=form.querySelector(changed.closest('.additional-practice')?'.additional-summary':'.primary-summary');if(summary.textContent)summary.textContent='Has modificado respuestas. Vuelve a corregir esta parte.';}
      saveDraft();
    });
    form.addEventListener('submit',event=>{
      event.preventDefault();const extra=event.submitter?.dataset.practiceScope==='extra';
      const available=selectedQuestionIndices(p,extra),indices=extra?available.filter(i=>{const row=form.querySelector('[data-qnum="'+i+'"]'),input=row.querySelector('input:checked')||row.querySelector('input[type="text"]');return (input?.value||'').trim()!=='';}):available;
      if(!indices.length){form.querySelector('.additional-summary').textContent='Responde a alguna pregunta de la práctica adicional antes de corregir.';speak('Responde a alguna pregunta de la práctica adicional antes de corregir.');return;}
      let score=0,filled=0;
      indices.forEach(i=>{
        const q=p.questions[i],container=form.querySelector('[data-qnum="'+i+'"]'),feedback=container.querySelector('[data-feedback]');
        const input=container.querySelector('input:checked')||container.querySelector('input[type="text"]'),v=input?.value||'',answered=v.trim()!=='';
        if(answered)filled++;const ok=answered&&checkAnswer(q,v);if(ok)score++;
        container.classList.toggle('correct',ok);container.classList.toggle('incorrect',!ok);feedback.hidden=false;feedback.classList.toggle('wrong',!ok);
        const answer=solution(q),punctuation=/[.!?]$/.test(answer)?' ':'. ';
        feedback.innerHTML='<strong>'+(ok?'✓ Correcto':answered?'✕ Revisa esta respuesta':'— Sin responder')+'</strong>'+(!ok?'Respuesta esperada: <b>'+escapeHTML(answer)+'</b>'+punctuation:'')+escapeHTML(q.ex);
        window.ISP10_GREEK?.addFeedback(feedback,answer,q.ex);
      });
      const summary=form.querySelector(extra?'.additional-summary':'.primary-summary'),pct=Math.round(score/indices.length*100);
      summary.classList.toggle('low',pct<60);
      summary.textContent=(extra?'Aciertos en las respuestas contestadas: '+score+'/'+indices.length:score+' de '+indices.length+' correctas')+' ('+pct+' %). '+(extra?'Esta práctica no modifica la nota principal.':filled<indices.length?'Completa las pendientes para registrar el resultado.':'');
      if(!extra&&filled===indices.length){
        if(oldResultFor(id))archiveSelectedResult(id);
        state.results[id]={score,total:indices.length,at:new Date().toISOString(),bank:bankSignature(id)};save();form.closest('.exercise-panel').querySelector('.legacy-notice')?.remove();updateProgress();
        const head=form.closest('.exercise-panel').querySelector('.exercise-head'),badge=head.querySelector('.score-label');
        if(badge)badge.textContent=score+'/'+indices.length+' ('+pct+' %)';else head.insertAdjacentHTML('beforeend','<div class="score-label" title="Último intento completo del recorrido principal">'+score+'/'+indices.length+' ('+pct+' %)</div>');
      }
      speak((extra?'Práctica adicional: ':'Recorrido principal: ')+score+' de '+indices.length+' respuestas correctas.');
    });
    const reset=extra=>{
      selectedQuestionIndices(p,extra).forEach(i=>{const row=form.querySelector('[data-qnum="'+i+'"]');row.querySelectorAll('input').forEach(input=>{if(input.type==='radio')input.checked=false;else input.value='';});row.classList.remove('correct','incorrect');row.querySelector('.feedback').hidden=true;});
      form.querySelector(extra?'.additional-summary':'.primary-summary').textContent='';saveDraft();speak(extra?'Puedes repetir la práctica adicional.':'Puedes repetir el recorrido principal.');
    };
    form.querySelector('[data-reset-quiz]').addEventListener('click',()=>reset(false));form.querySelector('[data-reset-extra]').addEventListener('click',()=>reset(true));
  }

  function renderWritings(writings){return `<div class="section-heading"><h2>Producción escrita y oral</h2></div>${writings.map(w=>{const oral=w.id==='debate';const instructions=w.instructions||(oral?'Si te ayuda, prepara un guion en el recuadro. Después, graba un mensaje de voz en Viber y envíaselo a tu tutora. El audio se graba y se envía desde Viber, no desde esta página.':'Escribe tu texto en el recuadro. Utiliza las casillas de abajo para revisar tu trabajo: marca cada criterio cuando hayas comprobado que lo cumples. Las marcas de las casillas no se guardan. Después, pulsa «Descargar texto» y envía el archivo a tu tutora por correo electrónico.');return `<section class="reflection-panel"><h2>${escapeHTML(w.title)}</h2><p>${escapeHTML(w.prompt)}</p><p class="reflection-instructions">${escapeHTML(instructions)}</p><textarea class="reflection-box" id="writing-${w.id}" data-writing="${w.id}" aria-label="${escapeHTML(w.title)}" placeholder="${oral?'Escribe aquí tu guion (opcional)...':'Escribe aquí tu texto...'}">${escapeHTML(state.writings[w.id]||'')}</textarea><div class="reflection-actions"><button class="button button-outline button-small" type="button" data-export-writing="${w.id}">↓ ${oral?'Descargar guion':'Descargar texto'}</button><span class="save-status" data-write-status="${w.id}">Borrador guardado solo en este navegador</span></div>${oral&&!w.instructions?'<p class="reflection-checklist-help">Antes de grabarte, usa las casillas para comprobar que has incluido cada punto. Las marcas no se guardan.</p>':''}<div class="reflection-checklist">${w.check.map(v=>`<label><input type="checkbox">${escapeHTML(v)}</label>`).join('')}</div></section>`;}).join('')}`;}
  function checkAnswer(q,value){if(q.type==='choice')return Number(value)===q.answer;const target=(q.strictAnswers||q.answers);return target.some(a=>(q.sentenceJoin?joinNormal(value)===joinNormal(a):normal(value)===normal(a)));}
  function normal(s){return String(s||'').normalize('NFC').trim().replace(/\s+/g,' ').replace(/[.!?]+$/,'').toLocaleLowerCase('es');}
  function joinNormal(s){return normal(s).replace(/\s*,\s*/g,', ');}
  function searchNorm(s){return normal(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
  function solution(q){return q.type==='choice'?q.options[q.answer]:q.sentenceJoin?q.answers[0]:q.answers.join(' / ');}
  function showJoinFeedback(q,value,container,feedback){
    const answered=value.trim()!=='';const ok=answered&&checkAnswer(q,value);
    container.classList.toggle('correct',ok);container.classList.toggle('incorrect',!ok);
    feedback.hidden=false;feedback.classList.toggle('wrong',!ok);
    feedback.innerHTML='<strong>'+(ok?'✓ Correcto':answered?'✕ Revisa tu frase':'— Escribe una respuesta')+'</strong><p><b>Solución modelo:</b> '+escapeHTML(solution(q))+'</p><p lang="el">'+escapeHTML(q.ex.replace(/^Ελληνικά: /,''))+'</p>';
    return ok;
  }
  function initJoinChecks(form,id){
    form.querySelectorAll('[data-check-question]').forEach(button=>button.addEventListener('click',()=>{
      const i=Number(button.dataset.checkQuestion),row=form.querySelector('[data-qnum="'+i+'"]');
      const value=row.querySelector('input[type="text"]').value;
      const ok=showJoinFeedback(D.pages[id].questions[i],value,row,row.querySelector('[data-feedback]'));
      speak(ok?'Respuesta correcta.':'Revisa tu respuesta y consulta el modelo.');
    }));
  }
  function initQuiz(id){if(D.pages[id]?.mount)return D.pages[id].mount({main,state,save,bank:bankSignature(id),checkAnswer,solution,downloadText,archive:archiveSelectedResult,updateProgress});if(D.pages[id]?.coreQuestions)return initSelectedQuiz(id);const form=document.querySelector('.quiz-form');if(!form)return;initJoinChecks(form,id);form.addEventListener('input',e=>{if(e.target.matches('[data-open-answer]'))return;const changed=e.target.closest('[data-qnum]');if(changed){changed.classList.remove('correct','incorrect');const f=changed.querySelector('.feedback');if(f)f.hidden=true;const summary=form.querySelector('.exercise-summary');if(summary&&summary.textContent)summary.textContent='Has modificado respuestas. Pulsa «Corregir respuestas» para actualizar la corrección.';}const draft={};D.pages[id].questions.forEach((q,i)=>{const input=form.querySelector(`[name="q${i}"]:checked`)||form.querySelector(`input[type="text"][name="q${i}"]`);if(input)draft[i]=input.value;});state.drafts[id]=draft;state.draftBanks[id]=bankSignature(id);save();});form.addEventListener('submit',(event)=>{event.preventDefault();const qs=D.pages[id].questions;let score=0,filled=0;qs.forEach((q,i)=>{const container=form.querySelector(`[data-qnum="${i}"]`),feedback=container.querySelector('[data-feedback]');const input=form.querySelector(`[name="q${i}"]:checked`)||form.querySelector(`input[type="text"][name="q${i}"]`);const v=input?.value||'';const answered=v.trim()!=='';if(answered)filled++;const ok=answered&&checkAnswer(q,v);if(ok)score++;container.classList.toggle('correct',ok);container.classList.toggle('incorrect',!ok);feedback.hidden=false;feedback.classList.toggle('wrong',!ok);feedback.innerHTML=`<strong>${ok?'✓ Correcto':answered?'✕ Revisa esta respuesta':'— Sin responder'}</strong>${!ok?`Respuesta esperada: <b>${escapeHTML(solution(q))}</b>. `:''}${escapeHTML(q.ex)}`;if(q.sentenceJoin)showJoinFeedback(q,v,container,feedback);else window.ISP10_GREEK?.addFeedback(feedback,solution(q),q.ex);});const summary=form.querySelector('.exercise-summary');const pct=Math.round(score/qs.length*100);summary.classList.toggle('low',pct<60);summary.textContent=`${score} de ${qs.length} correctas (${pct} %). ${filled<qs.length?`Completa las ${qs.length-filled} pendientes para registrar el resultado.`:''}`;if(filled===qs.length){if(oldResultFor(id))state.previousResults[id]=state.results[id];state.results[id]={score,total:qs.length,at:new Date().toISOString(),bank:bankSignature(id)};save();form.closest('.exercise-panel').querySelector('.legacy-notice')?.remove();updateProgress();const badge=document.querySelector('.exercise-head .score-label');if(badge)badge.textContent=`${score}/${qs.length} (${pct} %)`;else document.querySelector('.exercise-head').insertAdjacentHTML('beforeend',`<div class="score-label">${score}/${qs.length} (${pct} %)</div>`);}speak(`Has acertado ${score} de ${qs.length} preguntas.`);});form.querySelector('[data-reset-quiz]').addEventListener('click',()=>{form.querySelectorAll('.answer-input').forEach(input=>{input.value='';});form.querySelectorAll('input[type=radio]').forEach(input=>{input.checked=false;});form.querySelectorAll('[data-qnum]').forEach(el=>{el.classList.remove('correct','incorrect');el.querySelector('.feedback').hidden=true;});const summary=form.querySelector('.exercise-summary');summary.textContent='';delete state.drafts[id];delete state.draftBanks[id];save();speak('Puedes empezar de nuevo.');});}
  function initVocabulary(){const target=document.getElementById('vocab-app');if(!target)return;const cats=['Todos',...new Set(D.vocabulary.map(w=>w.category))];target.innerHTML=`<div class="vocab-categories" role="group" aria-label="Filtrar vocabulario">${cats.map((c,i)=>`<button class="filter-chip" type="button" aria-pressed="${i===0}" data-cat="${escapeHTML(c)}">${escapeHTML(c)}</button>`).join('')}</div><label for="vocab-search" class="sr-only">Buscar en vocabulario</label><input id="vocab-search" class="vocab-search" type="search" placeholder="Buscar una expresión o definición…"><p class="exercise-note" id="vocab-count"></p><div class="vocab-grid" id="vocab-results"></div>`;let cat='Todos',query='';const render=()=>{const hits=D.vocabulary.filter(w=>(cat==='Todos'||w.category===cat)&&searchNorm(`${w.term} ${w.definition} ${w.example}`).includes(searchNorm(query)));document.getElementById('vocab-count').textContent=`${hits.length} expresiones encontradas`;document.getElementById('vocab-results').innerHTML=hits.map(w=>`<div class="vocab-card"><strong>${escapeHTML(w.term)}</strong><p>${escapeHTML(w.definition)}</p><em>«${escapeHTML(w.example)}»</em></div>`).join('')||'<p class="vocab-empty">No se han encontrado resultados.</p>';};target.querySelectorAll('[data-cat]').forEach(btn=>btn.addEventListener('click',()=>{cat=btn.dataset.cat;target.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));render();}));target.querySelector('#vocab-search').addEventListener('input',e=>{query=e.target.value;render();});render();}
  function initWritings(){document.querySelectorAll('[data-writing]').forEach(box=>box.addEventListener('input',()=>{state.writings[box.dataset.writing]=box.value;save();const label=document.querySelector(`[data-write-status="${box.dataset.writing}"]`);label.textContent='Borrador actualizado: '+box.value.trim().split(/\s+/).filter(Boolean).length+' palabras';}));}
  function downloadText(name,contents){const file=new Blob([contents],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(file);const link=document.createElement('a');link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function bindLocalButtons(){document.querySelectorAll('[data-export-writing]').forEach(b=>b.addEventListener('click',()=>{const w=b.dataset.exportWriting;downloadText(`ISP10-unidad${D.unit.number}-${w}.txt`,state.writings[w]||'');speak('Texto preparado para descargar.');}));const exportButton=document.getElementById('export-progress');if(exportButton)exportButton.addEventListener('click',()=>{const lines=[`ISP10 – Unidad ${D.unit.number}: Mis resultados`,''];D.lessons.forEach(l=>{if(D.pages[l.id]?.production){lines.push(l.title+' — revisión personal, sin nota automática');return;}const marks=state.drafts[l.id+'-'+bankSignature(l.id)]?.marks;if(marks)D.pages[l.id].groups?.forEach((g,i)=>{if(marks[i])lines.push(g.title+' · '+marks[i])});const r=resultFor(l.id),old=oldResultFor(l.id),past=state.previousResults[l.id];lines.push(`${l.title}: ${r?`${r.score}/${r.total} (${Math.round(r.score/r.total*100)} %), edición actual`:old?`${old.score}/${old.total} (${Math.round(old.score/old.total*100)} %), edición anterior`:'Pendiente'}`);if(past&&r)lines.push(`  Resultado anterior conservado: ${past.score}/${past.total}`);(state.resultHistory?.[l.id]||[]).filter(item=>JSON.stringify(item)!==JSON.stringify(past)).forEach(item=>lines.push(`  Resultado histórico conservado: ${item.score}/${item.total}${item.at?' ('+item.at+')':''}`));});lines.push('','Datos guardados localmente.');downloadText(`ISP10-progreso-unidad${D.unit.number}.txt`,lines.join('\n'));});const resetButton=document.getElementById('reset-progress');if(resetButton)resetButton.addEventListener('click',()=>{if(window.confirm('¿Borrar todos los resultados y respuestas de los ejercicios de esta unidad? Los textos redactados se conservarán.')){state.results={};state.drafts={};state.draftBanks={};state.previousResults={};state.resultHistory={};save();navigate();speak('Resultados reiniciados.');}});}
  document.querySelector('.skip-link').addEventListener('click',e=>{e.preventDefault();main.focus({preventScroll:true});main.scrollIntoView({block:'start'});});document.getElementById('open-menu').addEventListener('click',showMenu);document.getElementById('close-menu').addEventListener('click',closeMenu);scrim.addEventListener('click',closeMenu);document.getElementById('print-page').addEventListener('click',()=>window.print());document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});window.addEventListener('hashchange',navigate);load();navInit();navigate();
})();

