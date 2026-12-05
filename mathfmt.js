/* =====================================================================
   mathfmt.js — единое оформление формул на всех страницах сайта.
   Находит в тексте и превращает в красивую разметку (классы из style.css):
     • надстрочные цифры ² ³ ⁴ … и степени a^2, a^(1/4)  → <sup>
     • подстрочные цифры ₁ ₂ …                           → <sub>
     • корни √9, √(a+b), ³√8, ⁴√(x^3)                    → .sqrt / .nthroot
     • простые числовые дроби 3/2, −7/4                  → .frac
     • дефис вместо минуса перед числом: -5, (3; -7)     → «−»
   Работает и на готовой странице, и на содержимом, которое тренажёр
   и калькуляторы дорисовывают позже (MutationObserver).
   Не трогает: поля ввода, <pre>, <code>, .dz-code, svg, script, style,
   а также всё внутри [data-nomath] (например, подсказки «как вводить ответ»).
   ===================================================================== */
(function(){
"use strict";
if(window.PVAMath)return;

var SKIP_TAGS={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,SELECT:1,OPTION:1,PRE:1,CODE:1,KBD:1,SVG:1,TITLE:1,NOSCRIPT:1,MATH:1};
var SUPMAP={"⁰":"0","¹":"1","²":"2","³":"3","⁴":"4","⁵":"5","⁶":"6","⁷":"7","⁸":"8","⁹":"9","⁺":"+","⁻":"−","ⁿ":"n","ⁱ":"i"};
var SUBMAP={"₀":"0","₁":"1","₂":"2","₃":"3","₄":"4","₅":"5","₆":"6","₇":"7","₈":"8","₉":"9","₊":"+","₋":"−"};
var SUPCH="⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿⁱ", SUBCH="₀₁₂₃₄₅₆₇₈₉₊₋";
var RX_QUICK=/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿⁱ₀-₉√]|\^|\d\/\d|(^|[\s(\[=;:·×<>≤≥+])-[\dxyzabcnkmtπ√(]/;

function mapRun(run,map){var o="",i;for(i=0;i<run.length;i++)o+=(map[run.charAt(i)]||run.charAt(i));return o}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
function mkFrac(n,d){return "<span class=\"frac\"><span class=\"num\">"+n+"</span><span class=\"den\">"+d+"</span></span>"}
function mkSup(t){return "<sup>"+t+"</sup>"}
function mkRoot(idx,inner){
  var rad="<span class=\"rad\">√</span><span class=\"radicand\">"+inner+"</span>";
  return idx?"<span class=\"nthroot\"><span class=\"degree\">"+idx+"</span>"+rad+"</span>":"<span class=\"sqrt\">"+rad+"</span>";
}

/* показатель степени: 1/4 внутри скобок → дробь */
function expHtml(t){
  var m=/^([−-]?)(\d+)\/(\d+)$/.exec(t);
  if(m)return mkSup((m[1]?"−":"")+mkFrac(m[2],m[3]));
  return mkSup(esc(t.replace(/^-/,"−")));
}

/* находит закрывающую скобку для открывающей в позиции i; возвращает индекс или -1 */
function matchParen(s,i){var d=0,k;for(k=i;k<s.length;k++){var c=s.charAt(k);if(c==="(")d++;else if(c===")"){d--;if(d===0)return k}}return -1}

/* ---- основной преобразователь одной строки текста → HTML (или null, если ничего не изменилось) ---- */
function convert(text){
  if(!RX_QUICK.test(text))return null;
  var out="",i=0,n=text.length,changed=false;
  while(i<n){
    var ch=text.charAt(i),m,rest;

    /* 1. корень: [ⁿ]√радикал */
    if(ch==="√"||(SUPCH.indexOf(ch)>=0&&ch!=="⁺"&&ch!=="⁻"&&/^[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]+√/.test(text.slice(i)))){
      var idx="",j=i;
      if(ch!=="√"){m=/^[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]+/.exec(text.slice(i));idx=mapRun(m[0],SUPMAP);j=i+m[0].length}
      /* j указывает на √ */
      var k=j+1,inner=null,endPos=-1;
      if(text.charAt(k)==="("){
        var e=matchParen(text,k);
        if(e>0){inner=text.slice(k+1,e);endPos=e+1}
      }else{
        rest=text.slice(k);
        m=/^(?:\d+(?:[.,]\d+)?|[a-zA-Zα-ωπА-Яа-я]\w*)[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]*(?:\^(?:\([^()]*\)|[−-]?\w+))?/.exec(rest);
        if(m){inner=m[0];endPos=k+m[0].length}
        else if(text.charAt(k)==="√"){
          /* вложенный корень √√x */
          var sub=convert(text.slice(k));
          if(sub!==null){/* упрощённо: радикал — всё, что вернулось для вложенного корня */
            var mm=/^√(?:\([^()]*\)|[\w.,]+)/.exec(text.slice(k));
            if(mm){inner=mm[0];endPos=k+mm[0].length}
          }
        }
      }
      if(inner!==null&&inner.length){
        var innerHtml=convert(inner);
        out+=mkRoot(idx,innerHtml!==null?innerHtml:esc(inner));
        i=endPos;changed=true;continue;
      }
      /* одиночный знак √ (например, на кнопке) оставляем как есть */
      out+=esc(text.slice(i,j+1));i=j+1;continue;
    }

    /* 2. надстрочные цифры */
    if(SUPCH.indexOf(ch)>=0){
      m=/^[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿⁱ]+/.exec(text.slice(i));
      /* одиночный ⁺/⁻ без цифры не трогаем */
      if(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿⁱ]/.test(m[0])){out+=mkSup(esc(mapRun(m[0],SUPMAP)));i+=m[0].length;changed=true;continue}
    }
    /* 3. подстрочные цифры */
    if(SUBCH.indexOf(ch)>=0){
      m=/^[₀₁₂₃₄₅₆₇₈₉₊₋]+/.exec(text.slice(i));
      out+="<sub>"+esc(mapRun(m[0],SUBMAP))+"</sub>";i+=m[0].length;changed=true;continue;
    }
    /* 4. a^2, a^(1/4), x^−3 — только после буквы, цифры или скобки */
    if(ch==="^"&&i>0&&/[\w)\]α-ωА-Яа-я]/.test(text.charAt(i-1))){
      var kk=i+1,expr=null,end2=-1;
      if(text.charAt(kk)==="("){var e2=matchParen(text,kk);if(e2>0){expr=text.slice(kk+1,e2);end2=e2+1}}
      else{m=/^[−-]?\w+/.exec(text.slice(kk));if(m){expr=m[0];end2=kk+m[0].length}}
      if(expr!==null){out+=expHtml(expr);i=end2;changed=true;continue}
    }
    /* 5. числовая дробь 3/2, −7/4 и дробь с корнем в знаменателе 6/√3 */
    if(/[\dA-Za-z]/.test(ch)&&(i===0||!/[\w.,/−-]/.test(text.charAt(i-1))||(/[−-]/.test(text.charAt(i-1))&&(i<2||!/[\w.,)]/.test(text.charAt(i-2)))))){
      var tail=text.slice(i);
      m=/^(\d+|[A-Za-z])\/(√(?:\([^()]+\)|\d+(?:[.,]\d+)?|[A-Za-z]\w*))/.exec(tail);
      if(m){
        var dh=convert(m[2]);
        var neg0=out.slice(-1)==="-"||out.slice(-1)==="−";
        if(neg0)out=out.slice(0,-1);
        out+=(neg0?"<span class=\"mv\">−":"")+mkFrac(m[1],dh!==null?dh:esc(m[2]))+(neg0?"</span>":"");
        i+=m[0].length;changed=true;continue;
      }
      m=/^(\d+)\/(\d+)(?![\w/]|[.,]\d)/.exec(tail);
      if(m){
        var neg=out.slice(-1)==="-"||out.slice(-1)==="−";
        if(neg)out=out.slice(0,-1);
        out+=(neg?"<span class=\"mv\">−":"")+mkFrac(m[1],m[2])+(neg?"</span>":"");
        i+=m[0].length;changed=true;continue;
      }
    }
    if(/[A-Za-z\d]/.test(ch)&&(i===0||!/[\w.,/−-]/.test(text.charAt(i-1)))){
      m=/^([A-Za-z]\/\d+|\d+\/[A-Za-z])(?![\w/]|[.,]\d)/.exec(text.slice(i));
      if(m){var pr=m[1].split("/");out+=mkFrac(pr[0],pr[1]);i+=m[0].length;changed=true;continue}
    }
    /* 6. дефис → минус перед числом/переменной в математическом контексте */
    if(ch==="-"&&(i===0||/[\s(\[=;:·×<>≤≥+]/.test(text.charAt(i-1)))&&/^-[\dxyzabcnkmtπ√(]/.test(text.slice(i))&&!/^-[a-zA-Zа-яА-Я]{2}/.test(text.slice(i))){
      out+="−";i++;changed=true;continue;
    }
    out+=esc(ch);i++;
  }
  return changed?out:null;
}

function skipNode(node){
  var p=node.parentNode;
  while(p&&p.nodeType===1){
    if(SKIP_TAGS[p.tagName.toUpperCase()]||p.hasAttribute&&(p.hasAttribute("data-nomath")||p.hasAttribute("data-mathdone"))||(p.classList&&(p.classList.contains("dz-code")||p.classList.contains("ai-trap")||p.classList.contains("no-math")||p.classList.contains("tz-root-btn"))))return true;
    p=p.parentNode;
  }
  return false;
}

function formatNode(root){
  if(!root||(root.nodeType!==1&&root.nodeType!==3&&root.nodeType!==11))return;
  var list=[],walker;
  if(root.nodeType===3){list.push(root)}
  else{
    walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);
    var t;while((t=walker.nextNode()))list.push(t);
  }
  list.forEach(function(tn){
    var s=tn.nodeValue;
    if(!s||!RX_QUICK.test(s)||skipNode(tn))return;
    var html=convert(s);
    if(html===null)return;
    var span=document.createElement("span");
    span.setAttribute("data-mathdone","1");
    span.className="mv-run";
    span.innerHTML=html;
    /* span делаем «прозрачным» для вёрстки: переносим детей на место текстового узла */
    var par=tn.parentNode;if(!par)return;
    while(span.firstChild)par.insertBefore(span.firstChild,tn);
    par.removeChild(tn);
  });
}

/* Готовая разметка: после загрузки. Динамический контент: наблюдатель. */
var queued=false,pending=[],obs=null;
function flush(){
  queued=false;
  var nodes=pending;pending=[];
  if(obs)obs.disconnect();
  try{nodes.forEach(function(n){if(n.isConnected!==false)formatNode(n)})}catch(e){}
  if(obs)obs.observe(document.body,{childList:true,subtree:true,characterData:false});
}
function schedule(n){
  pending.push(n);
  if(!queued){queued=true;(window.requestAnimationFrame||window.setTimeout)(flush,0)}
}
function start(){
  formatNode(document.body);
  if(!window.MutationObserver)return;
  obs=new MutationObserver(function(muts){
    for(var i=0;i<muts.length;i++){
      var a=muts[i].addedNodes;
      for(var j=0;j<a.length;j++){if(a[j].nodeType===1||a[j].nodeType===3)schedule(a[j])}
    }
  });
  obs.observe(document.body,{childList:true,subtree:true});
}
window.PVAMath={format:formatNode,convert:convert};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
