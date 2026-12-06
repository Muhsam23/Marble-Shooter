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

const KEY='bubble-marbles-v3';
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

test('the speaker button switches the sound and remembers it',()=>{
 const g=loadGame();
 const b=g.elements.get('snd');
 assert.ok(b,'the button exists');
 assert.equal(g.isMuted(),false);assert.equal(b.classList.contains('off'),false);assert.equal(b.attrs['aria-label'],'Ton aus');
 g.setMuted(true);
 assert.equal(g.isMuted(),true);assert.equal(b.classList.contains('off'),true);assert.equal(b.attrs['aria-pressed'],'false');
 assert.equal(JSON.parse(g.storage.get(KEY)).muted,true,'stored for the next visit');
 g.setMuted(false);
 assert.equal(JSON.parse(g.storage.get(KEY)).muted,false);assert.equal(b.attrs['aria-label'],'Ton aus');
});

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

test('the marble pool holds 68 photographed types plus the steel ball',()=>{
 const g=loadGame();
 assert.equal(g.MARBLES.length,68);assert.equal(g.STEEL,68);
 assert.equal(new Set(g.MARBLES.map(m=>m.name)).size,68,'every type has its own name');
 assert.ok(!g.MARBLES.some(m=>m.name==='Grasgrün'),'the plain olive type is gone');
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
 for(let level=1;level<120;level++)for(let n=4;n<=10;n++){const r=g.levelRules(level,n);assert.ok(r.missBudget>=2&&r.missBudget<=8);assert.ok(r.assist>=.5&&r.assist<=.97);assert.ok(r.rowsMin>=5&&r.rowsMax<=13&&r.typesMax<=10)}
 assert.ok(g.levelRules(3,9).missBudget>g.levelRules(3,5).missBudget);
});

test('every tenth level up to 200 gets a little harder, then it stays',()=>{
 const g=loadGame(),r=l=>g.levelRules(l,6),key=x=>JSON.stringify(x);
 for(let l=20;l<=200;l+=10){
  const a=r(l-1),b=r(l);
  assert.ok(b.assist<a.assist&&b.scatter>a.scatter,'level '+l+' is a step harder');
  assert.ok(b.missBudget<=a.missBudget&&b.rowsMax>=a.rowsMax,'nothing gets easier at '+l);
  for(let k=l+1;k<l+10&&k<=200;k++)assert.equal(key({...r(k),rowsMin:0}),key({...b,rowsMin:0}),'steady within the ten '+k);
 }
 assert.equal(key(r(200)),key(r(400)),'it levels out at 200');
 assert.ok(r(200).assist>=.5&&r(200).missBudget>=2&&r(200).rowsMax<=13,'still playable');
 assert.ok(r(70).missBudget<r(60).missBudget&&r(140).missBudget<r(130).missBudget);
 assert.ok(r(60).rowsMax>r(50).rowsMax&&r(120).rowsMax>r(110).rowsMax);
 for(const l of [1,25,60,120,200]){const L=g.generateLevel(l);assert.ok(L.layout.size>=30)}
});

test('loads flow to the ceiling and the top joints carry everything',()=>{
 const g=loadGame();
 board(g,[[0,5,2],[1,5,2],[2,5,2],[3,5,2]]);
 g.computeLoads();
 const q=(r,c)=>g.getGrid().get(r+','+c);
 assert.ok(Math.abs(q(0,5).load-4)<1e-9);assert.ok(Math.abs(q(3,5).load-1)<1e-9);
 board(g,[[0,4,2],[0,5,2],[0,6,2],[0,7,2],[1,5,2],[1,6,2]]);
 g.computeLoads();
 let top=0;for(let c=4;c<=7;c++)top+=q(0,c).load;
 assert.ok(Math.abs(top-6)<1e-9,'total weight arrives at the ceiling');
 board(g,[[0,5,g.STEEL],[1,5,2]]);g.computeLoads();
 assert.ok(q(0,5).load>3.9,'steel weighs three marbles');
});

