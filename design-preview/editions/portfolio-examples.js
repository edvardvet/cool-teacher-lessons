const portfolioProjects = [
  {title:"Бумажный город", detail:"Я вырезала дома из трёх листов цветной бумаги.", art:"city-cutout"},
  {title:"Ночное окно", detail:"Я нарисовала мост, который видно из окна автобуса.", art:"night-cutout"}
];

function projectArt(project) {
  return `<div class="paper-art ${project.art}" aria-hidden="true"><i></i><b></b><span></span></div>`;
}

function portfolioExample(index) {
  const titles = ["Обложка работы", "План страницы", "Запрос к нейросети", "Проверка сайта"];
  const [city,night] = portfolioProjects;
  const works = portfolioProjects.map(project=>`<div class="sample-project">${projectArt(project)}<strong>${project.title}</strong><p>${project.detail}</p></div>`).join("");
  const prompt = `Собери портфолио Вари. Я делаю аппликации и рисую город. Сверху поставь моё имя и кнопку «Мои работы». Ниже покажи «${city.title}» и «${night.title}» с подписями. Сделай светлый фон и крупные картинки. Кнопка должна вести к обеим работам.`;
  const examples = [
    `<div class="poster-proof">${projectArt(city)}<div><small>Варя / Аппликация</small><strong>${city.title}</strong></div></div>
     <p class="sample-note">«Сначала покажу саму работу. Если она зацепит, человек прочитает, как я её сделала».</p>`,
    `<div class="paper-outline"><div><b>Варя</b><span>Мои работы ↓</span></div><p>Я делаю аппликации и рисую город.</p>
       <div class="plan-projects">${works}</div></div>`,
    `<label for="sample-prompt">Замени имя, работы и оформление своими.</label>
     <textarea id="sample-prompt" rows="5" spellcheck="false">${prompt}</textarea>
     <div class="prompt-controls"><button type="button" data-copy-prompt>Скопировать запрос</button><span role="status"></span></div>`,
    `<div class="site-proof"><div class="proof-home">${projectArt(city)}<div><strong>Привет, я Варя!</strong><p>Я делаю аппликации и рисую город.</p></div></div>
       <div id="proof-projects" hidden><div class="plan-projects">${works}</div></div>
       <button type="button" data-proof-toggle aria-controls="proof-projects" aria-expanded="false">Мои работы</button></div>`
  ];
  return `<aside class="portfolio-example" aria-label="Пример к шагу ${index+1}"><div class="sample-label"><b>Пример Вари</b><span>${titles[index]}</span></div>${examples[index]}</aside>`;
}

async function copyLessonPrompt(button) {
  const field = button.parentElement.previousElementSibling;
  const status = button.parentNode.querySelector('[role="status"]');
  try {
    await navigator.clipboard.writeText(field.value);
    status.textContent = "Скопировано";
  } catch {
    field.focus();
    field.select();
    status.textContent = "Текст выделен. Нажми Ctrl+C.";
  }
}

function togglePortfolioWorks(button) {
  const projects = document.getElementById("proof-projects");
  const showProjects = projects.hidden;
  projects.hidden = !showProjects;
  button.closest(".site-proof").querySelector(".proof-home").hidden = showProjects;
  button.setAttribute("aria-expanded",String(showProjects));
  button.textContent = showProjects ? "К обложке" : "Мои работы";
}
