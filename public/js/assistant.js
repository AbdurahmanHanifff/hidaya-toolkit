/* Sourced answers, offline. This is NOT a text generator: it ranks passages of the bundled Quran (Pickthall and Arabic) and the bundled
   Sahih/Hasan hadith set (HadeethEnc) and returns them with their sources. It never writes a ruling.
   Method: BM25 over normalised words, English and Arabic; a small list of transliterated terms (sabr, salat, zakat...) mapped to the words the
   texts use; spelling tolerance against the words that really occur in the texts; titles count more than bodies. */
(function(g){
  var STOP={};'a an the of to in on at is are was were be been am i me my we our you your it its this that these those and or but not no do does did can could should would will shall may might must how what when where why which who whom with without for from by as if then than so about into over under after before during again also any some there here please tell give say said ask want need like make made get got have has had use using find show read search quran hadith verse verses ayah ayat surah says mention mentioned'.split(' ').forEach(function(w){STOP[w]=1;});
  /* transliterated or Arabic-origin terms -> words used in the English texts. Each key is already normalised (no diacritics). */
  var LEX={sabr:'patience patient',sabar:'patience patient',salah:'prayer pray',salat:'prayer pray',salaah:'prayer pray',namaz:'prayer pray',zakat:'zakat poor due alms charity',zakah:'zakat poor due alms charity',sadaqah:'charity alms',sadaqa:'charity alms',siyam:'fasting fast',sawm:'fasting fast',saum:'fasting fast',roza:'fasting fast',hajj:'hajj pilgrimage',umrah:'umrah pilgrimage',wudu:'ablution wudu',ghusl:'bath purification',riba:'usury interest riba',taqwa:'piety righteousness fear',tawbah:'repentance repent',tawba:'repentance repent',jannah:'paradise garden',jahannam:'hell fire',nar:'fire hell',rizq:'provision sustenance',dua:'supplication invocation',dhikr:'remembrance remember',zikr:'remembrance remember',ikhlas:'sincerity sincere',tawakkul:'trust reliance',shukr:'gratitude thankful thanks',rahma:'mercy merciful',rahmah:'mercy merciful',ghibah:'backbiting',gheebah:'backbiting',birr:'righteousness kindness',walidayn:'parents mother father',niyyah:'intention',niyyat:'intention',iman:'faith belief',islam:'islam submission',ihsan:'excellence',akhlaq:'character manners',adab:'manners etiquette',nikah:'marriage',talaq:'divorce',jihad:'strive striving',shaytan:'satan devil',shaitan:'satan devil',iblis:'satan devil',malaika:'angels',qadr:'decree destiny',qiyamah:'resurrection judgment',qiyama:'resurrection judgment',akhirah:'hereafter',dunya:'world worldly life',hasad:'envy',kibr:'pride arrogance',riya:'showing off ostentation',sidq:'truthfulness truth',amanah:'trust',hayaa:'modesty shyness',haya:'modesty shyness',istighfar:'forgiveness seek forgiveness',maghfirah:'forgiveness',tahajjud:'night prayer',witr:'witr',jumuah:'friday',jumua:'friday',eid:'eid',ramadan:'ramadan',laylatulqadr:'night of decree',kursi:'throne',ayatulkursi:'throne',fatiha:'opening',ikhlaas:'sincerity',mawt:'death',mawtt:'death',janazah:'funeral',qabr:'grave',barzakh:'grave',sunnah:'sunnah',bidah:'innovation',shirk:'polytheism',tawhid:'oneness',kufr:'disbelief',nifaq:'hypocrisy',munafiq:'hypocrite',sadaqatul:'charity',qurbani:'sacrifice',udhiyah:'sacrifice',aqiqah:'newborn',hijab:'veil covering',ilm:'knowledge',hikmah:'wisdom',hikma:'wisdom',adl:'justice',zulm:'injustice oppression',ghadab:'anger',karam:'generosity',jud:'generosity',hilm:'forbearance',afw:'pardon forgive',tawfiq:'success guidance',hidayah:'guidance',hidaya:'guidance',fitrah:'natural disposition',barakah:'blessing',baraka:'blessing'};
  var AR_MAP=[[/[ً-ٰٟۖ-ۭـ]/g,''],[/[آأإٱ]/g,'ا'],[/ى/g,'ي'],[/ة/g,'ه'],[/ؤ/g,'و'],[/ئ/g,'ي']];
  var isAr=function(s){return /[؀-ۿ]/.test(s);};
  function normAr(s){s=String(s);AR_MAP.forEach(function(m){s=s.replace(m[0],m[1]);});return s;}
  function normEn(s){return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[‘’'`ʿʾʻ]/g,'');}
  function stem(w){ if(w.length>5&&/ies$/.test(w)) return w.slice(0,-3)+'y'; if(w.length>5&&/(ing|ed)$/.test(w)) w=w.replace(/(ing|ed)$/,''); else if(w.length>4&&/s$/.test(w)&&!/ss$/.test(w)) w=w.slice(0,-1); if(w.length>4&&/e$/.test(w)) w=w.slice(0,-1); return w; }
  function arStem(w){ if(w.length>4&&/^(ال|وال|لل|فال|بال)/.test(w)) w=w.replace(/^(وال|فال|بال|ال|لل)/,''); return w; }
  function tokensEn(s){ return normEn(s).split(/[^a-z0-9]+/).filter(function(w){return w.length>1&&!STOP[w];}).map(stem); }
  function tokensAr(s){ return normAr(s).split(/[^ء-ي]+/).filter(function(w){return w.length>1;}).map(arStem); }
  /* Damerau-Levenshtein limited to max distance */
  function dist(a,b,max){ var la=a.length,lb=b.length; if(Math.abs(la-lb)>max) return max+1; var p2=null,p=[],c,i,j; for(j=0;j<=lb;j++)p[j]=j;
    for(i=1;i<=la;i++){ c=[i]; var best=i; for(j=1;j<=lb;j++){ var cost=a.charCodeAt(i-1)===b.charCodeAt(j-1)?0:1; var v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+cost);
        if(i>1&&j>1&&a.charCodeAt(i-1)===b.charCodeAt(j-2)&&a.charCodeAt(i-2)===b.charCodeAt(j-1)) v=Math.min(v,p2[j-2]+1); c[j]=v; if(v<best)best=v; }
      if(best>max) return max+1; p2=p; p=c; } return p[lb]; }
  var CACHE=null;
  function build(data){
    if(CACHE&&CACHE.key===data) return CACHE;
    var docs=[],df={},H=(data.HADITH&&data.HADITH.rows)||[],Q=data.QURAN||[],lenSum=0;
    function add(doc,toks){ var tf={},n=0; toks.forEach(function(t){tf[t.w]=(tf[t.w]||0)+t.b; n+=t.b;}); doc.tf=tf; doc.len=n; lenSum+=n; Object.keys(tf).forEach(function(t){df[t]=(df[t]||0)+1;}); docs.push(doc); }
    function field(s,b,ar){ return (ar?tokensAr(s):tokensEn(s)).map(function(w){return {w:w,b:b};}); }
    H.forEach(function(r){ add({k:'h',r:r},field(r[1],3).concat(field(r[2],1),field(r[7]||'',0.4),field(r[3]||'',1,true))); });
    Q.forEach(function(s){ s.v.forEach(function(v,i){ add({k:'q',n:s.n,a:i+1,name:s.en,ar:v[0],en:v[1]},field(v[1],1).concat(field(v[0],1,true),field(s.en,0.3))); }); });
    var vocab=Object.keys(df);
    CACHE={key:data,docs:docs,df:df,N:docs.length,avg:lenSum/docs.length,vocab:vocab,byLen:{}};
    vocab.forEach(function(w){ (CACHE.byLen[w.length]=CACHE.byLen[w.length]||[]).push(w); });
    return CACHE;
  }
  /* query words -> weighted terms {w, weight} with spelling fixes and transliteration */
  function queryTerms(q,ix){
    var out={},fixed=[],expanded=[];
    function put(w,wt){ if(w&&(!out[w]||out[w]<wt)) out[w]=wt; }
    var raw=isAr(q)?tokensAr(q):normEn(q).split(/[^a-z0-9]+/).filter(function(w){return w.length>1;});
    var arabic=isAr(q);
    raw.forEach(function(w0){
      if(!arabic&&STOP[w0]) return;
      var w=arabic?w0:stem(w0), base=arabic?w0:w0;
      if(!arabic&&LEX[w0]){ LEX[w0].split(' ').forEach(function(x){ put(stem(x),1); }); expanded.push(w0+' → '+LEX[w0]); put(w,0.6); return; }
      if(ix.df[w]){ put(w,1); return; }
      var max=w.length>=9?2:w.length>=5?1:0, best=null,bd=max+1;
      if(max){ for(var L=w.length-max;L<=w.length+max;L++){ var arr=ix.byLen[L]||[]; for(var i=0;i<arr.length;i++){ var d=dist(w,arr[i],max); if(d<bd||(d===bd&&best&&ix.df[arr[i]]>ix.df[best])){ bd=d; best=arr[i]; } } } }
      if(best){ put(best,0.8); fixed.push([w0,best]); }
      else if(!arabic&&w.length>=4){ var pre=(ix.vocab||[]).filter(function(v){return v.indexOf(w)===0;}).slice(0,5); pre.forEach(function(v){put(v,0.5);}); }
    });
    return {terms:out,fixed:fixed,expanded:expanded};
  }
  /* Rulings. 'ruling' = the person is asking whether something is permitted, valid or required; 'soft' = a fiqh-flavoured word in an information question. */
  var INFO=/^(what (does|do|did|is|are) (the )?(quran|hadith|prophet|islam|allah)|what is the (meaning|definition|virtue|reward|importance|story|history|benefit)|who (is|was|were)|when (was|did|is)|how many|where (is|was)|find|show|search|read|list|tell me (about|the story)|give me|verses? (about|on)|hadiths? (about|on)|meaning of|translation of|story of|virtues? of|benefits? of|stories? of)\b/i;
  var STRONG=[/\b(is|are|was|were)\b[^?.!]{0,60}\b(haram|halal|permissible|impermissible|allowed|forbidden|prohibited|lawful|unlawful|makruh|sinful|a sin|disliked|obligatory|wajib|fard|mustahabb|bid['’]?ah)\b/i,
    /(?<!how )(?<!how to )\b(can|may|could|should|must|do|does|am|are)\b\s+(i|we|he|she|they|a (man|woman|muslim|person|traveller|traveler)|muslims|one|someone|women|men)\b\s+(?!find\b|show\b|search\b|learn\b|know\b|see\b|ask\b|get\b|have a (hadith|verse|dua)|read about|understand\b)[^?.!]{0,70}/i,
    /\b(ruling|fatwa|verdict)\s+(on|of|for|about|regarding|concerning)\b/i,/\b(does|will|would|do)\b[^?.!]{0,50}\b(break|invalidate|nullify|void|cancel|ruin|spoil)\b[^?.!]{0,30}\b(fast|wudu|ablution|prayer|salah|salat|ghusl|ihram|oath)\b/i,
    /\bwhat('s| is) the (islamic |shar[iī]['’]?ah |fiqh )?(ruling|position|view|stance|verdict|opinion)\b/i,/\b(is it|are they) (ok|okay|fine|valid|acceptable|a sin)\b/i,/\bhow (much|many) (zakat|zakah)\b[^?.!]{0,30}\b(do i|must i|should i)\b/i];
  var SOFT=/\b(halal|haram|permissible|allowed|forbidden|prohibited|fatwa|ruling|makruh|obligatory|wajib)\b/i;
  function classify(q){
    var s=String(q).trim(), info=INFO.test(s), strong=STRONG.some(function(r){return r.test(s);});
    if(strong&&!(info&&!/\b(is|are|can|may|should|must|does|do)\b.*\b(haram|halal|permissible|allowed|forbidden|prohibited|break|invalidate)\b/i.test(s))) return 'ruling';
    return SOFT.test(s)?'soft':'none';
  }
  function bm25(ix,doc,terms){ var s=0,k1=1.4,b=0.75; for(var w in terms){ var f=doc.tf[w]; if(!f) continue; var idf=Math.log(1+(ix.N-ix.df[w]+0.5)/(ix.df[w]+0.5)); s+=terms[w]*idf*(f*(k1+1))/(f+k1*(1-b+b*doc.len/ix.avg)); } return s; }
  /* named passages and explicit references: pinned to the top */
  var NAMED={'ayat al kursi':[2,255,255],'ayatul kursi':[2,255,255],'ayat alkursi':[2,255,255],'ayah al kursi':[2,255,255],'throne verse':[2,255,255],'verse of the throne':[2,255,255],'ayat ul kursi':[2,255,255],'last two verses of al baqarah':[2,285,286],'last two ayat of baqarah':[2,285,286],'al fatihah':[1,1,7],'fatiha':[1,1,7],'surah ikhlas':[112,1,4],'surat al ikhlas':[112,1,4],'surah falaq':[113,1,5],'surah nas':[114,1,6],'surah kafirun':[109,1,6],'ayat al dayn':[2,282,282]};
  function pinned(q,data){
    var out=[],Q=data.QURAN||[],s=normEn(q).replace(/[^a-z0-9: ]+/g,' ').replace(/\s+/g,' ').trim(),m,seen={};
    function push(n,a,b){ var sur=Q[n-1]; if(!sur) return; for(var k=a;k<=Math.min(b,sur.v.length)&&out.length<6;k++){ var key=n+':'+k; if(seen[key]) continue; seen[key]=1; out.push({n:n,a:k,name:sur.en,ar:sur.v[k-1][0],en:sur.v[k-1][1],score:99,pinned:true}); } }
    var re=/(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?/g; while((m=re.exec(s))) push(+m[1],+m[2],+(m[3]||m[2]));
    Object.keys(NAMED).forEach(function(k){ if(s.indexOf(k)>=0) push(NAMED[k][0],NAMED[k][1],NAMED[k][2]); });
    return out;
  }
  function cite(r){ return {id:r[0],grade:r[4],attribution:r[5],reference:r[6]}; }
  function answer(q,data,opt){
    opt=opt||{}; var kind=classify(q), res={question:q,kind:kind,ruling:kind==='ruling',soft:kind==='soft',terms:[],fixed:[],expanded:[],hadith:[],verses:[],scores:{}};
    var ix=build(data), qt=queryTerms(String(q).slice(0,300),ix); res.terms=Object.keys(qt.terms); res.fixed=qt.fixed; res.expanded=qt.expanded;
    res.pinned=pinned(q,data); if(!res.terms.length){ res.verses=res.pinned.slice(); return res; }
    var nT=res.terms.length, minHit=nT>=3?2:1, hs=[],vs=[];
    ix.docs.forEach(function(d){ var hit=0,w; for(w in qt.terms) if(d.tf[w]) hit++; if(hit<minHit) return; var sc=bm25(ix,d,qt.terms)*(0.6+0.4*hit/nT); (d.k==='h'?hs:vs).push([sc,d]); });
    hs.sort(function(a,b){return b[0]-a[0];}); vs.sort(function(a,b){return b[0]-a[0];});
    res.hadith=hs.slice(0,opt.hadith||5).map(function(x){res.scores[x[1].r[0]]=x[0];return x[1].r;});
    res.verses=vs.slice(0,opt.verses||4).map(function(x){var d=x[1];return {n:d.n,a:d.a,name:d.name,ar:d.ar,en:d.en,score:x[0]};});
    var pk={};res.pinned.forEach(function(v){pk[v.n+':'+v.a]=1;}); res.verses=res.pinned.concat(res.verses.filter(function(v){return !pk[v.n+':'+v.a];})).slice(0,(opt.verses||4)+res.pinned.length);
    return res;
  }
  var api={answer:answer,classify:classify,isRuling:function(q){return classify(q)==='ruling';},normAr:normAr,normEn:normEn,dist:dist,cite:cite,
    islamqaUrl:function(q,madhab){var site=/^(hanafi|shafii|maliki|hanbali)$/.test(madhab||'hanafi')?'islamqa.org/'+(madhab||'hanafi'):'islamqa.org';return 'https://www.google.com/search?q='+encodeURIComponent('site:'+site+' '+q);}};
  g.Assistant=api; if(typeof module!=='undefined') module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
