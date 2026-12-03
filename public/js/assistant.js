/* Sourced answers, offline. This is NOT a text generator: it only searches the bundled Quran (Pickthall)
   and the bundled Sahih/Hasan hadith set and returns what it finds, with grade and reference.
   It never writes a ruling. Questions that ask for a ruling are pointed to IslamQA.org. */
(function(g){
  var STOP='a an the of to in on at is are was were be been am i me my we our you your it its this that these those and or but not no do does did can could should would will shall may might must how what when where why which who whom with without for from by as if then than so about into over under after before during again also any some there here please tell give say said ask want need like make made get got have has had use using'.split(' ');
  var RULING=/\b(halal|haram|permissible|allowed|forbidden|prohibited|sinful|lawful|ruling|fatwa|is it (ok|okay|allowed|permissible)|can i|may i|should i|do i have to|must i|valid|invalid|breaks? (my )?(fast|wudu|prayer))\b/i;
  var norm=function(s){return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ‘’'`ʿʾ]/g,'');};
  function terms(q){var seen={},out=[];norm(q).split(/[^a-z0-9]+/).forEach(function(w){if(w.length<3||STOP.indexOf(w)>=0||seen[w])return;seen[w]=1;out.push(w);
    if(w.length>4&&/s$/.test(w)&&!/ss$/.test(w)){var b=w.slice(0,-1);if(!seen[b]){seen[b]=1;out.push(b);}}});return out;}
  function score(text,ws){var t=norm(text),s=0,hit=0;ws.forEach(function(w){var i=t.indexOf(w);if(i>=0){hit++;s+=1+(t.split(w).length-1>1?0.3:0);}});return {s:s,hit:hit};}
  function answer(q,data,opt){
    opt=opt||{};var ws=terms(q),res={question:q,terms:ws,ruling:RULING.test(q),hadith:[],verses:[]};
    if(!ws.length)return res;
    var need=ws.length>=3?2:1,H=(data.HADITH&&data.HADITH.rows)||[],Q=data.QURAN||[];
    var hs=[];H.forEach(function(r){var a=score(r[1],ws),b=score(r[2]+' '+r[7],ws),hit=Math.max(a.hit,Math.min(ws.length,a.hit+b.hit));
      var tot=a.s*2+b.s;var both=0;ws.forEach(function(w){if(norm(r[1]+' '+r[2]).indexOf(w)>=0)both++;});
      if(both>=need)hs.push({r:r,s:tot+both*2});});
    hs.sort(function(x,y){return y.s-x.s;});res.hadith=hs.slice(0,opt.hadith||5).map(function(x){return x.r;});
    var vs=[];Q.forEach(function(s){s.v.forEach(function(v,i){var sc=score(v[1],ws);if(sc.hit>=need)vs.push({n:s.n,a:i+1,name:s.en,ar:v[0],en:v[1],s:sc.s});});});
    vs.sort(function(x,y){return y.s-x.s;});res.verses=vs.slice(0,opt.verses||4);
    return res;}
  var api={answer:answer,terms:terms,isRuling:function(q){return RULING.test(q);},
    islamqaUrl:function(q,madhab){var site=/^(hanafi|shafii|maliki|hanbali)$/.test(madhab||'hanafi')?'islamqa.org/'+(madhab||'hanafi'):'islamqa.org';return 'https://www.google.com/search?q='+encodeURIComponent('site:'+site+' '+q);}};
  g.Assistant=api; if(typeof module!=='undefined') module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
