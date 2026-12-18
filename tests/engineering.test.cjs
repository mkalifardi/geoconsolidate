const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
// Execute the actual shipped inline JavaScript, not a reimplementation.
// Stub DOM elements and timers; rendering is deliberately not exercised here.
const elements = new Map();
function element(){return {value:'',append(){},replaceChildren(){},add(){},style:{}}}
const ctx = vm.createContext({document:{getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id)},createElement:element},Option:function(){},setTimeout(){},clearTimeout(){},structuredClone});
const html = fs.readFileSync('index.html','utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
vm.runInContext(script,ctx,{filename:'index.html'});
const call = (expr)=>vm.runInContext(expr,ctx);
function near(actual,expected,tol){assert.ok(Number.isFinite(actual)&&Math.abs(actual-expected)<=tol,`actual=${actual}, expected=${expected}, tolerance=${tol}`)}
test('B01 NC compression',()=>near(call('settle({comp:true,e:1,cc:.4,cr:.05,ocr:1},10,100,100)'),602.0599913,.0001));
test('B02 OC compression',()=>near(call('settle({comp:true,e:1,cc:.4,cr:.05,ocr:2},10,100,100)'),75.2574989,.0001));
test('B02b transition across yield',()=>near(call('settle({comp:true,e:1,cc:.4,cr:.05,ocr:1.5},10,100,100)'),5000*(.05*Math.log10(1.5)+.4*Math.log10(4/3)),.0001));
for(const z of [2,5,10,15,20,30]) test('B03 circular centre z='+z,()=>near(call(`(()=>{let a={...defaults(),shape:'circle',radius:10,q:100};return stress(a,grid(a),${z})})()`),100*(1-(1+(10/z)**2)**(-1.5)),.01*100*(1-(1+(10/z)**2)**(-1.5))));
test('B04 infinite strip',()=>near(call("stress({...defaults(),shape:'strip',width:20,q:100},[],10)"),81.83098862,.0001));
test('B05 vertical U90',()=>near(call('uv(.848)'),.9,.001));
test('B05b early time',()=>near(call('uv(.01)'),.1128379167,.000001));
test('B06 Carrillo',()=>near(call("response({cv:.197*365,hdr:1,treated:true,ch:Math.log(5)*365/8,de:1,F:1},1,{})"),.9,.001));
test('B07 square quantity',()=>assert.equal(call("analyze({...defaults(),shape:'square',width:10,pattern:'square',spacing:1,depth:20}).count"),100));
test('B08 triangular quantity',()=>assert.equal(call("analyze({...defaults(),shape:'square',width:10,spacing:1}).count"),116));
test('B09 Asaoka synthetic through monitoring function',()=>{call("document.getElementById('actual').value=Array.from({length:16},(_,i)=>[i*7,500*(1-.8**i)].join(',')).join('\\n');document.getElementById('aend').value='';document.getElementById('astart').value=0;document.getElementById('astep').value=7; monitoring()");assert.match(call("document.getElementById('asaoka').textContent"),/ultimate 500\.00 mm/)});
test('B10 zero pressure',()=>{let r=call("analyze({...defaults(),shape:'rectangle',q:0,service:0})");assert.equal(r.ultimate,0);assert.equal(r.end,0);assert.ok(Number.isNaN(r.U))});
test('B11 Hansbo radial response',()=>{const de=1.365,dw=2*.104/Math.PI,F=Math.log(de/dw)-.75+4*Math.log(2),t=120;near(call(`response({cv:0,hdr:1,treated:true,ch:8,de:${de},F:${F}},${t},{})`),1-Math.exp(-8*8*t/365/de**2/F),1e-12)});
test('B12 partial penetration',()=>{let r=call("analyze({...defaults(),depth:15})");assert.ok(r.rows.some(l=>l.treated));assert.ok(r.rows.every(l=>l.treated?l.top+l.H<=15:l.top>=15))});
test('B13 loading superposition monotonic and bounded',()=>{let r=call("(()=>{let a=defaults(),r=analyze(a);return {ultimate:r.ultimate,series:curve(a,r)}})()");assert.ok(r.series.every((p,i)=>p[1]>=0&&p[1]<=r.ultimate+1e-8&&(!i||p[1]>=r.series[i-1][1]-1e-8)))});
test('B14 disabled PVD',()=>{let r=call("analyze({...defaults(),enabled:'no'})");assert.equal(r.count,0);assert.ok(r.rows.every(l=>!l.treated))});

test('Asaoka window and interval change sample selection',()=>{let a=call("(()=>{let p=Array.from({length:31},(_,i)=>[i*7,500*(1-.8**i)]);return [fitAsaoka(p,0,210,7),fitAsaoka(p,42,210,14)]})()");assert.equal(a[0].pairs.length,30);assert.equal(a[1].pairs.length,12);near(a[0].ult,500,1e-6);near(a[1].ult,500,1e-6);near(a[1].b,.64,1e-8)});
test('Asaoka rejects insufficient pairs and duplicate dates',()=>{assert.equal(call("fitAsaoka([[0,0],[7,10]],0,7,7).valid"),false);assert.equal(call("parseMonitoring('0,0\\n0,10').errors.length"),1)});
test('Asaoka invalid extrapolation rejected',()=>assert.equal(call("fitAsaoka(Array.from({length:8},(_,i)=>[i*7,i*i]),0,49,7).valid"),false));
test('Asaoka selected end excludes later observations',()=>{let r=call("(()=>{let p=Array.from({length:16},(_,i)=>[i*7,500*(1-.8**i)]);p.push([112,900]);return fitAsaoka(p,0,105,7)})()");assert.equal(r.valid,true);near(r.ult,500,1e-6)});

test('shape-specific controls match load model',()=>{assert.ok(call("visibleLoadKeys('circle').includes('radius')"));assert.ok(!call("visibleLoadKeys('circle').includes('width')"));assert.ok(!call("visibleLoadKeys('circle').includes('height')"));assert.ok(call("visibleLoadKeys('embankment').includes('blanket')"));assert.ok(!call("visibleLoadKeys('strip').includes('length')"))});
test('cross-section dimensions and embankment crest',()=>{let a=call("sectionGeometry({...defaults(),shape:'circle',radius:5})");assert.equal(a.W,10);assert.equal(a.h,0);let b=call("sectionGeometry({...defaults(),shape:'embankment',length:100,width:50,height:2.5,slope:2})");assert.equal(b.crest,40);assert.equal(b.crestL,90)});
test('section renderer generates geometry for all five shapes',()=>{for(const shape of ['circle','rectangle','square','strip','embankment']){call(`(()=>{let a={...defaults(),shape:'${shape}'};diagrams(a,analyze(a))})()`);assert.match(call("document.getElementById('plan').innerHTML"),/Section|pdarr/);assert.match(call("document.getElementById('section').innerHTML"),/sdarr/)}});
test('Hyperbolic exact irregular observations with nonzero datum',()=>{let r=call("fitHyperbolic([0,3,7,14,21,35,49,70,91,120].map(t=>[t+10,40+t/(.1+.002*t)]),10,130,10,40)");assert.equal(r.valid,true);near(r.a,.1,1e-10);near(r.b,.002,1e-10);near(r.ult,540,1e-7);near(r.rmse,0,1e-7)});
test('Hyperbolic window preserves datum',()=>{let r=call("fitHyperbolic([0,7,14,21,35,49,70,91,120].map(t=>[t, t/(.1+.002*t)]),21,120,0,0)");assert.equal(r.valid,true);near(r.ult,500,1e-7)});
test('Hyperbolic rejects invalid datum, duplicates, insufficient and nonphysical fits',()=>{for(const e of ["fitHyperbolic([[0,0],[1,1]],0,1,0,0)","fitHyperbolic([[0,0],[1,1],[1,2],[2,3],[3,4]],0,3,0,0)","fitHyperbolic([0,1,2,3,4,5].map(t=>[t,t*t]),0,5,0,0)","fitHyperbolic([0,1,2,3,4,5].map(t=>[t,t]),0,5,2,0)"])assert.equal(call(e).valid,false)});
test('Shared example produces valid distinct estimates',()=>{call("document.getElementById('aexample').onclick()");assert.match(call("document.getElementById('asaoka').textContent"),/ultimate 490\.18 mm/);assert.match(call("document.getElementById('hstatus').textContent"),/ultimate 551\.61 mm/);assert.match(call("document.getElementById('hcompare').innerHTML"),/551\.61/)});

test('Invalid Asaoka does not display accepted fit while hyperbolic remains valid',()=>{call("document.getElementById('actual').value=[0,3,7,14,21,35,49,70,91,120,160,210].map(t=>[t,t/(.1+.002*t)].join(',')).join('\\n');document.getElementById('astart').value=0;document.getElementById('aend').value='';document.getElementById('hstart').value='';document.getElementById('hend').value='';document.getElementById('hday').value=0;document.getElementById('hsettle').value=0;monitoring()");assert.match(call("document.getElementById('asaoka').textContent"),/not valid/);assert.match(call("document.getElementById('hstatus').textContent"),/ultimate 500\.00 mm/);assert.doesNotMatch(call("document.getElementById('aregression').innerHTML"),/>Fit</)});


test('Spatial legacy defaults produce exactly the single location calculation',()=>{
 const r=call("(()=>{const a=defaults(),s=spatialLegacy(a,spatialMonitorDefaults());return [analyze(a),spatialResults(a,s)[0]]})()");
 near(r[1].ultimate,r[0].ultimate,1e-10);near(r[1].end,r[0].end,1e-10);near(r[1].U,r[0].U,1e-12);
});
test('Spatial example has distinct independent profiles, shared borehole and missing monitoring',()=>{
 const r=call("(()=>{const a=defaults(),s=spatialExample(a);return spatialResults(a,s)})()");
 assert.equal(r.length,3);assert.equal(r[0].borehole,r[2].borehole);assert.notEqual(r[0].borehole,r[1].borehole);
 assert.ok(r[1].ultimate>r[0].ultimate);near(r[1].asaoka/r[0].asaoka,1.25,1e-8);near(r[1].hyperbolic/r[0].hyperbolic,1.25,1e-8);
 assert.equal(r[2].asaokaStatus,'No readings');assert.ok(Number.isNaN(r[2].asaoka));assert.equal(r[0].distance,2);
});
test('Spatial JSON round trip and independent monitoring windows',()=>{
 const r=call("(()=>{const a=defaults(),s=spatialExample(a);s.active='SP-02';s.observations[1].monitor.hend='210';const t=spatialValidate(JSON.parse(JSON.stringify(s)),a);return [JSON.stringify(s)===JSON.stringify(t),spatialResults(a,t)]})()");
 assert.equal(r[0],true);assert.equal(r[1][0].hyperbolicDay,280);assert.equal(r[1][1].hyperbolicDay,210);
});
test('Spatial import rejects duplicate IDs, missing profile, invalid layers and coordinates',()=>{
 for(const bad of ["s.boreholes[1].id=s.boreholes[0].id","s.observations[0].borehole='missing'","s.boreholes[0].layers[0].h=-1","s.observations[0].x=NaN","s.active='missing'"]){
 assert.throws(()=>call("(()=>{const a=defaults(),s=spatialExample(a);"+bad+";spatialValidate(s,a)})()"),/Invalid/);}
});
test('Spatial coordinates control footprint and exclude radial drainage outside',()=>{
 const r=call("(()=>{const a=defaults(),s=spatialLegacy(a,spatialMonitorDefaults()),o=s.observations[0];o.x=1000;return [spatialResults(a,s)[0],analyze(spatialModel(a,s.boreholes[0],o))]})()");
 assert.equal(r[0].inside,false);assert.ok(r[1].rows.every(l=>!l.treated));near(r[0].ultimate,r[1].ultimate,1e-10)
});
test('Spatial invalid monitoring data is isolated to the affected point',()=>{
 const r=call("(()=>{const a=defaults(),s=spatialExample(a);s.observations[0].monitor.actual='0,0\\n0,1';return spatialResults(a,s)})()");
 assert.equal(r[0].asaokaStatus,'Invalid data');assert.equal(r[1].asaokaStatus,'Valid');assert.equal(r[1].hyperbolicStatus,'Valid');
});


test('Spatial coordinate grid is equal-scale, origin-aligned and adapts to treatment extent',()=>{
 const g=call("spatialGrid({...defaults(),shape:'rectangle',length:100,width:50},[])");
 assert.equal(g.step,10);assert.ok(g.xticks.includes(0)&&g.yticks.includes(0));assert.equal(g.left,-50);assert.equal(g.right,50);assert.ok(g.top<=-25&&g.bottom>=25);
 const larger=call("spatialGrid({...defaults(),shape:'rectangle',length:1000,width:500},[])");
 assert.equal(larger.step,100);near(larger.scale,g.scale/10,1e-12);assert.ok(larger.xticks.includes(0));
 const outside=call("spatialGrid({...defaults(),shape:'rectangle',length:100,width:50},[{x:230,y:-78}])");
 assert.ok(outside.right>=230&&outside.top<=-78);assert.ok(outside.xticks.includes(0)&&outside.yticks.includes(0));
 const circle=call("spatialGrid({...defaults(),shape:'circle',radius:15},[])");
 assert.ok(circle.left<=-15&&circle.right>=15&&circle.top<=-15&&circle.bottom>=15);
 assert.equal(call("spatialGrid({...defaults(),shape:'rectangle',length:0,width:50},[])"),null);
});
test('Spatial plan renders visible grid and fixed coordinate origin',()=>{
 call('spatialMap()');
 const html=call("$('spmap').innerHTML");
 assert.match(html,/site-grid-line/);assert.match(html,/\(0\.0, 0\.0\)/);assert.match(html,/Grid:/);
});


test('Adding an independent borehole leaves observation assignment unchanged; soil editor selects new profile',()=>{
 call("m=defaults();spatial=spatialExample(m);spatialActivate('SP-01');spatialAddBorehole()");
 assert.equal(call('spatial.boreholes.length'),3);assert.equal(call('spatialCurrent().borehole'),'BH-01');assert.equal(call('spatialEditor().id'),'BH-03');
 call("spatialEditor().layers[0].h=9;spatialCapture()");
 assert.notEqual(call('m.layers[0].h'),9);assert.equal(call("spatial.boreholes.find(b=>b.id==='BH-03').layers[0].h"),9);
});
test('Row coordinate edits update only intended point; new observations use selected profile',()=>{
 call("spatialEdit('bh','BH-03','x','23');spatialEdit('bh','BH-03','y','-9');spatialAddObservation()");
 assert.equal(call('spatialCurrent().borehole'),'BH-03');assert.equal(call('m.x'),23);assert.equal(call('m.y'),-9);assert.equal(call('spatialCurrent().monitor.actual'),'');
 call("spatialEdit('obs','SP-04','x','37')");
 assert.equal(call('m.x'),37);assert.equal(call("spatial.boreholes.find(b=>b.id==='BH-03').x"),23);
 assert.match(call("$('spobstable').innerHTML"),/SP-04/);
});
test('Selecting borehole on plan preserves observation data and model; selecting observation changes linked profile',()=>{
 call("spatialChoose('bh','BH-02')");
 assert.equal(call('spatialEditor().id'),'BH-02');assert.equal(call('spatialCurrent().id'),'SP-04');assert.equal(call('spatialCurrent().borehole'),'BH-03');
 call("spatialChoose('obs','SP-02')");
 assert.equal(call('spatialEditor().id'),'BH-02');assert.equal(call('spatialCurrent().id'),'SP-02');assert.match(call("$('spmap').innerHTML"),/data-kind="obs" data-id="SP-02"/);
});


test('Multi-borehole log layout follows actual X and Y projections and independent depths',()=>{
 const result=call("(()=>{const a=defaults(),p=spatialExample(a).boreholes;p[0].x=15;p[0].y=-20;p[1].x=-25;p[1].y=10;const x=boreholeLogLayout(p,'x',a),y=boreholeLogLayout(p,'y',a);return {x:x.columns.map(c=>[c.profile.id,c.anchor,c.depth]),y:y.columns.map(c=>[c.profile.id,c.anchor,c.depth]),max:x.depthMax}})()");
 assert.equal(result.x[0][0],'BH-02');assert.equal(result.y[0][0],'BH-01');assert.ok(result.x[0][1]<result.x[1][1]);assert.notEqual(result.x[0][2],result.x[1][2]);assert.ok(result.max>=Math.max(result.x[0][2],result.x[1][2]));
});
test('Coincident projections retain their true anchors while columns separate, including 30 boreholes',()=>{
 const g=call("(()=>{const a=defaults(),b=spatialLegacy(a,spatialMonitorDefaults()).boreholes[0];return boreholeLogLayout(Array.from({length:30},(_,i)=>({...b,id:'BH-'+i,x:0,y:i})), 'x',a)})()");
 assert.equal(g.columns.length,30);assert.ok(g.columns.every(c=>c.anchor===g.columns[0].anchor));assert.ok(g.columns.every((c,i)=>i===0||c.x-g.columns[i-1].x>=112-1e-8));assert.ok(g.columns[0].x>=g.first);assert.ok(g.columns.at(-1).x<=g.last);
});
test('Borehole log renderer draws every profile and groundwater, and updates after adding a borehole',()=>{
 call("m=defaults();spatial=spatialExample(m);spatialActivate('SP-01');renderBoreholeLogs()");
 let html=call("$('bhlogs').innerHTML");assert.equal((html.match(/class="bh-log sp-marker"/g)||[]).length,2);assert.match(html,/BH-01/);assert.match(html,/BH-02/);assert.match(html,/class="bh-gwl"/);
 call("spatialAddBorehole();$('bhaxis').value='y';renderBoreholeLogs()");
 html=call("$('bhlogs').innerHTML");assert.equal((html.match(/class="bh-log sp-marker"/g)||[]).length,3);assert.match(html,/Projected y coordinate/);assert.match(html,/BH-03/);assert.equal(call("$('bhprofile').value"),'BH-03');
});


test('IDW midpoint preserves correlated layer boundaries and averages numerical parameters',()=>{
 const v=call("(()=>{const a=defaults(),s=spatialExample(a);s.method='idw';const o={...s.observations[0],x:0,y:0},p=spatialResolve(a,s,o);return {p,b:s.boreholes}})()");
 assert.equal(v.p.status,'Interpolated');near(v.p.weights[0].w,.5,1e-12);near(v.p.weights[1].w,.5,1e-12);
 for(let i=0;i<v.p.profile.layers.length;i++){near(v.p.profile.layers[i].h,(v.b[0].layers[i].h+v.b[1].layers[i].h)/2,1e-10);near(v.p.profile.layers[i].cc,(v.b[0].layers[i].cc+v.b[1].layers[i].cc)/2,1e-10)}
});
test('IDW exact measured borehole reproduces analytical results, midpoint recalculates PVD penetration and settlement',()=>{
 const v=call("(()=>{const a=defaults(),s=spatialExample(a);s.method='idw';const b=s.boreholes[0],exact={...s.observations[0],x:b.x,y:b.y},mid={...exact,x:0};const direct=analyze(spatialModel(a,b,exact)),same=analyze(spatialPointModel(a,s,exact)),local=spatialPointModel(a,s,mid),model=analyze(local),assigned=analyze(spatialModel(a,b,mid));return {direct,same,model,assigned,c:spatialCoverage(local,model)}})()");
 near(v.same.ultimate,v.direct.ultimate,1e-10);near(v.same.end,v.direct.end,1e-10);
 assert.notEqual(v.model.ultimate,v.assigned.ultimate);assert.notEqual(v.model.end,v.assigned.end);
 assert.ok(v.model.rows.some(r=>r.treated)&&v.model.rows.some(r=>!r.treated));near(v.c.total,v.c.treated+v.c.untreated,1e-12);
});
test('Exterior estimates require opt-in and are bounded; two boreholes only support their line inside hull',()=>{
 const v=call("(()=>{const a=defaults(),s=spatialExample(a);s.method='idw';const o={...s.observations[0],x:0,y:1},blocked=spatialResolve(a,s,o);s.allowExtrapolation=true;const outside=spatialResolve(a,s,o);return {blocked,outside,b:s.boreholes}})()");
 assert.equal(v.blocked.status,'Unavailable');assert.equal(v.outside.status,'Exterior IDW estimate');
 for(let i=0;i<v.outside.profile.layers.length;i++){const z=v.outside.profile.layers[i].h,values=v.b.map(b=>b.layers[i].h);assert.ok(z>=Math.min(...values)-1e-10&&z<=Math.max(...values)+1e-10)}
});
test('Convex hull classifies non-collinear interior, boundary and exterior',()=>{
 const v=call("(()=>{const h=spatialHull([{x:0,y:0},{x:10,y:0},{x:0,y:10},{x:2,y:2}]);return [spatialInsideHull(h,2,2),spatialInsideHull(h,5,5),spatialInsideHull(h,8,8)]})()");
 assert.deepEqual(Array.from(v),[true,true,false]);
});
test('Incompatible or duplicate source profiles block interpolation without silent fallback',()=>{
 const v=call("(()=>{const a=defaults(),s=spatialExample(a);s.method='idw';const o={...s.observations[0],x:0,y:0};s.boreholes[1].layers[0].name='Different';let mismatch=spatialResolve(a,s,o);s.boreholes[1].x=s.boreholes[0].x;s.boreholes[1].y=s.boreholes[0].y;return [mismatch,spatialResolve(a,s,o)]})()");
 assert.equal(v[0].profile,null);assert.match(v[0].reason,/correlation mismatch/);assert.equal(v[1].profile,null);assert.match(v[1].reason,/Duplicate/);
});
test('Spatial settings round-trip; comparison and active analytical inputs use same resolved profile',()=>{
 const v=call("(()=>{m=defaults();spatial=spatialExample(m);spatial.method='idw';spatial.allowExtrapolation=true;spatialActivate('SP-01');const q=spatialValidate(JSON.parse(JSON.stringify(spatial)),m);return {method:q.method,exterior:q.allowExtrapolation,active:analyze(m).ultimate,comparison:spatialResults(m,q)[0],section:$('interpsection').innerHTML}})()");
 assert.equal(v.method,'idw');assert.equal(v.exterior,true);near(v.active,v.comparison.ultimate,1e-10);assert.equal(v.comparison.profileSource,'Interpolated');assert.match(v.section,/interp-layer/);assert.match(v.section,/interp-exterior/);assert.match(v.section,/interp-pvd/);
});


test('Spatial A-A uses the actual loading cut and offset embankment height',()=>{
 const v=call("(()=>{const a={...defaults(),shape:'embankment',length:100,width:50,height:2.5,slope:2};return [spatialCutGeometry(a,{x:0,y:23},'x'),spatialCutGeometry({...a,shape:'circle',radius:10},{x:0,y:6},'x'),spatialCutGeometry({...a,shape:'strip'},{x:0,y:30},'x')]})()");
 near(v[0].h,1,1e-12);near(v[0].half,50,1e-12);near(v[0].crest,48,1e-12);near(v[1].half,8,1e-12);assert.equal(v[2].intersects,false);
});
test('Spatial A-A renders interpreted layers, varying groundwater, nominal drains and matching plan cut',()=>{
 call("m=defaults();spatial=spatialExample(m);spatial.method='idw';spatial.allowExtrapolation=true;spatial.boreholes[1].gwl=5;spatialActivate('SP-01');$('bhaxis').value='x';diagrams(m,analyze(m))");
 let svg=call("$('section').innerHTML");for(const cls of ['section-spatial-layer','section-exterior','section-gwl','section-pvd','section-borehole','section-observation'])assert.match(svg,new RegExp(cls));
 assert.match(svg,/BH-01/);assert.match(svg,/BH-02/);assert.match(svg,/along X/);assert.match(call("$('plan').innerHTML"),/class="spatial-section-cut"/);
 call("$('bhaxis').value='y';diagrams(m,analyze(m))");assert.match(call("$('section').innerHTML"),/along Y/);assert.match(call("$('plan').innerHTML"),/class="section-cut"/);
});
test('Spatial A-A hides unsupported layer fill and marks unknown drain penetration',()=>{
 call("m=defaults();spatial=spatialExample(m);spatial.method='idw';spatial.allowExtrapolation=false;spatialActivate('SP-01');$('bhaxis').value='x';diagrams(m,analyze(m))");
 let svg=call("$('section').innerHTML");assert.match(svg,/section-spatial-layer/);assert.doesNotMatch(svg,/class="section-exterior"/);assert.match(svg,/class="section-pvd-unknown"/);
 call("$('bhaxis').value='y';diagrams(m,analyze(m))");assert.doesNotMatch(call("$('section').innerHTML"),/class="section-spatial-layer"/);
 call("m.enabled='no';diagrams(m,analyze(m))");assert.doesNotMatch(call("$('section').innerHTML"),/class="section-pvd(-unknown)?"/);
});

 
// Bontang case study: graph-digitized data from Nawir et al. (2012), Figs. 10–11.
// These are deterministic replay checks, NOT acceptance against raw field data.
function bontangPoints(id){const csv=fs.readFileSync('examples/validation/bontang-2012-'+id+'.csv','utf8');const p=call('parseMonitoring('+JSON.stringify(csv)+')');assert.equal(p.errors.length,0);return p.points}
test('Bontang SP-8: final-stage replay, both observational fits',()=>{
 const p=bontangPoints('sp-8'),a=call('fitAsaoka('+JSON.stringify(p)+',45,68,1)'),h=call('fitHyperbolic('+JSON.stringify(p)+',45,68,45,460)');
 assert.equal(a.valid,true);assert.equal(h.valid,true);near(a.ult,652.5671770060798,1e-6);near(h.ult,705.4093271130648,1e-6);near(a.b,.9136924057448655,1e-9);
 assert.equal(a.samples.length,24);assert.equal(h.pairs.length,22);
});
test('Bontang SP-18: final-stage replay and sensitivity to the baseline',()=>{
 const p=bontangPoints('sp-18'),j=JSON.stringify(p),a=call('fitAsaoka('+j+',53,67,1)'),h=call('fitHyperbolic('+j+',53,67,53,151.1)');
 assert.equal(a.valid,true);assert.equal(h.valid,true);near(a.ult,202.55572523040817,1e-6);near(h.ult,219.22212229668676,1e-6);
 const prior=call('fitAsaoka('+j+',52,67,1)'),late=call('fitAsaoka('+j+',57,67,1)');
 assert.equal(prior.valid,false);assert.ok(prior.ult<p.at(-1)[1]);assert.equal(late.valid,false);assert.ok(late.b>1);
});
