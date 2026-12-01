/* Islamic inheritance (faraid) for the heirs listed in HEIRS. Exact fractions.
   Cases where the four schools differ and this file does not settle them return {refer: reason}. */
(function(root){
const gcd=(a,b)=>{ a=a<0n?-a:a; b=b<0n?-b:b; while(b){ [a,b]=[b,a%b]; } return a; };
const F=(n,d=1n)=>{ n=BigInt(n); d=BigInt(d); if(d<0n){ n=-n; d=-d; } const g=gcd(n,d)||1n; return {n:n/g,d:d/g}; };
const add=(a,b)=>F(a.n*b.d+b.n*a.d,a.d*b.d), sub=(a,b)=>F(a.n*b.d-b.n*a.d,a.d*b.d), mul=(a,b)=>F(a.n*b.n,a.d*b.d), div=(a,b)=>F(a.n*b.d,a.d*b.n);
const ZERO=F(0), ONE=F(1), pos=a=>a.n>0n;
const HEIRS=['husband','wife','son','daughter','grandson','granddaughter','father','mother','grandfather','paternal_grandmother','maternal_grandmother',
 'full_brother','full_sister','paternal_brother','paternal_sister','maternal_brother','maternal_sister',
 'full_nephew','paternal_nephew','full_uncle','paternal_uncle','full_cousin','paternal_cousin'];
const SINGLE=['husband','father','mother','grandfather','paternal_grandmother','maternal_grandmother'];

function calculate(input, school){
  school = school||'hanafi';
  const c={}; HEIRS.forEach(h=>c[h]=Math.max(0,Math.floor(Number(input[h])||0)));
  SINGLE.forEach(h=>c[h]=Math.min(1,c[h])); c.wife=Math.min(4,c.wife);
  if(c.husband&&c.wife) return {error:'Choose a husband or wives, not both.'};
  if(!HEIRS.some(h=>c[h])) return {error:'Add at least one living relative.'};
  const has=h=>c[h]>0;
  const maleDesc=has('son')||has('grandson');
  const femaleDesc=has('daughter')||has('granddaughter');
  const desc=maleDesc||femaleDesc;
  const siblingCount=c.full_brother+c.full_sister+c.paternal_brother+c.paternal_sister+c.maternal_brother+c.maternal_sister;
  const gf=!has('father')&&has('grandfather');
  const agnateSibs=has('full_brother')||has('full_sister')||has('paternal_brother')||has('paternal_sister');
  if(gf&&agnateSibs&&!maleDesc&&school!=='hanafi') return {refer:'A grandfather together with full or paternal brothers or sisters: the schools divide this very differently. This calculator only solves it under the Hanafi school, where the grandfather excludes them. Ask a qualified scholar.'};
  const topBlock=maleDesc||has('father')||gf; /* blocks full and paternal siblings */

  const share={}, why={}, notes=[];
  const give=(h,f,w)=>{ share[h]=add(share[h]||ZERO,f); why[h]=why[h]?why[h]+'; '+w:w; };

  if(has('husband')) give('husband',desc?F(1,4):F(1,2),desc?'1/4 because there are children or son\'s children':'1/2 as there are no children or son\'s children');
  if(has('wife')) give('wife',desc?F(1,8):F(1,4),(desc?'1/8':'1/4')+', shared between wives');

  const umari=has('mother')&&has('father')&&!desc&&siblingCount<2&&(has('husband')||has('wife'));
  if(has('mother')){
    if(umari) give('mother',mul(sub(ONE,share.husband||share.wife),F(1,3)),'1/3 of what remains after the spouse (the two \'Umariyyah cases)');
    else if(desc||siblingCount>=2) give('mother',F(1,6),'1/6 because there are children or two or more brothers or sisters');
    else give('mother',F(1,3),'1/3');
  }
  /* Grandmothers share one sixth */
  const grans=[];
  if(!has('mother')){
    if(has('maternal_grandmother')) grans.push('maternal_grandmother');
    if(has('paternal_grandmother')&&(!has('father')||school==='hanbali')) grans.push('paternal_grandmother');
    if(has('paternal_grandmother')&&has('father')){
      if(school==='general') return {refer:'A father together with his mother: the schools differ on whether she inherits. Choose your school in Settings, or ask a scholar.'};
    }
  }
  grans.forEach(g=>give(g,F(1,6*grans.length),grans.length>1?'the grandmothers share 1/6':'1/6'));

  const ancestor = has('father')?'father':gf?'grandfather':null;
  if(ancestor&&desc) give(ancestor,F(1,6),'1/6 because there are descendants');

  if(has('daughter')&&!has('son')) give('daughter',c.daughter===1?F(1,2):F(2,3),c.daughter===1?'1/2 for one daughter':'2/3 shared by the daughters');
  if(has('granddaughter')&&!has('son')&&!has('grandson')){
    if(c.daughter===0) give('granddaughter',c.granddaughter===1?F(1,2):F(2,3),c.granddaughter===1?'1/2':'2/3 shared');
    else if(c.daughter===1) give('granddaughter',F(1,6),'1/6, completing 2/3 with the one daughter');
  }

  const maternal=c.maternal_brother+c.maternal_sister;
  const maternalIn=maternal>0&&!desc&&!has('father')&&!gf;
  if(maternalIn){
    const pool=maternal===1?F(1,6):F(1,3);
    ['maternal_brother','maternal_sister'].forEach(h=>{ if(has(h)) give(h,mul(pool,F(c[h],maternal)),maternal===1?'1/6':'an equal part of the shared 1/3'); });
  }

  if(!topBlock){
    if(has('full_sister')&&!has('full_brother')&&!femaleDesc) give('full_sister',c.full_sister===1?F(1,2):F(2,3),c.full_sister===1?'1/2':'2/3 shared');
    if(has('paternal_sister')&&!has('paternal_brother')&&!femaleDesc&&!has('full_brother')){
      if(c.full_sister===0) give('paternal_sister',c.paternal_sister===1?F(1,2):F(2,3),c.paternal_sister===1?'1/2':'2/3 shared');
      else if(c.full_sister===1) give('paternal_sister',F(1,6),'1/6, completing 2/3 with the one full sister');
    }
  }

  /* Mushtaraka: husband, mother or grandmother, two or more maternal siblings, and full brothers */
  if(has('husband')&&(has('mother')||grans.length)&&maternalIn&&maternal>=2&&has('full_brother')&&!topBlock&&!femaleDesc){
    if(school==='general') return {refer:'This is the shared case (al-Mushtaraka), where the schools differ. Choose your school in Settings, or ask a scholar.'};
    if(school==='shafii'||school==='maliki'){
      const heads=maternal+c.full_brother+c.full_sister;
      ['maternal_brother','maternal_sister'].forEach(h=>{ delete share[h]; delete why[h]; });
      ['maternal_brother','maternal_sister','full_brother','full_sister'].forEach(h=>{ if(has(h)) give(h,F(c[h],3*heads),'equal part per person of the shared 1/3 (al-Mushtaraka)'); });
      notes.push('Al-Mushtaraka: in the Shafi\'i and Maliki schools the full siblings join the maternal siblings in their third.');
    }
  }

  /* Residue */
  const total=()=>Object.values(share).reduce(add,ZERO);
  let sum=total(), awl=false, radd=false, unallocated=ZERO;
  const left=()=>sub(ONE,sum);
  const split=(pairs,w)=>{ /* males take twice the female share */
    const units=pairs.reduce((t,[h,u])=>t+c[h]*u,0), r=pos(left())?left():ZERO;
    pairs.forEach(([h,u])=>{ if(c[h]) give(h,mul(r,F(c[h]*u,units)),w); });
  };
  let residuary=null;
  const take=(pairs,w)=>{ residuary=pairs.map(p=>p[0]).filter(has); split(pairs,w); };
  const mushtarakaDone=(share.full_brother!==undefined);
  if(has('son')) take([['son',2],['daughter',1]],'the remainder; each son gets twice a daughter\'s part');
  else if(has('grandson')) take([['grandson',2],['granddaughter',1]],'the remainder; a male gets twice a female\'s part');
  else if(ancestor) take([[ancestor,1]],'the remainder');
  else if(mushtarakaDone) residuary=['full_brother'];
  else if(has('full_brother')) take([['full_brother',2],['full_sister',1]],'the remainder; a brother gets twice a sister\'s part');
  else if(has('full_sister')&&femaleDesc) take([['full_sister',1]],'the remainder, because there are daughters or son\'s daughters');
  else if(has('paternal_brother')) take([['paternal_brother',2],['paternal_sister',1]],'the remainder; a brother gets twice a sister\'s part');
  else if(has('paternal_sister')&&femaleDesc) take([['paternal_sister',1]],'the remainder, because there are daughters or son\'s daughters');
  else for(const h of ['full_nephew','paternal_nephew','full_uncle','paternal_uncle','full_cousin','paternal_cousin']) if(has(h)){ take([[h,1]],'the remainder as the nearest male relative on the father\'s side'); break; }

  sum=total();
  if(sum.n>sum.d){
    awl=true; const s=sum; Object.keys(share).forEach(h=>share[h]=div(share[h],s));
    notes.push('\'Awl: the fixed shares add up to more than the estate, so all were reduced in proportion.');
  } else if(sum.n<sum.d){
    const spare=sub(ONE,sum);
    const back=Object.keys(share).filter(h=>h!=='husband'&&h!=='wife'&&pos(share[h]));
    if(back.length&&school!=='maliki'){
      radd=true; const base=back.reduce((t,h)=>add(t,share[h]),ZERO);
      back.forEach(h=>share[h]=add(share[h],mul(spare,div(share[h],base))));
      notes.push('Radd: the surplus was returned to the fixed-share heirs other than the spouse, in proportion.');
      if(school==='shafii'||school==='general') notes.push('The classical Shafi\'i position gives a surplus to a properly run public treasury; later scholars return it to the heirs where there is none.');
    } else {
      unallocated=spare;
      notes.push(school==='maliki'&&back.length?'Classical Maliki position: the surplus goes to the public treasury (bayt al-mal). Many later authorities differ, so ask a scholar.':'Part of the estate is not allotted here. It may go to more distant relatives or to the public treasury, and the schools differ. Ask a scholar.');
    }
  }
  const rows=HEIRS.filter(has).map(h=>{
    const f=share[h]||ZERO;
    return {heir:h,count:c[h],total:f,each:mul(f,F(1,c[h])),why:pos(f)?why[h]:(residuary&&residuary.includes(h)||why[h]?'takes the remainder, and nothing remains':'excluded by a closer relative')};
  });
  return {rows,awl,radd,unallocated,notes};
}
const api={calculate,HEIRS,frac:F,add};
if(typeof module!=='undefined') module.exports=api; else root.FARAID=api;
})(typeof window!=='undefined'?window:globalThis);
