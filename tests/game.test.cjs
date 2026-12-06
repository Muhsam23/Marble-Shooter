'use strict';
// Regeltests. Ein DOM Ersatz lädt den ausgelieferten Code samt Planck.js in Node.
// Darstellung, Ton und Berührungseingabe werden hier nicht geprüft.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../dist/index.html'),'utf8');
const planckSource=fs.readFileSync(path.join(__dirname,'../dist/assets/planck.min.js'),'utf8');
const source=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');

function loadGame(seed=43121){
 let hook;
 const noop=()=>{};
 const element=()=>({width:864,height:1360,clientWidth:432,clientHeight:680,style:{},textContent:'',parentElement:{clientWidth:432,clientHeight:680,getBoundingClientRect:()=>({left:0,top:0,width:432,height:680})},addEventListener:noop,attrs:{},setAttribute(k,v){this.attrs[k]=String(v)},classList:{set:new Set(),toggle(c,f){f?this.set.add(c):this.set.delete(c)},contains(c){return this.set.has(c)}},focus:noop,getBoundingClientRect:()=>({left:0,top:0,width:432,height:680}),getContext:()=>null,setPointerCapture:noop});
 const elements=new Map(),storage=new Map();
 const sandbox={document:{hidden:false,getElementById:id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id)},addEventListener:noop},
  navigator:{vibrate:noop},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))},
  Image:class{set src(v){this._src=v}},ResizeObserver:class{observe(){}},performance:{now:()=>0},requestAnimationFrame:noop,matchMedia:()=>({matches:false}),addEventListener:noop,
  console,setTimeout:noop,clearTimeout:noop,atob:s=>Buffer.from(s,'base64').toString('binary'),Math:Object.create(Math),__MARBLES_TEST_HOOK__:h=>{hook=h}};
 sandbox.Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 sandbox.window=sandbox;sandbox.globalThis=sandbox;
 const context=vm.createContext(sandbox);
 vm.runInContext(planckSource,context,{filename:'planck.min.js'});
 vm.runInContext(source,context,{filename:'dist/index.html'});
 assert.ok(hook,'test hook');
 hook.startLevel();hook.finishIntro();
 hook.elements=elements;hook.storage=storage;
 return hook;
}
function board(g,rows,type=0){g.clearGrid();g.set({parity:0,state:'playing',combo:0,misses:5});for(const [r,c,t] of rows)g.addCell(r,c,t??type)}
function run(g,seconds){for(let i=0;i<seconds*60;i++)g.step(1/60)}
const up=-Math.PI/2;

test('levels are procedural: type counts vary, everything hangs from the ceiling',()=>{
 const g=loadGame(7),counts=new Set(),shapes=new Set(),paints=new Set();
 for(let level=1;level<=14;level++)for(let i=0;i<25;i++){
  const L=g.generateLevel(level),rules=g.levelRules(level);
  assert.ok(L.typeCount>=rules.typesMin&&L.typeCount<=rules.typesMax,'type count in range');
  assert.equal(new Set(L.types).size,L.typeCount,'types are distinct');
  assert.ok(L.rows<=11,'rows');
  assert.equal(g.keepAttached(new Set(L.layout.keys())).size,L.layout.size,'all cells attached');
  const used=new Map();for(const t of L.layout.values())used.set(t,(used.get(t)||0)+1);
  for(const [t,n] of used){if(t!==g.STEEL){assert.ok(L.types.includes(t));assert.ok(n>=2,'at least two of each type')}}
  assert.ok((used.get(g.STEEL)||0)<=3,'bombs');
  assert.ok(L.layout.size>=30,'enough marbles');
  counts.add(L.typeCount);shapes.add(L.shape);paints.add(L.paint);
 }
 assert.ok(counts.size>=6,'many different type counts');
 assert.ok(shapes.size>=8,'many shapes');
 assert.ok(paints.size>=5,'many colour patterns');
});

