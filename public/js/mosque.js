/* My mosque: adhan and jama'ah (fard congregation) times typed in from the mosque's own timetable.
   A time is either a clock time ("5:10", "17:45") or, for jama'ah only, minutes after that mosque's adhan ("+15").
   Blank means "use the calculated time". Nothing here is calculated or ruled on; it only stores and resolves what the mosque published. */
(function(g){
  var KEYS=['fajr','dhuhr','asr','maghrib','isha'];
  function parse(s){
    s=String(s==null?'':s).trim(); if(!s) return null;
    var m=/^(\d{1,2})[:.](\d{2})$/.exec(s);
    if(m){var h=+m[1],mi=+m[2];return h<24&&mi<60?{type:'abs',mins:h*60+mi}:null;}
    m=/^\+\s*(\d{1,3})$/.exec(s);
    if(m&&+m[1]<=180) return {type:'rel',mins:+m[1]};
    return null;
  }
  function clean(raw){
    var out={name:'',lead:10,remind:false,rows:{}};
    if(raw&&typeof raw==='object'){
      out.name=String(raw.name||'').slice(0,60); out.remind=raw.remind===true;
      var l=parseInt(raw.lead,10); out.lead=isFinite(l)&&l>=0&&l<=120?l:10;
      KEYS.forEach(function(k){var r=(raw.rows&&raw.rows[k])||{};
        out.rows[k]={adhan:parse(r.adhan)&&parse(r.adhan).type==='abs'?String(r.adhan).trim():'',jamaah:parse(r.jamaah)?String(r.jamaah).trim():''};});
    } else KEYS.forEach(function(k){out.rows[k]={adhan:'',jamaah:''};});
    return out;
  }
  /* Returns hours-in-the-day for each prayer: {fajr:{adhan,jamaah},...}; NaN where nothing is set or calculable. */
  function resolve(m,calc){
    var res={};
    KEYS.forEach(function(k){
      var r=(m&&m.rows&&m.rows[k])||{},a=parse(r.adhan),j=parse(r.jamaah),adhan=NaN,jam=NaN;
      if(a&&a.type==='abs') adhan=a.mins/60;
      var base=isFinite(adhan)?adhan:(calc&&isFinite(calc[k])?calc[k]:NaN);
      if(j){ if(j.type==='abs') jam=j.mins/60; else if(isFinite(base)) jam=base+j.mins/60; }
      res[k]={adhan:adhan,jamaah:jam};
    });
    return res;
  }
  var api={KEYS:KEYS,parse:parse,clean:clean,resolve:resolve};
  g.Mosque=api; if(typeof module!=='undefined') module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
