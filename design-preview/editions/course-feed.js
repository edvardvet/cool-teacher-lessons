const courseCopy = {
  ai:"Разрабатывай игры и сайты с ИИ. Пробуй нейросети в работе с текстом, музыкой и видео.",
  electronics:"Пройди путь от чертежа корпуса до проверки устройства на Arduino.",
  graphics:"Работай с узлами, кривыми и точными размерами в Inkscape.",
  modeling:"Собирай объёмные детали, проверяй размеры и посадку крышки.",
  robotics:"Составляй алгоритмы движения и проверяй маршрут на препятствиях."
};
const learningModules = {
  games:{course:"ai",name:"Игры и приложения",film:"code"},
  sites:{course:"ai",name:"Сайты",film:"layout"},
  creative:{course:"ai",name:"Нейросети для творчества",film:"spectrum"},
  devices:{course:"electronics",name:"Arduino и устройства",film:"electronics"},
  plans:{course:"graphics",name:"Чертежи в Inkscape",film:"drafting"},
  vectors:{course:"graphics",name:"Векторная графика",film:"graphics"},
  solids:{course:"modeling",name:"Модели из простых тел",film:"drafting"},
  commands:{course:"robotics",name:"Движение и команды",film:"robotics"}
};
const lessonFilms = {
  "game-case":"drafting","signal-test":"electronics",portfolio:"layout","portfolio-page":"code",
  soundtrack:"spectrum","short-story":"text","storyboard":"film","short-film":"film",
  "color-game":"code","score-app":"score","vector-repeat":"graphics",pattern:"pattern","model-box":"drafting"
};
function moduleProjects(id) {
  const m=learningModules[id];
  return Object.values(projects).filter(p=>p.shelves[m.course]===m.name);
}
function moduleForMaterial(id,preferred) {
  const candidates=Object.keys(learningModules).filter(key=>moduleProjects(key).some(p=>p.items.includes(id)));
  return candidates.includes(preferred)?preferred:candidates[0];
}
function countNoun(n,one,few,many) {
  return n+" "+(n%100>=11 && n%100<=14?many:n%10===1?one:n%10>=2 && n%10<=4?few:many);
}
function filmCard({title,description,meta,action,href,fullHref,film,offset=0}) {
  const tag=fullHref?"article":"a";
  const actions=fullHref
    ? `<div class="card-reading-links"><a class="card-steps" href="${href}">Пройти по шагам</a><a class="card-full" href="${fullHref}">Читать полный урок</a></div>`
    : `<span class="film-action">${action}</span>`;
  return `<${tag} class="film-card film-${film}"${fullHref?"":` href="${href}"`}><div class="film-copy">
    ${meta ? `<span class="film-meta">${meta}</span>` : ""}<h2>${title}</h2><p>${description}</p>${actions}
    </div><div class="film-stage" aria-hidden="true"><canvas data-film="${film}" data-offset="${offset}"></canvas></div></${tag}>`;
}
function feedHeader(title,crumbs="") {
  return `${crumbs?'<nav class="learn-crumbs" aria-label="Путь">'+crumbs+'</nav>':""}<div class="feed-title"><h1>${title}</h1><button type="button" data-film-toggle>Пауза анимации</button></div>`;
}
const coursesAnchor=()=>`<a href="${route()}">Курсы</a>`;
const courseAnchor=id=>`<a href="${route("course",id)}">${directions[id].name}</a>`;
function courseHome() {
  const cards=Object.entries(directions).map(([id,d],i)=>filmCard({
    title:d.name,description:courseCopy[id],meta:countNoun(d.branches.length,"модуль","модуля","модулей"),
    action:"Открыть курс",href:route("course",id),film:id,offset:i*.8
  })).join("");
  const today=[["game-case","devices"],["portfolio","sites"]].map(([id,mod])=>
    `<a href="${route("read",id,"1",mod)}"><b>${catalog[id].grade} класс</b> · ${catalog[id].title}</a>`).join("");
  return `<section class="frame course-feed">${feedHeader("Курсы")}
    <nav class="class-shortcuts" aria-label="Уроки для классов">${today}</nav>
    <div class="film-list">${cards}</div>
    <nav class="more-formats"><a href="${route("browse","articles")}">Читать статьи</a><a href="${route("browse","practices")}">Выбрать практику</a></nav></section>`;
}
function coursePage(id) {
  const modules=Object.entries(learningModules).filter(([,m])=>m.course===id);
  const cards=modules.map(([key,m],i)=>{
    const contents=moduleProjects(key);
    return filmCard({title:m.name,description:contents.map(p=>p.name).join(" · "),action:"Открыть модуль",href:route("module",key),film:m.film,offset:i});
  }).join("");
  return `<section class="frame course-feed">${feedHeader(directions[id].name,coursesAnchor())}<div class="film-list">${cards}</div></section>`;
}
function modulePage(id) {
  const m=learningModules[id], groups=moduleProjects(id);
  let number=0;
  const content=groups.map(p=>{
    const items=p.items.map(item=>{
      const v=catalog[item];number++;
      const fullHref=lessonGuides[item]?route("full",item,"1",id):null;
      return filmCard({title:v.title,description:v.dek,meta:fullHref?v.time:`${v.type} · ${v.time}`,fullHref,action:v.type==="Урок"?"Начать урок":"Начать практику",
        href:route("read",item,"1",id),film:lessonFilms[item]||m.film,offset:number});
    }).join("");
    return `<section class="module-project"><h2>${p.name}</h2><div class="film-list">${items}</div>${p.related?`<details class="module-reading"><summary>Материалы в помощь</summary>${list(p.related)}</details>`:""}</section>`;
  }).join("");
  return `<div class="frame course-feed">${feedHeader(m.name,coursesAnchor()+" / "+courseAnchor(m.course))}${content}</div>`;
}
function learningContext(id,mod) {
  if(!mod)return materialContext(id);
  const m=learningModules[mod];
  return `<nav class="learn-crumbs" aria-label="Путь к уроку">${coursesAnchor()} / ${courseAnchor(m.course)} / <a href="${route("module",mod)}">${m.name}</a></nav>`;
}
