const fs=require('fs'),assert=require('assert'),html=fs.readFileSync('LOKIX.html','utf8');
const code=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n');
const els={},document={documentElement:{},getElementById:id=>els[id]||(els[id]={value:'',options:[],add(o){if(!this.options.length)this.value=o.value;this.options.push(o)}})};
async function test(){
 const raw=s=>new TextEncoder().encode(s);
 const i=x=>{let b=new Uint8Array(4);put(b,0,x);return b};
 const str=s=>combine(i(s.length+1),raw(s+'\0'));
 const body=combine(new Uint8Array(Buffer.from('0e147475674a03fc4a15909dc3377f1b03','hex')),i(33),i(0),i(0),i(0),i(2),str('Settings'),i(1),str('A new mission!'),i(1));
 const head=new Uint8Array(53);put64(head,8,body.length);put64(head,16,body.length);head.set(await digest(body),28);
 const data=combine(new Uint8Array(777),head,body,new Uint8Array(110));
 const tree=combine(i(1),str('Island/Content/Localization/Story/en/'),i(1),str('Story.locres'),i(0));
 const hash=combine(i(1),i(19),i(0),i(0),i(0));
 const lead=combine(str('../../../Island/'),i(1),i(10),i(0),i(1));
 const index=combine(lead,new Uint8Array(36),i(1),new Uint8Array(36),i(12),i(0xe0000000),i(777),i(body.length),i(0));
 const h=lead.length;
 put64(index,h,data.length+index.length);put64(index,h+8,hash.length);index.set(await digest(hash),h+16);
 put64(index,h+40,data.length+index.length+hash.length);put64(index,h+48,tree.length);index.set(await digest(tree),h+56);
 const f=new Uint8Array(221);put(f,17,0x5a6f12e1);put(f,21,11);put64(f,25,data.length);put64(f,33,index.length);f.set(await digest(index),41);
 const pak=combine(data,index,hash,tree,f);fs.writeFileSync('fixture.pak',pak);
 const commands=[];let csv;
 net=async(path,bin)=>{
 const [k,off,len,grow]=path.split('/');
 switch(k){
 case 'titles':return 'PPSA99999\n';
 case 'catalog':return 'OK\n';
 case 'scan':return 'LIST 0 0 0\n0 '+pak.length+' /island/content/paks/other.pak\n';
 case 'read':return pak.slice(+off,+off + +len);
 case 'export':csv=new TextDecoder().decode(bin);break;
 case 'edit':commands.push({off:+off,len:+len,grow:+grow,b:Buffer.from(bin)});break;
 case 'step':return 'DONE'
 }return 'OK'
 };
 await scan();await task('scan');assert.equal(results.length,1,$('status').textContent);
 assert.equal(chosen().hits,1);assert.equal(chosen().n,2);await task('export');assert(csv.includes('Ayarlar')&&csv.includes('A new mission!'));
 await task('build');assert.equal(commands.length,2,$('status').textContent);
 let out=Buffer.from(pak);
 commands.forEach((e,j)=>{fs.writeFileSync('edit'+j,e.b)});
 fs.writeFileSync('layout.json',JSON.stringify(commands.map(({off,len,grow,b})=>[off,len,grow,b.length])));
 for(const {off,len,grow,b} of commands.reverse())out=Buffer.concat([out.subarray(0,off),b,Buffer.alloc(len+grow-b.length),out.subarray(off+len)]);
 fs.writeFileSync('expected.bin',out);
 const a=new Uint8Array(out),info=await indexInfo(a.slice(q(a,a.length-196)),a.length);
 assert.equal(info.locales[0].off,777);assert(out.includes(Buffer.from('Ayarlar','utf16le')));
 assert(out.includes(Buffer.from('A new mission!')));assert.equal($('percent').textContent,'%100');
 console.log('PPSA99999 UI scan, CSV, output, verification OK',a.length)
}
new Function('document','window','Option','fs','assert','Buffer',code.slice(0,code.lastIndexOf('scan();'))+';return ('+test.toString()+')()')(document,{crypto,performance,TextDecoder},class{constructor(l,v){this.value=v}},fs,assert,Buffer).catch(e=>{console.error(e);process.exit(1)})

