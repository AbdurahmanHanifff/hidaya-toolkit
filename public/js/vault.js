/* Encrypted backups. AES-256-GCM, key from the passphrase by PBKDF2-SHA-256 (250,000 rounds),
   random salt and IV per backup. Nothing leaves the device and there is no recovery if the passphrase is lost. */
(function(g){
  var ITER=250000, enc=new TextEncoder(), dec=new TextDecoder();
  var b64=function(u){var s='',i;for(i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s);};
  var unb64=function(t){var s=atob(t),u=new Uint8Array(s.length),i;for(i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;};
  function subtle(){var c=g.crypto;if(!c||!c.subtle)throw new Error('Encryption is not available here.');return c;}
  function key(pass,salt,iter){var c=subtle();return c.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']).then(function(k){
    return c.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:iter,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);});}
  function encrypt(text,pass){
    if(!pass||pass.length<8)return Promise.reject(new Error('Use a passphrase of at least 8 characters.'));
    var c=subtle(),salt=c.getRandomValues(new Uint8Array(16)),iv=c.getRandomValues(new Uint8Array(12));
    return key(pass,salt,ITER).then(function(k){return c.subtle.encrypt({name:'AES-GCM',iv:iv},k,enc.encode(text));}).then(function(ct){
      return JSON.stringify({app:'islam-all-in-one',v:2,enc:'AES-GCM-256',kdf:'PBKDF2-SHA256',iter:ITER,salt:b64(salt),iv:b64(iv),ct:b64(new Uint8Array(ct))});});}
  function isEncrypted(text){try{var o=JSON.parse(text);return !!(o&&o.app==='islam-all-in-one'&&o.enc&&o.ct);}catch(e){return false;}}
  function decrypt(text,pass){
    var o;try{o=JSON.parse(text);}catch(e){return Promise.reject(new Error('Not a backup.'));}
    if(!o||o.app!=='islam-all-in-one'||o.enc!=='AES-GCM-256'||!o.ct||!(o.iter>=100000&&o.iter<=2000000))return Promise.reject(new Error('Not a backup from this app.'));
    var c=subtle();
    return key(pass||'',unb64(o.salt),o.iter).then(function(k){return c.subtle.decrypt({name:'AES-GCM',iv:unb64(o.iv)},k,unb64(o.ct));})
      .then(function(p){return dec.decode(p);},function(){throw new Error('Wrong passphrase, or the backup was changed.');});}
  var api={encrypt:encrypt,decrypt:decrypt,isEncrypted:isEncrypted};
  g.Vault=api; if(typeof module!=='undefined') module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