test('fresh levels stand on their own',()=>{
 const g=loadGame(77);
 for(let level=1;level<=30;level++){
  g.set({level});g.startLevel();g.finishIntro();
  const n=g.getState().cells;
  run(g,3);
  assert.equal(g.getState().cells,n,'no spontaneous collapse in level '+level);
  for(const q of g.getGrid().values())assert.ok(q.dmg<.01);
 }
});

test('an overloaded joint cracks, then breaks and drops what hangs below',()=>{
 const g=loadGame();
 board(g,[[0,5,2],[1,5,7],[2,5,7],[2,6,7],[3,5,9],[3,6,9],[4,5,11]]);
 g.bolster([...g.getGrid().values()]);
 const top=g.getGrid().get('0,5');
 top.cap=top.load*.8;
 run(g,.4);
 assert.ok(top.dmg>0,'creep damage while overloaded');
 assert.equal(g.getState().cells,7,'it cracks first and does not snap at once');
 run(g,1.2);
 assert.equal(g.getState().cells,0,'the whole hanging bunch came down');
 assert.equal(g.getState().state,'won','an empty board counts as cleared');
 assert.ok(g.getState().score>0,'structural drops score');
});

test('removing supports redistributes load onto the remaining joints',()=>{
 const g=loadGame();
 const rows=[];for(let c=3;c<=8;c++)rows.push([0,c,c===3||c===8?4:5]);for(let c=3;c<=7;c++)rows.push([1,c,6]);for(let c=3;c<=8;c++)rows.push([2,c,6]);
 board(g,rows);g.bolster([...g.getGrid().values()]);
 const before=g.getGrid().get('0,5').load;
 g.removeCell(g.getGrid().get('0,4'));g.removeCell(g.getGrid().get('0,6'));g.computeLoads();
 assert.ok(g.getGrid().get('0,5').load>before*1.3);
});

test('a steel explosion cracks the neighbourhood and can chain',()=>{
 const g=loadGame(9);
 const rows=[];for(let r=0;r<5;r++)for(let c=0;c<(r%2?11:12);c++)rows.push([r,c,(r*5+c)%6]);
 board(g,rows);g.bolster([...g.getGrid().values()]);
 const c=g.pos(2,5);g.removeCell(g.getGrid().get('2,5'));g.shatter({x:c.x,y:c.y,t:g.STEEL,q:[0,0,0,1],energy:1600,blast:true});g.explode(c.x,c.y);
 const hurtCells=[...g.getGrid().values()].filter(q=>q.dmg>.2).length;
 assert.ok(hurtCells>=6,'cracked neighbours');
 const n=g.getState().cells;run(g,1.5);
 assert.ok(g.getState().cells<n,'splinters finish off badly cracked marbles');
});

test('clay is softer than glass and steel never cracks',()=>{
 const g=loadGame();
 const clay=g.MAT.findIndex(m=>m.kind==='clay'),glass=g.MAT.findIndex(m=>m.kind==='glass');
 assert.ok(clay>=0&&glass>=0);
 assert.ok(g.MAT[clay].cap<g.MAT[glass].cap);
 board(g,[[0,2,clay],[0,5,glass],[0,8,g.STEEL]]);
 const G=g.getGrid();for(const q of G.values())g.hurt(q,.5);
 assert.ok(G.get('0,5').dmg>G.get('0,2').dmg);assert.equal(G.get('0,8').dmg,0);
});

test('a splinter hitting a marble cracks it exactly where it struck',()=>{
 const g=loadGame();
 board(g,[[0,5,7]]);
 const q=g.getGrid().get('0,5'),p=g.pos(0,5);
 const s={t:7,area:180,z:6};
 g.shardHit(q,s,700,p.x+17,p.y);
 assert.ok(q.dmg>.05,'damage from a fast splinter');
 assert.equal(q.imps.length,1);
 const w=g.qrotV(q.q,q.imps[0].d);
 assert.ok(w[0]>.6,'the crack sits on the side the splinter came from');
 const before=q.dmg;g.shardHit(q,{t:7,area:20,z:1},60,p.x-17,p.y);
 assert.equal(q.dmg,before,'dust does nothing');
});

