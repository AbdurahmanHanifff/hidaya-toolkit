/* Hajj and Umrah: a reading list, not a step-by-step manual.
   Every entry is a hadith already in hadith.js (HadeethEnc, Sahih/Hasan only). Nothing here is written from memory: the app shows the hadith with its
   grade and source numbers. The grouping is this app's. For how to perform the rites, follow an accredited guide and a qualified scholar. */
(function(g){
  var GROUPS=[
    {id:'virtue',name:'Virtue of Hajj and Umrah',color:'#b8892e',ids:[2758,2759,2753,65627,8288]},
    {id:'prophet',name:'How the Prophet performed Hajj (Farewell Hajj)',color:'#2f9e6b',ids:[10622,5829,2751,10969,4529]},
    {id:'ihram',name:'Ihram, Talbiyah and Umrah',color:'#3b7dd8',ids:[4535,3496,3067,3072,10844,2750]},
    {id:'rites',name:'Tawaf, Safa and Marwa, Mina, Arafah, Muzdalifah and stoning',color:'#8a4fb3',ids:[3025,8346,3052,4532,4537,4539,7187,4448,3180,3108]},
    {id:'women',name:'Women on Hajj',color:'#c0507a',ids:[10010]}
  ];
  var o={groups:GROUPS,allIds:function(){return GROUPS.reduce(function(a,x){return a.concat(x.ids)},[])}};
  if(typeof module!=='undefined'&&module.exports)module.exports=o;else g.HAJJ=o;
})(typeof window!=='undefined'?window:globalThis);