test('the marble pool holds 48 photographed types plus the steel ball',()=>{
 const g=loadGame();
 assert.equal(g.MARBLES.length,48);assert.equal(g.STEEL,48);
 const picked=g.pickTypes(10);assert.equal(new Set(picked).size,10);
});

test('three connected equal marbles clear, two alone do not',()=>{
 const g=loadGame();
 board(g,[[0,5,3],[0,6,3]]);
 g.set({aim:up,current:3});assert.equal(g.shoot(),true);run(g,1.2);
 assert.equal(g.getState().cells,0);assert.ok(g.getState().score>=30);
 const h=loadGame();
 board(h,[[0,5,3]]);
 h.set({aim:up,current:3});assert.equal(h.shoot(),true);run(h,1.2);
 assert.equal(h.getState().cells,2);assert.equal(h.getState().misses,4);
});

test('breaking an anchor drops the rest as rolling bodies that shatter at the rail',()=>{
 const g=loadGame();
 board(g,[[0,5,2],[0,6,2],[1,5,7],[2,5,7],[2,6,9],[3,5,9]]);
 g.set({aim:up,current:2});
 let angle=null;for(let a=-2.2;a<-.9;a+=.01){const t=g.trace(a);if(t.slot&&t.slot[0]===0&&(t.slot[1]===4||t.slot[1]===7)){angle=a;break}}
 assert.ok(angle!==null,'found an angle to the top row');
 g.set({aim:angle});assert.equal(g.shoot(),true);
 let sawFallers=0;for(let i=0;i<60;i++){g.step(1/60);sawFallers=Math.max(sawFallers,g.getState().fallers)}
 assert.equal(sawFallers,4,'four marbles lost their anchor');
 assert.equal(g.getState().cells,0);
 run(g,6);
 assert.equal(g.getState().fallers,0,'all fallen marbles broke');
});

test('the steel ball clears its neighbours regardless of type',()=>{
 const g=loadGame();
 board(g,[[0,5,1],[0,6,2],[1,5,g.STEEL],[1,4,3],[1,6,4]]);
 g.set({aim:up,current:9});assert.equal(g.shoot(),true);run(g,1.5);
 assert.equal(g.getState().cells,0);
});

test('a distant shot does not set off the steel ball',()=>{
 const g=loadGame();
 board(g,[[0,0,g.STEEL],[0,9,1]]);
 let angle=null;for(let a=-1.5;a<-.3;a+=.01){const t=g.trace(a);if(t.hit&&t.hit.c===9){angle=a;break}}
 g.set({aim:angle,current:5});assert.equal(g.shoot(),true);run(g,1.2);
 assert.equal([...g.getGrid().values()].filter(q=>q.t===g.STEEL).length,1);
});

test('wall reflected aim lands in an empty legal cell',()=>{
 const g=loadGame();
 board(g,Array.from({length:12},(_,c)=>[0,c,c%3]));
 const tr=g.trace(-Math.PI+.3);
 assert.ok(tr.segments.length>=2,'bounced');assert.ok(tr.slot);
 const [r,c]=tr.slot;assert.ok(r>=0&&c>=0&&c<g.cols(r));assert.equal(g.getGrid().has(r+','+c),false);
});

test('incoming rows keep horizontal positions and use only active types',()=>{
 const g=loadGame();
 board(g,[[0,2,4],[0,3,5],[1,2,4]]);
 const before=[...g.getGrid().values()].map(q=>({q,x:g.pos(q.r,q.c).x,y:g.pos(q.r,q.c).y}));
 g.set({rules:g.levelRules(1)});g.addRow();
 for(const b of before){const p=g.pos(b.q.r,b.q.c);assert.ok(Math.abs(p.x-b.x)<1e-9);assert.ok(p.y>b.y)}
 for(const q of g.getGrid().values())assert.ok([4,5].includes(q.t));
 assert.ok(g.getState().cells>=14);
});

