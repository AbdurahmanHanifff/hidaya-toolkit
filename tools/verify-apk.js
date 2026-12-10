#!/usr/bin/env node
/* Verifies an APK without the Android SDK:
   1. the zip is intact; 2. the APK Signature Scheme v2 block is present, its content digest matches the file bytes, and its signature verifies;
   3. the signing certificate fingerprint is printed and, with --keystore, compared with that keystore's;
   4. with --public, the bundled web assets are byte-identical to the repository's public/ files (only files present in both are compared; extra and missing ones are listed).
   Usage: node tools/verify-apk.js app.apk [--keystore android/app/x.keystore --storepass pw --alias test] [--public public] [--strict] */
const fs=require('fs'),crypto=require('crypto'),cp=require('child_process'),path=require('path');
const args=process.argv.slice(2),apkPath=args[0],opt=(k,d)=>{const i=args.indexOf(k);return i>=0?args[i+1]:d;};
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
if(!apkPath){console.error('usage: verify-apk.js app.apk');process.exit(2);}
const buf=fs.readFileSync(apkPath);
ok(cp.spawnSync('unzip',['-tq',apkPath]).status===0,'zip is intact (every entry passes its CRC)');
/* locate EOCD */
let eocd=-1;for(let i=buf.length-22;i>=Math.max(0,buf.length-65557);i--){if(buf.readUInt32LE(i)===0x06054b50){eocd=i;break;}}
ok(eocd>=0,'end of central directory found');
const cdSize=buf.readUInt32LE(eocd+12),cdOff=buf.readUInt32LE(eocd+16);
ok(cdOff+cdSize===eocd,'central directory is contiguous with the end record');
/* signing block */
const magic=buf.slice(cdOff-16,cdOff).toString('latin1');ok(magic==='APK Sig Block 42','APK signing block present');
let cert=null;
if(magic==='APK Sig Block 42'){
  const bsize=Number(buf.readBigUInt64LE(cdOff-24)),bstart=cdOff-bsize-8;ok(Number(buf.readBigUInt64LE(bstart))===bsize,'signing block sizes agree');
  let p=bstart+8,v2=null;while(p<cdOff-24){const len=Number(buf.readBigUInt64LE(p)),id=buf.readUInt32LE(p+8);if(id===0x7109871a)v2=buf.slice(p+12,p+8+len);p+=8+len;}
  ok(!!v2,'v2 signature scheme block present');
  if(v2){
    const rd=(b,o)=>{const n=b.readUInt32LE(o);return [b.slice(o+4,o+4+n),o+4+n];};
    let [signers]=rd(v2,0);let [signer]=rd(signers,0);let o=0,signedData,sigs,pub;[signedData,o]=rd(signer,0);[sigs,o]=rd(signer,o);[pub,o]=rd(signer,o);
    let [digests,o2]=rd(signedData,0),certs;[certs,o2]=rd(signedData,o2);let [c0]=rd(certs,0);cert=c0;
    let [d0]=rd(digests,0);const algo=d0.readUInt32LE(0),dig=rd(d0,4)[0];ok(algo===0x0103||algo===0x0101,'digest algorithm is SHA-256 chunked (0x'+algo.toString(16)+')');
    /* content digest */
    const chunks=[];const addSection=b=>{for(let i=0;i<b.length;i+=1048576){const c=b.slice(i,Math.min(b.length,i+1048576));const l=Buffer.alloc(5);l[0]=0xa5;l.writeUInt32LE(c.length,1);chunks.push(crypto.createHash('sha256').update(l).update(c).digest());}};
    const eo=Buffer.from(buf.slice(eocd));eo.writeUInt32LE(bstart,16);addSection(buf.slice(0,bstart));addSection(buf.slice(cdOff,eocd));addSection(eo);
    const head=Buffer.alloc(5);head[0]=0x5a;head.writeUInt32LE(chunks.length,1);const top=crypto.createHash('sha256').update(head).update(Buffer.concat(chunks)).digest();
    ok(top.equals(dig),'content digest matches the APK bytes (nothing was changed after signing)');
    /* signature over signedData */
    let [sig0]=rd(sigs,0);const salgo=sig0.readUInt32LE(0),sig=rd(sig0,4)[0];
    const x=new crypto.X509Certificate(cert);let valid=false;
    /* the signature covers the signed-data bytes without their 4-byte length prefix */
    if(salgo===0x0103){const v=crypto.createVerify('sha256');v.update(signedData);valid=v.verify(x.publicKey,sig);}
    else if(salgo===0x0101){const v=crypto.createVerify('sha256');v.update(signedData);valid=v.verify({key:x.publicKey,padding:crypto.constants.RSA_PKCS1_PSS_PADDING,saltLength:32},sig);}
    else if(salgo===0x0201){const v=crypto.createVerify('sha256');v.update(signedData);valid=v.verify(x.publicKey,sig);}
    ok(valid,'signature verifies with the embedded certificate (algorithm 0x'+salgo.toString(16)+')');
    const fp=crypto.createHash('sha256').update(cert).digest('hex').toUpperCase().match(/../g).join(':');console.log('INFO signing certificate SHA-256 '+fp+' ('+x.subject.replace(/\n/g,', ')+')');
    const ks=opt('--keystore');if(ks){const r=cp.spawnSync('keytool',['-list','-keystore',ks,'-storepass',opt('--storepass','islamallinone'),'-alias',opt('--alias','test')],{encoding:'utf8'});
      const m=/SHA-?256[^:]*:\s*([0-9A-F:]+)/i.exec(r.stdout||'');ok(!!m&&m[1].toUpperCase()===fp,'certificate matches the keystore '+path.basename(ks));}
  }
}
/* bundled assets */
const pub=opt('--public');if(pub){
  const list=cp.spawnSync('unzip',['-Z1',apkPath],{encoding:'utf8',maxBuffer:1<<26}).stdout.split('\n').filter(x=>x.startsWith('assets/'));
  const inApk=new Set(list.map(x=>x.slice(7))),walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)).map(x=>e.name+'/'+x):[e.name]);
  const repo=new Set(walk(pub));let same=0,diff=[],missing=[];
  for(const f of repo){if(!inApk.has(f)){missing.push(f);continue;}const a=cp.spawnSync('unzip',['-p',apkPath,'assets/'+f],{maxBuffer:1<<28}).stdout,b=fs.readFileSync(path.join(pub,f));if(crypto.createHash('sha256').update(a).digest('hex')===crypto.createHash('sha256').update(b).digest('hex'))same++;else diff.push(f);}
  const extra=[...inApk].filter(f=>!repo.has(f));
  console.log('INFO assets: '+same+' identical, '+diff.length+' different'+(diff.length?' ('+diff.slice(0,6).join(', ')+')':'')+', '+missing.length+' missing from APK'+(missing.length?' ('+missing.slice(0,8).join(', ')+')':'')+', '+extra.length+' unexpected in APK'+(extra.length?' ('+extra.slice(0,8).join(', ')+')':''));
  if(args.includes('--strict')){
    ok(diff.length===0,'every shared bundled asset equals the repository file');
    ok(missing.length===0,'every public asset is present in the APK');
    ok(extra.length===0,'APK contains no untracked public assets');
  }
}
console.log(fails?fails+' CHECK(S) FAILED':'APK INTEGRITY OK');process.exit(fails?1:0);
