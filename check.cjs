// Unit checks for the shipped JavaScript. Node 18+ is enough for the dataset tests.
// Installing @napi-rs/canvas also tests the input conversion and drawing handlers.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const script = fs.readFileSync(path.join(__dirname, 'InkLab.html'),'utf8').split('<script>')[1].split('</script>')[0];
const checks = `
  assert.equal(training.length,1437);
  assert.equal(tests.length,360);
  for (const row of [...training, ...tests]) {
    assert.equal(row.pixels.length,64);
    assert.ok(row.pixels.every(v=>v>=0 && v<=16));
  }
  for (const n of [1,3,5,7,9]){
    const count=tests.filter(row => classify(row.pixels,n).winner === row.label).length;
    console.log('k =',n,':',count,'of 360 correct');
    assert.equal(count,model.correct[n]);
  }
  assert.equal(tests[36].label,6);
  assert.equal(classify(tests[36].pixels,3).winner,6);
  assert.equal(classify(tests[36].pixels,5).winner,8);
`;
const simpleTests = script.slice(0, script.indexOf('const pad =')) + checks;
vm.runInNewContext(simpleTests, {console, assert});
let canvas;
try {canvas=require('@napi-rs/canvas')} catch {console.log('Optional canvas tests skipped.');process.exit(0)}
const elements=new Map();
function element(tag) {
  const item = tag==='canvas' ? canvas.createCanvas(160,160) : {};
  return Object.assign(item,{
    children:[],addEventListener(type,fn){this[type]=fn},setPointerCapture(){},
    setAttribute(key,v){this[key]=v},focus(){},parentElement:{},style:{setProperty(){}},classList:{toggle(){}},
    getBoundingClientRect(){return {left:0,top:0,width:440,height:300}},
    append(...items){this.children.push(...items)}, replaceChildren(){this.children=[]},
    clientWidth:440, clientHeight:300
  });
}
const document={
  getElementById(id){
    if(!elements.has(id))elements.set(id,element(['input','pixel'].includes(id)?'canvas':'div'));
    return elements.get(id);
  },
  createElement:element
};
const drawingTests = `
  console.log("Opening illustration:", $('digit').textContent, $('votes').textContent);
  assert.equal($('digit').textContent,2);
  $('experiment').onclick();
  assert.equal($('digit').textContent,6);
  $('choose').children[2].onclick();
  assert.equal($('digit').textContent,8);
  assert.equal($('matches').children.length,5);
  $('random').onclick();
  assert.ok(sample>=0 && sample<360 && sample!==36);
  $('clear').onclick();
  assert.equal($('digit').textContent,'–');
  for (const y of [40,80,120,190,240]) {
    pad[y===40?'pointerdown':'pointermove']({button:0,pointerId:1,clientX:220,clientY:y});
  }
  pad.pointerup({pointerId:1});
  console.log('Vertical stroke:', $('digit').textContent);
  assert.equal($('digit').textContent,1);
  $('undo').onclick();
  assert.equal($('digit').textContent,'–');
  assert.equal(toGrid([]),null);
  console.log('Demo, switching k, sample loading, drawing, clear and undo checks passed.');
`;
vm.runInNewContext(script+drawingTests,{document,window:{devicePixelRatio:1},innerWidth:1280,
  ResizeObserver:class{observe(){}},requestAnimationFrame(fn){fn();},assert,console});
