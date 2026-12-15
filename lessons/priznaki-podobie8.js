/* =====================================================================
   Тренажёр · 8 класс · Геометрия · Признаки подобия треугольников
   и применение подобия (прототипы — §15 учебника, 8klg.pdf).
   40 вариантов × 10 заданий, от простого к сложному.
   В каждом задании: чертёж условия + подробное поэтапное решение
   (или доказательство) с чертежом. Пропорции записываются вертикальными
   дробями (класс .frac из trenazher.html).
   1–2: пары подобных треугольников по двум углам (15.1, 15.3, 15.21).
   3–4: пропорциональные отрезки (15.4), трапеция с диагоналями (15.6, 15.9).
   5–6: высота к гипотенузе, среднее пропорциональное (§19),
        параллелограмм и продолжение стороны (15.5, 15.16).
   7:   практическое подобие: тень и фотоаппарат (15.19, 15.20).
   8:   средняя линия треугольника, периметры подобных (§15).
   9:   отношение площадей подобных треугольников (k²).
   10:  доказательство через обобщённую теорему Фалеса + средняя линия.
   Задач с окружностями в тренажёре нет (по требованию — только
   треугольники, параллелограммы, трапеции и практические сюжеты).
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
  /* Чертёж по условию-решению: B, D, C — на одной прямой (луч из B направо),
     ED ∥ BC, поэтому ∠EDB = ∠DBC и ∠BED = ∠BDC — соответственные.
     △EDB ~ △BCD: E ↔ C, D ↔ B, B ↔ D; k = BD : BC… нет: k=BC/DB
     ВЕРНЕЕ: △EDB ~ △CBD по двум углам (D↔C, B↔B, E↔D). */
  var Bx=80,By=330, Cx=430,Cy=330, Dx=180,Dy=330;   /* B, D, C на одной горизонтали */
  var Ex=280,Ey=230;                                 /* E над D */
  var Ax=380,Ay=90;                                  /* A над C */
  var q="<p>На рисунке ED ∥ BC, точка D лежит на луче BC. Подобны ли треугольники EDB и ABC? В случае утвердительного ответа найдите сторону AB, если ED = "+small+" см, BC : DB = "+k+" : 1 (больший треугольник — ABC).</p>"+NOTE;
  var qsvg=svgCanvas(640,420,"Дано: ED ∥ BC; D ∈ BC; BC : DB = "+k+" : 1");
  qsvg+=triPath({x:Ex,y:Ey},{x:Dx,y:Dy},{x:Bx,y:By},"none","#2a7857",2.4);
  qsvg+=triPath({x:Ax,y:Ay},{x:Bx,y:By},{x:Cx,y:Cy},"none","#2f6fd0",2.4);
  qsvg+=lineSeg(Bx,By,Cx,Cy,"#888",1.6,"2 5");     /* прямая BC под малым треугольником */
  qsvg+=markSeg(Ex,Ey,Dx,Dy,1,"#2a7857");
  qsvg+=markSeg(Bx,By,Cx,Cy,1,"#2a7857");
  qsvg+=angleArc(Dx,Dy, Bx,By, Ex,Ey, "α","#dc503c",26);
  qsvg+=dotPt(Bx,By);qsvg+=dotPt(Cx,Cy);qsvg+=dotPt(Dx,Dy);
  qsvg+=dotPt(Ex,Ey);qsvg+=dotPt(Ax,Ay);
  qsvg+=labelPt(Ax,Ay,"A",{dx:-8,dy:-10});
  qsvg+=labelPt(Bx,By,"B",{dx:-14,dy:20});
  qsvg+=labelPt(Cx,Cy,"C",{dx:12,dy:20});
  qsvg+=labelPt(Dx,Dy,"D",{dx:-4,dy:20});
  qsvg+=labelPt(Ex,Ey,"E",{dx:-14,dy:-6});
  qsvg+=segLabel((Ex+Dx)/2-10,(Ey+Dy)/2-14,"ED = "+small+" см","#2a7857");
  qsvg+=segLabel((Ax+Bx)/2-60,(Ay+By)/2+16,"AB = ?","#2f6fd0");
  qsvg+=segLabel((Dx+Cx)/2-20,By+44,"BC = ?","#2f6fd0");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Два угла","ED ∥ BC и D лежит на луче BC. Угол "+ang("EBD")+" = "+ang("ABC")+" — общий: луч BE у обоих треугольников один, а стороны BD и BC лежат на одной прямой. Угол "+ang("EDB")+" = "+ang("ACB")+": оба опираются на прямые ED и BC — это соответственные углы при параллельных ED ∥ BC (секущая — прямая BC, на которой лежит D).");
  det+=step("2) Признак подобия","Два угла одного треугольника равны двум углам другого. По <b>первому признаку подобия</b> △EDB ~ △ABC (соответствие: E ↔ C, D ↔ B, B ↔ A).");
  det+=step("3) Соответствие сторон","Из соответствия вершин E ↔ C, D ↔ B, B ↔ A: сторона AB сходственна стороне ED, а BC сходственна DB. Отношение сходственных сторон (большой треугольник к малому): k = BC : DB = "+k+" : 1 = "+k+".");
  det+=step("4) Вычисление","Из подобия AB : ED = k (пара сходственных сторон AB и ED): AB = k · ED = "+k+" · "+small+" = <b>"+big+" (см)</b>.");
  var dsvg=svgCanvas(640,420,"△EDB ~ △ABC (I признак: общий ∠B + соответственные при ED ∥ BC)");
  dsvg+=triPath({x:Ex,y:Ey},{x:Dx,y:Dy},{x:Bx,y:By},"rgba(42,120,87,0.10)","#2a7857",2.4);
  dsvg+=triPath({x:Ax,y:Ay},{x:Bx,y:By},{x:Cx,y:Cy},"rgba(44,99,200,0.08)","#2f6fd0",2.4);
  dsvg+=lineSeg(Bx,By,Cx,Cy,"#888",1.6,"2 5");
  dsvg+=angleArc(Dx,Dy, Bx,By, Ex,Ey, "α","#dc503c",26);
  dsvg+=dotPt(Bx,By);qsvg+=dotPt(Cx,Cy);dsvg+=dotPt(Dx,Dy);
  dsvg+=dotPt(Ex,Ey);dsvg+=dotPt(Ax,Ay);
  dsvg+=labelPt(Ax,Ay,"A",{dx:-8,dy:-10});
  dsvg+=labelPt(Bx,By,"B",{dx:-14,dy:20});
  dsvg+=labelPt(Cx,Cy,"C",{dx:12,dy:20});
  dsvg+=labelPt(Dx,Dy,"D",{dx:-4,dy:20});
  dsvg+=labelPt(Ex,Ey,"E",{dx:-14,dy:-6});
  dsvg+="<text x='140' y='60' font-size='14' fill='#2a7857' font-weight='700'>△EDB (малый)</text>";
  dsvg+="<text x='390' y='70' font-size='14' fill='#2f6fd0' font-weight='700'>△ABC (большой)</text>";
  dsvg+="<text x='160' y='400' font-size='14'>AB = k · ED = "+k+" · "+small+" = <b>"+big+" см</b></text>";
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>треугольники подобны; AB = "+big+" см</span></p>";
  return mkDec({q:q,a:big,sol:"AB = "+big+" см",unit:"см",
    hint:"∠B общий; ∠EDB = ∠BCA-положению… см. разбор: соответственные углы при ED ∥ BC; k = "+k,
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
  var v=(kind==="прямой")?90:(kind==="тупой")?ri(rng,100,112):ri(rng,30,80);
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
    var sc=(kind==="тупой")?95:150;   /* tan(56°)≈1.48 — уменьшаем, чтобы не выйти за холст */
    qsvg+=isoTri(180,265,v,sc,"#2f6fd0","△ABC","угол при вершине "+v+"°");
    qsvg+=isoTri(460,265,v,Math.round(sc*0.66),"#2a7857","△A₁B₁C₁","такой же угол при вершине");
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
  var A=ri(rng,4,12), B=ri(rng,4,16);
  /* x = AC: обобщённая теорема Фалеса — AB/BD = AC/CE.
     Целые числа: пусть доли AB=a·u, BD=b·u; AC=a·w, CE=b·w.
     Проще: AB/BD = AC/CE = A/B (несократимая дробь A':B').
     Зададим AC и CE кратными A и B: AC=A·t, CE=B·t → AB/BD=A/B ✓.
     Тогда в задаче даны AB, BD, CE=B·t; найти AC=A·t. */
  var gg=gcd(A,B), A2=A/gg, B2=B/gg;
  var t=ri(rng,2,6);
  var Ck=B2*t;      /* CE */
  var x=A2*t;       /* AC — искомое */
  var q="<p>Стороны угла с вершиной A пересечены параллельными прямыми BC и DE (B и D — на одной стороне угла, C и E — на другой). Известно: AB = "+A+" см, BD = "+B+" см, CE = "+Ck+" см. Найдите отрезок AC.</p>"+NOTE;
  /* Чертёж: настоящий угол с вершиной A; сторона AB — левый луч (вверх-влево),
     сторона AC — правый луч (вправо). BC и DE — параллельные «поперечины». */
  var Ax=320,Ay=380;
  var dirL={x:-1,y:-0.55}, dirR={x:1,y:-0.28};   /* два разных луча — настоящий угол */
  function pt(dir,t){return {x:Ax+dir.x*t*300, y:Ay+dir.y*t*300};}
  var Bp=pt(dirL,0.25), Cp=pt(dirR,0.45);
  var Dp=pt(dirL,0.55), Ep=pt(dirR,0.85);
  var qsvg=svgCanvas(640,440,"Дано: BC ∥ DE; AB = "+A+", BD = "+B+", CE = "+Ck);
  /* стороны угла — до края холста */
  qsvg+=lineSeg(Ax,Ay, Ax+dirL.x*330, Ay+dirL.y*330,"#2f6fd0",2.2);
  qsvg+=lineSeg(Ax,Ay, Ax+dirR.x*330, Ay+dirR.y*330,"#2f6fd0",2.2);
  qsvg+=lineSeg(Bp.x,Bp.y,Cp.x,Cp.y,"#2a7857",2.4);
  qsvg+=lineSeg(Dp.x,Dp.y,Ep.x,Ep.y,"#c43c34",2.4);
  qsvg+=markSeg((Bp.x+Cp.x)/2,(Bp.y+Cp.y)/2,(Bp.x+Cp.x)/2+1,(Bp.y+Cp.y)/2+1,1,"#2a7857");
  qsvg+=markSeg((Dp.x+Ep.x)/2,(Dp.y+Ep.y)/2,(Dp.x+Ep.x)/2+1,(Dp.y+Ep.y)/2+1,1,"#c43c34");
  qsvg+=dotPt(Ax,Ay);qsvg+=dotPt(Bp.x,Bp.y);qsvg+=dotPt(Cp.x,Cp.y);
  qsvg+=dotPt(Dp.x,Dp.y);qsvg+=dotPt(Ep.x,Ep.y);
  qsvg+=labelPt(Ax,Ay,"A",{dx:-10,dy:24});
  qsvg+=labelPt(Bp.x,Bp.y,"B",{dx:-14,dy:-2});
  qsvg+=labelPt(Cp.x,Cp.y,"C",{dx:12,dy:-4});
  qsvg+=labelPt(Dp.x,Dp.y,"D",{dx:-16,dy:-2});
  qsvg+=labelPt(Ep.x,Ep.y,"E",{dx:14,dy:-4});
  qsvg+=segLabel((Ax+Bp.x)/2-46,(Ay+Bp.y)/2-6,"AB = "+A,"#2f6fd0");
  qsvg+=segLabel((Bp.x+Dp.x)/2-70,(Bp.y+Dp.y)/2+2,"BD = "+B,"#2f6fd0");
  qsvg+=segLabel((Cp.x+Ep.x)/2-60,(Cp.y+Ep.y)/2+20,"CE = "+Ck,"#2f6fd0");
  qsvg+=segLabel((Ax+Cp.x)/2-40,(Ay+Cp.y)/2+30,"AC = ?","#1a4d8f");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Что дано","Угол с вершиной A пересечён параллельными прямыми BC и DE. На одной стороне угла: AB = "+A+", BD = "+B+" (значит AD = AB + BD = "+(A+B)+"); на другой стороне: CE = "+Ck+". Ищем AC.");
  det+=step("2) Теорема","По обобщённой теореме Фалеса параллельные прямые, пересекающие стороны угла, отсекают <b>пропорциональные отрезки</b>:"+prop("AB","AD","AC","AE"));
  det+=step("3) Выражаем AE","AE = AC + CE = x + "+Ck+". Подставляем: "+vfrac(A,(A+B))+" = "+vfrac("x","x + "+Ck)+".");
  det+=step("4) Решаем уравнение",""+A+"·(x + "+Ck+") = "+(A+B)+"·x → "+(A*Ck)+" + "+A+"x = "+(A+B)+"x → "+(A*Ck)+" = "+B+"x → x = "+vfrac((A*Ck),B,true)+" = <b>"+x+"</b>.");
  det+=step("5) Проверка","AB : AD = "+A+" : "+(A+B)+"; AC : AE = "+x+" : "+(x+Ck)+" = "+vfrac(x,(x+Ck),true)+" — отношение то же ✓.");
  var dsvg=svgCanvas(640,440,"Обобщённая теорема Фалеса: AB : AD = AC : AE");
  dsvg+=lineSeg(Ax,Ay, Ax+dirL.x*330, Ay+dirL.y*330,"#2f6fd0",2.2);
  dsvg+=lineSeg(Ax,Ay, Ax+dirR.x*330, Ay+dirR.y*330,"#2f6fd0",2.2);
  dsvg+=lineSeg(Bp.x,Bp.y,Cp.x,Cp.y,"#2a7857",2.4);
  dsvg+=lineSeg(Dp.x,Dp.y,Ep.x,Ep.y,"#c43c34",2.4);
  /* выделяем искомый отрезок AC */
  dsvg+=lineSeg(Ax,Ay,Cp.x,Cp.y,"#1a4d8f",3.6,"6 5");
  dsvg+=dotPt(Ax,Ay);dsvg+=dotPt(Bp.x,Bp.y);dsvg+=dotPt(Cp.x,Cp.y);
  dsvg+=dotPt(Dp.x,Dp.y);dsvg+=dotPt(Ep.x,Ep.y);
  dsvg+=labelPt(Ax,Ay,"A",{dx:-10,dy:24});
  dsvg+=labelPt(Bp.x,Bp.y,"B",{dx:-14,dy:-2});
  dsvg+=labelPt(Cp.x,Cp.y,"C",{dx:12,dy:-4});
  dsvg+=labelPt(Dp.x,Dp.y,"D",{dx:-16,dy:-2});
  dsvg+=labelPt(Ep.x,Ep.y,"E",{dx:14,dy:-4});
  dsvg+="<text x='130' y='430' font-size='15'>"+prop("AB","AD","AC","AE")+" ⇒ AC = <b>"+x+" см</b></text>";
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>AC = "+x+" см</span></p>";
  return mkDec({q:q,a:x,sol:"AC = "+x+" см",unit:"см",
    hint:"Обобщённая теорема Фалеса: AB : AD = AC : AE; AE = AC + CE",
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
  /* O — истинное пересечение диагоналей AC и BD (черновой O удалён).
     Для A(-a,0),B(-b,h),C(b,h),D(a,0) пересечение делит AC в отношении AD:BC — честно. */
  function interSeg(p1,p2,p3,p4){
    var x1=p1.x,y1=p1.y,x2=p2.x,y2=p2.y,x3=p3.x,y3=p3.y,x4=p4.x,y4=p4.y;
    var d=(x1-x2)*(y3-y4)-(y1-y2)*(x3-x4);
    if(Math.abs(d)<1e-9)return null;
    return {x:((x1*y2-y1*x2)*(x3-x4)-(x1-x2)*(x3*y4-y3*x4))/d,
            y:((x1*y2-y1*x2)*(y3-y4)-(y1-y2)*(x3*y4-y3*x4))/d};
  }
  var O2=interSeg(A,C,B,D);
  if(!O2){var t0=AD/(AD+BC);O2={x:A.x+(C.x-A.x)*t0,y:A.y+(C.y-A.y)*t0};}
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
  var CE=ri(rng,4,9), DE=ri(rng,3,8);
  /* Подобие △BCE ~ △FDE (BC ∥ AD): BE/FE = CE/DE, BC/FD = CE/DE.
     Целые числа: BE = m·CE → FE = m·DE; BC = AD = n·CE → FD = n·DE;
     AF = AD + FD = n·(CE + DE). */
  var m=ri(rng,2,5), n=ri(rng,3,7);
  var BE2=m*CE, EF=m*DE, AD2=n*CE, FD=n*DE, AF=n*(CE+DE);
  var q="<p>На стороне CD параллелограмма ABCD отметили точку E. Прямая BE пересекает прямую AD в точке F (F лежит на продолжении стороны AD за точку D). Известно: CE = "+CE+" см, DE = "+DE+" см, BE = "+BE2+" см, AF = "+AF+" см. Найдите отрезки EF и FD.</p>"+NOTE;
  /* Чертёж строится от точки F — так F гарантированно в холсте.
     Параллелограмм: A(90,300) B(150,140) C(500,140) D(440,300);
     прямая AD продолжается за D до F(560,370); E — на CD;
     E подбирается на CD так, чтобы прямая BE попадала точно в F. */
  var Ax=90,Ay=300,Bx=150,By=140,Cx=500,Cy=140,Dx=440,Dy=300;
  var F={x:560,y:300};   /* F — на прямой AD (y=300), за точкой D */
  /* E = пересечение прямой BF с отрезком CD; отрезок CD: C + u·(D−C), u∈(0,1) */
  var CDrx=(Dx-Cx), CDry=(Dy-Cy);
  var vBFx=(F.x-Bx), vBFy=(F.y-By);
  var det=CDrx*vBFy-CDry*vBFx;
  var u=((Bx-Cx)*vBFy-(By-Cy)*vBFx)/det;
  var E={x:Cx+CDrx*u, y:Cy+CDry*u};
  var qsvg=svgCanvas(640,470,"Дано: CE = "+CE+", DE = "+DE+", BE = "+BE2+", AF = "+AF);
  qsvg+="<polygon points='"+Ax+","+Ay+" "+Bx+","+By+" "+Cx+","+Cy+" "+Dx+","+Dy+"' fill='none' stroke='#2f6fd0' stroke-width='2.2'/>";
  qsvg+=lineSeg(Bx,By,E.x,E.y,"#2a7857",2.4);              /* BE — внутри */
  qsvg+=lineSeg(E.x,E.y,F.x,F.y,"#2a7857",2,"4 4");         /* EF — пунктир */
  qsvg+=lineSeg(Dx,Dy,F.x,F.y,"#c43c34",2,"4 4");           /* DF — часть продолжения AD */
  qsvg+=dotPt(Ax,Ay);qsvg+=dotPt(Bx,By);qsvg+=dotPt(Cx,Cy);qsvg+=dotPt(Dx,Dy);
  qsvg+=dotPt(E.x,E.y);qsvg+=dotPt(F.x,F.y);
  qsvg+=labelPt(Ax,Ay,"A",{dx:-16,dy:5});
  qsvg+=labelPt(Bx,By,"B",{dx:-16,dy:-8});
  qsvg+=labelPt(Cx,Cy,"C",{dx:12,dy:-8});
  qsvg+=labelPt(Dx,Dy,"D",{dx:14,dy:5});
  qsvg+=labelPt(E.x,E.y,"E",{dx:12,dy:-4});
  qsvg+=labelPt(F.x,F.y,"F",{dx:12,dy:16});
  qsvg+=segLabel((Bx+E.x)/2-84,(By+E.y)/2+8,"BE = "+BE2,"#2a7857");
  qsvg+=segLabel((E.x+F.x)/2+16,(E.y+F.y)/2+30,"EF = ?","#2a7857");
  qsvg+=segLabel((Dx+F.x)/2-12,(Dy+F.y)/2+30,"FD = ?","#c43c34");
  qsvg+=segLabel((Dx+Cx)/2-20,Dy-16,"CE = "+CE+", DE = "+DE,"#8a6d3b");
  qsvg+=segLabel(Ax+30,Ay+40,"AF = "+AF,"#1a4d8f");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Какие треугольники подобны","BC ∥ AD (стороны параллелограмма), прямая BE — секущая. Поэтому "+ang("CBE")+" = "+ang("DFE")+" и "+ang("BCE")+" = "+ang("FDE")+" (накрест лежащие). Значит, △BCE ~ △FDE по двум углам (соответствие: B ↔ F, C ↔ D, E ↔ E).");
  det+=step("2) Пропорция","Из подобия: "+prop("BE","FE","CE","DE")+", то есть k = CE : DE = "+vfrac(CE,DE,true)+" (большой △BCE к малому △FDE).");
  det+=step("3) Находим EF","FE = BE · "+vfrac(DE,CE,true)+" = "+BE2+" · "+vfrac(DE,CE,true)+" = <b>"+EF+" см</b>.");
  det+=step("4) Находим FD","Той же паре треугольников принадлежат BC (большой) и FD (малый): "+prop("BC","FD","CE","DE")+". Так как BC = AD (свойство параллелограмма) и AD = AF − FD: обозначим FD = y, тогда BC = "+AF+" − y. Уравнение: "+vfrac((AF+" − y"),'y')+" = "+vfrac(CE,DE,true)+", откуда "+(AF)+" − y = y · "+vfrac(CE,DE,true)+", y = <b>"+FD+" см</b> (проверка: BC = "+(AF-FD)+" = n·CE ✓).");
  det+=step("5) Проверка","BE : FE = "+BE2+" : "+EF+" = "+vfrac(BE2,EF,true)+"; CE : DE = "+vfrac(CE,DE,true)+" — отношения совпадают ✓. BC = AD = "+(AF-FD)+", BC : FD = "+vfrac((AF-FD),FD,true)+" — то же отношение ✓.");
  var dsvg=svgCanvas(640,470,"△BCE ~ △FDE (BC ∥ AD, накрест лежащие углы)");
  dsvg+="<polygon points='"+Ax+","+Ay+" "+Bx+","+By+" "+Cx+","+Cy+" "+Dx+","+Dy+"' fill='none' stroke='#2f6fd0' stroke-width='2.2'/>";
  dsvg+="<polygon points='"+Bx+","+By+" "+Cx+","+Cy+" "+E.x+","+E.y+"' fill='rgba(42,120,87,0.10)' stroke='#2a7857' stroke-width='2'/>";
  dsvg+="<polygon points='"+F.x+","+F.y+" "+Dx+","+Dy+" "+E.x+","+E.y+"' fill='rgba(196,60,52,0.10)' stroke='#c43c34' stroke-width='2'/>";
  dsvg+=lineSeg(Bx,By,E.x,E.y,"#2a7857",2.4);
  dsvg+=lineSeg(E.x,E.y,F.x,F.y,"#2a7857",2,"4 4");
  dsvg+=dotPt(Ax,Ay);dsvg+=dotPt(Bx,By);dsvg+=dotPt(Cx,Cy);dsvg+=dotPt(Dx,Dy);
  dsvg+=dotPt(E.x,E.y);dsvg+=dotPt(F.x,F.y);
  dsvg+=labelPt(Ax,Ay,"A",{dx:-16,dy:5});
  dsvg+=labelPt(Bx,By,"B",{dx:-16,dy:-8});
  dsvg+=labelPt(Cx,Cy,"C",{dx:12,dy:-8});
  dsvg+=labelPt(Dx,Dy,"D",{dx:14,dy:5});
  dsvg+=labelPt(E.x,E.y,"E",{dx:12,dy:-4});
  dsvg+=labelPt(F.x,F.y,"F",{dx:12,dy:16});
  dsvg+="<text x='140' y='460' font-size='15'>"+prop("BE","FE","CE","DE")+" ⇒ EF = <b>"+EF+"</b>; FD = <b>"+FD+"</b></text>";
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>EF = "+EF+" см, FD = "+FD+" см</span></p>";
  return mkDec({q:q,a:EF,sol:"EF = "+EF+"; FD = "+FD,unit:"см (EF)",
    hint:"△BCE ~ △FDE (BC ∥ AD); BE/FE = CE/DE; BC = AD",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 7 — практическое подобие: тень и высота (15.19, 15.20).
   Два случая: тень(шест/человек) и фотоаппарат/дерево. Без окружностей.
   ===================================================================== */
function genT7(rng){
  var mode=pick(rng,["shadow","photo"]);
  if(mode==="shadow"){
    /* шест h1 с тенью s1, дерево с тенью s2 (в одно время дня) */
    var h1=pick(rng,[1.5,1.6,1.7,1.8,2]);   /* рост человека/шест, м */
    var s1=ri(rng,2,9);                      /* тень шеста, м */
    var k=ri(rng,3,9);                       /* дерево в k раз дальше/тень больше */
    var s2=s1*k, H=h1*s2/s1;                 /* H = h1·s2/s1 */
    var q="<p>В солнечный день человек ростом "+h1+" м отбрасывает тень длиной "+s1+" м. Рядом стоит дерево, тень которого — "+s2+" м. Найдите высоту дерева (в метрах).</p>"+NOTE;
    /* чертёж: два прямоугольных треугольника — человек/тень и дерево/тень,
       солнечные лучи параллельны. Масштаб один: 1 м = sc px. */
    var qsvg=svgCanvas(640,330,"Солнечные лучи параллельны — треугольники подобны");
    var gx=110,gy=270;                       /* земля */
    var sc=Math.min(50, 210/(h1*k), 90/h1);  /* дерево ≤210px, человек ≤90px */
    qsvg+=lineSeg(60,gy,600,gy,"#8a6d3b",2.2);
    /* человек: столбик высоты h1 (в масштабе sc) */
    var ph=h1*sc;
    qsvg+=lineSeg(gx,gy,gx,gy-ph,"#2f6fd0",3);
    qsvg+=dotPt(gx,gy-ph);
    qsvg+=segLabel(Math.max(12,gx-88),gy-ph/2-6,"h = "+h1+" м","#2f6fd0");
    /* тень человека */
    var scS=Math.min(sc, 40/s1, 170/s2);     /* тени тоже в масштабе, но ≤40/170px */
    qsvg+=lineSeg(gx,gy,gx+s1*scS,gy,"#c43c34",2.6);
    qsvg+=segLabel(gx+16,gy+22,"тень = "+s1+" м","#c43c34");
    /* луч солнца к вершине столбика */
    qsvg+=lineSeg(gx+s1*scS,gy,gx,gy-ph,"#e0a63b",1.8,"5 5");
    /* дерево */
    var tx=430, th=h1*k*sc;
    qsvg+=lineSeg(tx,gy,tx,gy-th,"#2a7857",4);
    qsvg+=dotPt(tx,gy-th);
    qsvg+=segLabel(tx+14,gy-th/2,"H = ?","#2a7857");
    qsvg+=lineSeg(tx,gy,tx+s2*scS,gy,"#c43c34",2.6);
    qsvg+=segLabel(Math.min(tx+16,560),gy+22,"тень = "+s2+" м","#c43c34");
    var rayX=Math.min(tx+s2*scS,615);
    qsvg+=lineSeg(rayX,gy,tx,gy-th,"#e0a63b",1.8,"5 5");
    /* знак параллельности лучей */
    qsvg+=markSeg(gx+s1*scS,gy, gx,gy-ph, 1,"#e0a63b");
    qsvg+=markSeg(Math.min(tx+s2*scS,615),gy, tx,gy-th, 1,"#e0a63b");
    qsvg+=svgEnd();
    q+=qsvg;
    var det="";
    det+=step("1) Почему треугольники подобны","Человек и дерево перпендикулярны земле, солнечные лучи параллельны. Значит, оба прямоугольных треугольника (объект + тень + луч) имеют равные углы: прямой у земли и равный угол падения луча. По <b>первому признаку подобия</b> треугольники подобны.");
    det+=step("2) Пропорция","Отношение высоты к тени одинаково: "+prop("h","тень₁","H","тень₂")+", то есть "+prop(h1,s1,"H",s2)+".");
    det+=step("3) Вычисление","H = "+h1+" · "+vfrac(s2,s1)+" = "+h1+" · "+k+" = <b>"+fmt(H)+" м</b>.");
    var dsvg=svgCanvas(640,330,"H : тень дерева = h : тень человека");
    dsvg+=lineSeg(60,gy,600,gy,"#8a6d3b",2.2);
    dsvg+=lineSeg(gx,gy,gx,gy-ph,"#2f6fd0",3);
    dsvg+=lineSeg(gx+s1*scS,gy,gx,gy-ph,"#e0a63b",1.8,"5 5");
    dsvg+=lineSeg(tx,gy,tx,gy-th,"#2a7857",4);
    var rayX2=Math.min(tx+s2*scS,615);
    dsvg+=lineSeg(rayX2,gy,tx,gy-th,"#e0a63b",1.8,"5 5");
    dsvg+="<polygon points='"+gx+","+gy+" "+(gx+s1*scS)+","+gy+" "+gx+","+(gy-ph)+"' fill='rgba(44,99,200,0.08)' stroke='none'/>";
    dsvg+="<polygon points='"+tx+","+gy+" "+Math.min(tx+s2*scS,615)+","+gy+" "+tx+","+(gy-th)+"' fill='rgba(42,120,87,0.08)' stroke='none'/>";
    dsvg+="<text x='150' y='318' font-size='15'>"+prop("h","тень₁","H","тень₂")+" ⇒ H = <b>"+fmt(H)+" м</b></text>";
    dsvg+=svgEnd();
    det+="<div class='svg-center'>"+dsvg+"</div>";
    det+="<p><b>Ответ:</b> <span class='dz-code'>H = "+fmt(H)+" м</span></p>";
    return mkDec({q:q,a:H,sol:"H = "+fmt(H)+" м",unit:"м",
      hint:"h : тень₁ = H : тень₂ (подобные треугольники, лучи параллельны)",
      detailed:det});
  }
  /* фотоаппарат: изображение на плёнке/матрице (15.20) */
  var F=ri(rng,2,9);         /* фокусное расстояние, см */
  var d=F*ri(rng,3,12);      /* расстояние до предмета, см */
  var H=ri(rng,4,30);        /* высота предмета, см */
  var hImg=H*F/d;            /* высота изображения на матрице */
  var q="<p>Предмет высотой "+H+" см находится на расстоянии "+d+" см от объектива фотоаппарата с фокусным расстоянием "+F+" см. Найдите высоту изображения предмета на матрице (в см). Изображение считается действительным, расстояние от объектива до матрицы равно фокусному.</p>"+NOTE;
  var qsvg=svgCanvas(640,340,"Лучи через центр объектива — подобные треугольники");
  var y0=260, objX=90, lensX=400, filmX=560;
  var ph=H*4;                /* масштаб: 1 см = 4 px */
  var phImg=hImg*4;
  qsvg+=lineSeg(objX,y0,objX,y0-ph,"#2f6fd0",4);        /* предмет */
  qsvg+=lineSeg(objX,y0-ph,lensX,y0,"#e0a63b",2,"5 5"); /* луч через центр */
  qsvg+=lineSeg(lensX,y0,filmX,y0-phImg,"#c43c34",2,"5 5");
  qsvg+=lineSeg(filmX,y0,filmX,y0-phImg,"#2a7857",4);   /* изображение */
  qsvg+=lineSeg(objX-30,y0,filmX+30,y0,"#8a6d3b",2);    /* оптическая ось */
  /* объектив — линза */
  qsvg+="<ellipse cx='"+lensX+"' cy='"+(y0-40)+"' rx='10' ry='46' fill='rgba(224,166,59,0.25)' stroke='#e0a63b' stroke-width='2'/>";
  qsvg+=dotPt(objX,y0-ph);qsvg+=dotPt(lensX,y0);qsvg+=dotPt(filmX,y0-phImg);
  qsvg+=segLabel(Math.max(12,objX-96),y0-ph/2,"H = "+H+" см","#2f6fd0");
  qsvg+=segLabel((objX+lensX)/2-30,y0+22,"d = "+d+" см","#8a6d3b");
  qsvg+=segLabel((lensX+filmX)/2-70,y0+22,"F = "+F+" см","#8a6d3b");
  qsvg+=segLabel(filmX+10,y0-phImg/2,"h = ?","#2a7857");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Какие треугольники подобны","Луч, идущий от вершины предмета через <b>центр объектива</b>, не преломляется. Он образует два прямоугольных треугольника с общим углом у центра объектива: один — с предметом (катеты H и d), другой — с изображением (катеты h и F).");
  det+=step("2) Пропорция",""+prop("H","d","h","F")+", откуда h = H · F / d.");
  det+=step("3) Вычисление","h = "+H+" · "+F+" / "+d+" = "+vfrac((H*F),d,true)+" = <b>"+fmt(hImg)+" см</b>.");
  var dsvg=svgCanvas(640,340,"h : F = H : d");
  dsvg+=lineSeg(objX,y0,objX,y0-ph,"#2f6fd0",4);
  dsvg+=lineSeg(objX,y0-ph,lensX,y0,"#e0a63b",2,"5 5");
  dsvg+=lineSeg(lensX,y0,filmX,y0-phImg,"#c43c34",2,"5 5");
  dsvg+=lineSeg(filmX,y0,filmX,y0-phImg,"#2a7857",4);
  dsvg+="<polygon points='"+objX+","+y0+" "+lensX+","+y0+" "+objX+","+(y0-ph)+"' fill='rgba(44,99,200,0.08)' stroke='none'/>";
  dsvg+="<polygon points='"+lensX+","+y0+" "+filmX+","+y0+" "+filmX+","+(y0-phImg)+"' fill='rgba(42,120,87,0.08)' stroke='none'/>";
  dsvg+=lineSeg(objX-30,y0,filmX+30,y0,"#8a6d3b",2);
  dsvg+="<text x='140' y='325' font-size='15'>"+prop("H","d","h","F")+" ⇒ h = <b>"+fmt(hImg)+" см</b></text>";
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>h = "+fmt(hImg)+" см</span></p>";
  return mkDec({q:q,a:hImg,sol:"h = "+fmt(hImg)+" см",unit:"см",
    hint:"h : F = H : d — подобные треугольники на луче через центр объектива",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 8 — средняя линия треугольника и подобие (§15).
   MN — средняя линия: MN ∥ AC, MN = AC/2. Числа: периметр/сторона.
   ===================================================================== */
function genT8(rng){
  var mode=pick(rng,["side","perim"]);
  var AB=2*ri(rng,4,12), AC2=2*ri(rng,3,10), BC=2*ri(rng,3,10);
  var MN=AC2/2;
  var q;
  if(mode==="side"){
    q="<p>В треугольнике ABC точки M и K — середины сторон AB и BC. Известно: AC = "+AC2+" см, AB = "+AB+" см, BC = "+BC+" см. Найдите среднюю линию MK и периметр треугольника MBK.</p>"+NOTE;
  }else{
    q="<p>В треугольнике ABC точки M и K — середины сторон AB и BC. Периметр треугольника ABC равен "+(AB+AC2+BC)+" см. Найдите периметр треугольника MBK.</p>"+NOTE;
  }
  /* чертёж: A вверху, B внизу-слева, C внизу-справа; M на AB, K на BC */
  var Ax=250,Ay=60,Bx=90,By=330,Cx=470,Cy=330;
  var M={x:(Ax+Bx)/2,y:(Ay+By)/2}, K={x:(Bx+Cx)/2,y:(By+Cy)/2};
  var qsvg=svgCanvas(640,400,"M и K — середины сторон; MK — средняя линия");
  qsvg+=triPath({x:Ax,y:Ay},{x:Bx,y:By},{x:Cx,y:Cy},"none","#2f6fd0",2.4);
  qsvg+=lineSeg(M.x,M.y,K.x,K.y,"#2a7857",2.6);
  qsvg+=markSeg(M.x,M.y,K.x,K.y,2,"#2a7857");   /* двойные засечки — средняя линия */
  qsvg+=dotPt(Ax,Ay);qsvg+=dotPt(Bx,By);qsvg+=dotPt(Cx,Cy);
  qsvg+=dotPt(M.x,M.y);qsvg+=dotPt(K.x,K.y);
  qsvg+=labelPt(Ax,Ay,"A",{dx:0,dy:-10});
  qsvg+=labelPt(Bx,By,"B",{dx:-16,dy:16});
  qsvg+=labelPt(Cx,Cy,"C",{dx:14,dy:16});
  qsvg+=labelPt(M.x,M.y,"M",{dx:-18,dy:0});
  qsvg+=labelPt(K.x,K.y,"K",{dx:10,dy:20});
  qsvg+=segLabel((Ax+Bx)/2-64,(Ay+By)/2-8,"AB = "+AB,"#2f6fd0");
  qsvg+=segLabel((Bx+Cx)/2-10,By+34,"BC = "+BC,"#2f6fd0");
  qsvg+=segLabel((Ax+Cx)/2+40,(Ay+Cy)/2-6,"AC = "+AC2,"#8a6d3b");
  qsvg+=segLabel((M.x+K.x)/2-20,(M.y+K.y)/2-38,"MK = ?","#2a7857");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Средняя линия","M и K — середины сторон AB и BC, значит MK — <b>средняя линия</b> треугольника ABC. По теореме о средней линии: MK ∥ AC и MK = AC / 2.");
  det+=step("2) Почему это подобие","△MBK ~ △ABC по <b>второму признаку подобия</b>: "+prop("BM","BA")+" = "+prop("BK","BC")+" = 1/2 и угол B — общий. Коэффициент подобия k = 1/2 (малый к большому).");
  var MK=AC2/2, pMBK=(AB+BC+AC2)/2;
  if(mode==="side"){
    det+=step("3) Средняя линия","MK = AC / 2 = "+AC2+" / 2 = <b>"+MK+" см</b>.");
    det+=step("4) Периметр MBK","Периметры подобных треугольников относятся как k: P(MBK) = k · P(ABC) = 1/2 · ("+AB+" + "+BC+" + "+AC2+") = 1/2 · "+(AB+BC+AC2)+" = <b>"+pMBK+" см</b>.");
  }else{
    det+=step("3) Периметр","Периметры подобных треугольников относятся как коэффициент подобия: P(MBK) = k · P(ABC) = 1/2 · "+(AB+BC+AC2)+" = <b>"+pMBK+" см</b>.");
  }
  var dsvg=svgCanvas(640,400,"△MBK ~ △ABC, k = 1/2 (II признак: две пропорциональные стороны + общий угол)");
  dsvg+=triPath({x:Ax,y:Ay},{x:Bx,y:By},{x:Cx,y:Cy},"rgba(44,99,200,0.06)","#2f6fd0",2.2);
  dsvg+="<polygon points='"+M.x+","+M.y+" "+Bx+","+By+" "+K.x+","+K.y+"' fill='rgba(42,120,87,0.12)' stroke='#2a7857' stroke-width='2.4'/>";
  dsvg+=dotPt(Ax,Ay);dsvg+=dotPt(Bx,By);dsvg+=dotPt(Cx,Cy);
  dsvg+=dotPt(M.x,M.y);dsvg+=dotPt(K.x,K.y);
  dsvg+=labelPt(Ax,Ay,"A",{dx:0,dy:-10});
  dsvg+=labelPt(Bx,By,"B",{dx:-16,dy:16});
  dsvg+=labelPt(Cx,Cy,"C",{dx:14,dy:16});
  dsvg+=labelPt(M.x,M.y,"M",{dx:-18,dy:0});
  dsvg+=labelPt(K.x,K.y,"K",{dx:10,dy:20});
  dsvg+="<text x='150' y='390' font-size='15'>"+prop("BM","BA")+" = "+prop("BK","BC")+" = "+vfrac(1,2)+", ∠B общий ⇒ △MBK ~ △ABC, k = "+vfrac(1,2)+(mode==="side"?" ⇒ MK = AC/2 = <b>"+MK+" см</b>, P = <b>"+pMBK+" см</b>":" ⇒ P(MBK) = <b>"+pMBK+" см</b>")+"</text>";
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+(mode==="side"?"MK = "+MK+" см; P(MBK) = "+pMBK+" см":"P(MBK) = "+pMBK+" см")+"</span></p>";
  var ans=(mode==="side")?pMBK:pMBK;
  return mkDec({q:q,a:ans,sol:(mode==="side"?"MK = "+MK+"; P(MBK) = "+pMBK:"P(MBK) = "+pMBK),unit:"см (периметр MBK)",
    hint:"MK — средняя линия: MK = AC/2; △MBK ~ △ABC с k = 1/2",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 9 — отношение площадей подобных треугольников (§15).
   Дано k и площадь (или обратная задача), найти площадь.
   ===================================================================== */
function genT9(rng){
  var k=pick(rng,[2,3,4,5]);
  var S1=ri(rng,2,20)*k;    /* площадь малого — кратна, чтобы S2 целая */
  var S2=S1*k*k;
  var mode=pick(rng,["fwd","inv"]);
  var q,det,a;
  if(mode==="fwd"){
    q="<p>Треугольники A₁B₁C₁ и ABC подобны, причём AB : A₁B₁ = "+k+" (сторона большого относится к стороне малого как "+k+" : 1). Площадь меньшего треугольника равна "+S1+" см². Найдите площадь большего треугольника.</p>"+NOTE;
    a=S2;
  }else{
    q="<p>Два подобных треугольника имеют площади "+S2+" см² и "+S1+" см². Площадь меньшего — "+S1+" см². Найдите коэффициент подобия k (большой к малому), если известно, что сторона большего треугольника в k раз больше сходственной стороны меньшего.</p>"+NOTE;
    a=k;
  }
  /* чертёж: малый и большой треугольники рядом, один — увеличенная копия другого */
  /* малый треугольник и большой (k-кратный) с общим основанием на y=330;
     масштаб подбираем так, чтобы большой k·s ≤ 130px и влезал в холст */
  var base=[[0,0],[60,-90],[-50,-60]];          /* локальные координаты малого */
  var f=Math.min(1.1, 130/k/60, 130/k/50);      /* сторона малого ≤ 130/k */
  var small=base.map(function(p){return [180+p[0]*f, 330+p[1]*f];});
  var big=base.map(function(p){return [330+p[0]*f*k, 330+p[1]*f*k];});
  var qsvg=svgCanvas(640,400,"Подобные треугольники; k = "+k+" (большой к малому)");
  qsvg+=triPath({x:small[0][0],y:small[0][1]},{x:small[1][0],y:small[1][1]},{x:small[2][0],y:small[2][1]},"rgba(42,120,87,0.10)","#2a7857",2.2);
  qsvg+=triPath({x:big[0][0],y:big[0][1]},{x:big[1][0],y:big[1][1]},{x:big[2][0],y:big[2][1]},"rgba(44,99,200,0.07)","#2f6fd0",2.2);
  qsvg+=dotPt(small[0][0],small[0][1]);qsvg+=dotPt(small[1][0],small[1][1]);qsvg+=dotPt(small[2][0],small[2][1]);
  qsvg+=dotPt(big[0][0],big[0][1]);qsvg+=dotPt(big[1][0],big[1][1]);qsvg+=dotPt(big[2][0],big[2][1]);
  qsvg+=labelPt(small[1][0],small[1][1],"B₁",{dx:-16,dy:-4});
  qsvg+=labelPt(small[0][0],small[0][1],"A₁",{dx:-16,dy:14});
  qsvg+=labelPt(small[2][0],small[2][1],"C₁",{dx:-10,dy:20});
  qsvg+=labelPt(big[1][0],big[1][1],"B",{dx:10,dy:-8});
  qsvg+=labelPt(big[0][0],big[0][1],"A",{dx:-4,dy:18});
  qsvg+=labelPt(big[2][0],big[2][1],"C",{dx:8,dy:20});
  qsvg+="<text x='70' y='360' font-size='14' fill='#2a7857'>S₁ = "+S1+" см²</text>";
  qsvg+="<text x='420' y='90' font-size='14' fill='#2f6fd0'>"+(mode==="fwd"?"S = ? см²":"S = "+S2+" см²")+"</text>";
  qsvg+="<text x='230' y='45' font-size='14' fill='#555'>A₁B₁ : AB = 1 : "+k+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  det="";
  det+=step("1) Ключевая теорема","Площади подобных треугольников относятся как <b>квадрат коэффициента подобия</b>: "+vfrac("S₂","S₁")+" = k². Это следует из формулы площади: S = ½·a·b·sin γ — обе стороны увеличиваются в k раз, синус угла не меняется.");
  if(mode==="fwd"){
    det+=step("2) Подставляем","k = "+k+", значит S : S₁ = k² = "+(k*k)+". Тогда S = S₁ · k² = "+S1+" · "+(k*k)+" = <b>"+S2+" см²</b>.");
  }else{
    det+=step("2) Составляем отношение",""+vfrac(S2,S1)+" = k² = "+vfrac(S2,S1,true)+", и "+(S2/S1)+" = "+k+"². Значит k = <b>"+k+"</b>.");
    det+=step("3) Проверка","k = "+k+" ⇒ S : S₁ = "+(k*k)+": "+S2+" : "+S1+" = "+vfrac(S2,S1,true)+" = "+(k*k)+" ✓.");
  }
  var dsvg=svgCanvas(640,400,"S : S₁ = k² = "+(k*k));
  dsvg+=triPath({x:small[0][0],y:small[0][1]},{x:small[1][0],y:small[1][1]},{x:small[2][0],y:small[2][1]},"rgba(42,120,87,0.10)","#2a7857",2.2);
  dsvg+=triPath({x:big[0][0],y:big[0][1]},{x:big[1][0],y:big[1][1]},{x:big[2][0],y:big[2][1]},"rgba(44,99,200,0.07)","#2f6fd0",2.2);
  dsvg+="<text x='130' y='385' font-size='15'>S : S₁ = k² = "+k+"² = "+(k*k)+" ⇒ "+(mode==="fwd"?"S = <b>"+S2+" см²</b>":"k = <b>"+k+"</b>")+"</text>";
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+(mode==="fwd"?"S = "+S2+" см²":"k = "+k)+"</span></p>";
  return mkDec({q:q,a:a,sol:(mode==="fwd"?"S = "+S2+" см²":"k = "+k),unit:(mode==="fwd"?"см²":"k"),
    hint:"Площади подобных треугольников относятся как k²",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 10 — доказательство: медианы и подобие (метод опорной задачи).
   Точка M на медиане… Классика без окружностей: доказать, что квадрат
   медианы ma = (2b² + 2c² − a²)/4, вычислительная часть по формуле — НЕТ,
   сложно для 8 класса. Берём классическую задачу: D — середина BC,
   доказать, что △ABD и △ACD равновелики, и найти отношение площадей
   отсекаемых частью медианы. Проще и вернее: задача на биссектрису:
   BL — биссектриса ∠B. Доказать BL делит AC в отношении AB:BC
   (теорема о биссектрисе, доказательство через подобие и площади) —
   но это ∥-признак… Используем надёжную классику 8 класса:
   доказательство того, что прямая, параллельная стороне и проходящая
   через середину другой стороны, делит третью сторону пополам
   (обобщённая теорема Фалеса + подобие).
   ===================================================================== */
function genT10(rng){
  var AB=2*ri(rng,5,12);   /* чётные стороны для целых середин-длин */
  var AC=2*ri(rng,4,10);
  var BC=2*ri(rng,4,10);
  var q="<p>В треугольнике ABC точка M — середина стороны AB. Через M проведена прямая, параллельная стороне AC; она пересекает сторону BC в точке K. 1) Докажите, что K — середина BC. 2) Найдите MK, если AC = "+AC+" см, и периметр четырёхугольника AMKC, если AB = "+AB+" см и BC = "+BC+" см.</p>"+NOTE;
  /* чертёж: A слева-вниз, B справа-вниз, C вверху; M на AB, MK ∥ AC */
  var Ax=140,Ay=330,Bx=460,By=330,Cx=250,Cy=80;
  var M={x:(Ax+Bx)/2,y:(Ay+By)/2};
  /* K на BC: параметр t: K = B + t(C−B), MK ∥ AC ⇒ t=0.5; докажем */
  var t=0.5;
  var K={x:Bx+(Cx-Bx)*t, y:By+(Cy-By)*t};
  var qsvg=svgCanvas(640,420,"M — середина AB; MK ∥ AC");
  qsvg+=triPath({x:Ax,y:Ay},{x:Bx,y:By},{x:Cx,y:Cy},"none","#2f6fd0",2.4);
  qsvg+=lineSeg(M.x,M.y,K.x,K.y,"#2a7857",2.6);
  qsvg+=markSeg(M.x,M.y,Ax,Ay,2,"#c43c34");  /* равные половины AM=MB */
  qsvg+=markSeg(M.x,M.y,Bx,By,2,"#c43c34");
  qsvg+=markSeg(M.x,M.y,K.x,K.y,1,"#2a7857");/* параллельность MK ∥ AC */
  qsvg+=markSeg(Ax,Ay,Cx,Cy,1,"#2a7857");
  qsvg+=dotPt(Ax,Ay);qsvg+=dotPt(Bx,By);qsvg+=dotPt(Cx,Cy);
  qsvg+=dotPt(M.x,M.y);qsvg+=dotPt(K.x,K.y);
  qsvg+=labelPt(Ax,Ay,"A",{dx:-16,dy:16});
  qsvg+=labelPt(Bx,By,"B",{dx:14,dy:16});
  qsvg+=labelPt(Cx,Cy,"C",{dx:-8,dy:-12});
  qsvg+=labelPt(M.x,M.y,"M",{dx:-8,dy:22});
  qsvg+=labelPt(K.x,K.y,"K",{dx:10,dy:-8});
  qsvg+=segLabel((Ax+M.x)/2-40,Ay+16,"AM = MB","#c43c34");
  qsvg+=segLabel((M.x+K.x)/2-40,(M.y+K.y)/2-12,"MK = ?","#2a7857");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Подобие треугольников MBK и ABC","MK ∥ AC, MB лежит на AB, BK лежит на BC. Угол B — общий; "+ang("BMK")+" = "+ang("BAC")+" и "+ang("BKM")+" = "+ang("BCA")+" (соответственные при MK ∥ AC). По <b>первому признаку подобия</b> △MBK ~ △ABC (M ↔ A, K ↔ C).");
  det+=step("2) Доказательство: K — середина","Из подобия: "+prop("MB","AB")+" = "+prop("BK","BC")+". Так как M — середина AB, MB = AB/2, поэтому "+vfrac("MB","AB")+" = "+vfrac(1,2)+", и тогда BK = BC/2 — то есть <b>K — середина BC</b>. Пункт 1) доказан.");
  det+=step("3) Средняя линия","M и K — середины сторон AB и BC ⇒ MK — <b>средняя линия</b> треугольника. По теореме о средней линии MK = AC/2 = "+AC+"/2 = <b>"+(AC/2)+" см</b>. И это согласуется с подобием: MK : AC = 1 : 2.");
  var P=AB/2+(AC/2)+BC/2+AC; /* AM + MK + KC + AC */
  det+=step("4) Периметр AMKC","AM = AB/2 = "+(AB/2)+"; MK = "+(AC/2)+"; KC = BC/2 = "+(BC/2)+"; AC = "+AC+". Периметр P = "+(AB/2)+" + "+(AC/2)+" + "+(BC/2)+" + "+AC+" = <b>"+P+" см</b>.");
  var dsvg=svgCanvas(640,420,"△MBK ~ △ABC ⇒ BK : BC = MB : AB = 1 : 2");
  dsvg+=triPath({x:Ax,y:Ay},{x:Bx,y:By},{x:Cx,y:Cy},"rgba(44,99,200,0.06)","#2f6fd0",2.2);
  dsvg+="<polygon points='"+M.x+","+M.y+" "+Bx+","+By+" "+K.x+","+K.y+"' fill='rgba(42,120,87,0.12)' stroke='#2a7857' stroke-width='2.4'/>";
  dsvg+=lineSeg(M.x,M.y,K.x,K.y,"#2a7857",2.6);
  dsvg+=dotPt(Ax,Ay);dsvg+=dotPt(Bx,By);dsvg+=dotPt(Cx,Cy);
  dsvg+=dotPt(M.x,M.y);dsvg+=dotPt(K.x,K.y);
  dsvg+=labelPt(Ax,Ay,"A",{dx:-16,dy:16});
  dsvg+=labelPt(Bx,By,"B",{dx:14,dy:16});
  dsvg+=labelPt(Cx,Cy,"C",{dx:-8,dy:-12});
  dsvg+=labelPt(M.x,M.y,"M",{dx:-8,dy:22});
  dsvg+=labelPt(K.x,K.y,"K",{dx:10,dy:-8});
  dsvg+="<text x='130' y='410' font-size='15'>"+prop("MB","AB")+" = "+prop("BK","BC")+" = "+vfrac(1,2)+" ⇒ MK = AC/2 = <b>"+(AC/2)+" см</b>; P(AMKC) = <b>"+P+" см</b></text>";
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>K — середина BC; MK = "+(AC/2)+" см; P(AMKC) = "+P+" см</span></p>";
  return mkDec({q:q,a:P,sol:"MK = "+(AC/2)+" см; P(AMKC) = "+P+" см",unit:"см (периметр AMKC)",
    hint:"△MBK ~ △ABC (MK ∥ AC); MB:AB = BK:BC = 1:2; MK — средняя линия",
    detailed:det});
}

/* =====================================================================
   ГЕНЕРАЦИЯ ВАРИАНТА (10 заданий, от простого к сложному)
   ===================================================================== */
var SECTIONS=[
  {name:"Признаки подобия по двум углам",tasks:[genT1,genT2]},
  {name:"Пропорциональные отрезки и трапеция",tasks:[genT3,genT4]},
  {name:"Среднее пропорциональное в прямоугольном треугольнике",tasks:[genT5,genT6]},
  {name:"Практическое подобие: тень и фотоаппарат",tasks:[genT7]},
  {name:"Средняя линия и периметры подобных треугольников",tasks:[genT8]},
  {name:"Отношение площадей подобных треугольников",tasks:[genT9]},
  {name:"Доказательства с обобщённой теоремой Фалеса",tasks:[genT10]}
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
    desc:"Тренажёр по геометрии (8 класс): признаки подобия треугольников и применение подобия — пропорциональные отрезки, трапеция, среднее пропорциональное, средняя линия, практическое подобие (тень, фотоаппарат), отношение площадей. 40 вариантов по 10 заданий (от простого к сложному) с чертежами и полными поэтапными решениями или доказательствами. Без окружностей.",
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
