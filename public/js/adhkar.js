/* Adhkar and Dua centre data. This file holds ONLY references.
   Every entry points at an id in hadith.js (HadeethEnc, Sahih/Hasan only), so the text, grade and
   source numbers shown in the app always come from that reviewed dataset, never from this file.
   Quran entries are [surah, first verse, last verse] read from quran.js. */
(function(g){
  var CATS=[
    {id:'morning',name:'Morning and evening',h:[3008,5490,6082,6093],q:[[2,255],[112,1,4],[113,1,5],[114,1,6]]},
    {id:'prayer',name:'After prayer',h:[65102,6203,10948,3518,10950],q:[[2,255]]},
    {id:'sleep',name:'Sleep',h:[6076,6034],q:[[2,285,286],[112,1,4],[113,1,5],[114,1,6]]},
    {id:'home',name:'Home, mosque and adhan',h:[3504,3037,65092,65418,3013,6272,5479]},
    {id:'daily',name:'Toilet and eating',h:[3150,10046,4828,5431]},
    {id:'travel',name:'Travel',h:[6003,5932]},
    {id:'hardship',name:'Hardship, illness and loss',h:[5141,5541,5542,5488,6040,65772]},
    {id:'forgive',name:'Forgiveness and guidance',h:[5470,8280,3104,5482,3596,5915,5485,5502,3142,5878,3103,5021]},
    {id:'life',name:'Everyday moments',h:[3433,6177,3293,5402,5507]}
  ];
  var api={cats:CATS,ids:function(){var s=[];CATS.forEach(function(c){c.h.forEach(function(i){if(s.indexOf(i)<0)s.push(i);});});return s;}};
  g.ADHKAR=api; if(typeof module!=='undefined') module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
