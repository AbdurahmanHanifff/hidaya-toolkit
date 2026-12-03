/* Tajweed lessons. The rule names and colours follow tajweed.js (Quran.com tajweed markup); the one-line explanations are this app's own
   plain-language summaries of standard tajweed, not quotations, and a teacher is the way to learn recitation. Examples are found in the data, not typed in. */
(function(g){
  /* index = id in the TJ table of index.html / segment id in tajweed.js */
  var LESSONS={
    0:{ar:'همزة الوصل',what:'A connecting hamzah. It is pronounced when you start with the word and dropped when you join it to the word before.',letters:'The hamzah of words such as ٱلـ, ٱهْدِنَا and ٱبْن'},
    1:{ar:'اللام الشمسية',what:'The lam of "al" is not pronounced before the sun letters, and the next letter is doubled instead.',letters:'ت ث د ذ ر ز س ش ص ض ط ظ ل ن'},
    2:{ar:'حرف لا يُنطق',what:'A letter that is written but not pronounced.',letters:''},
    3:{ar:'المد الطبيعي',what:'The natural madd: a long vowel held for 2 counts. It is not held longer when no hamzah or sukun follows it.',letters:'The long vowels ا و ي'},
    4:{ar:'المد الجائز',what:'The permissible madd: a long vowel that may be held 2, 4 or 6 counts (for example a hamzah in the next word, or a stop at the end of a verse).',letters:''},
    5:{ar:'المد الواجب المتصل',what:'The obligatory madd: a long vowel followed by a hamzah in the same word, held 4 or 5 counts.',letters:''},
    6:{ar:'المد اللازم',what:'The necessary madd: a long vowel followed by a letter with sukun or shaddah in the same word, held 6 counts.',letters:''},
    7:{ar:'القلقلة',what:'Qalqalah: a slight echo or bounce on these letters when they carry a sukun.',letters:'ق ط ب ج د'},
    8:{ar:'الغنة',what:'Ghunnah: the nasal sound held for about 2 counts on a noon or meem with shaddah.',letters:'نّ مّ'},
    9:{ar:'الإخفاء',what:'Ikhfa: a noon sakinah or tanween before one of 15 letters is pronounced hidden, between a clear noon and a merge, with ghunnah.',letters:'ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك'},
    10:{ar:'الإخفاء الشفوي',what:'Ikhfa shafawi: a meem sakinah before the letter ba is hidden with ghunnah, without closing the lips fully.',letters:'مْ before ب'},
    11:{ar:'الإدغام بغنة',what:'Idgham with ghunnah: a noon sakinah or tanween merges into the next letter, with nasal sound.',letters:'ي ن م و'},
    12:{ar:'الإدغام بغير غنة',what:'Idgham without ghunnah: a noon sakinah or tanween merges completely into the next letter, with no nasal sound.',letters:'ل ر'},
    13:{ar:'الإدغام الشفوي',what:'Idgham shafawi: a meem sakinah followed by a meem merges into it, with ghunnah.',letters:'مْ before م'},
    14:{ar:'الإقلاب',what:'Iqlab: a noon sakinah or tanween before the letter ba changes to a meem sound, with ghunnah.',letters:'ب'},
    15:{ar:'إدغام المتجانسين',what:'Idgham mutajanisayn: two letters that come from the same place in the mouth but differ in quality, the first with sukun, merge.',letters:''},
    16:{ar:'إدغام المتقاربين',what:'Idgham mutaqaribayn: two letters with close places or qualities, the first with sukun, merge.',letters:''}
  };
  var QUIZ_IDS=[0,1,3,4,5,6,7,8,9,11,12,14];
  /* find example verses: {idx:[[s,a],...]} choosing short verses */
  function examples(T,per){
    per=per||3; var out={},i,s,a,segs,hit;
    for(s=0;s<T.length;s++) for(a=0;a<T[s].length;a++){
      segs=T[s][a]; var len=0,seen={}; segs.forEach(function(x){len+=typeof x==='string'?x.length:x[0].length; if(typeof x!=='string') seen[x[1]]=(seen[x[1]]||0)+1;});
      if(len>70) continue;
      for(i in seen){ var o=out[i]||(out[i]=[]); if(o.length<per*6) o.push([s+1,a+1,len,seen[i]]); }
    }
    Object.keys(out).forEach(function(k){ out[k].sort(function(x,y){return (y[3]>1?-1:0)-(x[3]>1?-1:0)||x[2]-y[2];}); out[k]=out[k].slice(0,per).map(function(x){return [x[0],x[1]];}); });
    return out;
  }
  /* a quiz question: a short verse where only idx occurs once */
  function question(T,names,rnd){
    for(var tries=0;tries<400;tries++){
      var idx=QUIZ_IDS[Math.floor(rnd()*QUIZ_IDS.length)], s=Math.floor(rnd()*T.length), a=Math.floor(rnd()*T[s].length), segs=T[s][a], n=0,len=0;
      segs.forEach(function(x){len+=typeof x==='string'?x.length:x[0].length; if(typeof x!=='string'&&x[1]===idx) n++;});
      if(n!==1||len>60) continue;
      var opts=[idx]; while(opts.length<4){ var o=QUIZ_IDS[Math.floor(rnd()*QUIZ_IDS.length)]; if(opts.indexOf(o)<0&&names[o]!==names[idx]) opts.push(o); }
      for(var i=opts.length-1;i>0;i--){ var j=Math.floor(rnd()*(i+1)),t=opts[i]; opts[i]=opts[j]; opts[j]=t; }
      return {idx:idx,s:s+1,a:a+1,options:opts};
    }
    return null;
  }
  var api={LESSONS:LESSONS,QUIZ_IDS:QUIZ_IDS,examples:examples,question:question};
  g.TAJLEARN=api; if(typeof module!=='undefined') module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