test('ammunition comes only from types on the board and never is steel',()=>{
 const g=loadGame();
 board(g,[[0,1,11],[0,2,g.STEEL],[0,3,20]]);
 g.set({rules:g.levelRules(3)});
 for(let i=0;i<200;i++)assert.ok([11,20].includes(g.chooseAmmo()));
});

test('fracture cells tile the marble exactly',()=>{
 const g=loadGame(99);
 for(const mode of ['voronoi','biased','rays'])for(let i=0;i<40;i++){
  const n=3+i%16,cells=g.voronoiDisc(g.fractureSeeds(n,.8,.3,mode),14);
  const total=cells.reduce((s,c)=>s+c.area,0),full=14/2*Math.sin(2*Math.PI/14);
  assert.ok(cells.length>=2&&cells.length<=n,'cell count');
  assert.ok(Math.abs(total-full)<.02,'areas add up to the disc');
  for(const c of cells){
   for(let k=0;k<c.pts.length;k++){const a=c.pts[k],b=c.pts[(k+1)%c.pts.length],d=c.pts[(k+2)%c.pts.length];assert.ok((b[0]-a[0])*(d[1]-b[1])-(b[1]-a[1])*(d[0]-b[0])>-1e-9,'convex')}
   assert.ok(g.simplifyPoly(c.pts,8).length<=8);
  }
 }
});

test('every break is different and the shard budget holds in a large cascade',()=>{
 const g=loadGame(5);
 board(g,[]);
 const shapes=new Set();
 for(let i=0;i<60;i++){const before=g.getState().shards;g.shatter({x:60+i*5,y:300,t:i%48,q:[0,0,0,1],energy:900});shapes.add(g.getState().shards-before)}
 assert.ok(shapes.size>=6,'shard counts vary');
 assert.ok(g.getState().shards<=380);assert.ok(g.getState().shardBodies<=160);
 run(g,9);
 assert.equal(g.getState().shards,0,'debris slides off the table');
 assert.equal(g.getState().shardBodies,0);
 assert.equal(g.getState().bodies,3,'only frame and the two waiting marbles remain');
});

test('clearing the board advances the level, losing restores the starting score',()=>{
 const g=loadGame();
 g.set({level:1,score:0});g.startLevel();g.finishIntro();
 assert.equal(g.getState().score,0);
 board(g,[[0,5,3],[0,6,3]]);
 g.set({aim:up,current:3});g.shoot();run(g,5);
 const s=g.getState();assert.equal(s.level,2);assert.ok(s.score>=2500);assert.ok(s.cells>=30);
 g.finishIntro();const start=g.getState().score;
 g.set({score:start+777});g.lose();
 assert.equal(g.getState().state,'lost');
 run(g,9);
 assert.equal(g.getState().level,2);assert.equal(g.getState().score,start);assert.ok(g.getState().cells>=30);
});

test('miss budget grows with the number of types and assist stays bounded',()=>{
 const g=loadGame();
 for(let level=1;level<40;level++)for(let n=4;n<=10;n++){const r=g.levelRules(level,n);assert.ok(r.missBudget>=4&&r.missBudget<=8);assert.ok(r.assist>.7&&r.assist<=.97);assert.ok(r.rowsMin>=5&&r.rowsMax<=11&&r.typesMax<=10)}
 assert.ok(g.levelRules(3,9).missBudget>g.levelRules(3,5).missBudget);
});

test('the speaker button switches the sound and remembers it',()=>{
 const g=loadGame();
 const b=g.elements.get('snd');
 assert.ok(b,'the button exists');
 assert.equal(g.isMuted(),false);assert.equal(b.classList.contains('off'),false);assert.equal(b.attrs['aria-label'],'Ton aus');
 g.setMuted(true);
 assert.equal(g.isMuted(),true);assert.equal(b.classList.contains('off'),true);assert.equal(b.attrs['aria-pressed'],'false');
 assert.equal(JSON.parse(g.storage.get('bubble-marbles-v3')).muted,true,'stored for the next visit');
 g.setMuted(false);
 assert.equal(JSON.parse(g.storage.get('bubble-marbles-v3')).muted,false);
});
