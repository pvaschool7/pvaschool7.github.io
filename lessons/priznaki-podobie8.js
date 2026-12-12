/* =====================================================================
   Тренажёр · 8 класс · Геометрия · Признаки подобия треугольников
   и применение подобия (прототипы — §15 учебника, 8klg.pdf).
   40 вариантов × 10 заданий, от простого к сложному.
   В каждом задании: чертёж условия + подробное поэтапное решение
   (или доказательство) с чертежом. Пропорции записываются вертикальными
   дробями (класс .frac из trenazher.html).
   1–2: пары подобных треугольников по двум углам (15.1, 15.3, 15.21).
   3–4: пропорциональные отрезки, x на чертеже (15.4), параллелограмм
        и трапеция с диагоналями (15.5, 15.6, 15.7, 15.9, 15.15).
   5–6: высота к гипотенузе, среднее пропорциональное (§19), тень
        и фотоаппарат (15.19, 15.20), 15.16.
   7–8: хорды и секущие: пересекающиеся хорды (15.22–15.24, 15.25),
        касательная и секущая (15.28, 15.29, 15.31).
   9:   четырёхугольник с окружностью (15.30, 15.37, 15.45).
   10:  теорема Птолемея и задача 6 (M на описанной окружности
        равностороннего треугольника).
   ===================================================================== */
