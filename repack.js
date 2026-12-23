'use strict';
const STEP=4194304;
const norm=x=>x.normalize('NFC').replace(/\s+/g,' ').trim();
function check(cond,reason){if(!cond)throw Error(reason)}
const view=a=>new DataView(a.buffer,a.byteOffset,a.byteLength);
const u=(a,i)=>view(a).getUint32(i,true),q=(a,i)=>u(a,i)+u(a,i+4)*4294967296;
function put(a,i,v){view(a).setUint32(i,v,true)}
function put64(a,i,v){put(a,i,v);put(a,i+4,Math.floor(v/4294967296))}
function combine(...items){let a=new Uint8Array(items.reduce((n,v)=>n+v.length,0)),pos=0;for(let v of items){a.set(v,pos);pos+=v.length}return a}
const digest=async(b,alg='SHA-1')=>new Uint8Array(await crypto.subtle.digest(alg,b));
const hex=b=>Array.from(b,c=>('0'+c.toString(16)).slice(-2)).join('');
const align16=n=>Math.ceil(n/16)*16;
const DEFAULT_AES_KEYS={};
function normalizeAesKey(raw){
 if(!raw)return '';
 const s=String(raw).trim().replace(/^0x/i,'').replace(/\s+/g,'');
 return /^[0-9a-fA-F]{64}$/.test(s)?'0x'+s.toUpperCase():'';
}
function aesKeyBytes(raw){
 const norm=normalizeAesKey(raw);
 if(!norm)return null;
 const out=new Uint8Array(32),h=norm.slice(2);
 for(let i=0;i<32;i++)out[i]=parseInt(h.slice(i*2,i*2+2),16);
 return out;
}
const _AES=(()=>{
const x2=a=>(a<<1^(a&128?27:0))&255,mul=(a,b)=>{let r=0;for(;b;b>>=1,a=x2(a))if(b&1)r^=a;return r};
const S=new Uint8Array(256),I=new Uint8Array(256),E=[],D=[];
for(let p=1,q=1,i=0;i<255;i++){p^=x2(p);q^=q<<1;q^=q<<2;q^=q<<4;q&=255;if(q&128)q^=9;S[p]=q^(q<<1|q>>7)^(q<<2|q>>6)^(q<<3|q>>5)^(q<<4|q>>4)^99}
S[0]=99;for(let i=0;i<256;i++)I[S[i]]=i;
for(let t=0;t<4;t++){E[t]=new Int32Array(256);D[t]=new Int32Array(256)}
for(let i=0;i<256;i++){
 const s=S[i],v=I[i];
 let e=mul(s,2)<<24|s<<16|s<<8|mul(s,3),d=mul(v,14)<<24|mul(v,9)<<16|mul(v,13)<<8|mul(v,11);
 for(let t=0;t<4;t++){E[t][i]=e;D[t][i]=d;e=e>>>8|e<<24;d=d>>>8|d<<24}
}
const sub=(T,a,b,c,d)=>T[a>>>24]<<24|T[b>>>16&255]<<16|T[c>>>8&255]<<8|T[d&255];
function run(data,key,dec){
 check(key&&key.length===32,'AES-256 anahtarı 32 bayt olmalı');
 check(data.length%16===0,'AES-256 blok boyutu 16’nın katı olmalı');
 const w=new Int32Array(60),k=new Int32Array(60);
 for(let i=0,r=1;i<60;i++){
  if(i<8){w[i]=key[4*i]<<24|key[4*i+1]<<16|key[4*i+2]<<8|key[4*i+3];continue}
  let t=w[i-1];
  if(i%8===0){t=t<<8|t>>>24;t=sub(S,t,t,t,t)^r<<24;r=x2(r)}else if(i%8===4)t=sub(S,t,t,t,t);
  w[i]=w[i-8]^t
 }
 for(let r=0;r<15;r++)for(let c=0;c<4;c++){
  let v=w[4*(dec?14-r:r)+c];
  if(dec&&r&&r<14)v=D[0][S[v>>>24]]^D[1][S[v>>>16&255]]^D[2][S[v>>>8&255]]^D[3][S[v&255]];
  k[4*r+(dec?-c&3:c)]=v
 }
 const [T0,T1,T2,T3]=dec?D:E,B=dec?I:S,out=new Uint8Array(data.length),one=dec?12:4,three=dec?4:12;
 const get=p=>data[p]<<24|data[p+1]<<16|data[p+2]<<8|data[p+3];
 const put=(p,v)=>{out[p]=v>>>24;out[p+1]=v>>>16;out[p+2]=v>>>8;out[p+3]=v};
 for(let o=0;o<data.length;o+=16){
  let a=get(o)^k[0],b=get(o+one)^k[1],c=get(o+8)^k[2],d=get(o+three)^k[3];
  for(let i=4;i<56;i+=4){
   const e=T0[a>>>24]^T1[b>>>16&255]^T2[c>>>8&255]^T3[d&255]^k[i];
   const f=T0[b>>>24]^T1[c>>>16&255]^T2[d>>>8&255]^T3[a&255]^k[i+1];
   const g=T0[c>>>24]^T1[d>>>16&255]^T2[a>>>8&255]^T3[b&255]^k[i+2];
   d=T0[d>>>24]^T1[a>>>16&255]^T2[b>>>8&255]^T3[c&255]^k[i+3];a=e;b=f;c=g
  }
  put(o,sub(B,a,b,c,d)^k[56]);put(o+one,sub(B,b,c,d,a)^k[57]);put(o+8,sub(B,c,d,a,b)^k[58]);put(o+three,sub(B,d,a,b,c)^k[59])
 }
 return out
}
return{decrypt:(d,k)=>run(d,k,true),encrypt:(d,k)=>run(d,k,false),pad:d=>{const n=align16(d.length);if(n===d.length)return d;const p=new Uint8Array(n);p.set(d);return p}}
})();
function parseCsv(csv){
 const fields=[],map=new Map(),bad=new Set();let text='',quoted=false,header=true;
 csv=csv.replace(/^\uFEFF/,'')+'\n';
 const sep=csv.split('\n')[0].includes(';')?';':',';
 for(let i=0;i<csv.length;i++){
  const ch=csv[i];
  if(ch==='"'){if(quoted&&csv[i+1]==='"'){text+='"';i++}else quoted=!quoted}
  else if(!quoted&&(ch===sep||ch==='\n')){
   fields.push(fields[0]&&/^@(UE3|PBZ|AV):/.test(fields[0])?text.replace(/\r$/,''):text.trim());text='';
   if(ch!=='\n')continue;
   if(fields.length===1&&!fields[0]){fields.length=0;continue}
   check(fields.length===2,'CSV · 2 sütun gerekli');
   let [a,b]=fields;fields.length=0;
   if(header){check(a==='source'&&b==='target','CSV · source,target');header=false;continue}
   a=norm(a);if(!a||!b||a.length>4096||b.length>8192||b.includes('\0'))continue;
   if(map.has(a)&&map.get(a)!==b)bad.add(a);else map.set(a,b)
  }else text+=ch;
 }
 check(!quoted&&!header,'CSV');for(let k of bad)map.delete(k);return map;
}
function tags(s){return JSON.stringify(s.match(/<[^<>]+>|\{[^{}]*\}|%(?:\d+\$)?[-+#0 ]*\d*(?:\.\d+)?[hlLjzt]*[diuoxXfFeEgGaAcspn%]|\[(?:[A-Z0-9_]+|Cross|Circle|Square|Triangle|Touchpad|Options)\]|[△○□×✕]/g)||[])}
function localize(src,dict,strings){
 let pos=q(src,17),n=u(src,pos);pos+=4;
 check(n>0&&n<180000&&src[16]===3,'LOCRES');
 const mapped=ueKeys(src,dict,n);const out=new Uint8Array(src.length+STEP);out.set(src.subarray(0,pos));let j=pos,hits=0,skipped=0;
 const utf8=new TextDecoder('utf-8',{fatal:true}),utf16=new TextDecoder('utf-16le',{fatal:true});
 for(let i=0;i<n;i++){
  let len=view(src).getInt32(pos,true),end=pos+4+Math.max(len,-len*2);
  check(end+4<=src.length,'LOCRES boyutu');
  let s=(len<0?utf16:utf8).decode(src.subarray(pos+4,end)).replace(/\0$/,'');
  let t=mapped?(mapped[i]&&mapped[i].text):dict.get(norm(s));const ref=mapped&&mapped[i]?mapped[i].id:s;if(s&&strings&&!strings.has(ref))strings.set(ref,t&&tags(s)===tags(t)?t:"");
  if(t&&t!==s&&tags(s)===tags(t)){
   check(j+10+2*t.length<=out.length,'Dil dosyası çok büyük');
   put(out,j,-t.length-1);j+=4;
   for(let k=0;k<t.length;k++){const c=t.charCodeAt(k);out[j++]=c;out[j++]=c>>8}
   j+=2;hits++;
  }else{if(t&&t!==s)skipped++;out.set(src.subarray(pos,end),j);j+=end-pos}
  out.set(src.subarray(end,end+4),j);j+=4;pos=end+4;
 }
 check(pos===src.length,'Eşleşme yok');
 return {bytes:out.slice(0,j),hits,n,skipped}
}
function footerInfo(f,total){
 check(f.length===221&&u(f,17)===0x5a6f12e1&&[10,11,12].includes(u(f,21)),'UE PAK v10-12 değil');
 const encrypted=!!f[16],start=q(f,25),size=q(f,33),span=encrypted?align16(size):size;
 check(start>0&&size>80&&start+span<=total-221&&total-start<=33554432,'Dizin boyutu v'+u(f,21)+' T='+total+' S='+start+' L='+size+' E='+ +encrypted);
 return {start,size,encrypted,version:u(f,21)}
}
async function verifyHash(bytes,expected){
 check(hex(await digest(bytes))===hex(expected),'Arşiv bütünlük kontrolü başarısız')
}
async function decryptChecked(raw,len,expected,aesKey,label){
 if(!aesKey){await verifyHash(raw,expected);return raw}
 const encLen=align16(len);
 check(encLen<=raw.length,label+' · şifreli blok eksik');
 const dec=_AES.decrypt(raw.subarray(0,encLen),aesKey),plain=dec.subarray(0,len);
 const want=hex(expected);
 if(hex(await digest(plain))===want)return plain;
 if(encLen!==len&&hex(await digest(dec))===want)return plain;
 throw Error('AES anahtarı eşleşmedi · '+label)
}
function stringAt(b,p){
 const n=view(b).getInt32(p,true),end=p+4+Math.max(n,-n*2);
 check(end<=b.length&&end-p<16384,'Dizin metni bozuk');
 return [end,n]
}
async function indexInfo(tail,total,aesKey){
 const footer=tail.slice(-221),{start,size,encrypted,version}=footerInfo(footer,total);
 check(start+tail.length===total,'Eksik dizin');
 const key=encrypted?aesKey:null;
 check(!encrypted||key,'Şifreli dizin · AES-256 anahtarı gerekli');
 const bodyLen=tail.length-221,primaryDisk=encrypted?align16(size):size;
 check(primaryDisk<=bodyLen,'Eksik dizin');
 const decPrimary=encrypted?_AES.decrypt(tail.subarray(0,primaryDisk),key):tail.subarray(0,size);
 const wantPrimary=hex(footer.subarray(41,61));
 let primaryFullMatch=false;
 if(encrypted){
  primaryFullMatch=hex(await digest(decPrimary.subarray(0,size)))===wantPrimary;
  if(!primaryFullMatch){
   let ok=false;
   try{
    const b0=stringAt(decPrimary,0)[0],h0=b0+16,d0=h0+40,f0=d0+40;
    const n0=f0+u(decPrimary,f0-4)+4;
    if(n0<=size&&size-n0<16&&hex(await digest(decPrimary.subarray(0,n0)))===wantPrimary)ok=true;
   }catch(_){}
   if(!ok)throw Error('AES anahtarı eşleşmedi · PAK v'+version+' dizin doğrulaması başarısız');
  }
 }else await verifyHash(decPrimary.subarray(0,size),footer.subarray(41,61));
 const base=stringAt(decPrimary,0)[0],count=u(decPrimary,base);
 const h=base+16,d=h+40,first=d+40;
 check(first<=size&&u(decPrimary,h-4)===1&&u(decPrimary,d-4)===1&&count>0&&count<=400000,'Tam dizin veya standart kayıtlar yok');
 const innerSize=first+u(decPrimary,first-4)+4;
 check(innerSize<=size&&((!encrypted&&innerSize===size)||(encrypted&&size-innerSize<16))&&u(decPrimary,innerSize-4)===0,'Tam dizin veya standart kayıtlar yok');
 const indexHashPadded=encrypted&&primaryFullMatch&&(size!==innerSize);
 const old=decPrimary.subarray(0,innerSize);
 const primarySizeIncludesPad=encrypted&&(size!==innerSize);
 const hashOff=q(old,h)-start,hashSize=q(old,h+8),treeOff=q(old,d)-start,treeSize=q(old,d+8);
 const hashDisk=encrypted?align16(hashSize):hashSize,treeDisk=encrypted?align16(treeSize):treeSize;
 const hashStart=hashOff===primaryDisk?primaryDisk:hashOff===size?size:-1;
 check(hashStart>0&&hashStart+hashDisk<=bodyLen,'Dizin düzeni desteklenmiyor');
 const treeStart=treeOff===hashStart+hashDisk?hashStart+hashDisk:treeOff===hashStart+hashSize?hashStart+hashSize:-1;
 check(treeStart>0&&treeStart+treeDisk<=bodyLen&&(treeStart+treeDisk===bodyLen||treeStart+treeSize===bodyLen),'Dizin düzeni desteklenmiyor');
 const diskAligned=encrypted&&(hashStart===primaryDisk);
 const hashRaw=tail.subarray(hashStart,hashStart+hashDisk),treeRaw=tail.subarray(treeStart,treeStart+treeDisk);
 const hash=await decryptChecked(hashRaw,hashSize,old.subarray(h+16,h+36),key,'PathHash dizini');
 const tree=await decryptChecked(treeRaw,treeSize,old.subarray(d+16,d+36),key,'Klasör dizini');
 const hashLenIncludesPad=encrypted&&(hashSize%16===0)&&(hashSize!==hash.length);
 check(u(hash,0)===count&&4+12*count<=hash.length,'Eksik kayıt');
 const refs=[],links=new Set();
 for(let i=0;i<count;i++){
  const r=u(hash,12+i*12);check(r<innerSize-first-4&&!links.has(r),'Geçersiz kayıt');refs.push(r);links.add(r)
 }
 refs.sort((a,b)=>a-b);check(refs[0]===0,'İlk kayıt eksik');
 const locales=[],decoder=new TextDecoder(),wide=new TextDecoder('utf-16le');
 function walk(a,p,map,collect){
  function str(decode){
   const [end,n]=stringAt(a,p),s=decode?(n<0?wide:decoder).decode(a.subarray(p+4,end)).replace(/\0$/,''):'';
   p=end;return s
  }
  const dirs=u(a,p);p+=4;check(dirs<=500000,'Dizin sayısı');
  for(let j=0;j<dirs;j++){
   const path=str(collect),en=collect&&/(^|\/)en(?:[-_][a-z]{2,4})?\/?$/i.test(path)&&!/(^|\/)engine\//i.test(path);
   const n=u(a,p);p+=4;check(n<=count,'Dosya sayısı');
   for(let k=0;k<n;k++){
    const name=str(en),r=u(a,p);
    check(links.has(r),'Dizin bağlantısı');
    if(map)put(a,p,map.get(r));
    if(en&&(/\.locres$/i.test(name)||gyltName(path+name))){
     const i=first+r,flag=u(old,i),plainFlag=(flag&~0x00400000)>>>0,entryEnc=!!(flag&0x00400000);
     if(plainFlag===0xe0000000||plainFlag===0x60000000){
      const off=plainFlag===0xe0000000?u(old,i+4):q(old,i+4),len=u(old,i+(plainFlag===0xe0000000?8:12)),diskLen=entryEnc?align16(len):len;
      check(off+53+diskLen<=start,'Dil konumu');
      if(len<=12000000)locales.push({off,len,diskLen,encrypted:entryEnc,r,path:path+name})
     }
    }
    p+=4
   }
  }
  check(p===a.length||encrypted&&p<a.length&&a.length-p<16,'PAK dizin sonu')
 }
 walk(tree,0,null,true);walk(hash,4+12*count,null,false);
 locales.sort((a,b)=>a.off-b.off);
 return {old,hash,tree,footer,start,size:innerSize,first,h,d,refs,walk,locales,encrypted,aesKey:key,indexHashPadded,primarySizeIncludesPad,diskAligned,hashLenIncludesPad,version}
}
async function rebuild(info,edits){
 const {old,hash,tree,footer,start,size,first,h,d,refs,walk,encrypted,aesKey,indexHashPadded,primarySizeIncludesPad,diskAligned}=info;
 const moved=new Map(),targets=new Map(edits.map(e=>[e.r,e]));
 const out=new Uint8Array(size+refs.length*4);out.set(old.subarray(0,first));let at=first,changed=0;
 for(let i=0;i<refs.length;i++){
  const r=refs[i],p=r+first,end=i+1<refs.length?refs[i+1]+first:size-4;
  const flag=u(old,p),small=!!(flag&0x80000000),off=small?u(old,p+4):q(old,p+4),rest=p+(small?8:12);
  check(rest<=end&&off<start,'Kayıt konumu');
  let dest=off;
  for(const e of edits){
   if(off>e.off){check(off>=e.off+(e.oldDiskLen||e.len)+53,'Çakışan kayıt');dest+=e.grow}
  }
  moved.set(r,at-first);
  const grow=small&&dest>=4294967296;
  put(out,at,grow?flag&0x7fffffff:flag);
  if(small&&!grow)put(out,at+4,dest);else put64(out,at+4,dest);
  const k=at+(small&&!grow?8:12);out.set(old.subarray(rest,end),k);
  if(targets.has(r)){
   const e=targets.get(r);check(end-rest===4&&off===e.off,'Dil kaydı');put(out,k,e.plainLen!==undefined?e.plainLen:e.block.length-53);changed++
  }
  at=k+end-rest
 }
 check(changed===edits.length,'Kayıt eksik');
 for(let i=0;i<refs.length;i++){const p=12+12*i;put(hash,p,moved.get(u(hash,p)))}
 walk(tree,0,moved,false);walk(hash,4+refs.length*12,moved,false);
 const indexPlain=out.slice(0,at+4),indexPad=encrypted?_AES.pad(indexPlain):indexPlain;
 const hashPad=encrypted?_AES.pad(hash):hash,treePad=encrypted?_AES.pad(tree):tree;
 const indexSpan=encrypted&&diskAligned?indexPad.length:indexPlain.length;
 const hashSpan=encrypted&&diskAligned?hashPad.length:hash.length;
 const offset=start+edits.reduce((n,e)=>n+e.grow,0);
 put(indexPlain,first-4,at-first);put64(indexPlain,h,offset+indexSpan);put64(indexPlain,h+8,hash.length);
 put64(indexPlain,d,offset+indexSpan+hashSpan);put64(indexPlain,d+8,tree.length);
 indexPlain.set(await digest(hash),h+16);indexPlain.set(await digest(tree),d+16);
 const indexForCrypt=encrypted?_AES.pad(indexPlain):indexPlain;
 const hashBytes=indexHashPadded?indexForCrypt:indexPlain;
 put64(footer,25,offset);put64(footer,33,primarySizeIncludesPad?indexForCrypt.length:indexPlain.length);
 footer[16]=encrypted?1:0;
 footer.set(await digest(hashBytes),41);
 if(encrypted)return combine(_AES.encrypt(indexForCrypt,aesKey),_AES.encrypt(hashPad,aesKey),_AES.encrypt(treePad,aesKey),footer);
 return combine(indexPlain,hash,tree,footer)
}
async function translateBlock(original,e,dict,strings,aesKey){
 const enc=!!original[48];
 check(u(original,24)===0,'Sıkıştırılmış dil bloğu desteklenmiyor');
 const plainLen=q(original,8),oldDiskLen=enc?align16(plainLen):plainLen;
 check(q(original,16)===plainLen&&original.length===oldDiskLen+53,'Dil bloğu desteklenmiyor');
 const rawBody=original.subarray(53);
 check(!enc||aesKey,'Şifreli dil bloğu · AES-256 anahtarı gerekli');
 const full=enc?_AES.decrypt(rawBody,aesKey):rawBody,body=full.subarray(0,plainLen);
 let m=0;
 if(!enc)await verifyHash(body,original.subarray(28,48));
 else for(const v of [body,full,rawBody]){if(hex(await digest(v))===hex(original.subarray(28,48)))break;m++}
 check(hex(body.subarray(0,16))==='0e147475674a03fc4a15909dc3377f1b','LOCRES imzası');
 const l=localize(body,dict,strings),h=original.slice(0,53);
 put64(h,8,l.bytes.length);put64(h,16,l.bytes.length);const outBody=enc?_AES.encrypt(_AES.pad(l.bytes),aesKey):l.bytes;
 h.set(await digest(m===1?_AES.pad(l.bytes):m===2?outBody:l.bytes),28);
 return {...e,hits:l.hits,n:l.n,plainLen:l.bytes.length,oldDiskLen,block:combine(h,outBody),grow:Math.max(0,Math.ceil((outBody.length-oldDiskLen)/65536)*65536)}
}


function gyltName(path){
 return /(?:^|\/)TextLocalization\/en\/[^/]+\.csv$/i.test(path)
}
function gyltText(b,dict,strings){
 const s=utf(b),header=/^\ufeff?Key,SourceString\r?\n/i.exec(s);
 check(header,'GYLT · Key,SourceString gerekli');
 const pattern=/^"([a-z0-9_. :\-]+)","/gmi,rows=[];
 let m;while((m=pattern.exec(s)))rows.push({p:m.index,k:m[1],at:pattern.lastIndex});
 check(rows.length>0&&rows[0].p===header[0].length,'GYLT · CSV dizilimi');
 let out=header[0],hits=0;
 for(let i=0;i<rows.length;i++){
  const {p,k,at}=rows[i],end=i+1<rows.length?rows[i+1].p:s.length;
  const raw=s.slice(at,end),sep=/[\r\n]*$/.exec(raw)[0];
  check(raw[raw.length-sep.length-1]==='"','GYLT · Satır hatası');
  const val=raw.slice(0,raw.length-sep.length-1).replace(/""/g,'"');
  const id='@GYLT:'+norm(k),t=dict.get(id)||dict.get(norm(val));
  const use=!!t&&tags(val)===tags(t);
  if(strings)strings.set(id,use?t:'');
  if(use&&t!==val){out+=s.slice(p,at)+t.replace(/"/g,'""')+'"'+sep;hits++}
  else out+=s.slice(p,end)
 }
 return {bytes:enc(out),hits,n:rows.length}
}
async function gyltBlock(original,e,dict,strings,aesKey){
 const h=original.slice(0,53),enc=!!h[48];
 check(u(h,24)===0,'GYLT · Sıkıştırılmış CSV');
 const plainLen=q(h,8),oldDiskLen=enc?align16(plainLen):plainLen;
 check(q(h,16)===plainLen&&original.length===oldDiskLen+53,'GYLT · CSV boyutu');
 check(!enc||aesKey,'GYLT · AES-256 anahtarı gerekli');
 const b=enc?_AES.decrypt(original.subarray(53),aesKey).subarray(0,plainLen):original.subarray(53);
 await verifyHash(b,h.subarray(28,48));
 const t=gyltText(b,dict,strings);
 put64(h,8,t.bytes.length);put64(h,16,t.bytes.length);h.set(await digest(t.bytes),28);
 const outBody=enc?_AES.encrypt(_AES.pad(t.bytes),aesKey):t.bytes;
 return {...e,n:t.n,hits:t.hits,plainLen:t.bytes.length,oldDiskLen,block:combine(h,outBody),grow:Math.max(0,Math.ceil((outBody.length-oldDiskLen)/65536)*65536)}
}
async function readIndex(total,aesKey){
 check(total>=44,'PAK boyutu');
 const f=await read(total-Math.min(total,256),Math.min(total,256));
 for(const [version,span] of [[12,221],[11,221],[10,221],[9,222],[8,221],[7,61],[6,45],[5,45],[4,45],[3,44]]){
  const p=f.length-span+(version>=7?17:version>=4?1:0);
  if(span>f.length||u(f,p)!==0x5a6f12e1||u(f,p+4)!==version)continue;
  const encrypted=version>=4&&!!f[p-1];
  const start=q(f,p+8),len=q(f,p+16),diskLen=encrypted?align16(len):len;
  check(start>0&&total-start<=MAXFILE&&start+diskLen<=total-span,'Dizin boyutu v'+version+' T='+total+' S='+start+' L='+len+' E='+ +encrypted);
  const tail=await read(start,total-start);
  if(version>=10)return {tail,start,version,info:await indexInfo(tail,total,aesKey)};
  check(!encrypted||aesKey,'Şifreli dizin · AES-256 anahtarı gerekli');
  check(start+diskLen===total-span||start+len===total-span,'Dizin sonu');
  const rawIdx=tail.slice(0,encrypted?diskLen:len),footer=tail.slice(total-start-span),at=p-(f.length-span);
  const old=(encrypted?await decryptChecked(rawIdx,len,footer.subarray(at+24,at+44),aesKey,'PAK v'+version+' dizini'):(await verifyHash(rawIdx,footer.subarray(at+24,at+44)),rawIdx)).slice();
  const entries=[],locales=[],dec=new TextDecoder(),wide=new TextDecoder('utf-16le');
  let j=0;
  function str(){
   const [end,n]=stringAt(old,j);
   const x=(n<0?wide:dec).decode(old.subarray(j+4,end)).replace(/\0$/,'');
   j=end;return x
  }
  const root=str(),count=u(old,j);j+=4;
  check(count>0&&count<=400000,'PAK kayıt sınırı');
  for(let x=0;x<count;x++){
   const path=root+str(),r=j,off=q(old,j),size=q(old,j+8),unpacked=q(old,j+16),method=u(old,j+24);
   j+=48;
   if(method){
    check(version>=5,'Eski sıkıştırılmış PAK desteklenmiyor');
    const blocks=u(old,j);j+=4+blocks*16
   }
   const flags=old[j];j+=5;
   const eEnc=!!(flags&1),dSize=eEnc?align16(size):size;
   check(j<=len&&off+j-r+dSize<=start,'PAK konum sınırı');
   if(flags&2)throw Error('Silinmiş PAK kaydı');
   entries.push({off,r,size:dSize+j-r});
   if((gyltName(path)||/(^|\/)en(?:[-_](?:us|gb))?\/[^/]+\.locres$/i.test(path))&&!method&&!(flags&~1)&&size===unpacked&&size<=8000000)locales.push({off,r,len:size,diskLen:dSize,encrypted:eEnc,path})
  }
  check(j===len,'PAK dizin düzeni');
  locales.sort((a,b)=>a.off-b.off);
  return {tail,start,version,info:{start,old,entries,locales,footer,at,encrypted,aesKey:encrypted?aesKey:null,version}}
 }
 throw Error('Desteklenmeyen UE PAK sürümü')
}
async function legacyIndex(info,edits){
 const {start,old,entries,footer,at,encrypted,aesKey}=info;
 const byId=new Map(edits.map(e=>[e.r,e]));
 let end=0,shift=0;
 for(const e of entries.sort((a,b)=>a.off-b.off)){
  check(e.off>=end,'Çakışan PAK dosyası');end=e.off+e.size;
  put64(old,e.r,e.off+shift);
  if(byId.has(e.r)){
   const x=byId.get(e.r);old.set(x.block.subarray(8,53),e.r+8);shift+=x.grow
  }
 }
 put64(footer,at+8,start+shift);footer.set(await digest(old),at+24);
 if(encrypted)return combine(_AES.encrypt(_AES.pad(old),aesKey),footer);
 return combine(old,footer)
}

function ueKeys(src,dict,n){
 if(dict.hasUE===undefined){
  dict.names=Array.from(dict.keys()).some(x=>x.startsWith('@PBZ:'));
  dict.hasUE=dict.names||Array.from(dict.keys()).some(x=>x.startsWith('@UE3:'))
 }
 if(!dict.hasUE)return null;
 let p=33;const limit=q(src,17),keys=[],bad=new Set();
 const word=()=>{const v=u(src,p);p+=4;return v};
 const hex32=x=>('00000000'+x.toString(16)).slice(-8);
 function readKey(){
  const h=word(),start=p+4,[end,len]=stringAt(src,p);p=end;check(p<=limit,'LOCRES anahtarı');
  return dict.names?(len<0?new TextDecoder('utf-16le'):new TextDecoder()).decode(src.subarray(start,end)).replace(/\0$/,''):hex32(h)
 }
 const count=u(src,29);check(count<=180000&&u(src,25)<=400000,'LOCRES tablo sınırı');
 let seen=0;
 for(let i=0;i<count;i++){
  const ns=readKey(),size=word();check(size<=400000,'LOCRES boyutu');
  for(let j=0;j<size;j++){
   const k=readKey(),h=hex32(word()),idx=word();
   check(idx<n,'LOCRES metin bağlantısı');seen++;
   const id=dict.names?'@PBZ:'+ns+':'+k:'@UE3:'+ns+':'+k+':'+h,x=dict.get(id);
   if(!x||keys[idx]&&keys[idx].text!==x)bad.add(idx);
   else keys[idx]={id,text:x}
  }
 }
 check(p===limit&&seen===u(src,25),'LOCRES dizini');
 for(const i of bad)keys[i]=null;
 return keys
}
function patchDD(table,manifest,len){
 check(magic(table)==='KPKA'&&u(table,4)===516&&!u(table,12),'DD2 · Açık KPKA 4.2 gerekiyor');
 const count=u(table,8);
 check(16+48*count===table.length&&manifest.length===49120&&magic(manifest)==='LKM1'&&u(manifest,4)===9664&&u(manifest,8)===1023&&u(manifest,12)===48,'DD2 · Dizin');
 const ids=new Map();let at=manifest.length;
 for(let p=16;p<manifest.length;p+=48){
  check(q(manifest,p+8)===at&&q(manifest,p+32)===2,'DD2 · Kaynak');
  ids.set(hex(manifest.subarray(p,p+8)),p);at+=q(manifest,p+16)
 }
 check(ids.size===1023&&at===72904655,'DD2 · Paket eksik');
 const out=table.slice(),base=Math.ceil(len/16)*16;
 let hits=0;
 for(let p=16;p<table.length;p+=48){
  const off=q(table,p+8),size=q(table,p+16);
  check(off+size<=len&&(!size||off>=table.length),'DD2 · Dosya konumu');
  const id=hex(table.subarray(p,p+8)),k=ids.get(id);
  if(k===undefined)continue;
  check(q(table,p+32)===2&&q(table,p+24)>0,'DD2 · Mesaj biçimi farklı');
  ids.delete(id);hits++;
  out.set(manifest.subarray(k+16,k+48),p+16);
  put64(out,p+8,base+q(manifest,k+8)-manifest.length)
 }
 check(hits===1023,'DD2 · '+hits+' / 1023 dosya kimliği eşleşti. Tam eşleşme gerekli.');
 return out
}
async function ddResource(a,mode,head){
 check(head.length>=16&&magic(head)==='KPKA'&&u(head,4)===516&&!u(head,12),'DD2 · Açık KPKA 4.2 gerekiyor');
 const size=16+u(head,8)*48;
 check(size>=49120&&size<=MAXFILE&&size<a.total,'DD2 · Dizin boyutu uygun değil');
 const table=await read(0,size),meta=await net('part/0/49120',null,true);
 check(meta.length===49120&&hex(await digest(meta,'SHA-256'))==='3bb1ecfbb9e50086aedc06cf3021a81d0589cbdb85f15816c5d8101830b44944','DD2 · LKM dosyasını kontrol et');
 const changed=patchDD(table,meta,a.total);
 const key=hex(await digest(table,'SHA-256'));
 if(mode==='scan')return {result:{...a,key,engine:'DD2 · KPKA 4.2',hits:1023,n:1023,changed:1,files:1023,extra:72904655-meta.length+15,dd:true}};
 check(mode==='build'&&key===a.key,'DD2 · Yeniden analiz et');
 const checks=["446d118683e781c42952392db897839ce7b9dff2f8f112fdc8b4706b41f80aff", "15bbe53f98ae0c4c3fbd42b8554212f621c4687ffe20eb2ae51f0f6cb68e61f7", "d062ed2af8bfd1ad8d222f23e96450a852300d2744fa04eb1fd2e18fa10c1d1f", "896c1537678c092c21757411eedad7b920ce5ede973f09a488a17cba94bdf225", "34b74b3b76162f9dcf4393e1dea780628a1d2ce696042d7994932027bfc4b3f5", "0d3b620b2ae4d196f7add9e046a00d556ebf6060e5aaefbac71e95b2a3bae2b9", "c871c35ad44e28d16cbf2e32eed1de137b52cd5523562a157615cca45d4681b0", "7dbc7e69a07154894d7c16da02667629c47a03e8aa2cd7d0fb82a12adf69c239", "bde3a725931290196b3785cd2aa359d15b5e8c729010a186c42d41f23a72d90f", "e257a2a428d7ec8bae16dede4718a3f4ccca9535771416cd2d6ef9d741a0f46e", "7c4dcf9c1eb42834a1e71ff12ec3dd129d3c067256351588a6081b85f09ca404", "30f1806619c53a409a77f40e1c055ea8279c6d9e2516d04ad4b9816941050de0", "0d72671f69b16eb2206f5f1db1e725227d2ab431eca618efb4f9f4414565cbc0", "5de41a48a324e52de79a250532228740925e9c249e135bd71416f568e42203d6", "88016cf14bee988e8f74156402da0b635300bd530b36a8ccd7935752789c6b81", "d0196df117c0362f4e5bc73a84a464e5220fdeb7b07d54bac9bf76b7106c2c70", "90e424bd93829b8ece25c4c4989bf2196c65bfe2fe892b06a064371d5f676a0a", "c3bd194a42226b9e1c7164de5fbed3f7d1fee5d6b37724d07a298e6427682b5b"];
 for(let i=0;i<checks.length;i++){
  active();say('Dil paketi doğrulanıyor…',Math.floor(5*i/checks.length));
  const pos=i*4194304,b=await net('part/'+pos+'/'+Math.min(4194304,72904655-pos),null,true);
  check(hex(await digest(b,'SHA-256'))===checks[i],'DD2 · LKM doğrulanamadı')
 }
 active();required(await net('directory',changed.buffer));await writeJob()
}
