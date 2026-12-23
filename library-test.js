const fs=require('fs'),assert=require('assert'),html=fs.readFileSync('LOKIX.html','utf8');
const code=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n');
const els={},make=()=>({children:[],options:[],value:'',focus(){},querySelector(){return this.children[0]},appendChild(e){this.children.push(e)},set textContent(v){this.children=[];this.text=v},get textContent(){return this.text},add(o){if(!this.options.length)this.value=o.value;this.options.push(o)}});
const document={documentElement:{},getElementById:id=>els[id]||(els[id]=make()),createElement:make};
async function test(){
const calls=[];
let ids='PPSA99999\nPPSA34579\nPPSA34579\n';
net=async p=>{calls.push(p);if(p==='titles')return ids;return "OK\nB PPSA01649.tr.csv 315637\nB PPSA16833.tr.csv 1861931\nB PPSA02343.csv 563480\nB PPSA13526.csv 128249\nB PPSA26136.csv 9647059\nB PPSA34579.csv 1507125\nB PPSA09664.lkm 72904655\n"};
await scan();
assert.deepEqual(installed,['PPSA34579','PPSA99999']);
assert.equal($('game').options.length,2);
assert(rows.some(x=>x.title==='PPSA99999'&&x.src==='M'));
showLibrary(true);await $('connect').onclick();
assert.deepEqual(calls,['catalog','titles','catalog']);assert.equal($('cards').children.length,7);
assert.equal($('game').options.length,2);
await $('cards').children.find(x=>x.children[1].text==='Phantom Blade Zero').onclick();
assert.equal(selected().title,'PPSA34579');assert.equal(selected().src,'B');
ids='';await scan();assert.equal($('game').options.length,0);assert($('analyze').disabled);
showLibrary(true);assert.equal($('cards').children.length,7);
console.log('Kurulum ve kütüphane testleri geçti.');
}
new Function('document','window','Option','assert',code.slice(0,code.lastIndexOf('scan();'))+';return ('+test.toString()+')()')(document,{crypto,performance,TextDecoder},class{constructor(l,v){this.value=v}},assert).catch(e=>{console.error(e);process.exit(1)})
