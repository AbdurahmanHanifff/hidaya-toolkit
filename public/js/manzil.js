/* Al-Manzil: the traditional collection of Quran passages recited for protection.
   The verses are Quran text read from quran.js. The grouping and the colours are this app's way of showing what each passage is about; the
   collection itself is a traditional compilation and lists differ a little between teachers. Hadith are references into hadith.js (Sahih/Hasan only). */
(function(g){
  var GROUPS=[
    {id:'open',name:'Opening',color:'#2f9e6b',about:'The opening of the Quran'},
    {id:'guide',name:'Guidance',color:'#3b7dd8',about:'The Book and those who follow it'},
    {id:'tawhid',name:'Oneness of Allah',color:'#c99a1b',about:'Allah, the Living, the Sustainer; His names and oneness'},
    {id:'dominion',name:'Dominion and supplication',color:'#12a3a3',about:'Allah’s dominion over creation, and calling upon Him'},
    {id:'refuge',name:'Power, creation and refuge',color:'#8a5cd0',about:'Allah’s power over the heavens, angels and jinn, and seeking refuge in Him'},
    {id:'quls',name:'The short surahs',color:'#d0645c',about:'Al-Kafirun, al-Ikhlas, al-Falaq and an-Nas'}
  ];
  var PASSAGES=[
    {g:'open',s:1,a:1,b:7},
    {g:'guide',s:2,a:1,b:5},
    {g:'tawhid',s:2,a:163},
    {g:'tawhid',s:2,a:255,b:257},
    {g:'dominion',s:2,a:284,b:286},
    {g:'tawhid',s:3,a:18},
    {g:'dominion',s:7,a:54,b:56},
    {g:'dominion',s:17,a:110,b:111},
    {g:'refuge',s:37,a:1,b:11},
    {g:'refuge',s:55,a:33,b:40},
    {g:'tawhid',s:59,a:21,b:24},
    {g:'refuge',s:72,a:1,b:4},
    {g:'quls',s:109,a:1,b:6},
    {g:'quls',s:112,a:1,b:4},
    {g:'quls',s:113,a:1,b:5},
    {g:'quls',s:114,a:1,b:6}
  ];
  /* hadith ids in hadith.js about some of these passages */
  var HADITH=[65059,6274,5775,6208,65448,5879,65060,5650];
  var api={groups:GROUPS,passages:PASSAGES,hadith:HADITH,
    verseCount:function(){return PASSAGES.reduce(function(t,p){return t+(p.b||p.a)-p.a+1;},0);}};
  g.MANZIL=api; if(typeof module!=='undefined') module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