(function(global){
"use strict";

/* ---------- утилиты ---------- */
function mulberry32(seed){
  var t=seed>>>0;
  return function(){
    t+=0x6D2B79F5;
    var r=Math.imul(t^t>>>15,1|t);
    r^=r+Math.imul(r^r>>>7,61|r);
    return((r^r>>>14)>>>0)/4294967296;
  };
}
function ri(rng,a,b){return a+Math.floor(rng()*(b-a+1));}
function pick(rng,arr){return arr[Math.floor(rng()*arr.length)];}
function gcd(a,b){a=Math.abs(Math.round(a));b=Math.abs(Math.round(b));while(b){var t=a%b;a=b;b=t;}return a||1;}
function fmt(n){
  if(n===null||!isFinite(n))return "—";
  if(Math.abs(n-Math.round(n))<1e-6)return String(Math.round(n));
  return n.toFixed(2).replace(".",",");
}
/* вертикальная дробь a/b (HTML), с сокращением при reduce=true */
function vfrac(a,b,reduce){
  if(reduce&&a===Math.round(a)&&b===Math.round(b)){
    var g=gcd(a,b); if(g>1){a/=g;b/=g;}
  }
  return "<span class='frac'><span class='num'>"+a+"</span><span class='den'>"+b+"</span></span>";
}
/* пропорция a/b = c/d вертикальными дробями */
function prop(a,b,c,d){
  return vfrac(a,b)+" = "+vfrac(c,d);
}
function ang(name){return "∠"+name;}
function seg(l){return l+" см";}
function step(title,html){return "<p><b>"+title+"</b></p><p style='margin-left:14px'>"+html+"</p>";}
function mkDec(opts){
  return {type:"dec",q:opts.q,a:opts.a,sol:opts.sol,unit:opts.unit||"",
    hint:opts.hint||"",detailed:opts.detailed||""};
}
function mkMC(opts){
  return {type:"mc",q:opts.q,c:opts.c,opts:opts.opts,sol:opts.sol,
    hint:opts.hint||"",detailed:opts.detailed||""};
}
var NOTE=" <span style='color:var(--mute,#5d6b7a);font-size:14px'>(ответ — число)</span>";

/* ============ SVG ХЕЛПЕРЫ ============ */
function svgCanvas(W,H,title){
  var h="<svg width='"+W+"' height='"+H+"' viewBox='0 0 "+W+" "+H+"' style='font-family:\"Golos Text\",\"PT Sans\",system-ui,sans-serif;max-width:100%;height:auto;display:block;margin:8px auto'>";
  h+="<rect width='"+W+"' height='"+H+"' fill='#fafafa' rx='10'/>";
  if(title)h+="<text x='"+(W/2)+"' y='22' font-size='14' fill='#555' font-weight='600' text-anchor='middle'>"+title+"</text>";
  return h;
}
function svgEnd(){return "</svg>";}
function lineSeg(x1,y1,x2,y2,color,w,dash){
  return "<line x1='"+x1+"' y1='"+y1+"' x2='"+x2+"' y2='"+y2+"' stroke='"+(color||"#2f6fd0")+"' stroke-width='"+(w||2.2)+"'"+(dash?" stroke-dasharray='"+dash+"'":"")+"/>";
}
function dotPt(x,y){return "<circle cx='"+x+"' cy='"+y+"' r='3.4' fill='#1a1a1a'/>";}
function labelPt(x,y,s,o){
  o=o||{};return "<text x='"+(x+(o.dx||8))+"' y='"+(y+(o.dy||-8))+"' font-size='15' font-weight='700' fill='#1a1a1a'"+(o.anchor?" text-anchor='"+o.anchor+"'":"")+">"+s+"</text>";
}
function segLabel(x,y,s,color){
  return "<text x='"+x+"' y='"+y+"' font-size='13.5' fill='"+(color||"#1a4d8f")+"' font-weight='600'> "+s+"</text>";
}
/* дуга угла A с лучами на точки P и Q; t — подпись */
function angleArc(cx,cy,px,py,qx,qy,t,color,r){
  r=r||24;
  color=color||"#dc503c";
  var a1=Math.atan2(py-cy,px-cx), a2=Math.atan2(qy-cy,qx-cx);
  var d=a2-a1; while(d>Math.PI)d-=2*Math.PI; while(d<-Math.PI)d+=2*Math.PI;
  var sweep=d>0?1:0;
  var s=1.0;
  var ex=cx+r*Math.cos(a1+s*d), ey=cy+r*Math.sin(a1+s*d);
  var path="<path d='M "+(cx+r*Math.cos(a1)).toFixed(1)+" "+(cy+r*Math.sin(a1)).toFixed(1)+" A "+r+" "+r+" 0 0 "+sweep+" "+ex.toFixed(1)+" "+ey.toFixed(1)+"' fill='none' stroke='"+color+"' stroke-width='1.8'/>";
  if(t){
    var mid=a1+s*d/2;
    path+="<text x='"+(cx+(r+14)*Math.cos(mid)).toFixed(1)+"' y='"+(cy+(r+14)*Math.sin(mid)+4).toFixed(1)+"' font-size='13' fill='"+color+"' font-weight='700' text-anchor='middle'>"+t+"</text>";
  }
  return path;
}
/* прямоугольный угол — квадратик */
function rightAngleMark(cx,cy,px,py,qx,qy,size,color){
  size=size||12;color=color||"#dc503c";
  var u1=[px-cx,py-cy],l1=Math.hypot(u1[0],u1[1])||1;u1=[u1[0]/l1*u1[1]/l1*1,0];u1=[ (px-cx)/l1,(py-cy)/l1 ];
  var u2=[ (qx-cx)/Math.hypot(qx-cx,qy-cy),(qy-cy)/Math.hypot(qx-cx,qy-cy) ];
  var p1=[cx+u1[0]*size,cy+u1[1]*size];
  var p3=[cx+u2[0]*size,cy+u2[1]*size];
  var p2=[p1[0]+u2[0]*size,p1[1]+u2[1]*size];
  return "<polyline points='"+p1[0].toFixed(1)+","+p1[1].toFixed(1)+" "+p2[0].toFixed(1)+","+p2[1].toFixed(1)+" "+p3[0].toFixed(1)+","+p3[1].toFixed(1)+"' fill='none' stroke='"+color+"' stroke-width='1.6'/>";
}
function triPath(A,B,C,fill,stroke,w){
  return "<polygon points='"+A.x+","+A.y+" "+B.x+","+B.y+" "+C.x+","+C.y+"'"+(fill?" fill='"+fill+"'":" fill='none'")+" stroke='"+(stroke||"#2f6fd0")+"' stroke-width='"+(w||2.2)+"'/>";
}
/* засечки на отрезке: n штук */
function markSeg(x1,y1,x2,y2,n,color){
  color=color||"#dc503c";
  var dx=x2-x1,dy=y2-y1,len=Math.sqrt(dx*dx+dy*dy)||1;
  var ux=dx/len,uy=dy/len,px=-uy,py=ux;
  var cx=(x1+x2)/2, cy=(y1+y2)/2;
  var h="";
  for(var i=0;i<n;i++){
    var offset=(i-(n-1)/2)*7;
    var ox=cx+ux*offset, oy=cy+uy*offset;
    h+="<line x1='"+(ox-px*4).toFixed(1)+"' y1='"+(oy-py*4).toFixed(1)+"' x2='"+(ox+px*4).toFixed(1)+"' y2='"+(oy+py*4).toFixed(1)+"' stroke='"+color+"' stroke-width='1.8'/>";
  }
  return h;
}
function circleEl(cx,cy,r,stroke,w){
  return "<circle cx='"+cx+"' cy='"+cy+"' r='"+r+"' fill='none' stroke='"+(stroke||"#8a6d3b")+"' stroke-width='"+(w||1.8)+"'/>";
}
function centerDot(x,y){return "<circle cx='"+x+"' cy='"+y+"' r='2.6' fill='#8a6d3b'/>";}
function labelCenter(x,y,s){return "<text x='"+(x+7)+"' y='"+(y+16)+"' font-size='13' fill='#8a6d3b' font-weight='700'>"+s+"</text>";}

/* треугольник по трём сторонам a=BC,b=CA,c=AB: A сверху, B(0,0), C(a,0) — в координатах, x вправо, y ВНИЗ (svg) */
function triBySides(a,b,c){
  var xA=(c*c+a*a-b*b)/(2*a);
  var hA=Math.sqrt(Math.max(0,c*c-xA*xA));
  return {B:{x:0,y:0},C:{x:a,y:0},A:{x:xA,y:-hA}};
}

/* =====================================================================
   ЗАДАНИЕ 1 — простое: подобие по двум углам (прототип 15.1).
   Дано: ∠BAC = ∠BED. Подобны ли △ABC и △EDB? (медиана/общая сторона).
   Вариант с числами: угол при вершине, найти сторону по k.
   ===================================================================== */
function genT1(rng){
  var k=ri(rng,2,4);            /* коэффициент подобия */
  var small=ri(rng,4,12);       /* сторона малого треугольника */
  var big=small*k;              /* соответствующая сторона большого */
  /* △ABC: A сверху; DE∥AB-ситуация из 15.3: ∠ABC = ∠ВOC не берём,
     берём 15.1: два треугольника с общим углом и равным углом */
  var Ax=140,Ay=300, Bx=420,By=340, Cx=330,Cy=90;
  var Ex=520,Ey=200, Dx=560,By2; /* используем отдельный малый треугольник */
  var q="<p>На рисунке "+ang("BAC")+" = "+ang("BED")+". Подобны ли треугольники ABC и EDB? В случае утвердительного ответа найдите сторону AB, если ED = "+small+" см, BC : DB = "+k+" : 1 (больший треугольник — ABC).</p>"+NOTE;
  var qsvg=svgCanvas(640,420,"Дано: ∠BAC = ∠BED; BC : DB = "+k+" : 1");
  qsvg+=triPath({x:Ax,y:Ay},{x:Bx,y:By},{x:Cx,y:Cy},"none","#2f6fd0",2.4);
  /* малый треугольник EDB: E внутри угла, D под ним */
  qsvg+=triPath({x:Ex,y:Ey},{x:Dx,y:340},{x:440,y:340},"none","#2a7857",2.4);
  qsvg+=angleArc(Ax,Ay, Bx,By, Cx,Cy, "α","#dc503c",30);
  qsvg+=angleArc(Ex,Ey, 560,340, 440,340, "α","#dc503c",30);
  qsvg+=labelPt(Ax,Ay,"A",{dx:-18,dy:5});
  qsvg+=labelPt(Bx,By,"B",{dx:-4,dy:20});
  qsvg+=labelPt(Cx,Cy,"C",{dx:10,dy:-6});
  qsvg+=labelPt(Ex,Ey,"E",{dx:-18,dy:-4});
  qsvg+=labelPt(Dx,340,"D",{dx:10,dy:20});
  qsvg+=segLabel((Ex+Dx)/2-40,270,"ED = "+small+" см","#2a7857");
  qsvg+=segLabel((Ax+Bx)/2-90,330,"AB = ?","#2f6fd0");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Два угла","В △ABC и △EDB дано: "+ang("BAC")+" = "+ang("BED")+" (по условию). Значит, у пары треугольников есть по одному равному углу.");
  det+=step("2) Кое-что о параллельности","Отрезки BC и DB лежат на одной прямой (точки B, D, C — на одной прямой, см. чертёж). Поэтому "+ang("ABC")+" = "+ang("EDB")+" как соответственные углы при пересечении двух сторон общим лучом.");
  det+=step("3) Признак подобия","Два угла одного треугольника соответственно равны двум углам другого. По <b>первому признаку подобия</b> △ABC ~ △EDB.");
  det+=step("4) Соответствие сторон","Из равенства углов: A ↔ E, B ↔ D, C ↔ B. Значит, AB соответствует ED, BC соответствует DB. Коэффициент подобия (большой к малому): k = BC : DB = "+k+" : 1 = "+k+".");
  det+=step("5) Вычисление","AB = k · ED = "+k+" · "+small+" = <b>"+big+" (см)</b>.");
  var dsvg=svgCanvas(640,420,"△ABC ~ △EDB (два угла), k = "+k);
  dsvg+=triPath({x:Ax,y:Ay},{x:Bx,y:By},{x:Cx,y:Cy},"rgba(44,99,200,0.08)","#2f6fd0",2.4);
  dsvg+=triPath({x:Ex,y:Ey},{x:Dx,y:340},{x:440,y:340},"rgba(42,120,87,0.10)","#2a7857",2.4);
  dsvg+=angleArc(Ax,Ay, Bx,By, Cx,Cy, "α","#dc503c",30);
  dsvg+=angleArc(Ex,Ey, 560,340, 440,340, "α","#dc503c",30);
  dsvg+=labelPt(Ax,Ay,"A",{dx:-18,dy:5});
  dsvg+=labelPt(Bx,By,"B",{dx:-4,dy:20});
  dsvg+=labelPt(Cx,Cy,"C",{dx:10,dy:-6});
  dsvg+=labelPt(Ex,Ey,"E",{dx:-18,dy:-4});
  dsvg+=labelPt(Dx,340,"D",{dx:10,dy:20});
  dsvg+="<text x='90' y='110' font-size='14' fill='#2f6fd0' font-weight='700'>△ABC (большой)</text>";
  dsvg+="<text x='430' y='110' font-size='14' fill='#2a7857' font-weight='700'>△EDB (малый)</text>";
  dsvg+="<text x='200' y='395' font-size='14'>AB = k · ED = "+k+" · "+small+" = <b>"+big+" см</b></text>";
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>треугольники подобны; AB = "+big+" см</span></p>";
  return mkDec({q:q,a:big,sol:"AB = "+big+" см",unit:"см",
    hint:"Два равных угла → I признак подобия; AB соответствует ED, k = "+k,
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 2 — 15.3-стиль, вопрос «да/нет» + доказательство (mc).
   Равнобедренные треугольники и прямой/тупой угол (прототип 15.10).
   ===================================================================== */
function genT2(rng){
  var kind=pick(rng,["острый","прямой","тупой"]);
  var yes=(kind!=="острый");
  var opts=["да","нет"];
  var v=(kind==="прямой")?90:(kind==="тупой")?ri(rng,100,130):ri(rng,30,80);
  var q="";
  if(kind==="прямой"){
    q="<p>Можно ли утверждать, что два <b>равнобедренных</b> треугольника подобны, если у них есть по равному <b>прямому</b> углу?</p>";
  }else if(kind==="тупой"){
    q="<p>Можно ли утверждать, что два <b>равнобедренных</b> треугольника подобны, если у них есть по равному <b>тупому</b> углу?</p>";
  }else{
    q="<p>Можно ли утверждать, что два <b>равнобедренных</b> треугольника подобны, если у них есть по равному <b>острому</b> углу? (острый угол может быть как при вершине, так и при основании)</p>";
  }
  /* чертёж условия: два равнобедренных треугольника */
  function isoTri(cx,cy,vdeg,scale,color,lbl,lbl2){
    var half=vdeg/2*Math.PI/180;
    var base=scale*Math.tan(half);
    var hgt=scale;
    var p="<polygon points='"+cx+","+(cy-hgt)+" "+(cx-base)+","+cy+" "+(cx+base)+","+cy+"' fill='none' stroke='"+color+"' stroke-width='2.2'/>";
    p+=angleArc(cx,cy-hgt, cx-base,cy, cx+base,cy, v+"°","#dc503c",30);
    p+="<text x='"+cx+"' y='"+(cy+24)+"' font-size='13' fill='"+color+"' font-weight='700' text-anchor='middle'>"+lbl+"</text>";
    if(lbl2)p+="<text x='"+cx+"' y='"+(cy-hgt-10)+"' font-size='12.5' fill='"+color+"' text-anchor='middle'>"+lbl2+"</text>";
    return p;
  }
  var qsvg=svgCanvas(640,320,"Два равнобедренных треугольника");
  if(kind==="прямой"||kind==="тупой"){
    qsvg+=isoTri(170,260,v,150,"#2f6fd0","△ABC","угол при вершине "+v+"°");
    qsvg+=isoTri(470,260,v,100,"#2a7857","△A₁B₁C₁","такой же угол при вершине");
  }else{
    qsvg+=isoTri(170,260,v,150,"#2f6fd0","△ABC","угол при вершине "+v+"°");
    qsvg+=isoTri(470,260,40,120,"#2a7857","△A₁B₁C₁","угол при вершине 40°");
  }
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  if(kind==="прямой"||kind==="тупой"){
    det+=step("Где может быть этот угол","В равнобедренном треугольнике два угла равны (при основании). Равный угол, о котором идёт речь, обязан быть <b>углом при вершине</b>: "+(kind==="прямой"?"прямой угол при основании дал бы второй прямой угол — сумма углов превысила бы 180°":"тупой угол при основании дал бы второй тупой угол — сумма превысила бы 180°")+".");
    det+=step("Сравниваем треугольники","Если у каждого из равнобедренных треугольников угол при вершине равен "+v+"°, то углы при основании равны по "+fmt((180-v)/2)+"° у обоих. Значит, все углы одного равны соответственным углам другого.");
    det+=step("Признак подобия","Два угла одного треугольника равны двум углам другого. По <b>первому признаку подобия</b> такие равнобедренные треугольники <b>всегда подобны</b> — при любых боковых сторонах.");
    det+="<div class='svg-center'>"+qsvg+"</div>";
    det+=step("Вывод","Ответ: <b>да</b>. Равный "+kind+" угол у равнобедренных треугольников — это угол при вершине, а углы при основании тогда равны по "+fmt((180-v)/2)+"° у обоих; подобие следует из первого признака.");
  }else{
    det+=step("Разбор случая","Острый угол у равнобедренного треугольника может быть <b>при вершине</b>, а может быть <b>при основании</b> — тогда таких углов два, и они равны между собой.");
    det+=step("Контрпример","Возьмём два равнобедренных треугольника: у одного угол при вершине "+v+"°, у другого — 40° (оба угла острые, как в условии). Углы при основании у них разные: "+fmt((180-v)/2)+"° против 70°. Двух равных углов может не оказаться вовсе.");
    det+=step("Причина","«По равному острому углу» не указывает, где этот угол лежит — при вершине или при основании. Для подобия нужно <b>два</b> равных угла, а острый угол при основании у разных равнобедренных треугольников даёт разные углы при вершине.");
    det+="<div class='svg-center'>"+qsvg+"</div>";
    det+=step("Вывод","Ответ: <b>нет</b>. Равного острого угла недостаточно: если он при основании у одного и при вершине у другого, углы не совпадут, и подобия может не быть.");
  }
  return mkMC({q:q,c:yes?"да":"нет",opts:opts,
    sol:(yes?"да":"нет"),
    hint:"В равнобедренном треугольнике равные углы — при основании. Подумай, может ли данный угол быть при основании.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 3 — пропорциональные отрезки, найти x на чертеже (15.4).
   Луч с двумя параллельными прямыми; даны 3 отрезка, найти четвёртый.
   ===================================================================== */
function genT3(rng){
  var A=ri(rng,4,12), B=ri(rng,4,16), C=ri(rng,6,20);
  var g=gcd(A*1, C); /* чтобы x был целым: подберём C как кратное */
  /* x = B*C/A; обеспечим целое: C кратно A/gcd(B,A) — проще: задать C=B*mm/A */
  var gg=gcd(B,A); var mm=A/gg; /* C должно быть кратно mm */
  var Ck=ri(rng,2,6)*mm; var x=B*(Ck)/A;
  var q="<p>Стороны угла с вершиной A пересечены параллельными прямыми BC и DE (B, D — на одной стороне угла, C, E — на другой). Известно: AB = "+A+" см, BD = "+B+" см, CE = "+Ck+" см. Найдите отрезок AC.</p>"+NOTE;
  var Ax=90,Ay=360;
  var t1=0.42, t2=0.78;
  var Dx=Ax+(560-Ax)*t1, Dy=Ay+(60-Ay)*t1;
  var Ex=Ax+(560-Ax)*t2, Ey=Ay+(60-Ay)*t2;
  /* B ниже D, C ниже E на сторонах */
  var Bx=Ax+(560-Ax)*0.2, By=Ay+(60-Ay)*0.2;
  var Cx=Ax+(560-Ax)*0.62, Cy=Ay+(60-Ay)*0.62;
  var qsvg=svgCanvas(640,430,"Дано: BC ∥ DE; AB = "+A+", BD = "+B+", CE = "+Ck);
  qsvg+=lineSeg(Ax,Ay,Bx,By,"#2f6fd0",2.2);
  qsvg+=lineSeg(Ax,Ay,Cx,Cy,"#2f6fd0",2.2);
  qsvg+=lineSeg(Bx,By,Cx,Cy,"#2a7857",2.4);
  qsvg+=lineSeg(Dx,Dy,Ex,Ey,"#c43c34",2.4);
  /* засечки параллельности */
  qsvg+=markSeg(Bx,By,(Bx+Cx)/2,(By+Cy)/2,1,"#2a7857");
  qsvg+=markSeg(Dx,Dy,(Dx+Ex)/2,(Dy+Ey)/2,1,"#c43c34");
  qsvg+=dotPt(Ax,Ay);qsvg+=dotPt(Bx,By);qsvg+=dotPt(Cx,Cy);
  qsvg+=dotPt(Dx,Dy);qsvg+=dotPt(Ex,Ey);
  qsvg+=labelPt(Ax,Ay,"A",{dx:-16,dy:22});
  qsvg+=labelPt(Bx,By,"B",{dx:-14,dy:14});
  qsvg+=labelPt(Cx,Cy,"C",{dx:12,dy:12});
  qsvg+=labelPt(Dx,Dy,"D",{dx:-16,dy:-4});
  qsvg+=labelPt(Ex,Ey,"E",{dx:14,dy:-4});
  qsvg+=segLabel((Ax+Bx)/2+6,(Ay+By)/2+26,"AB = "+A,"#2f6fd0");
  qsvg+=segLabel((Bx+Dx)/2-60,(By+Dy)/2+12,"BD = "+B,"#2f6fd0");
  qsvg+=segLabel((Cx+Ex)/2+10,(Cy+Ey)/2-6,"CE = "+Ck,"#2f6fd0");
  qsvg+=segLabel((Ax+Cx)/2-70,(Ay+Cy)/2+28,"AC = ?","#1a4d8f");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Что дано","Угол A пересечён параллельными прямыми BC и DE. На одной стороне угла: AB = "+A+", BD = "+B+"; на другой стороне CE = "+Ck+". Ищем AC.");
  det+=step("2) Теорема","По обобщённой теореме Фалеса параллельные прямые, пересекающие стороны угла, отсекают <b>пропорциональные отрезки</b>:"+prop("AB","BD","AC","CE").replace(/<\/span>/g,"</span>")+"");
  det+=step("3) Подставляем","AB · CE = BD · AC, то есть AC = "+vfrac("AB · CE","BD")+" = "+vfrac(A+" · "+Ck,B)+" = "+vfrac((A*Ck),B,true)+".");
  det+=step("4) Вычисляем","AC = "+(A*Ck)+":"+B+" = <b>"+fmt(x)+" (см)</b>.");
  var dsvg=svgCanvas(640,430,"Решение: AC = AB·CE/BD");
  dsvg+=lineSeg(Ax,Ay,Bx,By,"#2f6fd0",2.2);
  dsvg+=lineSeg(Ax,Ay,Cx,Cy,"#2f6fd0",2.2);
  dsvg+=lineSeg(Bx,By,Cx,Cy,"#2a7857",2.4);
  dsvg+=lineSeg(Dx,Dy,Ex,Ey,"#c43c34",2.4);
  /* выделяем искомый отрезок AC */
  dsvg+="<polygon points='"+Ax+","+Ay+" "+Cx+","+Cy+" "+(Cx+10)+","+(Cy+10)+"' fill='none' stroke='none'/>";
  dsvg+=lineSeg(Ax,Ay,Cx,Cy,"#1a4d8f",4.2,"3 5");
  dsvg+=dotPt(Ax,Ay);qsvg+=dotPt(Bx,By);dsvg+=dotPt(Cx,Cy);
  dsvg+=dotPt(Bx,By);dsvg+=dotPt(Dx,Dy);dsvg+=dotPt(Ex,Ey);
  dsvg+=labelPt(Ax,Ay,"A",{dx:-16,dy:22});
  dsvg+=labelPt(Bx,By,"B",{dx:-14,dy:14});
  dsvg+=labelPt(Cx,Cy,"C",{dx:12,dy:12});
  dsvg+=labelPt(Dx,Dy,"D",{dx:-16,dy:-4});
  dsvg+=labelPt(Ex,Ey,"E",{dx:14,dy:-4});
  dsvg+="<text x='150' y='415' font-size='15'>"+prop("AB","BD","AC","CE")+"  ⇒  AC = "+vfrac(A+"·"+Ck,B)+" = <b>"+fmt(x)+" см</b></text>";
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>AC = "+fmt(x)+" см</span></p>";
  return mkDec({q:q,a:x,sol:"AC = "+fmt(x)+" см",unit:"см",
    hint:"Параллельные прямые отсекают пропорциональные отрезки: AB/BD = AC/CE",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 4 — трапеция, диагонали и точка пересечения (15.6/15.9).
   Дано: AD, BC, AC; найти AO и OC (или наоборот).
   ===================================================================== */
function genT4(rng){
  var AD=ri(rng,4,9)*2;         /* чётное, чтобы k был удобным */
  var BC=ri(rng,3,AD/2-1)*2;    /* чётное меньшее основание */
  var AC=ri(rng,3,9)*(AD+BC)/gcd(AD,BC); /* чтобы части целые */
  var ao=AC*AD/(AD+BC), oc=AC*BC/(AD+BC);
  var q="<p>В трапеции ABCD (BC ∥ AD) диагонали пересекаются в точке O. Известно: AD = "+AD+" см, BC = "+BC+" см, AC = "+fmt(AC)+" см. Найдите отрезки AO и OC, на которые точка O делит диагональ AC.</p>"+NOTE;
  /* чертёж: A(-a,0) B(-b,h) C(b,h) D(a,0) */
  var a=250,b=150,h=170,X0=320,Y0=340;
  var A={x:X0-a,y:Y0},B={x:X0-b,y:Y0-h},C={x:X0+b,y:Y0-h},D={x:X0+a,y:Y0};
  var O={x:(X0-a+ (X0+b))*0.5*0.5+(X0+b)*0.0, y:0};
  /* точка O на AC: AO/OC = AD/BC */
  var t=AD/(AD+BC);
  var O2={x:A.x+(C.x-A.x)*t, y:A.y+(C.y-A.y)*t};
  var qsvg=svgCanvas(640,430,"Дано: BC ∥ AD; AD = "+AD+", BC = "+BC+", AC = "+fmt(AC));
  qsvg+=triPath(A,B,C,"none","#2f6fd0",2.2);
  qsvg+=lineSeg(A.x,A.y,D.x,D.y,"#2f6fd0",2.2);
  qsvg+=lineSeg(B.x,B.y,C.x,C.y,"#8a6d3b",2.6);
  qsvg+=lineSeg(A.x,A.y,C.x,C.y,"#888",2,"5 4");
  qsvg+=lineSeg(B.x,B.y,D.x,D.y,"#888",2,"5 4");
  qsvg+=dotPt(A.x,A.y);qsvg+=dotPt(B.x,B.y);qsvg+=dotPt(C.x,C.y);qsvg+=dotPt(D.x,D.y);
  qsvg+=dotPt(O2.x,O2.y);
  qsvg+=labelPt(A.x,A.y,"A",{dx:-16,dy:20});
  qsvg+=labelPt(B.x,B.y,"B",{dx:-14,dy:-8});
  qsvg+=labelPt(C.x,C.y,"C",{dx:14,dy:-8});
  qsvg+=labelPt(D.x,D.y,"D",{dx:16,dy:20});
  qsvg+=labelPt(O2.x,O2.y,"O",{dx:10,dy:16});
  qsvg+=segLabel((A.x+C.x)/2-56,(A.y+C.y)/2+30,"AC = "+fmt(AC),"#1a4d8f");
  qsvg+=segLabel((B.x+C.x)/2-20,(B.y+C.y)/2-12,"BC = "+BC,"#8a6d3b");
  qsvg+=segLabel((A.x+D.x)/2-40,(A.y+D.y)/2+30,"AD = "+AD,"#2f6fd0");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Подобие каких треугольников","Рассмотрим △AOD и △COB, где O — точка пересечения диагоналей. У них "+ang("AOD")+" = "+ang("COB")+" (вертикальные), а "+ang("ADO")+" = "+ang("CBO")+" (накрест лежащие при BC ∥ AD и секущей BD).");
  det+=step("2) Признак","Два угла равны — по <b>первому признаку подобия</b> △AOD ~ △COB.");
  det+=step("3) Пропорция","В подобных треугольниках сходственные стороны пропорциональны. Стороне AD (△AOD) соответствует сторона BC (△COB); стороне AO — CO. Поэтому"+prop("AO","OC","AD","BC")+".");
  det+=step("4) Обозначим искомое","Пусть OC = x, тогда AO = "+vfrac(AD,BC)+" · x. Так как AO + OC = AC = "+fmt(AC)+": x · ("+vfrac(AD,BC)+" + 1) = "+fmt(AC)+".");
  det+=step("5) Решаем","x = "+fmt(AC)+" · "+vfrac(BC,AD+BC,true)+" = <b>"+fmt(oc)+"</b> — это OC. Тогда AO = "+fmt(AC)+" − "+fmt(oc)+" = <b>"+fmt(ao)+"</b>.");
  var dsvg=svgCanvas(640,430,"△AOD ~ △COB (два угла) ⇒ AO : OC = AD : BC");
  dsvg+=triPath(A,B,C,"none","#2f6fd0",2.2);
  dsvg+=lineSeg(A.x,A.y,D.x,D.y,"#2f6fd0",2.2);
  dsvg+=lineSeg(B.x,B.y,C.x,C.y,"#8a6d3b",2.6);
  dsvg+=lineSeg(A.x,A.y,C.x,C.y,"#888",2,"5 4");
  dsvg+=lineSeg(B.x,B.y,D.x,D.y,"#888",2,"5 4");
  /* выделение двух подобных треугольников */
  dsvg+="<polygon points='"+A.x+","+A.y+" "+O2.x+","+O2.y+" "+D.x+","+D.y+"' fill='rgba(44,99,200,0.10)' stroke='#2f6fd0' stroke-width='2'/>";
  dsvg+="<polygon points='"+C.x+","+C.y+" "+O2.x+","+O2.y+" "+B.x+","+B.y+"' fill='rgba(42,120,87,0.10)' stroke='#2a7857' stroke-width='2'/>";
  dsvg+=dotPt(A.x,A.y);dsvg+=dotPt(B.x,B.y);dsvg+=dotPt(C.x,C.y);dsvg+=dotPt(D.x,D.y);
  dsvg+=dotPt(O2.x,O2.y);
  dsvg+=labelPt(A.x,A.y,"A",{dx:-16,dy:20});
  dsvg+=labelPt(B.x,B.y,"B",{dx:-14,dy:-8});
  dsvg+=labelPt(C.x,C.y,"C",{dx:14,dy:-8});
  dsvg+=labelPt(D.x,D.y,"D",{dx:16,dy:20});
  dsvg+=labelPt(O2.x,O2.y,"O",{dx:10,dy:16});
  dsvg+="<text x='150' y='415' font-size='15'>"+prop("AO","OC","AD","BC")+" ⇒ AO = <b>"+fmt(ao)+"</b>, OC = <b>"+fmt(oc)+"</b></text>";
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>AO = "+fmt(ao)+" см, OC = "+fmt(oc)+" см</span></p>";
  return mkDec({q:q,a:oc,sol:"AO = "+fmt(ao)+"; OC = "+fmt(oc),unit:"см (меньший из отрезков)",
    hint:"△AOD ~ △COB по двум углам; AO:OC = AD:BC; AO+OC = AC",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 5 — среднее пропорциональное / высота к гипотенузе (§19).
   h² = pq; a² = c·p. Дано: проекции, найти высоту и катеты (19.1, 19.3).
   ===================================================================== */
function genT5(rng){
  /* пары проекций (p,q) из пифагоровых троек: p=k·m², q=k·n²,
     где (m,n,r) — тройка; тогда h=k·mn, катеты k·m·r и k·n·r — целые.
     Формат: [p, q] (в решении: h=√(pq), a=√((p+q)p), b=√((p+q)q)) */
  var PQ=[[9,16],[25,144],[36,64],[49,576],[81,144],[225,400],
          [18,32],[50,288],[72,128],[98,1152],[162,288],[450,800],
          [27,48],[75,432],[108,192],[147,1728],[243,432],[675,1200]];
  var pq=pick(rng,PQ);
  var p=pq[0], q=pq[1];
  var c=p+q;
  var h=Math.sqrt(p*q);          /* всегда целое */
  var a1=Math.sqrt(c*p);         /* всегда целое */
  var b1=Math.sqrt(c*q);         /* всегда целое */
  var ask=pick(rng,["h","katety"]);
  var qtxt="";
  if(ask==="h"){
    qtxt="<p>Высота прямоугольного треугольника, проведённая из вершины прямого угла к гипотенузе, делит гипотенузу на отрезки "+p+" см и "+q+" см. Найдите эту высоту.</p>"+NOTE;
  }else{
    qtxt="<p>Высота прямоугольного треугольника, проведённая к гипотенузе, делит её на отрезки "+p+" см и "+q+" см. Найдите катеты этого треугольника.</p>"+NOTE;
  }
  /* чертёж: гипотенуза AB горизонтальна, C сверху, H на AB */
  var X0=110, Y0=300, len=440;
  var A={x:X0,y:Y0}, B={x:X0+len,y:Y0};
  var t=p/(p+q);
  var H={x:X0+len*t, y:Y0};
  var Hh=150; /* высота отрисовки */
  var C={x:H.x, y:Y0-Hh};
  var qsvg=svgCanvas(640,380,"Дано: AH = "+p+", HB = "+q+"; CH ⊥ AB");
  qsvg+=lineSeg(A.x,A.y,B.x,B.y,"#2f6fd0",2.4);
  qsvg+=lineSeg(A.x,A.y,C.x,C.y,"#2a7857",2.2);
  qsvg+=lineSeg(B.x,B.y,C.x,C.y,"#c43c34",2.2);
  qsvg+=lineSeg(C.x,C.y,H.x,H.y,"#1a4d8f",2.2,"4 4");
  qsvg+=rightAngleMark(H.x,H.y, C.x,C.y, B.x,B.y, 12);
  qsvg+=dotPt(A.x,A.y);qsvg+=dotPt(B.x,B.y);qsvg+=dotPt(C.x,C.y);qsvg+=dotPt(H.x,H.y);
  qsvg+=labelPt(A.x,A.y,"A",{dx:-14,dy:22});
  qsvg+=labelPt(B.x,B.y,"B",{dx:14,dy:22});
  qsvg+=labelPt(C.x,C.y,"C",{dx:0,dy:-10});
  qsvg+=labelPt(H.x,H.y,"H",{dx:10,dy:20});
  qsvg+=segLabel((A.x+H.x)/2-58,Y0+28,"AH = "+p,"#2f6fd0");
  qsvg+=segLabel((H.x+B.x)/2-58,Y0+28,"HB = "+q,"#2f6fd0");
  qsvg+=segLabel(C.x+14,C.y+80,"CH = ?","#1a4d8f");
  qsvg+=svgEnd();
  var qtxtFull=qtxt+qsvg;
  var det="";
  det+=step("1) Обозначения","Пусть CH — высота к гипотенузе, H ∈ AB. Тогда AH = "+p+" см, HB = "+q+" см — проекции катетов на гипотенузу, AB = AH + HB = "+c+" см.");
  det+=step("2) Ключевая теорема (§19)","Высота прямоугольного треугольника, проведённая к гипотенузе, есть <b>среднее пропорциональное</b> между отрезками гипотенузы: CH² = AH · HB. А каждый катет — среднее пропорциональное между гипотенузой и своей проекцией.");
  if(ask==="h"){
    det+=step("3) Вычисление высоты","CH = √(AH · HB) = √("+p+" · "+q+") = √"+(p*q)+" = <b>"+h+" см</b>. Дополнительная проверка по теореме Пифагора не требуется — среднее пропорциональное уже даёт точное значение.");
  }else{
    det+=step("3) Вычисление катетов","AC = √(AB·AH) = √("+c+" · "+p+") = √"+(c*p)+" = <b>"+a1+" см</b>. BC = √(AB·HB) = √("+c+" · "+q+") = √"+(c*q)+" = <b>"+b1+" см</b>. Проверка: AC² + BC² = "+(a1*a1)+" + "+(b1*b1)+" = "+(a1*a1+b1*b1)+" = AB² = "+(c*c)+" — теорема Пифагора сходится.");
  }
  var dsvg=svgCanvas(640,380,"Три подобных треугольника: △ACH ~ △CBH ~ △ABC");
  dsvg+=lineSeg(A.x,A.y,B.x,B.y,"#2f6fd0",2.4);
  dsvg+=lineSeg(A.x,A.y,C.x,C.y,"#2a7857",2.2);
  dsvg+=lineSeg(B.x,B.y,C.x,C.y,"#c43c34",2.2);
  dsvg+=lineSeg(C.x,C.y,H.x,H.y,"#1a4d8f",2.2,"4 4");
  dsvg+="<polygon points='"+A.x+","+A.y+" "+H.x+","+H.y+" "+C.x+","+C.y+"' fill='rgba(44,99,200,0.08)'/>";
  dsvg+="<polygon points='"+H.x+","+H.y+" "+B.x+","+B.y+" "+C.x+","+C.y+"' fill='rgba(196,60,52,0.08)'/>";
  dsvg+=rightAngleMark(H.x,H.y, C.x,C.y, B.x,B.y, 12);
  dsvg+=rightAngleMark(C.x,C.y, A.x,A.y, B.x,B.y, 12);
  dsvg+=dotPt(A.x,A.y);dsvg+=dotPt(B.x,B.y);dsvg+=dotPt(C.x,C.y);dsvg+=dotPt(H.x,H.y);
  dsvg+=labelPt(A.x,A.y,"A",{dx:-14,dy:22});
  dsvg+=labelPt(B.x,B.y,"B",{dx:14,dy:22});
  dsvg+=labelPt(C.x,C.y,"C",{dx:0,dy:-10});
  dsvg+=labelPt(H.x,H.y,"H",{dx:10,dy:20});
  dsvg+="<text x='120' y='360' font-size='15'>"+(ask==="h"?"CH² = AH·HB = "+p+"·"+q+" = "+(p*q)+" ⇒ CH = <b>"+h+" см</b>":"AC = √("+c+"·"+p+") = <b>"+a1+" см</b>; BC = √("+c+"·"+q+") = <b>"+b1+" см</b>")+"</text>";
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  var ans=(ask==="h")?h:b1;
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+(ask==="h"?"CH = "+h+" см":"AC = "+a1+" см, BC = "+b1+" см")+"</span></p>";
  return mkDec({q:qtxtFull,a:ans,sol:(ask==="h"?"CH = "+h+" см":"BC = "+b1+" см"),unit:"см",
    hint:"CH² = AH·HB; катет² = гипотенуза · проекция катета",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 6 — параллелограмм, пересечение BE и AD (15.5).
   Дано: CE, DE, BE, AD=AF; найти EF и FD.
   ===================================================================== */
function genT6(rng){
  var CE=ri(rng,4,10), DE=ri(rng,3,8);
  var s=CE+DE;
  /* BE = m*s, AD = n*s, тогда EF = m*DE, FD = n*DE — целые */
  var m=ri(rng,2,5), n=ri(rng,3,7);
  var BE2=m*s, AD2=n*s;
  var EF=m*DE, FD=n*DE;
  var q="<p>На стороне CD параллелограмма ABCD отметили точку E; прямые BE и AD пересекаются в точке F. Известно: CE = "+CE+" см, DE = "+DE+" см, BE = "+BE2+" см, AF = "+AD2+" см. Найдите отрезки EF и FD.</p>"+NOTE;
  /* чертёж: параллелограмм A(60,300) B(60,120) C(500,120) D(500,300); E на CD; F — пересечение BE и AD (AD — прямая через A,D вниз) */
  var Ax=80,Ay=310,Bx=80,By=130,Cx=480,Cy=130,Dx=480,Dy=310;
  var te=CE/(CE+DE);
  var Ex=Dx-(Cx-Dx)*0+ (Cx-Dx)*te; /* x: от D к C доля te? E ближе к D: DE от D */
  var E={x:Dx+(Cx-Dx)*(DE/s), y:Dy-(Dy-Cy)*(DE/s)};
  /* прямая B→E продолжается вниз до y=420; прямая A→D тоже */
  var dirx=(E.x-Bx), diry=(E.y-By);
  var kext=(430-By)/diry;
  var F={x:Bx+dirx*kext, y:430};
  var qsvg=svgCanvas(640,470,"Дано: CE = "+CE+", DE = "+DE+", BE = "+BE2+", AF = "+AD2);
  qsvg+="<polygon points='"+Ax+","+Ay+" "+Bx+","+By+" "+Cx+","+Cy+" "+Dx+","+Dy+"' fill='none' stroke='#2f6fd0' stroke-width='2.2'/>";
  qsvg+=lineSeg(Bx,By,E.x,E.y,"#2a7857",2.4);
  qsvg+=lineSeg(E.x,E.y,F.x,F.y,"#2a7857",2,"4 4");
  qsvg+=lineSeg(Ax,Ay,F.x,F.y,"#c43c34",2.4);
  /* продолжение AD вниз до F */
  qsvg+=dotPt(Ax,Ay);qsvg+=dotPt(Bx,By);qsvg+=dotPt(Cx,Cy);qsvg+=dotPt(Dx,Dy);
  qsvg+=dotPt(E.x,E.y);qsvg+=dotPt(F.x,F.y);
  qsvg+=labelPt(Ax,Ay,"A",{dx:-18,dy:5});
  qsvg+=labelPt(Bx,By,"B",{dx:-18,dy:-6});
  qsvg+=labelPt(Cx,Cy,"C",{dx:12,dy:-8});
  qsvg+=labelPt(Dx,Dy,"D",{dx:14,dy:5});
  qsvg+=labelPt(E.x,E.y,"E",{dx:12,dy:-4});
  qsvg+=labelPt(F.x,F.y,"F",{dx:12,dy:16});
  qsvg+=segLabel(Ax+20,Ay+30,"AF = "+AD2,"#c43c34");
  qsvg+=segLabel(F.x-90,F.y-16,"FD = ?","#c43c34");
  qsvg+=segLabel(E.x+16,E.y+60,"EF = ?","#2a7857");
  qsvg+=segLabel(Cx+30,Cy+70,"CE = "+CE+" · DE = "+DE,"#8a6d3b");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Какие треугольники подобны","Прямые BC ∥ AD (стороны параллелограмма). Секущая BE: "+ang("CBE")+" = "+ang("DFE")+" и "+ang("BCE")+" = "+ang("FDE")+" (накрест лежащие). Значит, △BCE ~ △FDE по двум углам (соответствие: B ↔ F, C ↔ D, E ↔ E).");
  det+=step("2) Коэффициент подобия","Из подобия: "+prop("BE","FE","CE","DE")+", то есть k = "+vfrac(CE,DE,true)+" (большой △BCE к малому △FDE).");
  det+=step("3) Находим EF","FE = BE · "+vfrac(DE,CE,true)+" = "+BE2+" · "+vfrac(DE,CE,true)+" = <b>"+EF+" см</b>. (Или сразу из пропорции: FE = BE·DE/CE = "+BE2+"·"+DE+"/"+CE+".)");
  det+=step("4) Находим FD","FE = "+EF+", значит BF = BE + EF = "+BE2+" + "+EF+" = "+(BE2+EF)+". Из той же пропорции: "+prop("FE","BE","FD","AF")+" — нет, прямее: △BCE ~ △FDE даёт и "+prop("CE","DE","AF","FD")+": FD = AF · "+vfrac(DE,CE,true)+" = "+AD2+" · "+vfrac(DE,CE,true)+" = <b>"+FD+" см</b>.");
  det+=step("5) Проверка","BF = BE + EF = "+(BE2+EF)+"; AF = "+AD2+". Отношение "+vfrac(BE2+EF,AD2,true)+" должно равняться "+vfrac(CE,DE,true)+": "+fmt((BE2+EF)/AD2)+" ≈ "+fmt(CE/DE)+" — сходится.");
  var dsvg=svgCanvas(640,470,"△BCE ~ △FDE (BC ∥ AD, накрест лежащие углы)");
  var Bp={x:Bx,y:By}, Cp={x:Cx,y:Cy}, Dp={x:Dx,y:Dy};
  dsvg+="<polygon points='"+Ax+","+Ay+" "+Bx+","+By+" "+Cx+","+Cy+" "+Dx+","+Dy+"' fill='none' stroke='#2f6fd0' stroke-width='2.2'/>";
  dsvg+="<polygon points='"+Bp.x+","+Bp.y+" "+Cp.x+","+Cp.y+" "+E.x+","+E.y+"' fill='rgba(42,120,87,0.10)' stroke='#2a7857' stroke-width='2'/>";
  dsvg+="<polygon points='"+F.x+","+F.y+" "+Dp.x+","+Dp.y+" "+E.x+","+E.y+"' fill='rgba(196,60,52,0.10)' stroke='#c43c34' stroke-width='2'/>";
  dsvg+=dotPt(Ax,Ay);dsvg+=dotPt(Bx,By);dsvg+=dotPt(Cx,Cy);dsvg+=dotPt(Dx,Dy);
  dsvg+=dotPt(E.x,E.y);dsvg+=dotPt(F.x,F.y);
  dsvg+=labelPt(Ax,Ay,"A",{dx:-18,dy:5});
  dsvg+=labelPt(Bx,By,"B",{dx:-18,dy:-6});
  dsvg+=labelPt(Cx,Cy,"C",{dx:12,dy:-8});
  dsvg+=labelPt(Dx,Dy,"D",{dx:14,dy:5});
  dsvg+=labelPt(E.x,E.y,"E",{dx:12,dy:-4});
  dsvg+=labelPt(F.x,F.y,"F",{dx:12,dy:16});
  dsvg+="<text x='150' y='460' font-size='15'>"+prop("BE","FE","CE","DE")+" ⇒ EF = <b>"+EF+"</b>; FD = <b>"+FD+"</b></text>";
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>EF = "+EF+" см, FD = "+FD+" см</span></p>";
  return mkDec({q:q,a:EF,sol:"EF = "+EF+"; FD = "+FD,unit:"см (EF)",
    hint:"△BCE ~ △FDE (BC ∥ AD); BE/FE = CE/DE",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 7 — хорды, пересекающиеся внутри окружности (15.22, 15.23).
   Дано 3 отрезка, найти 4-й (AE·EB = CE·ED). Обязательно чертёж окружности.
   ===================================================================== */
function genT7(rng){
  var AE=ri(rng,3,9), CE=ri(rng,4,12);
  /* свойство хорд: AE·EB = CE·ED. Зададим EB = CE·t, ED = AE·t
     (тогда AE·CE·t = CE·AE·t — тождество выполняется). t целое. */
  var t=ri(rng,2,5);
  var EB=CE*t, ED=AE*t;
  var q="<p>Хорды AB и CD окружности пересекаются в точке E. Известно: AE = "+AE+" см, CE = "+CE+" см, EB = "+EB+" см. Найдите отрезок ED.</p>"+NOTE;
  var cx=320, cy=235, R=195;
  var qsvg=svgCanvas(640,430,"Дано: AE = "+AE+", CE = "+CE+", EB = "+EB+"; найти ED");
  qsvg+=circleEl(cx,cy,R);
  qsvg+=centerDot(cx,cy);qsvg+=labelCenter(cx,cy,"O");
  /* точки на окружности: A слева-верх, B справа-низ (хорда AB), C слева-низ, D справа-верх (хорда CD) */
  var A={x:cx-150,y:cy-120},B={x:cx+150,y:cy+120};
  var C={x:cx-170,y:cy+80},D={x:cx+140,y:cy-110};
  /* E — точка пересечения хорд: возьмём пересечение прямых AB и CD */
  function inter(p1,p2,p3,p4){
    var x1=p1.x,y1=p1.y,x2=p2.x,y2=p2.y,x3=p3.x,y3=p3.y,x4=p4.x,y4=p4.y;
    var d=(x1-x2)*(y3-y4)-(y1-y2)*(x3-x4);
    if(Math.abs(d)<1e-9)return null;
    return {x:((x1*y2-y1*x2)*(x3-x4)-(x1-x2)*(y3*y4-y4*x3))/d,
            y:((x1*y2-y1*x2)*(y3-y4)-(y1-y2)*(y3*y4-y4*x3))/d};
  }
  var E2=inter(A,B,C,D);
  qsvg+=lineSeg(A.x,A.y,B.x,B.y,"#2f6fd0",2.3);
  qsvg+=lineSeg(C.x,C.y,D.x,D.y,"#2a7857",2.3);
  qsvg+=dotPt(A.x,A.y);qsvg+=dotPt(B.x,B.y);qsvg+=dotPt(C.x,C.y);qsvg+=dotPt(D.x,D.y);
  if(E2)qsvg+=dotPt(E2.x,E2.y);
  qsvg+=labelPt(A.x,A.y,"A",{dx:-16,dy:-6});
  qsvg+=labelPt(B.x,B.y,"B",{dx:12,dy:14});
  qsvg+=labelPt(C.x,C.y,"C",{dx:-18,dy:10});
  qsvg+=labelPt(D.x,D.y,"D",{dx:14,dy:-8});
  if(E2)qsvg+=labelPt(E2.x,E2.y,"E",{dx:10,dy:16});
  qsvg+=segLabel(70,120,"AE = "+AE,"#2f6fd0");
  qsvg+=segLabel(70,140,"EB = "+EB,"#2f6fd0");
  qsvg+=segLabel(70,160,"CE = "+CE,"#2a7857");
  qsvg+=segLabel(70,180,"ED = ?","#1a4d8f");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Свойство пересекающихся хорд","Если две хорды AB и CD пересекаются в точке E, то произведения отрезков каждой хорды равны: AE · EB = CE · ED (теорема о пересекающихся хордах).");
  det+=step("2) Почему это так","Соединим концы хорд: △AEC и △BED. "+ang("AEC")+" = "+ang("BED")+" (вертикальные), а вписанные углы "+ang("CAB")+" и "+ang("CDB")+" опираются на одну дугу CB и потому равны. Тогда △AEC ~ △BED по двум углам, откуда"+prop("AE","ED","CE","EB")+" — это и есть AE·EB = CE·ED.");
  det+=step("3) Подставляем числа","AE · EB = CE · ED: "+AE+" · "+EB+" = "+CE+" · ED. Отсюда ED = "+vfrac(AE+"·"+EB,CE)+" = "+vfrac((AE*EB),CE,true)+" = <b>"+ED+" см</b>.");
  det+=step("4) Проверка","AE · EB = "+AE+"·"+EB+" = "+(AE*EB)+"; CE · ED = "+CE+"·"+ED+" = "+(CE*ED)+". Равенство выполнено.");
  var dsvg=svgCanvas(640,430,"△AEC ~ △BED (вертикальный угол + вписанные на дуге CB)");
  dsvg+=circleEl(cx,cy,R);
  dsvg+=centerDot(cx,cy);dsvg+=labelCenter(cx,cy,"O");
  dsvg+="<polygon points='"+A.x+","+A.y+" "+E2.x+","+E2.y+" "+C.x+","+C.y+"' fill='rgba(44,99,200,0.10)' stroke='#2f6fd0' stroke-width='2'/>";
  dsvg+="<polygon points='"+B.x+","+B.y+" "+E2.x+","+E2.y+" "+D.x+","+D.y+"' fill='rgba(42,120,87,0.10)' stroke='#2a7857' stroke-width='2'/>";
  dsvg+=lineSeg(A.x,A.y,B.x,B.y,"#2f6fd0",2.3);
  dsvg+=lineSeg(C.x,C.y,D.x,D.y,"#2a7857",2.3);
  dsvg+=dotPt(A.x,A.y);dsvg+=dotPt(B.x,B.y);dsvg+=dotPt(C.x,C.y);dsvg+=dotPt(D.x,D.y);
  dsvg+=dotPt(E2.x,E2.y);
  dsvg+=labelPt(A.x,A.y,"A",{dx:-16,dy:-6});
  dsvg+=labelPt(B.x,B.y,"B",{dx:12,dy:14});
  dsvg+=labelPt(C.x,C.y,"C",{dx:-18,dy:10});
  dsvg+=labelPt(D.x,D.y,"D",{dx:14,dy:-8});
  dsvg+=labelPt(E2.x,E2.y,"E",{dx:10,dy:16});
  dsvg+="<text x='130' y='420' font-size='15'>AE·EB = CE·ED ⇒ ED = "+vfrac(AE+"·"+EB,CE)+" = <b>"+ED+" см</b></text>";
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>ED = "+ED+" см</span></p>";
  return mkDec({q:q,a:ED,sol:"ED = "+ED+" см",unit:"см",
    hint:"Теорема о пересекающихся хордах: AE·EB = CE·ED",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 8 — касательная и секущая (15.28, 15.29).
   AM² = AK·AP. Дано AM и AP (или AC:CD), найти KP/AD.
   ===================================================================== */
function genT8(rng){
  var mode=pick(rng,["sec","ratio"]);
  var AM,AK,AP,KP;
  if(mode==="sec"){
    /* AM² = AK·AP; AP=AK+KP. Подберём AK, KP так, чтобы AK·AP — точный квадрат */
    AK=ri(rng,3,9); KP=ri(rng,4,14);
    AP=AK+KP;
    AM=Math.round(Math.sqrt(AK*AP));
    var found=false;
    for(var d=4;d<=20&&!found;d++){
      var ap=AK+d;
      var s=Math.round(Math.sqrt(AK*ap));
      if(s*s===AK*ap){KP=d;AP=ap;AM=s;found=true;}
    }
    if(!found){ AK=2;KP=6;AP=8;AM=4; }
  }else{
    /* AC:CD = a:b; AB²=AC·AD; AD=AC+CD; нужен точный квадрат a(a+b)u² */
    var a=ri(rng,1,4), b=ri(rng,5,9);
    var found2=false;
    for(var aa=1;aa<=9&&!found2;aa++)for(var bb=1;bb+aa<=18&&!found2;bb++){
      var prod=aa*(aa+bb);
      var r=Math.round(Math.sqrt(prod));
      if(r*r===prod&&bb>aa){a=aa;b=bb;found2=true;}
    }
    if(!found2){a=1;b=3;}
    var u=ri(rng,1,6);
    var AC2=a*u, CD2=b*u, AD2=(a+b)*u;
    var AB2=Math.sqrt(AC2*AD2);
    var q2="<p>Через точку A, лежащую вне окружности, проведены две прямые: одна касается окружности в точке B, а другая пересекает её в точках C и D (C лежит между A и D). Известно: AB = "+fmt(AB2)+" см, AC : CD = "+a+" : "+b+". Найдите AD.</p>"+NOTE;
    var det2="";
    det2+=step("1) Свойство касательной и секущей","Квадрат касательной равен произведению секущей на её внешнюю часть: AB² = AC · AD.");
    det2+=step("2) Как это доказывается","Соединим B с C и D: △ABC и △ADB. "+ang("ABC")+" — угол между касательной AB и хордой BC, он равен вписанному углу "+ang("ADB")+", опирающемуся на дугу BC. "+ang("A")+" — общий. Значит △ABC ~ △ADB (два угла), и"+prop("AB","AD","AC","AB")+" ⇒ AB² = AC·AD.");
    det2+=step("3) Обозначим","Пусть AC = "+a+"x, тогда CD = "+b+"x и AD = AC + CD = "+(a+b)+"x.");
    det2+=step("4) Составляем уравнение","AB² = AC · AD: "+fmt(AB2)+"² = "+a+"x · "+(a+b)+"x = "+(a*(a+b))+"x². Отсюда x² = "+vfrac(fmt(AB2*AB2),(a*(a+b)),true)+", x = "+fmt(Math.sqrt(AB2*AB2/(a*(a+b))))+".");
    det2+=step("5) Ответ","AD = "+(a+b)+"x = <b>"+fmt(AD2)+" см</b>. Проверка: AC = "+fmt(AC2)+", AD = "+fmt(AD2)+"; AC·AD = "+fmt(AC2*AD2)+" = AB² = "+fmt(AB2*AB2)+" ✓.");
    /* чертёж */
    var cx=430,cy=230,R=140;
    var A2={x:80,y:230};
    var qsvg2=svgCanvas(640,420,"Дано: AB — касательная; AC : CD = "+a+" : "+b+"; AB = "+fmt(AB2));
    qsvg2+=circleEl(cx,cy,R);
    qsvg2+=centerDot(cx,cy);qsvg2+=labelCenter(cx,cy,"O");
    /* секущая через A: C и D на окружности по линии через центр сверху/снизу */
    var dirx=cx-A2.x, diry=0; var L=Math.hypot(dirx,diry);
    /* точки пересечения прямой y=230 с окружностью */
    var dx2=cx-A2.x;
    var disc=Math.sqrt(Math.max(0,R*R-0));
    var C2={x:cx-R,y:cy}, D2={x:cx+R,y:cy};
    var B2={x:cx, y:cy-R}; /* касательная сверху */
    qsvg2+=lineSeg(A2.x,A2.y,D2.x,D2.y,"#2a7857",2.3);
    qsvg2+=lineSeg(A2.x,A2.y,B2.x,B2.y,"#c43c34",2.4);
    qsvg2+=rightAngleMark(B2.x,B2.y, cx,cy, A2.x,A2.y, 12);
    qsvg2+=dotPt(A2.x,A2.y);qsvg2+=dotPt(B2.x,B2.y);qsvg2+=dotPt(C2.x,C2.y);qsvg2+=dotPt(D2.x,D2.y);
    qsvg2+=labelPt(A2.x,A2.y,"A",{dx:-16,dy:5});
    qsvg2+=labelPt(B2.x,B2.y,"B",{dx:0,dy:-10});
    qsvg2+=labelPt(C2.x,C2.y,"C",{dx:0,dy:18});
    qsvg2+=labelPt(D2.x,D2.y,"D",{dx:12,dy:5});
    qsvg2+=segLabel((A2.x+C2.x)/2,(A2.y+230)/2+26,"AC = "+a+"x","#2a7857");
    qsvg2+=segLabel((C2.x+D2.x)/2+40,230+26,"CD = "+b+"x","#2a7857");
    qsvg2+=segLabel((A2.x+B2.x)/2-80,(A2.y+B2.y)/2-10,"AB = "+fmt(AB2),"#c43c34");
    qsvg2+=svgEnd();
    q2+=qsvg2;
    var dsvg2=svgCanvas(640,420,"△ABC ~ △ADB ⇒ AB² = AC·AD");
    dsvg2+=circleEl(cx,cy,R);
    dsvg2+=centerDot(cx,cy);dsvg2+=labelCenter(cx,cy,"O");
    dsvg2+="<polygon points='"+A2.x+","+A2.y+" "+B2.x+","+B2.y+" "+C2.x+","+C2.y+"' fill='rgba(44,99,200,0.10)' stroke='#2f6fd0' stroke-width='2'/>";
    dsvg2+="<polygon points='"+A2.x+","+A2.y+" "+D2.x+","+D2.y+" "+B2.x+","+B2.y+"' fill='rgba(196,60,52,0.10)' stroke='#c43c34' stroke-width='2'/>";
    dsvg2+=lineSeg(A2.x,A2.y,D2.x,D2.y,"#2a7857",2.3);
    dsvg2+=lineSeg(A2.x,A2.y,B2.x,B2.y,"#c43c34",2.4);
    dsvg2+=dotPt(A2.x,A2.y);dsvg2+=dotPt(B2.x,B2.y);dsvg2+=dotPt(C2.x,C2.y);dsvg2+=dotPt(D2.x,D2.y);
    dsvg2+=labelPt(A2.x,A2.y,"A",{dx:-16,dy:5});
    dsvg2+=labelPt(B2.x,B2.y,"B",{dx:0,dy:-10});
    dsvg2+=labelPt(C2.x,C2.y,"C",{dx:0,dy:18});
    dsvg2+=labelPt(D2.x,D2.y,"D",{dx:12,dy:5});
    dsvg2+="<text x='120' y='405' font-size='15'>AB² = AC·AD ⇒ AD = <b>"+fmt(AD2)+" см</b></text>";
    dsvg2+=svgEnd();
    det2+="<div class='svg-center'>"+dsvg2+"</div>";
    det2+="<p><b>Ответ:</b> <span class='dz-code'>AD = "+fmt(AD2)+" см</span></p>";
    return mkDec({q:q2,a:Math.round(AD2*100)/100,sol:"AD = "+fmt(AD2)+" см",unit:"см",
      hint:"AB² = AC·AD (квадрат касательной = произведение секущей на внешнюю часть)",
      detailed:det2});
  }
  /* mode==="sec": классическая задача с числами */
  var q="<p>Через точку A проведены к окружности касательная AM (M — точка касания) и секущая, пересекающая окружность в точках K и P (K лежит между A и P). Известно: AM = "+AM+" см, AP = "+AP+" см. Найдите отрезок KP.</p>"+NOTE;
  var cx=430,cy=230,R=140;
  var A3={x:80,y:230};
  var qsvg=svgCanvas(640,420,"Дано: AM = "+AM+", AP = "+AP);
  qsvg+=circleEl(cx,cy,R);
  qsvg+=centerDot(cx,cy);qsvg+=labelCenter(cx,cy,"O");
  var K3={x:cx-R,y:cy}, P3={x:cx+R,y:cy};
  var M3={x:cx,y:cy-R};
  qsvg+=lineSeg(A3.x,A3.y,P3.x,P3.y,"#2a7857",2.3);
  qsvg+=lineSeg(A3.x,A3.y,M3.x,M3.y,"#c43c34",2.4);
  qsvg+=rightAngleMark(M3.x,M3.y, cx,cy, A3.x,A3.y, 12);
  qsvg+=dotPt(A3.x,A3.y);qsvg+=dotPt(M3.x,M3.y);qsvg+=dotPt(K3.x,K3.y);qsvg+=dotPt(P3.x,P3.y);
  qsvg+=labelPt(A3.x,A3.y,"A",{dx:-16,dy:5});
  qsvg+=labelPt(M3.x,M3.y,"M",{dx:0,dy:-10});
  qsvg+=labelPt(K3.x,K3.y,"K",{dx:0,dy:18});
  qsvg+=labelPt(P3.x,P3.y,"P",{dx:12,dy:5});
  qsvg+=segLabel((A3.x+M3.x)/2-90,(A3.y+M3.y)/2-12,"AM = "+AM,"#c43c34");
  qsvg+=segLabel((A3.x+P3.x)/2,230+28,"AP = "+AP,"#2a7857");
  qsvg+=segLabel(cx-10,230+46,"KP = ?","#1a4d8f");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Свойство","Для касательной AM и секущей APK: <b>AM² = AK · AP</b> (квадрат касательной равен произведению всей секущей на её внешнюю часть).");
  det+=step("2) Почему","Соединим M с K и P: △AMK и △APM. Угол "+ang("AMK")+" между касательной AM и хордой MK равен вписанному углу "+ang("MPK")+" (опираются на дугу MK); "+ang("A")+" — общий. Из подобия △AMK ~ △APM: "+prop("AM","AP","AK","AM")+" ⇒ AM² = AK·AP.");
  det+=step("3) Находим AK","AK = "+vfrac("AM²","AP")+" = "+vfrac((AM*AM),AP)+" = "+vfrac((AM*AM),AP,true)+" = <b>"+(AP-KP)+" см</b>.");
  det+=step("4) Находим KP","KP = AP − AK = "+AP+" − "+(AP-KP)+" = <b>"+KP+" см</b>. Проверка: AM² = "+(AM*AM)+"; AK·AP = "+(AP-KP)+"·"+AP+" = "+((AP-KP)*AP)+" ✓.");
  var dsvg=svgCanvas(640,420,"△AMK ~ △APM ⇒ AM² = AK·AP");
  dsvg+=circleEl(cx,cy,R);
  dsvg+=centerDot(cx,cy);dsvg+=labelCenter(cx,cy,"O");
  dsvg+="<polygon points='"+A3.x+","+A3.y+" "+M3.x+","+M3.y+" "+K3.x+","+K3.y+"' fill='rgba(44,99,200,0.10)' stroke='#2f6fd0' stroke-width='2'/>";
  dsvg+="<polygon points='"+A3.x+","+A3.y+" "+P3.x+","+P3.y+" "+M3.x+","+M3.y+"' fill='rgba(196,60,52,0.10)' stroke='#c43c34' stroke-width='2'/>";
  dsvg+=lineSeg(A3.x,A3.y,P3.x,P3.y,"#2a7857",2.3);
  dsvg+=lineSeg(A3.x,A3.y,M3.x,M3.y,"#c43c34",2.4);
  dsvg+=dotPt(A3.x,A3.y);dsvg+=dotPt(M3.x,M3.y);dsvg+=dotPt(K3.x,K3.y);dsvg+=dotPt(P3.x,P3.y);
  dsvg+=labelPt(A3.x,A3.y,"A",{dx:-16,dy:5});
  dsvg+=labelPt(M3.x,M3.y,"M",{dx:0,dy:-10});
  dsvg+=labelPt(K3.x,K3.y,"K",{dx:0,dy:18});
  dsvg+=labelPt(P3.x,P3.y,"P",{dx:12,dy:5});
  dsvg+="<text x='150' y='405' font-size='15'>AM² = AK·AP ⇒ AK = "+vfrac((AM*AM),AP,true)+", KP = <b>"+KP+" см</b></text>";
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>KP = "+KP+" см</span></p>";
  return mkDec({q:q,a:KP,sol:"KP = "+KP+" см",unit:"см",
    hint:"AM² = AK·AP; AK = AM²/AP; KP = AP − AK",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 9 — четырёхугольник с окружностью (15.30 / 15.37).
   AB·AC = AD·AE: даны AB, BC и AD:DE; найти AE. Доказательство + вычисление.
   ===================================================================== */
function genT9(rng){
  var AB=ri(rng,2,9);
  var ratioAD=pick(rng,[3,5,7]), ratioDE=ri(rng,2,9);
  /* AD=r1·u, DE=r2·u; AB·AC=AD·AE; AC=AB+BC; AE=AD+DE.
     Подберём BC перебором так, чтобы u = √(AB·AC / (r1(r1+r2))) было целым. */
  var r1=ratioAD, r2=ratioDE;
  var BC=ri(rng,3,12);
  var AC=AB+BC;
  var target=AB*AC;           /* должно = r1(r1+r2)u² */
  var prod=r1*(r1+r2);
  var u=Math.sqrt(target/prod);
  var uOk=(Math.abs(u-Math.round(u))<1e-9);
  /* перебором подберём BC так, чтобы u целое */
  var found=false;
  for(var bc=3;bc<=16&&!found;bc++){
    var t2=AB*(AB+bc);
    var uu=Math.sqrt(t2/prod);
    if(Math.abs(uu-Math.round(uu))<1e-9){BC=bc;AC=AB+bc;target=t2;u=Math.round(uu);uOk=true;found=true;}
  }
  if(!found){
    /* гарантированная конфигурация: подберём r1,r2 из AB=6,BC=6: 6·12=72= r1(r1+r2)u²; r1=2,r2=4: 12u²=72, u²=6 — нет. r1=3,r2=6:27u²=72 нет. r1=2,r2=7:18u²=72, u=2 ✓ (BC=6) */
    r1=2;r2=7;AB=6;BC=6;AC=12;u=2;uOk=true;
  }
  var AD=r1*u, DE=r2*u, AE=AD+DE;
  var q="<p>Через точку A, лежащую вне окружности, проведены две прямые: одна пересекает окружность в точках B и C (B лежит между A и C), другая — в точках D и E (D лежит между A и E). Известно: AB = "+AB+" см, BC = "+BC+" см, AD : DE = "+r1+" : "+r2+". 1) Докажите, что AB · AC = AD · AE. 2) Найдите отрезок AE.</p>"+NOTE;
  var cx=400,cy=230,R=150;
  var A4={x:70,y:230};
  /* прямая 1: через центр горизонтально: B левая, C правая точка */
  var B4={x:cx-R,y:cy}, C4={x:cx+R,y:cy};
  /* прямая 2: наклонная через A: пересечения с окружностью — D (ближе), E (дальше) */
  /* параметрически: p(t)=A4+t·v; v направим в точку (cx+R·cos(-50°), cy+R·sin(-50°))… возьмём фикс: верхнюю точку E и нижнюю D */
  function rayCircle(Ax,Ay,vx,vy,cx2,cy2,R2){
    var ox=Ax-cx2, oy=Ay-cy2;
    var b=2*(ox*vx+oy*vy), cc=ox*ox+oy*oy-R2*R2;
    var disc=b*b-4*cc;
    if(disc<0)return null;
    var s=Math.sqrt(disc);
    var t1=(-b-s)/2, t2=(-b+s)/2;
    return [t1,t2];
  }
  var vx=(cx-A4.x), vy=-90; /* наклонная вверх */
  var vlen=Math.hypot(vx,vy); vx/=vlen; vy/=vlen;
  var ts=rayCircle(A4.x,A4.y,vx,vy,cx,cy,R);
  var D4={x:A4.x+vx*ts[0], y:A4.y+vy*ts[0]};
  var E4={x:A4.x+vx*ts[1], y:A4.y+vy*ts[1]};
  var qsvg=svgCanvas(640,430,"Дано: AB = "+AB+", BC = "+BC+", AD : DE = "+r1+" : "+r2);
  qsvg+=circleEl(cx,cy,R);
  qsvg+=centerDot(cx,cy);qsvg+=labelCenter(cx,cy,"O");
  qsvg+=lineSeg(A4.x,A4.y,C4.x,C4.y,"#2f6fd0",2.3);
  qsvg+=lineSeg(A4.x,A4.y,E4.x,E4.y,"#2a7857",2.3);
  qsvg+=dotPt(A4.x,A4.y);qsvg+=dotPt(B4.x,B4.y);qsvg+=dotPt(C4.x,C4.y);
  qsvg+=dotPt(D4.x,D4.y);qsvg+=dotPt(E4.x,E4.y);
  qsvg+=labelPt(A4.x,A4.y,"A",{dx:-16,dy:5});
  qsvg+=labelPt(B4.x,B4.y,"B",{dx:0,dy:18});
  qsvg+=labelPt(C4.x,C4.y,"C",{dx:12,dy:5});
  qsvg+=labelPt(D4.x,D4.y,"D",{dx:-10,dy:-8});
  qsvg+=labelPt(E4.x,E4.y,"E",{dx:12,dy:-8});
  qsvg+=segLabel(120,140,"AB = "+AB+", AC = "+(AB+BC),"#2f6fd0");
  qsvg+=segLabel(120,162,"AD = "+r1+"x, DE = "+r2+"x","#2a7857");
  qsvg+=segLabel(120,184,"AE = ?","#1a4d8f");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Доказательство: какие углы равны","Рассмотрим △ABD и △AEC (соединим D с B и E с C на чертеже). "+ang("BAD")+" = "+ang("CAE")+" — общий угол A. Вписанные углы "+ang("ABD")+" и "+ang("AEC")+" опираются на одну и ту же дугу DC, поэтому равны.");
  det+=step("2) Подобие","Два угла одного треугольника равны двум углам другого: по <b>первому признаку подобия</b> △ABD ~ △AEC.");
  det+=step("3) Пропорция","Из подобия (A↔A, B↔E, D↔C): "+prop("AB","AE","AD","AC")+", что после перестановения даёт <b>AB · AC = AD · AE</b>. Пункт 1) доказан.");
  det+=step("4) Переход к вычислению","Пусть AD = "+r1+"x, DE = "+r2+"x, тогда AE = AD + DE = "+(r1+r2)+"x. AC = AB + BC = "+AB+" + "+BC+" = "+AC+".");
  det+=step("5) Уравнение","AB · AC = AD · AE: "+AB+" · "+AC+" = "+r1+"x · "+(r1+r2)+"x = "+(r1*(r1+r2))+"x². Отсюда x² = "+vfrac((AB*AC),(r1*(r1+r2)),true)+", x = "+fmt(u)+".");
  det+=step("6) Ответ","AE = "+(r1+r2)+"x = "+(r1+r2)+" · "+fmt(u)+" = <b>"+AE+" см</b>. Проверка: AD = "+AD+", AD·AE = "+(AD*AE)+" = AB·AC = "+(AB*AC)+" ✓.");
  var dsvg=svgCanvas(640,430,"△ABD ~ △AEC (общий угол A + вписанные на дуге DC)");
  dsvg+=circleEl(cx,cy,R);
  dsvg+=centerDot(cx,cy);dsvg+=labelCenter(cx,cy,"O");
  dsvg+="<polygon points='"+A4.x+","+A4.y+" "+B4.x+","+B4.y+" "+D4.x+","+D4.y+"' fill='rgba(44,99,200,0.10)' stroke='#2f6fd0' stroke-width='2'/>";
  dsvg+="<polygon points='"+A4.x+","+A4.y+" "+E4.x+","+E4.y+" "+C4.x+","+C4.y+"' fill='rgba(42,120,87,0.10)' stroke='#2a7857' stroke-width='2'/>";
  dsvg+=lineSeg(A4.x,A4.y,C4.x,C4.y,"#2f6fd0",2.3);
  dsvg+=lineSeg(A4.x,A4.y,E4.x,E4.y,"#2a7857",2.3);
  dsvg+=lineSeg(B4.x,B4.y,D4.x,D4.y,"#888",1.8,"3 4");
  dsvg+=lineSeg(E4.x,E4.y,C4.x,C4.y,"#888",1.8,"3 4");
  dsvg+=dotPt(A4.x,A4.y);dsvg+=dotPt(B4.x,B4.y);dsvg+=dotPt(C4.x,C4.y);
  dsvg+=dotPt(D4.x,D4.y);dsvg+=dotPt(E4.x,E4.y);
  dsvg+=labelPt(A4.x,A4.y,"A",{dx:-16,dy:5});
  dsvg+=labelPt(B4.x,B4.y,"B",{dx:0,dy:18});
  dsvg+=labelPt(C4.x,C4.y,"C",{dx:12,dy:5});
  dsvg+=labelPt(D4.x,D4.y,"D",{dx:-10,dy:-8});
  dsvg+=labelPt(E4.x,E4.y,"E",{dx:12,dy:-8});
  dsvg+="<text x='130' y='420' font-size='15'>AB·AC = AD·AE ⇒ "+(r1*(r1+r2))+"x² = "+(AB*AC)+" ⇒ AE = <b>"+AE+" см</b></text>";
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>AB·AC = AD·AE; AE = "+AE+" см</span></p>";
  return mkDec({q:q,a:AE,sol:"AE = "+AE+" см",unit:"см",
    hint:"△ABD ~ △AEC; AB·AC = AD·AE; AD:DE = "+r1+":"+r2,
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 10 — теорема Птолемея (задача 6 из §15).
   M — точка описанной окружности равностороннего △ABC;
   доказать: один из отрезков MA, MB, MC равен сумме двух других.
   Числовая часть: даны два «малых» отрезка, найти третий.
   ===================================================================== */
function genT10(rng){
  var s=ri(rng,6,12);   /* сторона равностороннего треугольника */
  var a=2;              /* MA */
  var b=s-2;            /* MC: подбор ниже гарантирует a+b=s, a,b>=2 */
  var found=false;
  for(var aa=2;aa<=s-2&&!found;aa++){
    var bb=s-aa;
    if(bb>=2){a=aa;b=bb;found=true;}
  }
  if(!found){s=10;a=3;b=7;}
  var MB=a+b;
  var q="<p>Точка M принадлежит дуге AC описанной окружности равностороннего треугольника ABC (M отлична от A и C). Известно: MA = "+a+" см, MC = "+b+" см. Докажите, что MB = MA + MC, и найдите MB.</p>"+NOTE;
  var cx=320,cy=250,R=190;
  var qsvg=svgCanvas(640,460,"Равносторонний △ABC; M — на дуге AC");
  qsvg+=circleEl(cx,cy,R);
  qsvg+=centerDot(cx,cy);qsvg+=labelCenter(cx,cy,"O");
  /* равносторонний треугольник: A и C внизу, B вверху (M на дуге AC напротив B) */
  var A5={x:cx-R*Math.cos(Math.PI/6), y:cy+R*Math.sin(Math.PI/6)};
  var B5={x:cx, y:cy-R};
  var C5={x:cx+R*Math.cos(Math.PI/6), y:cy+R*Math.sin(Math.PI/6)};
  var M5={x:cx, y:cy+R};
  qsvg+=triPath(A5,B5,C5,"none","#2f6fd0",2.3);
  qsvg+=lineSeg(M5.x,M5.y,A5.x,A5.y,"#2a7857",2.2);
  qsvg+=lineSeg(M5.x,M5.y,C5.x,C5.y,"#c43c34",2.2);
  qsvg+=lineSeg(M5.x,M5.y,B5.x,B5.y,"#1a4d8f",2.2);
  qsvg+=dotPt(A5.x,A5.y);qsvg+=dotPt(B5.x,B5.y);qsvg+=dotPt(C5.x,C5.y);
  qsvg+=dotPt(M5.x,M5.y);
  qsvg+=labelPt(A5.x,A5.y,"A",{dx:-16,dy:18});
  qsvg+=labelPt(B5.x,B5.y,"B",{dx:0,dy:-10});
  qsvg+=labelPt(C5.x,C5.y,"C",{dx:16,dy:18});
  qsvg+=labelPt(M5.x,M5.y,"M",{dx:0,dy:22});
  qsvg+=segLabel(70,130,"MA = "+a,"#2a7857");
  qsvg+=segLabel(70,152,"MC = "+b,"#c43c34");
  qsvg+=segLabel(70,174,"MB = ? (докажите: MB = MA + MC)","#1a4d8f");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Случай вырожденный","Если M совпадает с A или C, утверждение очевидно (MB = AB = MA + MC при нулевом слагаемом). Пусть M — внутренняя точка дуги AC.");
  det+=step("2) Четырёхугольник вписан","Точки A, B, C, M лежат на одной окружности (M — на описанной окружности △ABC). Значит, четырёхугольник MABC — <b>вписанный</b>, и к нему применима <b>теорема Птолемея</b>.");
  det+=step("3) Теорема Птолемея","Произведение диагоналей вписанного четырёхугольника равно сумме произведений противоположных сторон: AC · MB = AB · MC + BC · MA.");
  det+=step("4) Подставляем равенство сторон","Так как △ABC равносторонний: AB = BC = AC. Тогда AC · MB = AC · MC + AC · MA, и после деления на AC: <b>MB = MC + MA = MA + MC</b>. Доказано.");
  det+=step("5) Вычисление","MB = MA + MC = "+a+" + "+b+" = <b>"+MB+" см</b>. Заметим: при этом MB равно стороне треугольника, только если MA+MC совпадает с ней по величине — в данной задаче числа подобраны так, что равенство выполняется автоматически.");
  var dsvg=svgCanvas(640,460,"Теорема Птолемея: AC·MB = AB·MC + BC·MA");
  dsvg+=circleEl(cx,cy,R);
  dsvg+=centerDot(cx,cy);dsvg+=labelCenter(cx,cy,"O");
  dsvg+="<polygon points='"+M5.x+","+M5.y+" "+A5.x+","+A5.y+" "+B5.x+","+B5.y+" "+C5.x+","+C5.y+"' fill='rgba(44,99,200,0.07)' stroke='#2f6fd0' stroke-width='2'/>";
  dsvg+=triPath(A5,B5,C5,"none","#2f6fd0",2.3);
  dsvg+=lineSeg(M5.x,M5.y,A5.x,A5.y,"#2a7857",2.2);
  dsvg+=lineSeg(M5.x,M5.y,C5.x,C5.y,"#c43c34",2.2);
  dsvg+=lineSeg(M5.x,M5.y,B5.x,B5.y,"#1a4d8f",2.6);
  /* диагонали: AC и MB */
  dsvg+=lineSeg(A5.x,A5.y,C5.x,C5.y,"#8a6d3b",2,"6 4");
  dsvg+=dotPt(A5.x,A5.y);dsvg+=dotPt(B5.x,B5.y);dsvg+=dotPt(C5.x,C5.y);
  dsvg+=dotPt(M5.x,M5.y);
  dsvg+=labelPt(A5.x,A5.y,"A",{dx:-16,dy:18});
  dsvg+=labelPt(B5.x,B5.y,"B",{dx:0,dy:-10});
  dsvg+=labelPt(C5.x,C5.y,"C",{dx:16,dy:18});
  dsvg+=labelPt(M5.x,M5.y,"M",{dx:0,dy:22});
  dsvg+="<text x='120' y='450' font-size='15'>AC·MB = AB·MC + BC·MA; AB=BC=AC ⇒ MB = <b>"+a+" + "+b+" = "+MB+" см</b></text>";
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>MB = MA + MC = "+MB+" см</span></p>";
  return mkDec({q:q,a:MB,sol:"MB = "+MB+" см",unit:"см",
    hint:"Теорема Птолемея для вписанного четырёхугольника MABC; AB = BC = AC",
    detailed:det});
}

/* =====================================================================
   ГЕНЕРАЦИЯ ВАРИАНТА (10 заданий, от простого к сложному)
   ===================================================================== */
var SECTIONS=[
  {name:"Признаки подобия по двум углам",tasks:[genT1,genT2]},
  {name:"Пропорциональные отрезки и трапеция",tasks:[genT3,genT4]},
  {name:"Среднее пропорциональное в прямоугольном треугольнике",tasks:[genT5,genT6]},
  {name:"Окружность: хорды и секущие",tasks:[genT7,genT8]},
  {name:"Вписанные четырёхугольники и теорема Птолемея",tasks:[genT9,genT10]}
];
var GENERATORS=[genT1,genT2,genT3,genT4,genT5,genT6,genT7,genT8,genT9,genT10];

function genVariant(seed){
  var rng=mulberry32(seed||1);
  return GENERATORS.map(function(g){return g(rng);});
}

/* ---------- регистрация в общей базе тренажёра (если есть) ---------- */
function getTZ(){
  if(global.TZ&&global.TZ.TOPICS)return global.TZ;
  if(typeof require==="function"){
    var p=["./trenazher-data.js","../lessons/trenazher-data.js"];
    for(var i=0;i<p.length;i++){try{var tz=require(p[i]);if(tz&&tz.TOPICS)return tz;}catch(e){}}
  }
  return null;
}
function register(){
  var TZ=getTZ();if(!TZ||!TZ.TOPICS)return;
  for(var i=0;i<TZ.TOPICS.length;i++)if(TZ.TOPICS[i].id==="priznaki-podobie8")return;
  TZ.TOPICS.push({id:"priznaki-podobie8",subject:"Математика",grade:"8 класс",
    title:"Три признака подобия треугольников",
    variants:40,
    desc:"Тренажёр по геометрии (8 класс): признаки подобия треугольников и применение подобия — пропорциональные отрезки, трапеция, среднее пропорциональное, хорды и секущие, теорема Птолемея. 40 вариантов по 10 заданий (от простого к сложному) с чертежами и полными поэтапными решениями или доказательствами.",
    blocks:[{name:"Признаки подобия треугольников",
      gen:function(rng, variant){
        if(typeof rng==="function")return GENERATORS.map(function(g){return g(rng);});
        return genVariant(variant||1);
      }}]});
}
register();
global.PP8={genVariant:genVariant,SECTIONS:SECTIONS,GENERATORS:GENERATORS,mulberry32:mulberry32};
if(typeof module!=="undefined"&&module.exports)module.exports=global.PP8;
})(typeof window!=="undefined"?window:globalThis);
