/* =====================================================================
   ДЗ · 10 класс · Информатика (углублённый уровень) · Python
   Тема: «Ветвления. Сложные условия»
   10 заданий × 40 вариантов — усложнённые прототипы 8 класса.
   Каждое задание: условие с примерами (числа зависят от варианта),
   эталонный код Python, пошаговый разбор + блок-схема (SVG) + ответ.
   Эталонный код проверяется автотестом scripts/test_dz_vetv.py: он реально
   исполняется и его вывод сверяется с JS-симулятором (примеры в заданиях).
   ===================================================================== */
var DZV=(function(global){
"use strict";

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

/* ---------- HTML-хелперы ---------- */
function step(title,html){return "<p><b>"+title+"</b></p><p style='margin-left:14px'>"+html+"</p>";}
function ex(stdin,stdout){
  return "<div class='dz-example'><b>Пример:</b><br>Ввод:<br>"+stdin.replace(/\n/g,"<br>")+"<br>Вывод:<br>"+stdout.replace(/\n/g,"<br>")+"</div>";
}
function pyc(code){
  return "<pre class='dz-code' style='white-space:pre;display:block;white-space:pre;padding:10px 14px;overflow-x:auto'>"+code.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")+"</pre>";
}

/* ---------- SVG блок-схема (чертёж в ответах) ---------- */
function svgFlow(W,H,title){
  var h="<svg width='"+W+"' height='"+H+"' viewBox='0 0 "+W+" "+H+"' style='font-family:\"Golos Text\",\"PT Sans\",system-ui,sans-serif;max-width:100%;height:auto;display:block;margin:8px auto'>";
  h+="<rect width='"+W+"' height='"+H+"' fill='#fafafa' rx='10'/>";
  if(title)h+="<text x='"+(W/2)+"' y='22' font-size='14' fill='#555' font-weight='600' text-anchor='middle'>"+title+"</text>";
  return h;
}
function svgEnd(){return "</svg>";}
function box(x,y,w,h,text,fill,stroke){
  return "<rect x='"+x+"' y='"+y+"' width='"+w+"' height='"+h+"' rx='8' fill='"+(fill||"#eef4fd")+"' stroke='"+(stroke||"#2f6fd0")+"' stroke-width='1.6'/>"+
    "<text x='"+(x+w/2)+"' y='"+(y+h/2+5)+"' font-size='13' fill='#1c2633' text-anchor='middle'"+(/^[а-яА-ЯёЁ]/.test(text)?"":" font-weight='600'")+">"+text+"</text>";
}
function diamond(cx,cy,w,h,text){
  var pts=(cx-w/2)+","+cy+" "+cx+","+(cy-h/2)+" "+(cx+w/2)+","+cy+" "+cx+","+(cy+h/2);
  return "<polygon points='"+pts+"' fill='#fff7e0' stroke='#b98a00' stroke-width='1.6'/>"+
    "<text x='"+cx+"' y='"+(cy+4)+"' font-size='12.5' fill='#1c2633' text-anchor='middle'>"+text+"</text>";
}
function arrow(x1,y1,x2,y2,label){
  var l=label?("<text x='"+((x1+x2)/2)+"' y='"+((y1+y2)/2-6)+"' font-size='12' fill='"+(label==="нет"?"#c43c34":"#2a7857")+"' font-weight='700' text-anchor='middle'>"+label+"</text>"):"";
  return "<line x1='"+x1+"' y1='"+y1+"' x2='"+x2+"' y2='"+y2+"' stroke='#1a1a1a' stroke-width='1.7'/>"+
    "<polygon points='"+x2+","+(y2)+" "+(x2-5)+","+(y2-9)+" "+(x2+5)+","+(y2-9)+"' transform='rotate("+Math.atan2(y2-y1,x2-x1)*180/Math.PI+" "+x2+" "+y2+")' fill='#1a1a1a'/>"+l;
}
function flowBegin(x,y,text){return box(x,y,120,34,text||"начало","#e7f5ec","#2a7857");}
function flowEnd(x,y){return box(x,y,120,34,"конец","#f3e7fd","#8a5cf6");}

/* ---------- Задание 1: три числа по возрастанию (усложнение «наибольшее/наименьшее двух») ---------- */
function t1(rng,v){
  var a=ri(rng,1,30),b=ri(rng,1,30),c=ri(rng,1,30);
  while(b===a)b=ri(rng,1,30);
  while(c===a||c===b)c=ri(rng,1,30);
  var stdin=a+" "+b+" "+c;
  var nums=[a,b,c].slice().sort(function(p,q){return p-q;});
  var stdout=nums.join(" ");
  var code="a, b, c = map(int, input().split())\n"+
"if a <= b <= c:\n"+
"    print(a, b, c)\n"+
"elif a <= c <= b:\n"+
"    print(a, c, b)\n"+
"elif b <= a <= c:\n"+
"    print(b, a, c)\n"+
"elif b <= c <= a:\n"+
"    print(b, c, a)\n"+
"elif c <= a <= b:\n"+
"    print(c, a, b)\n"+
"else:\n"+
"    print(c, b, a)";
  var q="<p>Напишите программу, которая получает <b>три целых числа</b> и выводит их <b>в порядке возрастания</b>. "+
    "Запрещено использовать встроенные <span class='dz-code'>sort</span>, <span class='dz-code'>sorted</span>, <span class='dz-code'>min</span> и <span class='dz-code'>max</span> — только ветвления и составные условия (цепочки сравнений вида <span class='dz-code'>a &lt;= b &lt;= c</span>).</p>"+
    ex(stdin,stdout);
  /* трассировка: какое условие сработало */
  var branch;
  if(a<=b&&b<=c)branch="a &lt;= b &lt;= c";
  else if(a<=c&&c<=b)branch="a &lt;= c &lt;= b";
  else if(b<=a&&a<=c)branch="b &lt;= a &lt;= c";
  else if(b<=c&&c<=a)branch="b &lt;= c &lt;= a";
  else if(c<=a&&a<=b)branch="c &lt;= a &lt;= b";
  else branch="else (c &lt;= b &lt;= a)";
  var det="";
  det+=step("1) Идея","Полный порядок трёх чисел — это <b>6 возможных перестановок</b>. Каждая проверяется цепочкой сравнений: Python разрешает двойные сравнения <span class='dz-code'>a &lt;= b &lt;= c</span> — это и есть сложное условие (эквивалент <span class='dz-code'>a &lt;= b and b &lt;= c</span>).");
  det+=step("2) Условия","Проверяем по очереди: <span class='dz-code'>a&lt;=b&lt;=c</span>, затем <span class='dz-code'>a&lt;=c&lt;=b</span>, … Последний <span class='dz-code'>else</span> покрывает единственную оставшуюся перестановку — цепочка <span class='dz-code'>if/elif</span> гарантированно покрывает все 6 случаев, ровно один сработает.");
  det+=step("3) Код",pyc(code));
  det+=step("4) Трассировка на числах варианта","x = "+a+", "+b+", "+c+". Проверяем цепочки по порядку: сработала ветка <span class='dz-code'>"+branch+"</span> → печатаем числа этой ветки: <b>"+stdout+"</b>.");
  /* блок-схема */
  var s=svgFlow(560,300,"Блок-схема: сортировка трёх чисел");
  s+=flowBegin(20,40);
  s+=box(160,40,200,34,"ввод a, b, c");
  s+=arrow(140,57,160,57);
  s+=diamond(340,120,240,64,"a &lt;= b &lt;= c ?");
  s+=arrow(360,57,340,88);
  var yRow=170;
  s+=box(230,yRow,110,30,"print(a,b,c)");
  s+=arrow(340,152,340,yRow-4,"да");
  s+=diamond(340,yRow+70,250,60,"a &lt;= c &lt;= b ?");
  s+=arrow(340,yRow+34,340,yRow+40);
  s+=box(230,yRow+110,110,30,"print(a,c,b)");
  s+=arrow(340,yRow+100,340,yRow+106,"да");
  s+=txtS(430,yRow+40,"… остальные 4 ветки …");
  s+=arrow(340,yRow+130,340,yRow+150,"нет");
  s+=flowEnd(20,yRow+150);
  s+=arrow(230,yRow+165,140,yRow+167);
  s+=svgEnd();
  det+="<div class='svg-center'>"+s+"</div>";
  det+="<p><b>Ответ:</b> программа при вводе <span class='dz-code'>"+stdin+"</span> выводит <span class='dz-code'>"+stdout+"</span>.</p>";
  return {n:1,title:"Три числа по возрастанию (без sort/min/max)",q:q,code:code,io:[{stdin:stdin,stdout:stdout}],det:det,
    hint:"Шесть перестановок — шесть веток if/elif с цепочками сравнений."};
}
function txtS(x,y,t){return "<text x='"+x+"' y='"+y+"' font-size='12.5' fill='#888' text-anchor='middle'>"+t+"</text>";}

/* ---------- Задание 2: по росту — три исхода (усложнение «По росту.») ---------- */
function t2(rng,v){
  var kind=v%3; /* 0 возрастание, 1 убывание, 2 не по росту */
  var base=ri(rng,160,180);
  var r1,r2,r3;
  if(kind===0){r1=base;r2=base+ri(rng,1,7);r3=r2+ri(rng,1,7);}
  else if(kind===1){r1=base+ri(rng,4,10);r2=r1-ri(rng,2,6);r3=r2-ri(rng,2,6);}
  else{r1=base;r2=base+ri(rng,3,9);r3=base+ri(rng,1,2);}
  var stdin=r1+" "+r2+" "+r3;
  var out;
  if(r1<r2&&r2<r3)out="По росту (возрастание).";
  else if(r1>r2&&r2>r3)out="По росту (убывание).";
  else out="Не по росту!";
  var code="r1, r2, r3 = map(int, input().split())\n"+
"if r1 < r2 < r3:\n"+
"    print(\"По росту (возрастание).\")\n"+
"elif r1 > r2 > r3:\n"+
"    print(\"По росту (убывание).\")\n"+
"else:\n"+
"    print(\"Не по росту!\")";
  var q="<p>Напишите программу, которая получает <b>рост трёх спортсменов</b> (целые числа) и выводит:</p>"+
    "<ul><li><span class='dz-code'>По росту (возрастание).</span> — если числа строго возрастают;</li>"+
    "<li><span class='dz-code'>По росту (убывание).</span> — если строго убывают;</li>"+
    "<li><span class='dz-code'>Не по росту!</span> — во всех остальных случаях (в том числе при равных значениях).</li></ul>"+
    ex(stdin,out);
  var trace;
  if(kind===0)trace="r1="+r1+" &lt; r2="+r2+" &lt; r3="+r3+" — цепочка истинна → «По росту (возрастание).»";
  else if(kind===1)trace="r1="+r1+" &gt; r2="+r2+" &gt; r3="+r3+" — вторая цепочка истинна → «По росту (убывание).»";
  else trace="ни строгого возрастания ("+r1+","+r2+","+r3+"), ни строгого убывания → «Не по росту!»";
  var det="";
  det+=step("1) Идея","Три исхода — два сложных условия и <span class='dz-code'>else</span>. Строгие неравенства важны: при равных ростах порядок уже не строгий.");
  det+=step("2) Условия","<span class='dz-code'>r1 &lt; r2 &lt; r3</span> эквивалентно <span class='dz-code'>r1 &lt; r2 and r2 &lt; r3</span>. Аналогично для убывания. Всё остальное (равенства, «горбы» и «ямы») ловит <span class='dz-code'>else</span>.");
  det+=step("3) Код",pyc(code));
  det+=step("4) Трассировка",""+trace);
  var s=svgFlow(560,260,"Блок-схема: проверка порядка");
  s+=flowBegin(20,40);
  s+=box(160,40,200,34,"ввод r1, r2, r3");
  s+=arrow(140,57,160,57);
  s+=diamond(330,130,250,66,"r1 &lt; r2 &lt; r3 ?");
  s+=arrow(360,57,330,97);
  s+=box(460,115,90,30,"возрастание");
  s+=arrow(455,130,460,130,"да");
  s+=diamond(330,215,250,60,"r1 &gt; r2 &gt; r3 ?");
  s+=arrow(330,163,330,185,"нет");
  s+=box(460,200,90,30,"убывание");
  s+=arrow(455,215,460,215,"да");
  s+=box(120,240,110,30,"«Не по росту!»");
  s+=arrow(330,245,230,255,"нет");
  s+=svgEnd();
  det+="<div class='svg-center'>"+s+"</div>";
  det+="<p><b>Ответ:</b> при вводе <span class='dz-code'>"+stdin+"</span> вывод: <span class='dz-code'>"+out+"</span>.</p>";
  return {n:2,title:"По росту: возрастание / убывание / вперемешку",q:q,code:code,io:[{stdin:stdin,stdout:out}],det:det,
    hint:"Две цепочки строгих сравнений + else."};
}

/* ---------- Задание 3: кто старше — все случаи (усложнение) ---------- */
function t3(rng,v){
  var kind=v%3; /* 0 все равны, 1 двое равных старших, 2 все разные */
  var a,b,c;
  if(kind===0){a=ri(rng,14,17);b=a;c=a;}
  else if(kind===1){
    a=ri(rng,15,18);b=a;
    do{c=a-ri(rng,1,3);}while(c<12);
  }else{
    a=ri(rng,14,17);
    do{b=ri(rng,13,19);}while(b===a);
    do{c=ri(rng,13,19);}while(c===a||c===b);
  }
  var names=["Антон","Борис","Виктор"];
  var vals=[a,b,c];
  var m=Math.max(a,b,c);
  var winners=[];
  vals.forEach(function(x,i){if(x===m)winners.push(names[i]);});
  var out;
  if(a===b&&b===c)out="Все одного возраста.";
  else if(winners.length===2){
    var loser=names[vals.indexOf(Math.min(a,b,c))];
    out=winners.join(" и ")+" старше "+loser+".";
  }else out=winners[0]+" старше всех.";
  var code="a = int(input(\"Возраст Антона: \"))\n"+
"b = int(input(\"Возраст Бориса: \"))\n"+
"c = int(input(\"Возраст Виктора: \"))\n"+
"m = max(a, b, c)\n"+
"names = [\"Антон\", \"Борис\", \"Виктор\"]\n"+
"vals = [a, b, c]\n"+
"winners = []\n"+
"for i in range(3):\n"+
"    if vals[i] == m:\n"+
"        winners.append(names[i])\n"+
"if len(winners) == 3:\n"+
"    print(\"Все одного возраста.\")\n"+
"elif len(winners) == 2:\n"+
"    i = 3 - winners.index(names[0]) - names.index(names[1])\n"+
"    loser = names[vals.index(min(vals))]\n"+
"    print(winners[0], \"и\", winners[1], \"старше\", loser + \".\")\n"+
"else:\n"+
"    print(winners[0], \"старше всех.\")";
  var stdin="Возраст Антона: "+a+"\nВозраст Бориса: "+b+"\nВозраст Виктора: "+c;
  var q="<p>Напишите программу, которая запрашивает <b>возраст Антона, Бориса и Виктора</b> (по одному числу) и определяет, кто из них старше. Программа должна корректно обработать <b>все случаи</b>:</p>"+
    "<ul><li>старше один — вывести <span class='dz-code'>Имя старше всех.</span>;</li>"+
    "<li>старших двое (равных между собой) — вывести <span class='dz-code'>Имя1 и Имя2 старше Имя3.</span>;</li>"+
    "<li>все одного возраста — вывести <span class='dz-code'>Все одного возраста.</span></li></ul>"+
    ex(stdin,out);
  var det="";
  det+=step("1) Идея","Ключ — найти максимум <b>m</b> и подсчитать, у скольких ребят возраст равен <b>m</b>: одному, двоим или всем трём. Это определяет ветку вывода.");
  det+=step("2) Сложные условия","«Двое старших» — это <span class='dz-code'>len(winners)==2</span>; младший ищется как <span class='dz-code'>min</span> — и он единственный, кто не равен <b>m</b>. Случай «все равны» проверяется первым, чтобы не спутать с «двое».");
  det+=step("3) Код",pyc(code));
  det+=step("4) Трассировка","Возрасты: Антон="+a+", Борис="+b+", Виктор="+c+". Максимум m="+m+", равных ему: "+winners.length+" ("+winners.join(", ")+"). "+(a===b&&b===c?"Все трое равны максимуму.":(winners.length===2?"Двое равных максимуму — старших двое.":"Ровно один старший.")));
  var s=svgFlow(560,300,"Блок-схема: кто старше");
  s+=flowBegin(20,40);
  s+=box(160,40,210,34,"ввод возрастов, m = max");
  s+=arrow(140,57,160,57);
  s+=diamond(360,130,220,62,"равных m — трое?");
  s+=arrow(370,57,360,99);
  s+=box(470,115,80,30,"«Все одного возраста.»");
  s+=arrow(470,130,470,130,"да");
  s+=diamond(360,205,220,60,"равных m — двое?");
  s+=arrow(360,161,360,175,"нет");
  s+=box(470,190,80,30,"«И1 и И2 старше И3.»");
  s+=arrow(470,205,470,205,"да");
  s+=box(150,270,130,30,"«Имя старше всех.»");
  s+=arrow(360,235,300,280,"нет");
  s+=flowEnd(20,270);
  s+=arrow(140,287,150,287);
  s+=svgEnd();
  det+="<div class='svg-center'>"+s+"</div>";
  det+="<p><b>Ответ:</b> "+out+"</p>";
  return {n:3,title:"Кто старше: один, двое или все",q:q,code:code,io:[{stdin:stdin,stdout:out}],det:det,
    hint:"max + подсчёт равных максимуму."};
}

/* ---------- Задание 4: год/года/лет — правило 11–14 (усложнение) ---------- */
var WORDS=["год","года","лет"];
function wordFor(n){
  if(n%100>=11&&n%100<=14)return "лет";
  if(n%10===1)return "год";
  if(n%10>=2&&n%10<=4)return "года";
  return "лет";
}
function t4(rng,v){
  var kind=v%5;
  var n=[21,22,25,112,111][kind];
  var w=wordFor(n);
  var out="Вам "+n+" "+w+".";
  var code="n = int(input(\"Введите возраст: \"))\n"+
"if 11 <= n % 100 <= 14:\n"+
"    w = \"лет\"\n"+
"elif n % 10 == 1:\n"+
"    w = \"год\"\n"+
"elif 2 <= n % 10 <= 4:\n"+
"    w = \"года\"\n"+
"else:\n"+
"    w = \"лет\"\n"+
"print(\"Вам\", n, w + \".\")";
  var q="<p>Напишите программу, которая получает <b>возраст человека</b> — целое число от 1 до 999 — и выводит его со правильно согласованным словом: <span class='dz-code'>год</span>, <span class='dz-code'>года</span> или <span class='dz-code'>лет</span>. Учтите <b>исключение 11–14</b>: «111 лет» (а не «год»), «112 лет» (а не «года»).</p>"+
    ex("Введите возраст: "+n,out);
  var last2=n%100,last1=n%10;
  var det="";
  det+=step("1) Правило","Слово зависит от двух чисел: <b>двух последних цифр</b> (n % 100) и <b>последней цифры</b> (n % 10). Сначала исключение: если две последние цифры дают 11..14 — всегда «лет».");
  det+=step("2) Основные случаи","Иначе по последней цифре: 1 → «год», 2..4 → «года», 0/5..9 → «лет». Порядок проверок важен: сначала 11..14, потом уже последняя цифра (иначе 111 дало бы «год»).");
  det+=step("3) Код",pyc(code));
  det+=step("4) Трассировка","n="+n+": n % 100 = "+last2+", n % 10 = "+last1+". "+(last2>=11&&last2<=14?"Попадает в 11..14 → «лет» (исключение сработало раньше проверки последней цифры).":("Последняя цифра "+last1+" → «"+w+"».")));
  var s=svgFlow(560,280,"Блок-схема: склонение");
  s+=flowBegin(20,40);
  s+=box(160,40,200,34,"ввод n");
  s+=arrow(140,57,160,57);
  s+=diamond(350,125,240,60,"11 ≤ n%100 ≤ 14 ?");
  s+=arrow(360,57,350,95);
  s+=box(470,110,70,30,"«лет»");
  s+=arrow(475,125,470,125,"да");
  s+=diamond(350,200,200,58,"n%10 == 1 ?");
  s+=arrow(350,155,350,171,"нет");
  s+=box(470,185,70,30,"«год»");
  s+=arrow(475,200,470,200,"да");
  s+=diamond(240,268,200,54,"2 ≤ n%10 ≤ 4 ?");
  s+=arrow(350,229,290,241,"нет");
  s+=box(440,255,70,30,"«года»");
  s+=arrow(340,262,440,268,"да");
  s+=box(60,255,60,30,"«лет»");
  s+=arrow(190,295,90,270,"нет");
  s+=svgEnd();
  det+="<div class='svg-center'>"+s+"</div>";
  det+="<p><b>Ответ:</b> "+out+"</p>";
  return {n:4,title:"Склонение «год / года / лет» + исключение 11–14",q:q,code:code,io:[{stdin:"Введите возраст: "+n,stdout:out}],det:det,
    hint:"Сначала n%100 в 11..14, потом n%10."};
}

/* ---------- Задание 5: четырёхзначный палиндром (усложнение трёхзначного) ---------- */
function t5(rng,v){
  var pal=v%2===0;
  var n;
  if(pal){
    var d1=ri(rng,1,9),d2=ri(rng,0,9);
    while(d2===d1&&d2<9)d2=ri(rng,0,9);
    if(d1===d2){ /* все одинаковые тоже палиндром — допустимо, но разнообразнее разные */
      d2=(d1+3)%10;
    }
    n=d1*1000+d2*100+d2*10+d1;
    /* защитный пересчёт палиндромности */
    pal=(Math.floor(n/1000)===n%10)&&(Math.floor(n/100)%10===Math.floor(n/10)%10);
  }else{
    do{
      n=ri(rng,1000,9999);
    }while((Math.floor(n/1000)===n%10)&&(Math.floor(n/100)%10===Math.floor(n/10)%10));
  }
  var a=Math.floor(n/1000),b=Math.floor(n/100)%10,c=Math.floor(n/10)%10,d=n%10;
  var ok=(a===d&&b===c);
  var out=ok?"да":"нет";
  var code="n = int(input(\"Введите число: \"))\n"+
"a = n // 1000\n"+
"b = n // 100 % 10\n"+
"c = n // 10 % 10\n"+
"d = n % 10\n"+
"ok = (a == d) and (b == c)\n"+
"print(\"да\" if ok else \"нет\")";
  var q="<p>Напишите программу, которая получает <b>четырёхзначное число</b> и определяет, является ли оно <b>палиндромом</b> (одинаково читается слева направо и справа налево). Ответ: <span class='dz-code'>да</span> или <span class='dz-code'>нет</span>. Цифры выделяйте целочисленным делением и остатком, условие записывайте одним сложным выражением.</p>"+
    ex("Введите число: "+n,out);
  var det="";
  det+=step("1) Цифры","Четырёхзначное число: <span class='dz-code'>a = n//1000</span> (тысячи), <span class='dz-code'>b = n//100%10</span> (сотни), <span class='dz-code'>c = n//10%10</span> (десятки), <span class='dz-code'>d = n%10</span> (единицы).");
  det+=step("2) Условие палиндрома","Число читается одинаково в обе стороны, если крайние цифры совпадают и внутренние совпадают: <span class='dz-code'>(a == d) and (b == c)</span> — сложное условие с <span class='dz-code'>and</span>: нужны <b>оба</b> совпадения одновременно.");
  det+=step("3) Код",pyc(code));
  det+=step("4) Трассировка","n="+n+" → a="+a+", b="+b+", c="+c+", d="+d+". a==d: "+(a===d)+"; b==c: "+(b===c)+". "+(ok?"Оба истинны → палиндром.":"Хотя бы одно ложно → не палиндром."));
  var s=svgFlow(560,240,"Блок-схема: палиндром");
  s+=flowBegin(20,40);
  s+=box(150,40,220,34,"a,b,c,d — цифры n");
  s+=arrow(140,57,150,57);
  s+=diamond(370,130,250,60,"(a==d) and (b==c) ?");
  s+=arrow(370,57,370,100);
  s+=box(480,115,60,30,"«да»");
  s+=arrow(495,130,480,130,"да");
  s+=box(240,200,60,30,"«нет»");
  s+=arrow(370,160,300,200,"нет");
  s+=flowEnd(20,200);
  s+=arrow(140,217,150,217);
  s+=arrow(300,215,340,217);
  s+=svgEnd();
  det+="<div class='svg-center'>"+s+"</div>";
  det+="<p><b>Ответ:</b> "+out+" — число "+n+(ok?" является":" не является")+" палиндромом.</p>";
  return {n:5,title:"Четырёхзначное число: палиндром?",q:q,code:code,io:[{stdin:"Введите число: "+n,stdout:out}],det:det,
    hint:"a==d and b==c одним выражением."};
}

/* ---------- Задание 6: все цифры одинаковы + делимость на 9 (усложнение) ---------- */
function t6(rng,v){
  var kinds=[
    {n:666,same:true,div9:true},   /* 6+6+6=18 → делится; все одинаковы */
    {n:555,same:true,div9:false},  /* 15 → не делится */
    {n:342,same:false,div9:true},  /* 9 → делится, цифры разные */
    {n:123,same:false,div9:false}
  ];
  var k=kinds[v%4];
  var n=k.n;
  var a=Math.floor(n/100),b=Math.floor(n/10)%10,c=n%10;
  var same=(a===b&&b===c);
  var div9=(n%9===0);
  var out="все цифры одинаковы: "+(same?"да":"нет")+"\nделится на 9: "+(div9?"да":"нет");
  var code="n = int(input(\"Введите число: \"))\n"+
"a = n // 100\n"+
"b = n // 10 % 10\n"+
"c = n % 10\n"+
"same = (a == b) and (b == c)\n"+
"div9 = (n % 9 == 0)\n"+
"print(\"все цифры одинаковы:\", \"да\" if same else \"нет\")\n"+
"print(\"делится на 9:\", \"да\" if div9 else \"нет\")";
  var q="<p>Напишите программу, которая получает <b>трёхзначное число</b> и отвечает на <b>два вопроса</b>:</p>"+
    "<ul><li>все ли цифры этого числа одинаковы;</li><li>делится ли само число на 9.</li></ul>"+
    "<p>Каждый ответ — строка вида <span class='dz-code'>все цифры одинаковы: да</span> и <span class='dz-code'>делится на 9: нет</span>. Оба свойства запишите как отдельные логические переменные со сложными условиями.</p>"+
    ex("Введите число: "+n,out);
  var det="";
  det+=step("1) Цифры","<span class='dz-code'>a = n//100</span>, <span class='dz-code'>b = n//10%10</span>, <span class='dz-code'>c = n%10</span>.");
  det+=step("2) Два свойства","«Все цифры одинаковы» — цепочка <span class='dz-code'>(a==b) and (b==c)</span>. «Делится на 9» — <span class='dz-code'>n % 9 == 0</span> (можно и через сумму цифр: "+(a+b+c)+" = a+b+c, но остаток короче). Свойства независимы — каждое в свою переменную.");
  det+=step("3) Код",pyc(code));
  det+=step("4) Трассировка","n="+n+": a="+a+", b="+b+", c="+c+". Одинаковые: "+(same?"да (a==b и b==c)":"нет")+". Остаток n%9 = "+(n%9)+" → "+(div9?"делится":"не делится")+".");
  var s=svgFlow(560,250,"Два независимых условия");
  s+=flowBegin(20,40);
  s+=box(150,40,200,34,"ввод n, цифры a,b,c");
  s+=arrow(140,57,150,57);
  s+=diamond(200,140,210,56,"(a==b) and (b==c)?");
  s+=arrow(250,74,200,112);
  s+=box(60,196,80,28,"«одинаковы: да»");
  s+=arrow(200,168,110,196,"да");
  s+=box(200,196,80,28,"«одинаковы: нет»");
  s+=arrow(200,168,240,196,"нет");
  s+=diamond(420,140,190,56,"n % 9 == 0 ?");
  s+=arrow(350,74,420,110);
  s+=box(330,196,80,28,"«на 9: да»");
  s+=arrow(420,168,375,196,"да");
  s+=box(460,196,80,28,"«на 9: нет»");
  s+=arrow(420,168,495,196,"нет");
  s+=svgEnd();
  det+="<div class='svg-center'>"+s+"</div>";
  det+="<p><b>Ответ:</b> "+out.replace(/\n/g,"; ")+"</p>";
  return {n:6,title:"Все цифры одинаковы? Делится на 9?",q:q,code:code,io:[{stdin:"Введите число: "+n,stdout:out}],det:det,
    hint:"Две логические переменные, два вывода."};
}

/* ---------- Задание 7: значение сложного логического выражения (профильное) ---------- */
var EXPRS=[
  {py:"(x > 0) and (y > 0) or not (z == 0)",js:function(x,y,z){return (x>0)&&(y>0)||!(z===0);},
   decomp:[["x > 0",function(x,y,z){return x>0;}],["y > 0",function(x,y,z){return y>0;}],["z == 0",function(x,y,z){return z===0;}]],
   order:"(x > 0) and (y > 0), затем not (z == 0), затем or"},
  {py:"not (x > 0) or (y < 0 and z != 0)",js:function(x,y,z){return !(x>0)||(y<0&&z!==0);},
   decomp:[["x > 0",function(x,y,z){return x>0;}],["y < 0",function(x,y,z){return y<0;}],["z != 0",function(x,y,z){return z!==0;}]],
   order:"not (x > 0), затем (y < 0 and z != 0), затем or"},
  {py:"(x % 2 == 0) or (y % 2 != 0) and not (z > 0)",js:function(x,y,z){return (x%2===0)||(y%2!==0)&&!(z>0);},
   decomp:[["x % 2 == 0",function(x,y,z){return x%2===0;}],["y % 2 != 0",function(x,y,z){return y%2!==0;}],["z > 0",function(x,y,z){return z>0;}]],
   order:"(y % 2 != 0) and not (z > 0) — сначала and (он сильнее or), затем or"},
  {py:"(x > y) or (y > z) and not (x > z)",js:function(x,y,z){return (x>y)||(y>z)&&!(x>z);},
   decomp:[["x > y",function(x,y,z){return x>y;}],["y > z",function(x,y,z){return y>z;}],["x > z",function(x,y,z){return x>z;}]],
   order:"(y > z) and not (x > z), затем or"},
  {py:"not (x < 0) and (y % 3 == 0) or (z != 5)",js:function(x,y,z){return !(x<0)&&(y%3===0)||(z!==5);},
   decomp:[["x < 0",function(x,y,z){return x<0;}],["y % 3 == 0",function(x,y,z){return y%3===0;}],["z != 5",function(x,y,z){return z!==5;}]],
   order:"not (x < 0) and (y % 3 == 0) — это левый операнд or; then or"},
  {py:"(x + y > 10) or not (y - z > 5)",js:function(x,y,z){return (x+y>10)||!(y-z>5);},
   decomp:[["x + y > 10",function(x,y,z){return x+y>10;}],["y - z > 5",function(x,y,z){return y-z>5;}]],
   order:"x + y > 10, затем not (y - z > 5), затем or"},
  {py:"(z > x) and (x > y) or (y == z)",js:function(x,y,z){return (z>x)&&(x>y)||(y===z);},
   decomp:[["z > x",function(x,y,z){return z>x;}],["x > y",function(x,y,z){return x>y;}],["y == z",function(x,y,z){return y===z;}]],
   order:"(z > x) and (x > y), затем or"},
  {py:"not ((x > 0) or (y > 0)) and (z != 0)",js:function(x,y,z){return !((x>0)||(y>0))&&(z!==0);},
   decomp:[["x > 0",function(x,y,z){return x>0;}],["y > 0",function(x,y,z){return y>0;}],["z != 0",function(x,y,z){return z!==0;}]],
   order:"сначала скобка (x>0) or (y>0), затем отрицание, затем and"}
];
function t7(rng,v){
  var x=ri(rng,-5,10),y=ri(rng,-5,10),z=ri(rng,-5,10);
  var E=EXPRS[v%8];
  var val=E.js(x,y,z);
  var out=val?"True":"False";
  var code="x, y, z = map(int, input().split())\n"+
"print("+E.py+")";
  var stdin=x+" "+y+" "+z;
  var q="<p>Профильное задание на логику. Даны целые <b>x="+x+", y="+y+", z="+z+"</b>. Напишите программу, которая получает эти три числа и выводит значение логического выражения</p>"+
    "<p style='text-align:center'><span class='dz-code'>"+E.py+"</span></p>"+
    "<p>Ответ — <span class='dz-code'>True</span> или <span class='dz-code'>False</span> (Python сам печатает значение логического выражения). В решении объясните порядок вычисления: <b>not</b> → <b>and</b> → <b>or</b>, скобки сильнее всего.</p>"+
    ex(stdin,out);
  var det="";
  det+=step("1) Приоритет операций","Порядок силы: скобки → <span class='dz-code'>not</span> → <span class='dz-code'>and</span> → <span class='dz-code'>or</span>. Здесь: "+E.order+".");
  var rows="";
  E.decomp.forEach(function(d){
    var s=d[1](x,y,z);
    rows+="<tr><td style='padding:2px 10px' class='dz-code'>"+d[0]+"</td><td style='padding:2px 10px'>"+(x)+", "+y+", "+z+" →</td><td style='padding:2px 10px;font-weight:700;color:"+(s?"#2a7857":"#c43c34")+"'>"+s+"</td></tr>";
  });
  det+=step("2) Подвыражения (таблица истинности на числах варианта)","<table style='border-collapse:collapse;border:1px solid #ccc'>"+rows+"</table>");
  det+=step("3) Сборка","Собираем итог по приоритету: "+E.py+" при x="+x+", y="+y+", z="+z+" равно <b>"+out+"</b>.");
  det+=step("4) Код",pyc(code));
  var s=svgFlow(560,220,"Приоритет: not → and → or");
  s+=box(120,60,110,30,"not","#fff0f0");
  s+=box(230,60,110,30,"and","#f0fff4");
  s+=box(340,60,110,30,"or","#f0f4ff");
  s+=txtS(285,110,"сильнее ← → слабее");
  s+=arrow(175,120,340,120);
  s+=txtS(285,140,"вычисляется справа налево по силе");
  s+=txtS(285,190,"итог: "+out);
  s+=svgEnd();
  det+="<div class='svg-center'>"+s+"</div>";
  det+="<p><b>Ответ:</b> "+out+".</p>";
  return {n:7,title:"Значение сложного логического выражения",q:q,code:code,io:[{stdin:stdin,stdout:out}],det:det,
    hint:"not → and → or; скобки раньше всего."};
}

/* ---------- Задание 8: треугольник — существование и вид ---------- */
function t8(rng,v){
  var kind=v%4;
  var a,b,c;
  if(kind===0){var s0=ri(rng,4,9);a=s0;b=s0;c=s0;}                 /* равносторонний */
  else if(kind===1){var s1=ri(rng,4,8);a=s1;b=s1;do{c=s1+ri(rng,1,3);}while(c>=2*s1);} /* равнобедренный */
  else if(kind===2){a=ri(rng,3,7);do{b=ri(rng,3,9);}while(b===a);do{c=ri(rng,3,9);}while(c===a||c===b); if(a+b<=c||a+c<=b||b+c<=a){c=a+b-1;}} /* разносторонний */
  else {a=1;b=2;c=3;}                                              /* не существует: 1+2=3 */
  var exT=(a<b+c&&b<a+c&&c<a+b);
  var kindStr;
  if(!exT)kindStr=null;
  else if(a===b&&b===c)kindStr="равносторонний";
  else if(a===b||b===c||a===c)kindStr="равнобедренный";
  else kindStr="разносторонний";
  var out="существует: "+(exT?"да":"нет")+(exT?("\n"+kindStr+" треугольник"):"");
  var code="a, b, c = map(int, input().split())\n"+
"ex = (a < b + c) and (b < a + c) and (c < a + b)\n"+
"print(\"существует:\", \"да\" if ex else \"нет\")\n"+
"if ex:\n"+
"    if a == b == c:\n"+
"        kind = \"равносторонний\"\n"+
"    elif a == b or b == c or a == c:\n"+
"        kind = \"равнобедренный\"\n"+
"    else:\n"+
"        kind = \"разносторонний\"\n"+
"    print(kind, \"треугольник\")";
  var stdin=a+" "+b+" "+c;
  var q="<p>Напишите программу, которая получает <b>три стороны</b> a, b, c (целые) и определяет:</p>"+
    "<ul><li>существует ли треугольник с такими сторонами (неравенство треугольника: <b>каждая</b> сторона меньше суммы двух других — сложное условие с двумя <span class='dz-code'>and</span>);</li>"+
    "<li>если существует — какой он по сторонам: <span class='dz-code'>равносторонний треугольник</span>, <span class='dz-code'>равнобедренный треугольник</span> или <span class='dz-code'>разносторонний треугольник</span>.</li></ul>"+
    "<p>Вырожденный случай (сумма двух сторон <b>равна</b> третьей) — «не существует».</p>"+
    ex(stdin,out);
  var det="";
  det+=step("1) Неравенство треугольника","Треугольник существует ⇔ a &lt; b+c <b>и</b> b &lt; a+c <b>и</b> c &lt; a+b. Это сложное условие с двумя <span class='dz-code'>and</span> — достаточно одного нарушения, чтобы всё выражение стало ложным.");
  det+=step("2) Вид по сторонам","Внутри ветки существования: сначала <span class='dz-code'>a == b == c</span> (цепочка — равносторонний), затем <span class='dz-code'>a == b or b == c or a == c</span> (равнобедренный), иначе разносторонний. Порядок важен: равносторонний — частный случай равнобедренного, проверять его надо первым.");
  det+=step("3) Код",pyc(code));
  det+=step("4) Трассировка","a="+a+", b="+b+", c="+c+". Проверки: a&lt;b+c → "+(a)+""+(a<b+c?"<":"≥")+(b+c)+"; b&lt;a+c → "+(b<b+c?"да":"нет")+"; c&lt;a+b → "+(c<a+b?"да":"нет")+". "+(exT?"Все три истинны — существует. Затем a==b==c: "+(a===b&&b===c)+"; равные пары: "+(a===b||b===c||a===c)+" → "+kindStr+".":"Хотя бы одна ложна — не существует."));
  var s=svgFlow(560,290,"Блок-схема: треугольник");
  s+=flowBegin(20,40);
  s+=box(150,40,200,34,"ввод a, b, c");
  s+=arrow(140,57,150,57);
  s+=diamond(380,125,260,60,"a&lt;b+c and b&lt;a+c and c&lt;a+b?");
  s+=arrow(350,74,380,95);
  s+=box(490,110,60,30,"«нет»");
  s+=arrow(490,125,490,125,"нет");
  s+=diamond(300,215,200,56,"a == b == c ?");
  s+=arrow(380,155,330,187,"да");
  s+=box(170,270,110,28,"равносторонний");
  s+=arrow(300,243,240,270,"да");
  s+=box(300,270,110,28,"равнобедр./разност.");
  s+=arrow(300,243,340,270,"нет → or-цепочка");
  s+=svgEnd();
  det+="<div class='svg-center'>"+s+"</div>";
  det+="<p><b>Ответ:</b> "+out.replace(/\n/g,"; ")+"</p>";
  return {n:8,title:"Треугольник: существует? вид по сторонам?",q:q,code:code,io:[{stdin:stdin,stdout:out}],det:det,
    hint:"Неравенство треугольника — три сравнения через and."};
}

/* ---------- Задание 9: високосный год ---------- */
function t9(rng,v){
  var kind=v%4;
  var y=[2024,2023,1900,2000][kind];
  var leap=(y%4===0&&y%100!==0)||y%400===0;
  var out=y+" — "+(leap?"високосный год":"невисокосный год");
  var code="y = int(input(\"Введите год: \"))\n"+
"if (y % 4 == 0 and y % 100 != 0) or y % 400 == 0:\n"+
"    print(y, \"— високосный год\")\n"+
"else:\n"+
"    print(y, \"— невисокосный год\")";
  var q="<p>Напишите программу, которая получает <b>год</b> (целое) и выводит, високосный он или нет: <span class='dz-code'>2024 — високосный год</span> / <span class='dz-code'>2023 — невисокосный год</span>.</p>"+
    "<p>Правило: год високосный, если он делится на 4 и <b>не</b> делится на 100, <b>или</b> делится на 400. Всё условие должно быть <b>одним выражением</b> со скобками, <span class='dz-code'>and</span>, <span class='dz-code'>or</span>.</p>"+
    ex("Введите год: "+y,out);
  var det="";
  det+=step("1) Правило","Год високосный ⇔ (делится на 4 И не делится на 100) ИЛИ делится на 400. Столетия: 1900 — делится на 100, но не на 400 → невисокосный; 2000 — делится на 400 → високосный.");
  det+=step("2) Условие","<span class='dz-code'>(y % 4 == 0 and y % 100 != 0) or y % 400 == 0</span>. Скобки обязательны: без них <span class='dz-code'>and</span> связало бы не те операнды (приоритет and выше or).");
  det+=step("3) Код",pyc(code));
  det+=step("4) Трассировка","y="+y+": y%4="+y%4+" ("+(y%4===0?"делится":"нет")+"), y%100="+(y%100)+" ("+(y%100!==0?"не делится":"делится")+"), y%400="+(y%400)+" ("+(y%400===0?"делится":"нет")+"). Первая часть: "+((y%4===0&&y%100!==0)?"истина":"ложь")+"; вторая: "+(y%400===0?"истина":"ложь")+"; итог or: <b>"+(leap?"високосный":"невисокосный")+"</b>.");
  var s=svgFlow(560,240,"Логика високосного года");
  s+=flowBegin(20,40);
  s+=box(150,40,200,34,"ввод y");
  s+=arrow(140,57,150,57);
  s+=diamond(360,125,280,62,"(y%4==0 and y%100≠0) or y%400==0?");
  s+=arrow(350,74,360,94);
  s+=box(470,110,80,30,"«високосный»");
  s+=arrow(500,125,470,125,"да");
  s+=box(200,200,90,30,"«невисокосный»");
  s+=arrow(360,156,290,215,"нет");
  s+=txtS(180,110,"y%4==0 и y%100≠0 → столетия невисокосны, кроме %400");
  s+=svgEnd();
  det+="<div class='svg-center'>"+s+"</div>";
  det+="<p><b>Ответ:</b> "+out+".</p>";
  return {n:9,title:"Високосный год — одним сложным условием",q:q,code:code,io:[{stdin:"Введите год: "+y,stdout:out}],det:det,
    hint:"(y%4==0 and y%100!=0) or y%400==0 — скобки обязательны."};
}

/* ---------- Задание 10: квадратное уравнение с ветвлением a==0 ---------- */
function fmtG(x){
  if(Math.abs(x-Math.round(x))<1e-9)return String(Math.round(x));
  return String(Math.round(x*1e6)/1e6);
}
function t10(rng,v){
  var kind=v%7; /* 0: два корня, 1: D=0, 2: D<0, 3: линейное, 4: бесконечно, 5: нет корней (0,0,c), 6: два корня другие */
  var a,b,c,out;
  if(kind===0){
    var x1=ri(rng,-6,2),x2=ri(rng,x1+1,7);
    a=1;b=-(x1+x2);c=x1*x2;
    out="два корня: "+fmtG(x1)+" "+fmtG(x2);
  }else if(kind===6){
    var y1=ri(rng,-7,-1),y2=ri(rng,0,6);
    a=1;b=-(y1+y2);c=y1*y2;
    out="два корня: "+fmtG(y1)+" "+fmtG(y2);
  }else if(kind===1){
    var x0=ri(rng,-5,5);
    a=1;b=-2*x0;c=x0*x0;
    out="один корень: "+fmtG(x0);
  }else if(kind===2){
    b=ri(rng,0,5);c=b*b+ri(rng,1,9);
    if(b===0){b=1;c=2;}
    a=1;
    out="нет корней";
  }else if(kind===3){
    b=ri(rng,2,5);var xr=ri(rng,-6,6);c=-b*xr;
    a=0;
    out="один корень: "+fmtG(xr);
  }else if(kind===4){
    a=0;b=0;c=0;
    out="бесконечно много корней";
  }else{
    a=0;b=0;c=ri(rng,1,9);
    out="нет корней";
  }
  var code="a, b, c = map(float, input().split())\n"+
"if a == 0:\n"+
"    if b == 0:\n"+
"        if c == 0:\n"+
"            print(\"бесконечно много корней\")\n"+
"        else:\n"+
"            print(\"нет корней\")\n"+
"    else:\n"+
"        print(\"один корень:\", -c / b)\n"+
"else:\n"+
"    d = b*b - 4*a*c\n"+
"    if d > 0:\n"+
"        x1 = (-b - d**0.5) / (2*a)\n"+
"        x2 = (-b + d**0.5) / (2*a)\n"+
"        lo, hi = min(x1, x2), max(x1, x2)\n"+
"        print(\"два корня: %g %g\" % (lo, hi))\n"+
"    elif d == 0:\n"+
"        print(\"один корень: %g\" % (-b / (2*a)))\n"+
"    else:\n"+
"        print(\"нет корней\")";
  var stdin=a+" "+b+" "+c;
  /* JS-симуляция вывода */
  var simOut;
  if(a===0){
    if(b===0){
      if(c===0)simOut="бесконечно много корней";
      else simOut="нет корней";
    }else{
      var xr=-c/b;
      simOut="один корень: "+fmtG(xr);
    }
  }else{
    var d=b*b-4*a*c;
    if(d>0){
      var r1=(-b-Math.sqrt(d))/(2*a),r2=(-b+Math.sqrt(d))/(2*a);
      var lo=Math.min(r1,r2),hi=Math.max(r1,r2);
      simOut="два корня: "+fmtG(lo)+" "+fmtG(hi);
    }else if(d===0){
      simOut="один корень: "+fmtG(-b/(2*a));
    }else simOut="нет корней";
  }
  /* согласование out (генерировался по kind) и simOut (по числам): доверяем simOut */
  out=simOut;
  var q="<p>Самое сложное задание. Напишите программу, которая получает <b>коэффициенты a, b, c</b> уравнения ax² + bx + c = 0 и выводит, сколько у него корней и какие они:</p>"+
    "<ul><li>a = 0 и b = 0 и c = 0 → <span class='dz-code'>бесконечно много корней</span>;</li>"+
    "<li>a = 0 и b = 0 и c ≠ 0 → <span class='dz-code'>нет корней</span>;</li>"+
    "<li>a = 0 и b ≠ 0 → <span class='dz-code'>один корень: …</span> (линейное уравнение);</li>"+
    "<li>a ≠ 0, D &gt; 0 → <span class='dz-code'>два корня: … …</span> (в порядке возрастания);</li>"+
    "<li>a ≠ 0, D = 0 → <span class='dz-code'>один корень: …</span>;</li>"+
    "<li>a ≠ 0, D &lt; 0 → <span class='dz-code'>нет корней</span>.</li></ul>"+
    "<p>Это вложенные ветвления: сначала ветка a == 0, внутри неё — b == 0, внутри — c == 0.</p>"+
    ex(stdin,out);
  var det="";
  det+=step("1) Два уровня","Сначала разбираем случай a = 0 (уравнение не квадратное). Внутри него ещё два уровня: b = 0? c = 0? — это <b>тройное вложение</b>. Только потом квадратный случай с дискриминантом.");
  det+=step("2) Дискриминант","D = b² − 4ac. При D &gt; 0 корни <span class='dz-code'>(−b ± √D) / (2a)</span>; их выводят в порядке возрастания (min, max). При D = 0 корень один: <span class='dz-code'>−b / (2a)</span>.");
  det+=step("3) Код",pyc(code));
  var djs=b*b-4*a*c;
  det+=step("4) Трассировка","a="+a+", b="+b+", c="+c+". "+(a===0?("Ветка a==0: b="+b+" → "+(b===0?("b==0: c="+c+" → "+(c===0?"все нули — бесконечно много корней.":"c≠0 — нет корней.")):("b≠0 — линейное: x = −c/b = "+fmtG(-c/b)+"."))):("Квадратный случай: D = "+b+"² − 4·"+a+"·"+c+" = "+fmtG(djs)+". "+(djs>0?("D&gt;0 — два корня."):djs===0?"D=0 — один корень.":"D&lt;0 — нет корней."))));
  var s=svgFlow(560,320,"Блок-схема: квадратное уравнение");
  s+=flowBegin(20,40);
  s+=box(150,40,190,34,"ввод a, b, c");
  s+=arrow(140,57,150,57);
  s+=diamond(350,125,140,56,"a == 0?");
  s+=arrow(340,74,350,97);
  s+=diamond(210,200,150,54,"b == 0?");
  s+=arrow(350,153,210,173,"да");
  s+=diamond(210,270,150,50,"c == 0?");
  s+=arrow(210,227,210,245,"да");
  s+=box(60,330,110,26,"бесконечно");
  s+=arrow(210,295,120,330,"да");
  s+=box(280,330,100,26,"нет корней");
  s+=arrow(210,295,330,330,"нет");
  s+=box(420,200,120,54,"D = b²−4ac; D&gt;0? D=0? D&lt;0?");
  s+=arrow(350,153,420,174,"нет");
  s+=txtS(445,290,"два / один / нет корней");
  s+=svgEnd();
  det+="<div class='svg-center'>"+s+"</div>";
  det+="<p><b>Ответ:</b> при вводе <span class='dz-code'>"+stdin+"</span> программа выводит <span class='dz-code'>"+out+"</span>.</p>";
  return {n:10,title:"Квадратное уравнение: полная цепочка ветвлений",q:q,code:code,io:[{stdin:stdin,stdout:out}],det:det,
    hint:"Вложенные if: a==0 → b==0 → c==0; иначе дискриминант."};
}

/* ---------- Сборка варианта ---------- */
function genVariant(v){
  var rng=mulberry32(v*104729+77);
  /* порядок фиксирован: t1..t10 используют rng по очереди */
  var t=t1(rng,v),r2=t2(rng,v),r3=t3(rng,v),r4=t4(rng,v),r5=t5(rng,v),
      r6=t6(rng,v),r7=t7(rng,v),r8=t8(rng,v),r9=t9(rng,v),r10=t10(rng,v);
  return [t,r2,r3,r4,r5,r6,r7,r8,r9,r10];
}

return {genVariant:genVariant};
})(typeof window!=="undefined"?window:globalThis);
if(typeof module!=="undefined"&&module.exports)module.exports={genVariant:DZV.genVariant};
