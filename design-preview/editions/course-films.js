// Procedural title sequences. All coordinates below use the same 500 × 200 camera.
const courseFilms = (() => {
  const tau = Math.PI * 2;
  function stroke(g,points,color,width=1) {
    g.beginPath();
    points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.strokeStyle=color; g.lineWidth=width; g.stroke();
  }
  function polygon(g,points,fill) {
    g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
    g.fillStyle=fill;g.fill();
  }
  function dot(g,x,y,r,color) {
    g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=color;g.fill();
  }
  function network(g,t) {
    const counts=[4,6,7,6,4];
    const travel=(t*.46+.65)%(counts.length-1);
    const planes=counts.map((count,layer)=>{
      const x=35+107*layer, tilt=.54+.09*Math.sin(t*.19+layer*.27);
      const unit=11.3, points=[];
      for(let row=0;row<count;row++)for(let col=0;col<count;col++){
        const u=(col-(count-1)/2)*unit,v=(row-(count-1)/2)*unit;
        points.push([x+u*tilt,101+v*1.55-u*.48]);
      }
      return points;
    });
    for(let layer=0;layer<planes.length;layer++){
      const nodes=planes[layer],n=counts[layer];
      if(layer+1<planes.length) {
        const next=planes[layer+1],pulse=travel-layer;
        nodes.forEach(([ax,ay],i)=>{
          for(let branch=0;branch<2;branch++){
            const j=(Math.floor(i*next.length/nodes.length)+branch*(counts[layer+1]+1))%next.length;
            const [bx,by]=next[j],mid=(ax+bx)*.5;
            g.beginPath();g.moveTo(ax,ay);g.bezierCurveTo(mid,ay,mid,by,bx,by);
            g.lineWidth=.62;g.strokeStyle=branch?"rgba(134,158,240,.2)":"rgba(120,193,255,.47)";g.stroke();
            if(pulse>=0 && pulse<=1 && branch===0 && i%2===0){
              const s=1-pulse,k=pulse;
              dot(g,s*s*s*ax+3*s*k*mid+k*k*k*bx,(s*s*s+3*s*s*k)*ay+(3*s*k*k+k*k*k)*by,1.5,"#ffd6a4");
            }
          }
        });
      }
      const perimeter=[nodes[0],nodes[n-1],nodes[n*n-1],nodes[n*(n-1)],nodes[0]];
      polygon(g,perimeter,"rgba(56,99,170,.16)");stroke(g,perimeter,"rgba(150,193,252,.53)",.8);
      const glow=Math.max(0,1-Math.abs(travel-layer)*2);
      for(const [x,y] of nodes)dot(g,x,y,1.1+glow*.8,glow>.55?"#ffd2a6":"#afd8ff");
    }
  }
  function oscilloscope(g,t) {
    const left=65,top=32,w=312,h=130,right=left+w;
    const low=top+h-18, high=top+22, period=78;
    const voltage=tick=>((tick%period)+period)%period<period*.40 ? high : low;
    g.save();
    g.fillStyle="#929487";g.fillRect(53,20,394,161);
    g.fillStyle="#3f4540";g.fillRect(55,22,390,157);
    g.fillStyle="#111c18";g.fillRect(left-3,top-3,w+6,h+6);
    g.fillStyle="#17271f";g.fillRect(left,top,w,h);
    for(let i=0;i<=8;i++)stroke(g,[[left+i*w/8,top],[left+i*w/8,top+h]],"#36513d",.65);
    for(let j=0;j<=5;j++)stroke(g,[[left,top+j*h/5],[right,top+j*h/5]],"#36513d",.65);
    const sweep=(t/2.8+.30)%1,beam=left+sweep*w;
    // A triggered sweep refreshes the same pulse. The trace persists between passes.
    const line=[[left,high]];
    for(let x=0;x<w;x+=period) {
      line.push([left+x+period*.40,high],[left+x+period*.40,low],[left+x+period,low]);
      if(x+period<w)line.push([left+x+period,high]);
    }
    stroke(g,line,"#658d65",1.35);
    g.save();g.beginPath();g.rect(left,top,beam-left,h);g.clip();
    const phosphor=g.createLinearGradient(left,0,Math.max(left+.01,beam),0);
    phosphor.addColorStop(0,"#9db779");phosphor.addColorStop(.86,"#cce69c");phosphor.addColorStop(1,"#edffc8");
    g.shadowColor="#9ecf78";g.shadowBlur=4;stroke(g,line,phosphor,1.85);g.restore();
    dot(g,beam,voltage(beam-left),2.3,"#f2ffbf");
    g.font="9px Consolas,monospace";g.fillStyle="#cedac6";g.fillText("5 V",left+4,high-5);g.fillText("0 V",left+4,low-5);
    g.fillStyle="#d4d4be";g.fillText("1 ms/div",left+3,175);
    g.fillText("CH 1",394,47);
    for(const y of [69,111]){
      const dial=g.createLinearGradient(397,y-12,416,y+13);
      dial.addColorStop(0,"#b7bbad");dial.addColorStop(.48,"#73786e");dial.addColorStop(1,"#41443e");
      dot(g,407,y+1,13,"#252924");dot(g,407,y,10.5,dial);
      stroke(g,[[407,y],[411,y-8]],"#e5e2d4",1.6);
    }
    dot(g,407,147,7,"#c4b897");dot(g,407,147,4,"#222621");g.restore();
  }
  function vector(g,t) {
    for(let i=42;i>=0;i--){
      const phase=t*.23+i*.032, r=1-i*.012;
      const pts=[];
      for(let k=0;k<=160;k++){
        const a=k/160*tau;
        const wave=1+.23*Math.sin(3*a+phase)+.09*Math.cos(5*a-phase);
        pts.push([244+141*r*wave*Math.cos(a)+i*.52,99+70*r*wave*Math.sin(a)-i*.28]);
      }
      stroke(g,pts,i%7===0?"#f4d4af":`hsla(${19+i*.6},85%,${72-i*.7}%,.85)`,i%7===0?1.4:.82);
    }
  }
  function turbine(g,t) {
    // Ruled blade surfaces, depth sorted around an orthographic spindle.
    const faces=[],angle=t*.24+.54;
    const project=(r,a,h)=>[250+Math.cos(a)*r*1.2,108+Math.sin(a)*r*.49-h];
    for(let blade=0;blade<32;blade++){
      const a=angle+blade*tau/32;
      for(let j=0;j<12;j++) {
        const u=j/12,v=(j+1)/12;
        const vertex=(f,edge)=>project(34+f*94,a+f*.59+edge*(.09+.012*f),13*Math.sin(f*2.9)+9*edge);
        const shine=Math.pow(Math.max(0,Math.cos(a+u*2-.7)),4);
        const shade=66+101*shine+22*Math.sin(u*Math.PI);
        faces.push({z:Math.sin(a+u*.59)*(34+u*94),pts:[vertex(u,0),vertex(v,0),vertex(v,1),vertex(u,1)],shade});
      }
    }
    faces.sort((a,b)=>a.z-b.z);
    for(const f of faces) {
      polygon(g,f.pts,`rgb(${f.shade*.91},${f.shade+9},${f.shade+23})`);
      stroke(g,[f.pts[3],f.pts[2]],"rgba(206,225,240,.46)",.8);
    }
    for(let i=0;i<16;i++){g.beginPath();g.ellipse(250,108-i,40-i*.13,19-i*.07,0,0,tau);g.fillStyle=i===15?"#a9b4c3":`rgb(${61+i*3},${66+i*3},${73+i*3})`;g.fill();}
    g.beginPath();g.ellipse(250,93,16,7,0,0,tau);g.fillStyle="#27323c";g.fill();
  }
  // The part rests in a fixture until the jaws meet it. Alternating the stations
  // makes the return trip a real transfer as well, with no reset between cycles.
  function transferPose(t) {
    const duration=5.6, leg=Math.floor(t/duration), phase=t/duration-leg;
    const ramp=(start,end)=>{
      const u=Math.min(1,Math.max(0,(phase-start)/(end-start)));
      return u*u*(3-2*u);
    };
    const left=2.82,right=.32, reverse=leg%2===1;
    const turn=ramp(.38,.69), across=reverse?1-turn:turn;
    const yaw=left+(right-left)*across;
    const reach=131-32*Math.sin(Math.PI*turn);
    const clearance=42*(1-ramp(.035,.18)+ramp(.235,.36)-ramp(.695,.82)+ramp(.89,.985));
    const jaws=7*(1-ramp(.18,.235)+ramp(.82,.89));
    const x=reach*Math.cos(yaw), y=reach*Math.sin(yaw), z=16+clearance;
    const held=phase>=.235 && phase<.82;
    const station=phase<.235 ? (reverse?right:left) : (reverse?left:right);
    const part=held?[x,y,z]:[131*Math.cos(station),131*Math.sin(station),16];
    return {yaw,reach,x,y,z,jaws,part,roll:-.36+.72*across};
  }

  function robot(g,t) {
    const pose=transferPose(t), {yaw,reach,x,y,z,jaws,part,roll}=pose;
    const project=([a,b,h])=>[250+a*1.16,144+b*.40-h*.92];
    const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const diff=(a,b)=>a.map((v,i)=>v-b[i]);
    const unit=v=>{const len=Math.hypot(...v);return v.map(n=>n/len);};
    const offset=(v,dir,d)=>v.map((n,i)=>n+dir[i]*d);
    const faces=[];
    const metal=[174,186,185], graphite=[72,84,89], ivory=[210,208,191], orange=[231,104,42];
    function face(points,color) {
      const normal=unit(cross(diff(points[1],points[0]),diff(points[2],points[0])));
      if(normal[1]*.92+normal[2]*.40<.001)return;
      const light=.46+.54*Math.max(0,-normal[0]*.34+normal[1]*.36+normal[2]*.86);
      const spec=38*Math.pow(Math.max(0,-normal[0]*.22+normal[1]*.65+normal[2]*.72),12);
      const fill="rgb("+color.map(v=>Math.min(255,Math.round(v*light+spec))).join(",")+")";
      const depth=points.reduce((s,p)=>s+p[1]*.92+p[2]*.40,0)/points.length;
      faces.push({depth,points:points.map(project),fill});
    }
    function cylinder(a,b,r1,r2,color,sides=18) {
      const axis=unit(diff(b,a)),u=unit(cross(Math.abs(axis[2])>.9?[0,1,0]:[0,0,1],axis)),v=cross(axis,u);
      const ring=(p,r)=>Array.from({length:sides},(_,i)=>{
        const angle=tau*i/sides;
        return p.map((n,k)=>n+r*(u[k]*Math.cos(angle)+v[k]*Math.sin(angle)));
      });
      const lower=ring(a,r1),upper=ring(b,r2);
      for(let i=0;i<sides;i++){const j=(i+1)%sides;face([lower[i],lower[j],upper[j],upper[i]],color);}
      face(upper,color);face(lower.reverse(),color);
    }
    function block(center,w,d,h,angle,color) {
      const [cx,cy,cz]=center,c=Math.cos(angle),s=Math.sin(angle);
      const ring=level=>[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[cx+(a*c-b*s)/2,cy+(a*s+b*c)/2,cz+level*h/2]);
      const bot=ring(-1),top=ring(1);
      face(top,color);
      for(let i=0;i<4;i++){const j=(i+1)%4;face([bot[i],bot[j],top[j],top[i]],color);}
      face(bot.reverse(),color);
    }
    const axis=[-Math.sin(yaw),Math.cos(yaw),0];
    const radial=(r,h)=>[r*Math.cos(yaw),r*Math.sin(yaw),h];
    const shoulder=radial(0,40),wrist=radial(reach,z+28);
    // Solve the shoulder/elbow in their rotating vertical plane. Both links
    // retain their lengths while the tool stays upright through the transfer.
    const dz=wrist[2]-shoulder[2], dist=Math.hypot(reach,dz), upper=76, fore=79;
    const along=(upper*upper-fore*fore+dist*dist)/(2*dist);
    const rise=Math.sqrt(Math.max(0,upper*upper-along*along));
    const elbow=radial((along*reach-rise*dz)/dist,40+(along*dz+rise*reach)/dist);
    function bearing(p,r,width) {
      cylinder(offset(p,axis,-width/2),offset(p,axis,width/2),r,r,graphite);
      for(const side of [-1,1]){
        const a=offset(p,axis,side*width/2),b=offset(a,axis,side*2);
        cylinder(a,b,r*.81,r*.78,metal);cylinder(b,offset(b,axis,side),r*.32,r*.32,graphite,10);
      }
    }
    for(const angle of [2.82,.32]){
      const px=131*Math.cos(angle),py=131*Math.sin(angle);
      block([px,py,3],46,43,6,0,[90,106,106]);
      block([px,py,6.5],34,30,1,0,[47,60,61]);
      for(const dx of [-18,18])for(const dy of [-16,16])
        cylinder([px+dx,py+dy,6],[px+dx,py+dy,7],1.4,1.4,ivory,8);
    }
    g.save();
    g.save();g.translate(251,147);g.scale(1,.22);
    const shadow=g.createRadialGradient(0,0,6,0,0,138);
    shadow.addColorStop(0,"rgba(4,14,17,.65)");shadow.addColorStop(1,"rgba(4,14,17,0)");
    g.fillStyle=shadow;g.fillRect(-138,-138,276,276);g.restore();
    cylinder([0,0,0],[0,0,6],32,32,graphite,28);
    cylinder([0,0,6],[0,0,17],29,25,metal,28);
    cylinder([0,0,17],[0,0,22],24,24,graphite,28);
    block(radial(0,30),37,31,19,yaw,ivory);
    cylinder(shoulder,elbow,13,10,ivory);
    cylinder(elbow,wrist,10,7,metal);
    cylinder(offset(shoulder,axis,13),offset(elbow,axis,11),3.2,2.6,graphite,10);
    cylinder(offset(elbow,axis,9),offset(wrist,axis,8),2.7,2,graphite,10);
    bearing(shoulder,15,32);bearing(elbow,12,24);bearing(wrist,8,17);
    cylinder([x,y,z+13],wrist,7,7,graphite);block([x,y,z+12],38,12,8,roll,metal);
    const gripAxis=[Math.cos(roll),Math.sin(roll),0];
    for(const side of [-1,1]){
      const finger=offset([x,y,z+3],gripAxis,side*(15+jaws));
      block(finger,4,10,15,roll,graphite);
      block(offset(finger,gripAxis,-side*2),1.2,8,9,roll,[215,185,131]);
    }
    // Machined orange blank with a real bore; the axial stripe shows wrist rotation.
    const [px,py,pz]=part;
    const ring=(r,h)=>Array.from({length:16},(_,i)=>[px+r*Math.cos(roll+i*tau/16),py+r*Math.sin(roll+i*tau/16),pz+h]);
    const bottom=ring(13,-9),rim=ring(13,6),top=ring(11.7,8),hole=ring(5,8),inside=ring(5,-9);
    for(let i=0;i<16;i++){
      const j=(i+1)%16;
      face([bottom[i],bottom[j],rim[j],rim[i]],i===3?[255,183,100]:orange);
      face([rim[i],rim[j],top[j],top[i]],orange);face([top[i],top[j],hole[j],hole[i]],orange);
      face([hole[i],hole[j],inside[j],inside[i]],[134,68,41]);
    }
    faces.sort((a,b)=>a.depth-b.depth);
    // Cover antialiasing seams between adjacent metal facets.
    g.lineWidth=.6;g.lineJoin="round";
    for(const f of faces){polygon(g,f.points,f.fill);g.strokeStyle=f.fill;g.stroke();}
    g.restore();
  }
  function code(g,t) {
    const lines=["let score = 0;","function onAnswer(event) {","  const color = event.currentTarget.value;","  if (color === target) score += 1;","  output.textContent = score;","}","button.addEventListener('click', onAnswer);"];
    g.save();g.transform(1,-.035,.08,1,54,31);g.font="14px Consolas,monospace";
    const row=Math.floor(t*.8)%lines.length;g.fillStyle="#334054";g.fillRect(0,row*20-13,394,18);
    lines.forEach((line,i)=>{g.fillStyle="#73859b";g.fillText(String(i+1).padStart(2,"0"),4,i*20);g.fillStyle=i===row?"#ffd2a2":"#bfcee1";g.fillText(line,33,i*20);});g.restore();
  }
  function spectrum(g,t) {
    for(let i=0;i<100;i++){
      const h=3+Math.abs(Math.sin(i*.08+t*.5)*Math.cos(i*.16-t*.37))*(68+16*Math.sin(i*.23));
      stroke(g,[[51+i*4,100-h],[51+i*4,100+h]],`hsl(${18+i*.36},80%,${54+i*.16}%)`,2);
    }
  }
  function drafting(g,t) {
    const lift=10+10*Math.sin(t*.45), proj=(x,y,z)=>[248+x-y*.56,104+x*.10+y*.54-z];
    for(const z of [0,12+lift,30+lift*1.6]){
      const color=z===0?"#536d87":z<30?"#e89768":"#d4dce2";
      const outline=[[-95,-51],[95,-51],[95,51],[-95,51],[-95,-51]].map(([x,y])=>proj(x,y,z));stroke(g,outline,color,1.7);
      for(const [x,y,r] of [[-74,-33,3],[74,-33,3],[-74,33,3],[74,33,3],[27,0,20],[-43,0,7]]){
        const ring=Array.from({length:33},(_,i)=>proj(x+r*Math.cos(i*tau/32),y+r*Math.sin(i*tau/32),z));stroke(g,ring,color,1);
      }
    }
    g.setLineDash([3,4]);for(const x of [-95,95])for(const y of [-51,51])stroke(g,[proj(x,y,0),proj(x,y,48+lift)],"#88969c",.8);
    g.setLineDash([]);
  }
  function layout(g,t) {
    const phase=(1+Math.cos(t*.55))/2;
    const w=160+214*phase,x=(500-w)/2,y=16,h=167;
    g.fillStyle="#e8e5dc";g.fillRect(x,y,w,h);
    g.fillStyle="#b7bac1";g.fillRect(x,y,w,12);
    for(let i=0;i<3;i++)dot(g,x+9+i*7,y+6,1.8,"#52585f");
    const left=x+12,right=x+w-12,top=y+27;
    g.fillStyle="#172b66";g.font="bold 19px Georgia";g.fillText("Portfolio",left,top+15);
    stroke(g,[[left,top+24],[right,top+24]],"#858eaa");
    const column=(w-30)/2;
    const rect=(px,py,ww,hh,fill)=>{g.fillStyle=fill;g.fillRect(px,py,ww,hh);};
    const stacked=Math.max(0,Math.min(1,(236-w)/28));
    const blockWidth=column+stacked*(w-24-column);
    for(let i=0;i<2;i++){
      const bx=left+i*(column+6)*(1-stacked),by=top+30+i*45*stacked;
      rect(bx,by,blockWidth,59-27*stacked,i?"#b0afc9":"#d37446");
      stroke(g,[[bx+3,by+53-27*stacked],[bx+blockWidth*.34,by+14],[bx+blockWidth*.61,by+29],[bx+blockWidth-4,by+7]],i?"#534c76":"#ffe4be",2);
      rect(bx,by+64-27*stacked,blockWidth*.61,3,"#333740");
    }
    stroke(g,[[x-10,13],[x-10,186]],"#edb786",1);stroke(g,[[x+w+10,13],[x+w+10,186]],"#edb786",1);
  }
  function typography(g,t) {
    g.fillStyle="#cbc4b6";g.font="italic 24px Georgia";
    const words=["В дверь постучали.","На пороге лежал ключ.","Но дверь уже была открыта."];
    const chars=Math.floor(t*10)%100;
    words.forEach((line,i)=>{g.fillText(line.slice(0,Math.max(0,chars-i*23)),57,62+i*42);stroke(g,[[56,70+i*42],[454,70+i*42]],"#68584b",.65);});
  }
  function filmstrip(g,t) {
    const left=36,w=429,play=left+(t*.064%1)*w;
    for(let i=0;i<=48;i++){const x=left+i*w/48;stroke(g,[[x,42],[x,i%8?47:54]],"#9aa8ad",1);}
    for(const [x,len,color] of [[36,105,"#506b87"],[144,171,"#345b83"],[318,147,"#65798c"]]){
      g.fillStyle=color;g.fillRect(x,63,len,44);
      for(let j=4;j<len;j+=9){g.fillStyle="rgba(255,255,255,.21)";g.fillRect(x+j,70+(j%13),2,20-j%8);}
    }
    g.fillStyle="#1e514c";g.fillRect(left,114,w,36);
    for(let i=0;i<200;i++){const x=left+i*w/200,h=2+12*Math.abs(Math.sin(i*.21)*Math.cos(i*.095));stroke(g,[[x,132-h],[x,132+h]],"#9acabc",1);}
    stroke(g,[[play,37],[play,156]],"#ffbd88",2);polygon(g,[[play-5,34],[play+5,34],[play,42]],"#ffbd88");
  }
  function score(g,t) {
    const a=Math.floor(t*.7)%10,b=Math.floor(t*.44)%10;
    g.textAlign="center";g.fillStyle="#d1d9e1";g.font="75px Consolas,monospace";g.fillText(a+" : "+b,250,124);
    stroke(g,[[121,149],[379,149]],"#8ba9c5",1);g.textAlign="start";
  }
  function pattern(g,t) {
    for(let x=0;x<14;x++)for(let y=0;y<6;y++){
      g.save();g.translate(20+x*36,12+y*36);g.rotate((x+y)%2*Math.PI/2+.28*Math.sin(t*.48));
      g.beginPath();g.moveTo(-13,13);g.quadraticCurveTo(-14,-12,13,-13);g.quadraticCurveTo(14,12,-13,13);
      g.strokeStyle=(x+y)%3?"#d0a181":"#fae5c5";g.stroke();g.restore();
    }
  }
  const painters={ai:network,electronics:oscilloscope,graphics:vector,modeling:turbine,robotics:robot,code,spectrum,drafting,layout,text:typography,film:filmstrip,score,pattern};
  let stop=()=>{},paused=false;
  return {
    mount(root) {
      stop();
      const cards=Array.from(root.querySelectorAll("canvas[data-film]"));
      if(!cards.length) return;
      const motion=matchMedia("(prefers-reduced-motion: reduce)");
      const visible=new Set(),sizes=new Map();let frame=0,elapsed=0,last=0;
      function paint(canvas) {
        const size=sizes.get(canvas);if(!size) return;
        const [width,height,ratio]=size, g=canvas.getContext("2d");if(!g)return;
        g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,width,height);
        const scale=Math.min(width/435,height/183);
        g.translate(width/2-250*scale,height/2-100*scale);g.scale(scale,scale);
        (painters[canvas.dataset.film]||painters.code)(g,elapsed+Number(canvas.dataset.offset));
      }
      function tick(now) {
        frame=0;if(now-last>=42){elapsed+=Math.min(now-last,100)/1000;last=now;visible.forEach(paint);}
        frame=requestAnimationFrame(tick);
      }
      function sync() {
        cancelAnimationFrame(frame);frame=0;last=performance.now();
        if(visible.size&&!document.hidden&&!motion.matches&&!paused) frame=requestAnimationFrame(tick);
        const control=root.querySelector("[data-film-toggle]");
        if(control){control.hidden=motion.matches;control.textContent=paused?"Включить движение":"Пауза анимации";control.setAttribute("aria-pressed",String(paused));}
      }
      const io=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);}sync();});
      const ro=new ResizeObserver(entries=>{for(const e of entries){
        const {width,height}=e.contentRect, ratio=Math.min(devicePixelRatio||1,1.5);
        e.target.width=Math.max(1,Math.round(width*ratio));e.target.height=Math.max(1,Math.round(height*ratio));
        sizes.set(e.target,[width,height,ratio]);paint(e.target);
      }});
      cards.forEach(c=>{io.observe(c);ro.observe(c);});
      const toggle=root.querySelector("[data-film-toggle]");
      if(toggle)toggle.onclick=()=>{paused=!paused;sync();};
      motion.addEventListener("change",sync);document.addEventListener("visibilitychange",sync);sync();
      stop=()=>{cancelAnimationFrame(frame);io.disconnect();ro.disconnect();document.removeEventListener("visibilitychange",sync);motion.removeEventListener("change",sync);stop=()=>{};};
    }
  };
})();
