const sceneInfo = {
  ai:["Как сеть учится включать сигнал","1 — кнопка нажата, 0 — отпущена. Сигнал нужен, если нажата хотя бы одна. Обучи сеть на четырёх сочетаниях и проверь её ответ.","Обучить сеть"],
  electronics:["Что замыкает кнопка","Пока в цепи разрыв, светодиод погашен. Нажми кнопку и проследи путь тока.","Замкнуть цепь"],
  graphics:["Одна кривая, две ручки","Концы линии закреплены. Двигай направляющие и наблюдай, как меняется изгиб контура.","Изогнуть контур"],
  modeling:["Как устроена коробка","Разверни модель: четыре стенки встают на дно, а сверху опускается крышка.","Собрать модель"]
};
const sceneStates = new WeakMap();
const sigmoid = x=>1/(1+Math.exp(-x));
const samples = [[0,0],[0,1],[1,0],[1,1]];
function newNetwork() {
  return {hidden:[[.3,-.4,.1],[-.2,.6,-.1],[.5,.2,0]],out:[.1,-.2,.15,-.8],epochs:0};
}
function predict(net,inputs) {
  const hidden=net.hidden.map(([a,b,c])=>sigmoid(a*inputs[0]+b*inputs[1]+c));
  const value=sigmoid(hidden.reduce((sum,h,j)=>sum+h*net.out[j],net.out[3]));
  return {hidden,value};
}
function trainEpoch(net) {
  for(const input of samples) {
    const {hidden,value}=predict(net,input);
    const delta=Number(input.some(Boolean))-value;
    hidden.forEach((h,j)=>{
      const adjustment=.35*delta*net.out[j]*h*(1-h);
      net.hidden[j][0]+=adjustment*input[0];
      net.hidden[j][1]+=adjustment*input[1];
      net.hidden[j][2]+=adjustment;
      net.out[j]+=.35*delta*h;
    });
    net.out[3]+=.35*delta;
  }
  net.epochs++;
}
function networkDrawing(net,input,progress) {
  const columns=[[[65,62],[65,136]],[[235,35],[235,98],[235,160]],[[405,98]]];
  const {hidden,value}=predict(net,input);
  const activations=[input,hidden,[value]];
  let drawing="";
  columns.slice(0,-1).forEach((nodes,layer)=>nodes.forEach(([x,y],i)=>columns[layer+1].forEach(([tx,ty],j)=>{
    const weight=layer===0?net.hidden[j][i]:net.out[i];
    drawing+=`<path d="M ${x} ${y} L ${tx} ${ty}" stroke="${weight<0?"#bd9ffc":"#87c2ff"}" stroke-width="${1+Math.min(4,Math.abs(weight))}" opacity=".68"/>`;
    if(progress>0 && progress<1) {
      const t=(progress*6)%2-layer;
      if(t>=0 && t<=1) drawing+=`<circle cx="${x+(tx-x)*t}" cy="${y+(ty-y)*t}" r="4" fill="#ffca80"/>`;
    }
  })));
  columns.forEach((nodes,l)=>nodes.forEach(([x,y],i)=>{
    const a=activations[l][i];
    drawing+=`<circle cx="${x}" cy="${y}" r="${l===2?25:16}" fill="#172452" stroke="#b8ceff" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${3+8*a}" fill="#ff8657"/>`;
  }));
  return drawing+`<g fill="white" text-anchor="middle" font-size="15"><text x="65" y="200">Кнопки</text><text x="235" y="200">Скрытый слой</text><text x="405" y="200">Сигнал</text></g>`;
}
function circuitDrawing(t) {
  const closed=t>=.35;
  const tilt=24*(1-Math.min(1,t/.35));
  return `<g fill="none" stroke="#d2e2ff" stroke-width="4"><path d="M85 120 V65 H180 M239 65 H365 V151 H85 V136"/><path d="M180 65 L239 ${65-tilt}" stroke="#ff9f61"/><path d="M65 121 H105 M73 134 H97"/><path d="M280 65 l5 -7 6 14 6 -14 6 14 5 -7"/></g><circle cx="365" cy="100" r="${closed?20:14}" fill="${closed?"#ffd273":"#8994b4"}"/>${closed && t<1?`<path d="M85 65 H365 V151 H85 Z" fill="none" stroke="#ffd273" stroke-width="3" stroke-dasharray="5 23" stroke-dashoffset="${-t*240}"/>`:""}<g fill="white" font-size="15"><text x="55" y="178">Батарея</text><text x="177" y="107">Кнопка</text><text x="330" y="178">Светодиод</text></g>`;
}
function curveDrawing(t) {
  const x=145+50*t,y=98-82*t,u=318-36*t,v=104+75*t;
  return `<path d="M55 153 L${x} ${y} M407 56 L${u} ${v}" fill="none" stroke="#afc7ff" stroke-width="2" stroke-dasharray="5 4"/><path d="M55 153 C${x} ${y} ${u} ${v} 407 56" fill="none" stroke="#ff9867" stroke-width="7"/><g fill="#fff4e2"><rect x="49" y="147" width="12" height="12"/><rect x="401" y="50" width="12" height="12"/><circle cx="${x}" cy="${y}" r="7"/><circle cx="${u}" cy="${v}" r="7"/></g>`;
}
function boxDrawing(t) {
  const angle=.55+t*.8, s=Math.sin(angle),c=Math.cos(angle);
  const project=([x,y,z])=>[235+2*(x*c-z*s),137+(.72*(x*s+z*c))-y];
  const depth=([x,y,z])=>x*s+z*c+y*.4;
  const faces=[];
  function part(x,y,z,w,h,d,colors) {
    const pts=[[x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d]];
    pts.push(...pts.map(([a,b,e])=>[a,b+h,e]));
    [[4,5,6,7],[1,2,6,5],[2,3,7,6]].forEach((indices,i)=>{
      const verts=indices.map(n=>pts[n]);
      faces.push({depth:verts.reduce((a,p)=>a+depth(p),0)/4,svg:`<polygon points="${verts.map(p=>project(p).join(",")).join(" ")}" fill="${colors[i]}" stroke="#182753" stroke-width="1.5"/>`});
    });
  }
  const gap=1-t, wall=["#ffd8a4","#eb8756","#e66945"];
  part(-40,0,-28,80,5,56,wall);
  part(-40,5+gap*20,-28-gap*10,80,22,4,wall);
  part(-40-gap*12,5+gap*20,-24,4,22,48,wall);
  part(36+gap*12,5+gap*20,-24,4,22,48,wall);
  part(-40,5+gap*20,24+gap*10,80,22,4,wall);
  part(-40,27+gap*64,-28,80,5,56,["#b9d4ff","#749dec","#557fd3"]);
  return faces.sort((a,b)=>a.depth-b.depth).map(f=>f.svg).join("");
}
function workshopScene(key) {
  if(key==="robotics") return `<section class="catalog-robot"><h3>Как робот обходит стену</h3><p>Проследи путь от А1 до Д4. Каждый ход сдвигает робота ровно на одну клетку.</p>${robotDemo()}</section>`;
  const [title,desc,button]=sceneInfo[key];
  return `<section class="topic-scene" data-scene="${key}"><div class="scene-text"><h3>${title}</h3><p>${desc}</p></div>
    <svg viewBox="0 0 470 215" aria-hidden="true"></svg>
    <div class="scene-tools"><button type="button" data-play-scene>${button}</button>${key==="ai"?'<label>Кнопки <select aria-label="Состояние двух кнопок"><option>0 и 0</option><option>0 и 1</option><option selected>1 и 0</option><option>1 и 1</option></select></label>':""}</div><p class="scene-status" role="status"></p></section>`;
}
function drawScene(el,t) {
  const key=el.dataset.scene, state=sceneStates.get(el);
  const svg=el.querySelector("svg"), status=el.querySelector(".scene-status");
  if(key==="ai") {
    const input=samples[el.querySelector("select").selectedIndex];
    svg.innerHTML=networkDrawing(state.net,input,t);
    const score=Math.round(predict(state.net,input).value*100);
    const text=`Проходов обучения: ${state.net.epochs}. Вероятность сигнала: ${score}%.`;
    if(status.textContent!==text) status.textContent=text;
  } else {
    svg.innerHTML=({graphics:curveDrawing,electronics:circuitDrawing,modeling:boxDrawing})[key](t);
    if(t===0 || t===1) status.textContent=({graphics:["Исходный контур","Точки на месте, изгиб изменился"],electronics:["Цепь разомкнута","Цепь замкнута, светодиод горит"],modeling:["Детали разнесены","Коробка собрана"]})[key][t];
  }
}
function setupScenes(root) {
  root.querySelectorAll("[data-scene]").forEach(el=>{
    const state={net:newNetwork(),t:0};
    sceneStates.set(el,state);
    drawScene(el,0);
    el.querySelector("select")?.addEventListener("change",()=>drawScene(el,state.t));
    const button=el.querySelector("button");
    button.addEventListener("click",()=>{
      if(state.running) return;
      state.running=true;
      el.querySelector(".scene-status").setAttribute("aria-busy","true");
      state.net=newNetwork();
      const start=performance.now();
      const frame=now=>{
        if(!el.isConnected) return;
        const t=matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : Math.min(1,(now-start)/2200);
        if(el.dataset.scene==="ai") while(state.net.epochs<Math.floor(t*320)) trainEpoch(state.net);
        state.t=t;
        drawScene(el,t);
        if(t<1) requestAnimationFrame(frame);
        else {state.running=false;button.textContent="Повторить";el.querySelector(".scene-status").removeAttribute("aria-busy");}
      };
      frame(start);
    });
  });
}