test('stacking under a joint until it fails scores nothing and brings a new row',()=>{
 const g=loadGame();
 board(g,[[0,5,2],[1,5,7],[2,5,7]]);
 g.bolster([...g.getGrid().values()]);
 const top=g.getGrid().get('0,5');top.cap=top.load*1.25;
 const added=[[3,5],[4,5],[5,5]].map(([r,c])=>{const q=g.addCell(r,c,9);q.shot=true;return q});
 const score=g.getState().score;
 run(g,4);
 const st=g.getState();
 assert.equal(st.score,score,'no points for a self inflicted collapse');
 assert.ok(st.cells>=11,'a fresh row slid in');
});

test('a collapse caused by removing supports scores',()=>{
 const g=loadGame();
 board(g,[[0,4,2],[0,5,3],[1,4,7],[1,5,7],[2,4,7],[2,5,7],[3,4,9],[3,5,9]]);
 g.bolster([...g.getGrid().values()]);
 const a=g.getGrid().get('0,4');a.cap=a.load*1.6;
 g.removeCell(g.getGrid().get('0,5'));
 const score=g.getState().score;
 run(g,4);
 assert.ok(g.getState().score>score,'earned collapse gives points');
});

function flyUntilDone(g,limit=3){for(let i=0;i<limit*120&&g.getFlight();i++)g.fixed(1/120)}

test('the launch solver hits the pointed spot on a curved path',()=>{
 const g=loadGame(),V=g.launchSpeed(),G=g.SHOT_G,S={x:216,y:g.H-60};
 for(const T of [{x:80,y:120},{x:216,y:60},{x:390,y:300},{x:150,y:400}]){
  const d=g.solveLaunch(S.x,S.y,T.x,T.y,V,G);
  let x=S.x,y=S.y,vx=d[0]*V,vy=d[1]*V,best=1e9;
  for(let i=0;i<20000;i++){const h=1/20000;vy+=G*h;x+=vx*h;y+=vy*h;best=Math.min(best,Math.hypot(x-T.x,y-T.y))}
  assert.ok(best<1.5,'passes through the target');
  assert.ok(Math.abs(Math.atan2(d[1],d[0]))!==Math.abs(Math.atan2(T.y-S.y,T.x-S.x))||T.x===S.x,'aims above the target to beat gravity');
 }
});

test('a direct hit sticks and settles into the pocket right where it touched',()=>{
 const g=loadGame();
 board(g,[[0,5,3]]);
 const p=g.pos(0,5);
 g.launch(p.x+4,p.y+180,0,-1500,9);
 let maxMove=0,last=null;
 for(let i=0;i<240&&g.getFlight();i++){const f=g.getFlight();if(f.phase==='settle'&&!last)last={x:f.x,y:f.y};g.fixed(1/120)}
 const added=[...g.getGrid().values()].find(q=>q.t===9);
 assert.ok(added,'the marble joined the structure');
 const a=g.pos(added.r,added.c);
 assert.ok(Math.hypot(a.x-last.x,a.y-last.y)<g.R*1.1,'only a short roll into the pocket, no pull across the board');
 assert.equal(g.getState().shotBounces,0);
});

test('a glancing hit bounces off and keeps rolling',()=>{
 const g=loadGame();
 board(g,[[0,5,3],[0,6,3]]);
 const p=g.pos(0,5),b0=g.getState().shotBounces;
 g.launch(p.x-30,p.y+260,0,-1500,9);
 for(let i=0;i<30;i++)g.fixed(1/120);
 assert.ok(g.getState().shotBounces>b0,'deflected');
 const f=g.getFlight();
 if(f)assert.ok(Math.abs(f.vx)>150,'moving sideways after the deflection');
});

test('side rails reflect the marble',()=>{
 const g=loadGame();
 board(g,[]);
 g.launch(100,500,-1400,-900,9);
 let minX=1e9,turned=false;
 for(let i=0;i<120&&g.getFlight();i++){g.fixed(1/120);const f=g.getFlight();if(!f)break;minX=Math.min(minX,f.x);if(f.vx>0)turned=true}
 assert.ok(turned,'bounced off the left rail');
 assert.ok(minX>=28.9,'never inside the rail');
});

