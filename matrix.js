const fs=require('fs'),assert=require('assert'),html=fs.readFileSync('LOKIX.html','utf8');
const code=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n');
global.document={documentElement:{},getElementById:()=>({})};
async function test(){
 const i=n=>{let a=new Uint8Array(4);put(a,0,n);return a};
 const csv=enc('key,en,fr\r\nopt,"Settings",Options\r\nkeep,"Use %s",P\r\n');
 const dict=menuDict();dict.set('Use %s','Kullan');
 function testOne(path,b,expected){
  const strings=new Map(),a={path};
  const t=convert(b,a,dict,strings);
  check(t.hits===1&&strings.has('Settings'),'Hit '+path);
  assert(Buffer.from(t.bytes).includes(Buffer.from('Ayarlar')));
  const parsed=convert(t.bytes,a,new Map(),null);
  assert.equal(t.n,parsed.n);assert.equal(t.files,parsed.files);
  assert.deepEqual(parsed.bytes,t.bytes);
  if(expected)assert(utf(t.bytes).includes(expected));
  console.log(t.engine,t.n,t.bytes.length);
  return t.bytes
 }
 testOne('StreamingAssets/English.json',enc('{"title":"Settings","b":"Use %s"}'),'Use %s');
 testOne('StreamingAssets/menu.csv',csv,'Use %s');
 testOne('menu.str',enc('REFERENCE  MENU\r\nLANG_ENGLISH "Settings"\r\nLANG_FRENCH "Options"\r\n'),'LANG_FRENCH "Options"');
 testOne('Decima.json',enc('{"source":"English","target":"English","files":{"dialog.core":{"id":{"source":"Settings","target":"Settings","voice":"Sam"}}}}'),'"voice": "Sam"');
 const m=enc('2TXG'),v=enc('Settings\0'),gxt=combine(m,i(1),i(111),i(24),m,i(24+v.length),v);
 testOne('american.gxt2',gxt);
 const rpf=new Uint8Array(512+gxt.length);rpf.set(enc('7FPR'));put(rpf,4,2);put(rpf,8,20);rpf.set(enc('OPEN'),12);
 put(rpf,20,0x7fffff00);put(rpf,24,1);put(rpf,28,1);put(rpf,32,1);put(rpf,36,256);put(rpf,40,gxt.length);rpf.set(enc('a.gxt2'),49);rpf.set(gxt,512);
 testOne('american.rpf',rpf);put(rpf,12,123);assert.throws(()=>convert(rpf,{path:'locked.rpf'},dict));
 const re=combine(enc('KPKA'),i(2),i(1),i(0),i(40),i(0),i(csv.length),i(0),i(55),i(77),csv);
 testOne('test.pak',re);put(re,4,4);assert.throws(()=>convert(re,{path:'test.pak'},dict));
 const arc=new Uint8Array(96+csv.length);arc.set(enc('ARC\0'));put(arc,4,65543);arc.set(enc('English'),8);
 put(arc,76,csv.length);put(arc,80,0x40000000+csv.length);put(arc,84,96);arc.set(csv,96);testOne('text.arc',arc);
 const name=enc('English'),s=enc('{"a":"Settings"}');
 const obj=combine(i(name.length),name,new Uint8Array(1),i(s.length),s);
 const a=new Uint8Array(160+obj.length),h=view(a);
 h.setUint32(8,22);h.setUint32(20,92);h.setUint32(28,a.length);h.setUint32(36,160);
 a.set(enc('2021.3.0f1\0'),48);put(a,64,1);put(a,68,49);put(a,91,1);put(a,96,1);put(a,112,obj.length);a.set(obj,160);
 testOne('resources.assets',a);
 const lz=combine(new Uint8Array([240,a.length-15]),a);
 const bundle=new Uint8Array(112+lz.length),bv=view(bundle);
 bundle.set(enc('UnityFS\0'));bv.setUint32(8,7);bundle.set(enc('5\0v\0'),12);bv.setUint32(20,bundle.length);
 bv.setUint32(24,60);bv.setUint32(28,60);bv.setUint32(32,0x240);bv.setUint32(64,1);bv.setUint32(68,a.length);bv.setUint32(72,lz.length);bv.setUint16(76,2);bv.setUint32(78,1);bv.setUint32(94,a.length);bv.setUint32(98,4);bundle.set(enc('CAB-x\0'),102);bundle.set(lz,112);
 testOne('texts.bundle',bundle);
 assert.throws(()=>unpackLZ4(new Uint8Array([0,0,0]),3,2));
 assert.throws(()=>convert(enc('{"a":"Settings"}'),{path:'french.json'},dict));
 const old=combine(new Uint8Array(Buffer.from('0e147475674a03fc4a15909dc3377f1b03','hex')),i(33),i(0),i(0),i(0),i(2),i(9),enc('Settings'),new Uint8Array(1),i(1),i(5),enc('Play'),new Uint8Array(1),i(1));dict.set('Play','Oyna');const z=convert(new Uint8Array(old),{path:'/en/game.locres'},dict);
 assert(z.hits>1);console.log('LOCRES',z.hits,'OK')
}
new Function('fs','assert','Buffer',code.slice(0,code.lastIndexOf('scan();'))+';return ('+test.toString()+')()')(fs,assert,Buffer).catch(e=>{console.error(e);process.exit(1)})

