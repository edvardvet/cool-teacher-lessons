const editions = {journal:"Авторское издание",library:"Современная библиотека",culture:"Культурная площадка",workshop:"Мастерская"};
const formats = {all:"Все материалы",articles:"Статьи",practices:"Практики",lessons:"Уроки"};
const types = {articles:"Статья",practices:"Практика",lessons:"Урок"};
const keys = Object.keys(catalog);
const main = document.getElementById("main");
let edition, page, entry, step, cover=0;
let activeModule;
let fullLesson=false;
let previewId="rain";
let keyboardStep = false;
const covers=["stairs","rain","pattern"];
const route=(...parts)=>"#"+[edition,...parts].join("/");
const stepRoute=(id,n,full=false)=>route(full?"full":"read",id,String(n),...(activeModule?[activeModule]:[]));
const own=(obj,key)=>Object.hasOwn(obj,key);
const hasFullLesson=id=>Boolean(catalog[id]?.intro || lessonGuides[id]);
const lessonLink=(id,full=false)=>route(full?"full":"read",id,"1",...(edition==="workshop"?[moduleForMaterial(id)].filter(Boolean):[]));
const imageWidths={city:689,pattern:728,rain:605};
const imageDirectory=new URL("images/",document.currentScript.src);
const pic=id=>'<img width="'+imageWidths[catalog[id].image]+'" height="900" src="'+imageDirectory+catalog[id].image+'.jpg" alt="'+catalog[id].alt+'">';
const credit=id=>'<figcaption>'+catalog[id].credit+' <a href="https://www.clevelandart.org/art/'+catalog[id].museum+'" target="_blank" rel="noopener">Кливлендский музей искусств · CC0</a></figcaption>';
const info=id=>catalog[id].type+' <span aria-hidden="true">/</span> '+catalog[id].subject;
const readLink=(id,label)=>'<a class="action" href="'+route("read",id)+'">'+label+'</a>';
function featuredLesson(id) {
  const lesson = catalog[id];
  return `<div class="frame today"><a href="${route("read",id,"1")}"><span>Урок на сегодня</span><strong>${lesson.title}</strong><span class="start-lesson">Начать урок <b aria-hidden="true">→</b></span></a></div>`;
}
const formatNav=()=>Object.entries(formats).map(([key,label])=>'<a href="'+route("browse",key)+'" '+(page==="browse"&&entry===key?'aria-current="page"':'')+'>'+label+'</a>').join("");
function libraryPanel(id) {
  const m=catalog[id];
  const sample = m.image ? pic(id) : id==="instructions" ? '<figure class="library-map">'+routeSketch(0)+'</figure>' : id==="words" ? '<blockquote class="specimen">«Обменяемся книгами в пятницу»</blockquote>' : '';
  return sample+'<div class="preview-copy"><p class="meta">'+info(id)+'</p><h2>'+m.title+'</h2><p>'+m.dek+'</p>'+readLink(id,m.steps?'Начать':'Читать статью')+'</div>';
}
function list(ids) {
  return ids.map(id=>'<a class="line" href="'+route("read",id)+'"><span class="meta">'+catalog[id].type+'</span><strong>'+catalog[id].title+'</strong><span class="duration">'+(catalog[id].type==="Урок"?"":catalog[id].time)+'</span></a>').join("");
}
function journal() {
  return '<div class="frame"><div class="journal-lead"><div class="lead-copy"><p class="meta">'+info("rain")+'</p><h2><a href="'+route("read","rain")+'">'+catalog.rain.title+'</a></h2><p>'+catalog.rain.dek+'</p>'+readLink("rain","Читать статью")+'</div><a class="lead-art" href="'+route("read","rain")+'" aria-label="Открыть статью «Из чего сделан дождь»">'+pic("rain")+'</a><p class="plate-note">Утагава Хиросигэ · 1857</p></div><section class="below"><h2>Ещё в издании</h2>'+list(["words","instructions","pattern","stairs"])+'</section></div>';
}
function library(filter="all") {
  const ids=keys.filter(id=>filter==="all"||catalog[id].type===types[filter]);
  if(!ids.includes(previewId)) previewId=ids[0];
  const selectors=ids.map(id=>'<button class="shelf-item" data-preview="'+id+'" aria-pressed="'+(id===previewId)+'"><small>'+info(id)+'</small><strong>'+catalog[id].title+'</strong></button>').join("");
  return '<div class="frame stacks"><div class="library-heading"><h1>Библиотека</h1><p>Уроки, статьи и практики</p></div><nav class="filters" aria-label="Формат материала">'+Object.entries(formats).map(([key,label])=>'<a href="'+route("browse",key)+'" '+(filter===key?'aria-current="page"':'')+'>'+label+'</a>').join("")+'</nav><div class="reader"><div class="shelves">'+selectors+'</div><aside class="preview-pane" aria-label="Предпросмотр материала">'+libraryPanel(previewId)+'</aside></div></div>';
}
function coverHTML() {
  const id=covers[cover], m=catalog[id];
  return '<div class="cover '+id+'"><div class="cover-type"><p class="meta">'+info(id)+'</p><h1><a href="'+route("read",id)+'">'+m.title+'</a></h1>'+readLink(id,m.steps?'Открыть практику':'Открыть статью')+'</div><a href="'+route("read",id)+'" aria-label="Открыть материал «'+m.title+'»">'+pic(id)+'</a></div><div class="cover-control"><span aria-live="polite">Обложка '+(cover+1)+' из '+covers.length+'</span><button data-turn="-1" aria-label="Предыдущая обложка">←</button><button data-turn="1" aria-label="Следующая обложка">→</button></div>';
}
function culture() {
  return '<div id="cover-stage">'+coverHTML()+'</div><section class="below frame"><h2>Программа</h2>'+list(["instructions","words","pattern","rain","stairs"])+'</section>';
}
// Coordinates run from the lower left, as on the worksheet.
const demoRoute = [[0,0],[1,0],[1,1],[1,2],[2,2],[3,2],[4,2],[4,3]];