test('a marble that rolls back down is lost, breaks at the rail and costs a shot',()=>{
 const g=loadGame();
 board(g,[[0,5,3]]);
 const m0=g.getState().misses;
 g.launch(300,g.H-200,0,300,9);
 flyUntilDone(g);
 assert.equal(g.getFlight(),null);
 assert.equal(g.getState().misses,m0-1);
 assert.equal(g.getState().fallers,1,'it rolls on as a loose marble');
 run(g,5);
 assert.equal(g.getState().fallers,0,'and breaks at the bottom rail');
});

test('a hard bounce shakes and cracks the struck marble',()=>{
 const g=loadGame();
 board(g,[[0,5,3]]);
 const q=g.getGrid().get('0,5'),p=g.pos(0,5);
 g.launch(p.x-22,p.y+60,0,-2400,9);
 for(let i=0;i<20;i++)g.fixed(1/120);
 assert.ok(q.dmg>0&&q.imps.length>0,'crack where it was struck');
});

test('splinters from one burst crack fresh neighbours but cannot shatter them',()=>{
 const g=loadGame(5);
 const rows=[];for(let r=0;r<5;r++)for(let c=0;c<(r%2?11:12);c++)rows.push([r,c,(r*5+c)%6]);
 board(g,rows);g.bolster([...g.getGrid().values()]);
 const c=g.pos(2,5),q=g.getGrid().get('2,5');g.removeCell(q);
 for(let i=0;i<3;i++)g.shatter({x:c.x+i*.5,y:c.y,t:q.t,q:[0,0,0,1],energy:900});
 const n=g.getState().cells;run(g,.5);
 const cracked=[...g.getGrid().values()].filter(m=>m.dmg>.03).length;
 assert.ok(cracked>=2,'neighbours show splinter damage');
 assert.equal(g.getState().cells,n,'no chain reaction from a single burst');
 assert.ok(Math.max(...[...g.getGrid().values()].map(m=>m.dmg))<=.31,'damage per burst is limited');
});

test('a self inflicted collapse brings mixed rows until the front is back where it broke off',()=>{
 const g=loadGame();
 board(g,[[0,5,2],[1,5,7],[2,5,7]]);
 g.bolster([...g.getGrid().values()]);
 const top=g.getGrid().get('1,5');top.cap=top.load*1.25;
 for(const [r,c] of [[3,5],[4,5],[5,5]]){const q=g.addCell(r,c,9);q.shot=true}
 g.computeLoads();
 const front=g.pos(5,5).y,score=g.getState().score;
 run(g,2);
 assert.ok(!g.getGrid().has('5,5'),'the bunch came down');
 run(g,6);
 assert.equal(g.getPenalty(),null,'rows stopped coming');
 let low=0,rows=new Set();for(const q of g.getGrid().values()){low=Math.max(low,g.pos(q.r,q.c).y);rows.add(q.r)}
 assert.ok(low>=front-g.R,'the front reaches the frontmost broken marble again');
 assert.ok(low<front+2*g.R*1.8,'and not much further');
 assert.equal(g.getState().score,score,'no points');
 const top0=[...g.getGrid().values()].filter(q=>q.r===0).map(q=>q.t);
 assert.ok(new Set(top0).size>=2,'rows are mixed');
});

test('an earned collapse brings no penalty rows',()=>{
 const g=loadGame();
 board(g,[[0,4,2],[0,5,3],[1,4,7],[1,5,7],[2,4,7],[2,5,7],[3,4,9],[3,5,9]]);
 g.bolster([...g.getGrid().values()]);
 const a=g.getGrid().get('0,4');a.cap=a.load*1.6;
 g.removeCell(g.getGrid().get('0,5'));
 run(g,1.2);
 assert.equal(g.getPenalty(),null);
 assert.equal(g.getState().state,'won','the board was cleared and nothing grew back');
});
