/* Worship history: pure functions over the prayer log {"YYYY-MM-DD":{fajr:1,...}}. */
(function(g){
  var KEYS=['fajr','dhuhr','asr','maghrib','isha'];
  function addDays(key,n){var d=new Date(key+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
  function stats(log,days,endKey){
    log=log&&typeof log==='object'?log:{}; days=Math.max(1,Math.min(366,days|0)); var list=[],per={},total=0,perfect=0,best=0,run=0,i,k;
    KEYS.forEach(function(x){per[x]=0;});
    for(i=days-1;i>=0;i--){
      var key=addDays(endKey,-i),row=log[key]||{},n=0;
      KEYS.forEach(function(x){if(row[x]){n++;per[x]++;}});
      list.push({key:key,n:n}); total+=n; if(n===5){perfect++;run++;if(run>best)best=run;}else run=0;
    }
    var cur=0; for(i=list.length-1;i>=0&&list[i].n===5;i--) cur++;
    var pct={}; KEYS.forEach(function(x){pct[x]=Math.round(100*per[x]/days);});
    return {days:list,perPrayer:per,percent:pct,total:total,possible:days*5,perfect:perfect,bestStreak:best,currentStreak:cur,average:Math.round(10*total/days)/10};
  }
  var api={stats:stats,addDays:addDays,KEYS:KEYS};
  g.WorshipHistory=api; if(typeof module!=='undefined') module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