function robotDemo() {
  const trail = demoRoute.slice(1,-1).map(([x,y]) =>
    `<i class="waypoint" style="--x:${x};--y:${y}"></i>`).join("");
  return `<div class="work-demo">
        <div class="demo-board" aria-hidden="true"><div class="board-rows"><span>5</span><span>4</span><span>3</span><span>2</span><span>1</span></div><div class="field">
          ${trail}<i class="demo-wall"></i><i class="demo-finish"></i>
          <div class="robot-cell"><div class="robot-face"><i></i></div></div>
        </div><div class="board-letters"><span>А</span><span>Б</span><span>В</span><span>Г</span><span>Д</span></div></div>
        <div class="demo-controls"><button type="button" data-run>Запустить робота</button><span role="status">Старт · А1</span></div>
      </div>`;
}


function runRobot(button) {
  const demo = button.closest(".work-demo");
  if (demo.dataset.running) return;
  const robot = demo.querySelector(".robot-cell");
  const status = demo.querySelector('[role="status"]');
  const transform = ([x,y]) => `translate(${x*100}%,${-y*100}%)`;
  const finish = transform(demoRoute[demoRoute.length-1]);
  robot.style.transform = finish;
  const arrived = () => {
    delete demo.dataset.running;
    button.textContent = "Ещё раз";
    status.textContent = "Финиш · Д4";
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return arrived();
  demo.dataset.running = "true";
  status.textContent = "Робот в пути";
  const motion = robot.animate(demoRoute.map(point => ({transform:transform(point)})), {
    duration:1500, easing:"linear"
  });
  motion.onfinish = arrived;
}
function browsed(topic) {
  if(edition==="workshop") return topicDirectory(entry,topic);
  if(edition==="library") return library(entry);
  const ids=keys.filter(id=>entry==="all"||catalog[id].type===types[entry]);
  return '<section class="frame directory"><h1>'+formats[entry]+'</h1>'+list(ids)+'</section>';
}
function routeSketch(index) {
  const paths = [[], ["А1","Б1","Б2","Б3","В3","Г3","Д3","Д4"], ["А1","Б1","Б2","Б3"], ["А1","Б1","Б2","Б3","Б4","В4","Г4","Д4"]];
  const captions = [
    "Старт в А1, финиш в Д4, стена в В2.",
    "Путь идёт через Б3 и В3 к финишу.",
    "Перенесли стену в В3. После Б3 путь закрыт.",
    "Из Б3 поднимаемся в Б4 и обходим стену."
  ];
  const columns = ["А","Б","В","Г","Д"];
  const cells = [];
  for (let row = 5; row > 0; row--) {
    cells.push('<span class="axis">'+row+'</span>');
    for (const col of columns) {
      const address = col + row;
      const wall = index < 2 ? "В2" : "В3";
      let mark = "";
      if (address === "А1") mark = "start";
      else if (address === "Д4") mark = "finish";
      else if (address === wall) mark = "wall";
      else if (paths[index].includes(address)) mark = "trail";
      cells.push('<span class="square '+mark+'"></span>');
    }
  }
  const axis = columns.map(col=>'<span class="axis">'+col+'</span>').join("");
  return '<div class="map-grid" aria-hidden="true">'+cells.join("")+'<span></span>'+axis+'</div><figcaption><strong>Пример маршрута</strong> '+captions[index]+'</figcaption>';
}

function stepPanel(item,index) {
  const [heading,text,check,prompt] = item;
  const guide=edition==="workshop" && lessonGuides[entry]?.[index];
  const inactive = fullLesson || index === step ? "" : ' inert aria-hidden="true"';
  return `<section class="step-panel" data-panel="${index}"${inactive}>
    <div class="step-task"><h2 tabindex="-1">${heading}</h2>
    <p class="instruction">${text}</p>
    ${prompt?`<div class="lesson-prompt"><label for="lesson-prompt-${index}">Запрос к ИИ</label>
      <textarea id="lesson-prompt-${index}" rows="5" spellcheck="false">${prompt}</textarea>
      <div class="prompt-controls"><button type="button" data-copy-prompt>Скопировать запрос</button><span role="status"></span></div></div>`:""}
    ${guide?`<details class="guide-actions"${fullLesson?" open":""}><summary>Подробно по действиям</summary><ol>${guide.actions.map(action=>`<li>${action}</li>`).join("")}</ol></details>
      <details class="guide-why"${fullLesson?" open":""}><summary>${guide.question}</summary><p>${guide.answer}</p>${guide.example?`<p>${guide.example}</p>`:""}</details>`:""}
    <div class="check"><strong>Как проверить себя</strong><p>${check}</p></div></div>
    ${entry==="portfolio" ? portfolioExample(index) : ""}
    ${guide && entry==="instructions"?`<figure class="full-only route-sketch">${routeSketch(index)}</figure>`:""}
  </section>`;
}

function lesson(id,title,nav) {
  const m = catalog[id];
  const guided=edition==="workshop" && hasFullLesson(id);
  const previous=m.previousLesson;
  const next=m.nextLesson;
  const stops = m.steps.map(([name],i)=>`<a href="${stepRoute(id,i+1)}" aria-label="Шаг ${i+1}. ${name}"${i===step?' aria-current="step"':''}>${i+1}</a>`).join("");
  const illustration = id === "instructions" ? '<figure class="route-sketch">'+routeSketch(step)+'</figure>' :
    m.image ? '<figure>'+pic(id)+credit(id)+'</figure>' : '';
  return `<article class="frame exercise${m.intro?" course-lesson":""}${edition==="workshop" && id==="portfolio" ? " portfolio-lesson" : ""}${fullLesson?" full-view":""}">${nav}
    <header class="exercise-title">${title}
      ${m.goal ? '<p class="lesson-goal"><strong>Цель урока</strong> '+m.goal+'</p>' : ''}
      ${m.intro?`<p class="lesson-intro">${m.intro}</p>`:""}
      ${previous?`<p class="lesson-previous"><a href="${lessonLink(previous,fullLesson)}">Предыдущий урок «${catalog[previous].title}»</a></p>`:""}
    </header>
    ${guided?`<label class="lesson-format">Как пройти урок <select id="lesson-format"><option value="steps">По шагам</option><option value="full"${fullLesson?" selected":""}>Весь урок</option></select></label>`:""}
    ${edition==="workshop" && !m.intro ? materialScene(id) : ""}
    ${guided?`<nav class="full-only reading-toc" aria-label="Содержание урока"><h2>Содержание</h2><ol>${m.steps.map(([name],i)=>`<li><a href="${stepRoute(id,i+1,true)}">${name}</a></li>`).join("")}</ol></nav>`:""}
    <div class="exercise-body">
      <aside class="progress"><p class="step-count">Шаг ${step+1} из ${m.steps.length}</p>
        <nav aria-label="Шаги задания">${stops}</nav>
        ${guided?`<a class="progress-full" href="${stepRoute(id,step+1,true)}">Читать полный урок</a>`:""}
        ${illustration}
      </aside>
      <div class="single">
        <div class="step-stage">${m.steps.map(stepPanel).join("")}</div>
        <nav class="step-actions" aria-label="Переход между шагами"><a class="back">Назад</a><a class="action"></a></nav>
        ${guided?`<a class="full-only reading-done" href="${next?lessonLink(next,true):activeModule?route("module",activeModule):route("browse","all")}">${next?`Дальше. ${catalog[next].title}`:activeModule?"К модулю":"К материалам"}</a>`:""}
      </div>
    </div>${edition==="workshop" && id==="instructions" ? robotDemo() : ""}</article>`;
}

// Only the changing panels move. The grid reserves the height of the longest step.
function showStep(previous,modeChanged=false) {
  const panels = main.querySelectorAll(".step-panel");
  const outgoing = panels[previous], incoming = panels[step];
  for (const panel of panels) {
    for (const animation of panel.getAnimations()) animation.cancel();
    const inactive = !fullLesson && panel !== incoming;
    panel.inert = inactive;
    if (inactive) panel.setAttribute("aria-hidden","true");
    else panel.removeAttribute("aria-hidden");
  }
  if (!fullLesson && !modeChanged && !keyboardStep && !matchMedia("(prefers-reduced-motion: reduce)").matches && incoming.animate) {
    const direction = step > previous ? 1 : -1;
    const distance = direction * Math.min(64, incoming.clientWidth * .12);
    outgoing.animate([
      {visibility:"visible", opacity:1, transform:"translateX(0)"},
      {visibility:"visible", opacity:0, transform:`translateX(${-distance/2}px)`}
    ], {duration:120, easing:"ease-in"});
    incoming.animate([
      {opacity:0, transform:`translateX(${distance}px)`},
      {opacity:1, transform:"translateX(0)"}
    ], {duration:240, easing:"cubic-bezier(.23,1,.32,1)"});
  }
  const sketch = main.querySelector(".progress .route-sketch");
  if (sketch) sketch.innerHTML = routeSketch(step);
  const count = main.querySelector(".step-count");
  count.textContent = `Шаг ${step+1} из ${panels.length}`;
  main.querySelectorAll(".progress nav a").forEach((a,i)=>{
    if (i===step) a.setAttribute("aria-current","step");
    else a.removeAttribute("aria-current");
  });
  updateStepLinks();
  if (modeChanged) {
    main.querySelector(".exercise").classList.toggle("full-view",fullLesson);
    main.querySelector("#lesson-format").value=fullLesson?"full":"steps";
    main.querySelectorAll(".guide-actions,.guide-why").forEach(detail=>{detail.open=fullLesson;});
    if(fullLesson){main.querySelector(".reading-toc").scrollIntoView({block:"nearest"});return;}
  }
  incoming.querySelector("h2").focus({preventScroll:true});
  if (fullLesson || (incoming.closest(".portfolio-lesson, .course-lesson") && incoming.getBoundingClientRect().top < 0)) {
    incoming.scrollIntoView({block:"start"});
  }
}

function updateStepLinks() {
  const fullLink=main.querySelector(".progress-full");
  if(fullLink) fullLink.href=stepRoute(entry,step+1,true);
  const back = main.querySelector(".step-actions .back");
  const next = main.querySelector(".step-actions .action");
  const lesson = catalog[entry];
  const last = step+1 === lesson.steps.length;
  const following = last && lesson.nextLesson;
  back.hidden = step === 0;
  back.href = stepRoute(entry,Math.max(1,step));
  next.href = following ? lessonLink(following) : last ? (activeModule?route("module",activeModule):edition==="workshop"?route("browse","all"):route()) : stepRoute(entry,step+2);
  next.textContent = following ? `Дальше. ${catalog[following].title}` : last ? (activeModule?"К модулю":"К материалам") : "Следующий шаг";
  const previous = main.querySelector(".lesson-previous a");
  if(previous) previous.href=lessonLink(lesson.previousLesson,fullLesson);
}

function reading(id) {
  const m=catalog[id], steps=m.steps;
  const nav=edition==="workshop" ? learningContext(id,activeModule) : '<a class="back" href="'+route()+'">← На главную</a>';
  const meta = m.type==="Урок" ? "Тема урока" : info(id)+' · '+m.time;
  const title='<p class="meta">'+meta+'</p><h1>'+m.title+'</h1>';
  if(m.scene && !steps) return `<article class="frame article">${nav}<header class="article-title">${title}<p class="deck">${m.dek}</p></header><div class="project-spread article-scene"><div class="prose">${m.sections.map(([h,t])=>`<section><h2>${h}</h2><p>${t}</p></section>`).join("")}</div>${workshopScene(m.scene)}</div></article>`;
  if(!steps) return '<article class="frame article">'+nav+'<header class="article-title">'+title+'<p class="deck">'+m.dek+'</p></header><div class="essay"><figure>'+pic(id)+credit(id)+'</figure><div class="prose">'+m.sections.map(([h,t])=>'<section><h2>'+h+'</h2><p>'+t+'</p></section>').join("")+'<a class="action" href="'+route("browse","articles")+'">К статьям</a></div></div></article>';
  return lesson(id,title,nav);
}
function render() {
  const previous = {edition,page,entry,step,activeModule,fullLesson};
  const [mode,view,key,n,origin]=location.hash.slice(1).split("/");
  edition=own(editions,mode)?mode:"workshop";
  fullLesson=edition==="workshop" && view==="full" && own(catalog,key) && hasFullLesson(key);
  page=view==="read"&&own(catalog,key)?"read":view==="browse"?"browse":edition==="workshop"&&view==="project"&&own(projects,key)?"project":"home";
  if(fullLesson)page="read";
  if(edition==="workshop" && view==="course" && own(directions,key))page="course";
  if(edition==="workshop" && view==="module" && own(learningModules,key))page="module";
  activeModule=edition==="workshop" && page==="read"?moduleForMaterial(key,origin):null;
  entry=page==="browse"?(own(formats,key)?key:"all"):key;
  step=page==="read"&&catalog[entry].steps ? Math.min(catalog[entry].steps.length-1,Math.max(0,(parseInt(n,10)||1)-1)) : 0;
  document.body.dataset.edition=edition;
  const switcher = document.querySelector(".switcher");
  if (switcher && edition!==previous.edition) {
    if (edition==="workshop") document.body.append(switcher);
    else document.getElementById("header").before(switcher);
  }
  document.querySelectorAll(".switcher a[data-edition]").forEach(a=>{
    a.href="#"+a.dataset.edition+(page==="home"?"":"/"+page+"/"+entry+(page==="read"&&catalog[entry].steps?"/"+(step+1):""));
    if(a.dataset.edition===edition) a.setAttribute("aria-current","true"); else a.removeAttribute("aria-current");
  });
  if (page==="read" && catalog[entry].steps && previous.edition===edition && previous.page===page && previous.entry===entry && previous.activeModule===activeModule) {
    if (previous.step !== step || previous.fullLesson!==fullLesson) showStep(previous.step,previous.fullLesson!==fullLesson);
    keyboardStep = false;
    return;
  }
  const big=edition==="journal"&&page==="home";
  document.getElementById("header").innerHTML='<div class="frame mast '+(big?"big":"")+'"><'+(big?'h1':'div')+' class="brand"><a href="'+route()+'">Крутой учитель</a></'+(big?'h1':'div')+'>'+(edition==="library"?'<a class="catalog-link" href="'+route()+'">Каталог</a>':'<nav aria-label="Разделы издания">'+formatNav()+'</nav>')+'</div>';
  if(edition==="workshop") {
    const topNav=document.querySelector(".mast nav");
    topNav.insertAdjacentHTML("afterbegin",`<a href="${route()}" ${page==="home"?'aria-current="page"':""}>Курсы</a>`);
  }
  const homeViews = {journal, library, culture, workshop:courseHome};
  const views={read:()=>reading(entry),browse:()=>browsed(n),project:()=>projectPage(entry),course:()=>coursePage(entry),module:()=>modulePage(entry),home:homeViews[edition]};
  main.innerHTML=views[page]();
  setupScenes(main);
  courseFilms.mount(main);
  if (page==="home" && edition!=="workshop") main.insertAdjacentHTML("afterbegin",featuredLesson("instructions"));
  if (page==="read" && catalog[entry].steps) updateStepLinks();
  if(fullLesson && step>0) main.querySelector(`[data-panel="${step}"]`).scrollIntoView();
  keyboardStep = false;
  document.getElementById("foot-home").href=route();
  const titles={course:directions[entry]?.name,module:learningModules[entry]?.name,read:catalog[entry]?.title,project:projects[entry]?.name,browse:formats[entry],home:edition==="workshop"?"Курсы":editions[edition]};
  document.title=titles[page]+" · Крутой учитель";
}
main.addEventListener("click",event=>{
  if (event.target.closest(".step-actions a, .progress nav a")) keyboardStep = event.detail === 0;
  const button=event.target.closest("button");
  if(!button) return;
  if(button.hasAttribute("data-copy-prompt")) copyLessonPrompt(button);
  if(button.hasAttribute("data-proof-toggle")) togglePortfolioWorks(button);
  if(button.hasAttribute("data-run")) runRobot(button);
  if(button.dataset.preview) {
    previewId=button.dataset.preview;
    main.querySelectorAll("[data-preview]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
    const pane=main.querySelector(".preview-pane");
    pane.innerHTML=libraryPanel(previewId);
    if(matchMedia("(max-width:720px)").matches) pane.scrollIntoView({block:"start"});
  }
  if(button.dataset.turn) {
    cover=(cover+Number(button.dataset.turn)+covers.length)%covers.length;
    document.getElementById("cover-stage").innerHTML=coverHTML();
    main.querySelector('[data-turn="'+button.dataset.turn+'"]').focus({preventScroll:true});
  }
});
main.addEventListener("change",event=>{
  if(event.target.id==="lesson-format") location.hash=stepRoute(entry,step+1,event.target.value==="full");
});
main.addEventListener("click",event=>{
  const link=event.target.closest(".reading-toc a");
  if(link && link.hash===location.hash){
    event.preventDefault();
    const panel=main.querySelector(`[data-panel="${step}"]`);
    panel.querySelector("h2").focus({preventScroll:true});panel.scrollIntoView();
  }
});
document.querySelector(".skip").onclick=e=>{e.preventDefault();main.focus();};
document.getElementById("up").onclick=e=>{e.preventDefault();document.querySelector(".mast .brand a").focus({preventScroll:true});scrollTo(0,0);};
window.addEventListener("hashchange",event=>{
  const oldRoute=new URL(event.oldURL).hash.slice(1).split("/");
  render();
  if(oldRoute[0]===edition){
    const sameLesson=["read","full"].includes(oldRoute[1])&&page==="read"&&oldRoute[2]===entry&&catalog[entry].steps;
    if(!sameLesson && !(fullLesson && step>0)) { main.focus({preventScroll:true}); scrollTo(0,0); }
  }
});
render();
