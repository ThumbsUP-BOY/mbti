/* Node.js만으로 수행하는 문항, 채점, 기록 검증입니다. node tests/verify.js */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const storage=new Map();
const context=vm.createContext({console,crypto,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}});
context.window=context;
for(const name of ['questions.js','characters.js','storage.js','supabase.js'])vm.runInContext(fs.readFileSync(path.join(root,'js',name),'utf8'),context,{filename:name});
const run=code=>vm.runInContext(code,context);
assert.equal(run('FOLK_QUESTIONS.length'),24);
assert.equal(run('Object.keys(FOLK_CHARACTERS).length'),16);
assert.equal(run('new Set(Object.values(FOLK_CHARACTERS).map(c=>c.name)).size'),16);
// 작품마다 인물 2명, 총 16개의 중복 없는 확정 매핑 및 근거를 검증합니다.
assert.equal(run('FOLK_STORIES.length'),8);
assert.equal(run('FOLK_STORIES.every(s=>s.members.length===2&&s.members.every(t=>FOLK_CHARACTERS[t].pair===s.id))'),true);
assert.equal(run('new Set(FOLK_STORIES.flatMap(s=>s.members)).size'),16);
assert.equal(run('FOLK_STORIES.map(s=>s.members.join("/")).join(",")'),'ESFJ/ESTJ,ISFJ/ESTP,INFJ/INTJ,ENTJ/ISTP,ENTP/ISTJ,ENFJ/ESFP,ISFP/INFP,INTP/ENFP');
assert.equal(run('Object.values(FOLK_CHARACTERS).every(c=>c.evidence&&c.interpretation&&c.jobs.length===3&&c.courses.length===3)'),true);
assert.equal(run('FOLK_AXES.every(a=>FOLK_QUESTIONS.filter(q=>q.axis===a.key&&q.direction===1).length===3&&FOLK_QUESTIONS.filter(q=>q.axis===a.key&&q.direction===-1).length===3)'),true);
assert.equal(run(`Object.keys(FOLK_CHARACTERS).every(t=>{const a=FOLK_QUESTIONS.map(q=>{const axis=FOLK_AXES.findIndex(x=>x.key===q.axis);const left=t[axis]===FOLK_AXES[axis].left;return left===(q.direction===1)?5:1;});return scoreFolk(a).type===t;})`),true);
assert.equal(run('scoreFolk(Array(24).fill(3)).ties.length'),4);
assert.equal(run('scoreFolk(FOLK_QUESTIONS.map(q=>q.direction===1?5:1)).scores.EI.left'),100);
assert.equal(run('scoreFolk(FOLK_QUESTIONS.map(q=>q.direction===1?1:5)).scores.EI.left'),0);
assert.throws(()=>run('scoreFolk([1,2])'));
assert.throws(()=>run('scoreFolk(Array(24).fill(0))'));
assert.throws(()=>run('FolkStore.setCode("a")'));
assert.equal(run('FolkStore.setCode("qa-test")'),'qa-test');
run('FolkStore.add(FOLK_QUESTIONS.map(q=>q.direction===1?5:1)); FolkStore.add(FOLK_QUESTIONS.map(q=>q.direction===1?1:5))');
assert.equal(run('FolkStore.records().length'),2);
assert.equal(run('FolkStore.latest().type'),'INFP');
assert.equal(run('FolkStore.records().map(r=>r.scores.EI.left).sort((a,b)=>a-b).join(",")'),'0,100');
run('FolkStore.setCode("OTHER")');assert.equal(run('FolkStore.records().length'),0);
run('FolkStore.setCode("qa-test")');assert.equal(run('FolkStore.records().length'),2);
run('const existing=FolkStore.records()[0]; FolkStore.select(existing.id)');assert.equal(run('FolkStore.latest().id===existing.id'),true);
run('FolkStore.remove(existing.id)');assert.equal(run('FolkStore.records().length'),1);assert.equal(run('FolkStore.deleted("qa-test").length'),1);
assert.equal(run('FolkStore.merge([existing])'),0);
run('FolkStore.removeAll()');assert.equal(run('FolkStore.records().length'),0);
// 한글 닉네임과 영문 소문자를 보존하며 다른 닉네임의 기록은 분리합니다.
assert.equal(run('FolkStore.setCode(" 달토끼 ")'),'달토끼');
run('FolkStore.add(FOLK_QUESTIONS.map(q=>q.direction===1?5:1))');
assert.equal(run('FolkStore.records().length'),1);
assert.equal(run('FolkStore.setCode("새벽 별")'),'새벽 별');
assert.equal(run('FolkStore.records().length'),0);
assert.equal(run('FolkStore.setCode("달토끼")'),'달토끼');
assert.equal(run('FolkStore.records().length'),1);
assert.throws(()=>run('FolkStore.setCode("___")'));
assert.throws(()=>run('FolkStore.setCode("<악성태그>")'));
assert.equal(run('FOLK_SUPABASE.enabled'),false);
// 각 HTML의 JS/CSS 상대 경로를 검증합니다.
for(const file of ['index.html',...fs.readdirSync(path.join(root,'sub')).map(f=>'sub/'+f)]){
 const html=fs.readFileSync(path.join(root,file),'utf8');
 for(const match of html.matchAll(/(?:src|href)="(\.\.?\/[^\"]+)"/g))assert(fs.existsSync(path.resolve(root,path.dirname(file),match[1].split("?")[0])),`${file}: ${match[1]}`);
}
// 오누이 매핑과 16개 개별 인물, 8개 작품 이미지가 모두 실제 PNG인지 검사합니다.
assert.equal(run('FOLK_CHARACTERS.INTP.name'), '오빠');
assert.equal(run('FOLK_CHARACTERS.ENFP.name'), '여동생');
assert.equal(run('FOLK_CHARACTERS.INTP.pair'), 'siblings');
assert.equal(run('FOLK_STORIES.find(s=>s.id==="siblings").url'),'https://encykorea.aks.ac.kr/Article/E0062663');
for(const [dir, names] of [['characters',run('Object.keys(FOLK_CHARACTERS).map(t=>t.toLowerCase())')],['stories',run('FOLK_STORIES.map(s=>s.id)')]]){
 assert.equal(fs.readdirSync(path.join(root,'img',dir)).length,names.length);
 for(const name of names){const b=fs.readFileSync(path.join(root,'img',dir,name+'.png'));assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');}
}
for(const file of ['index.html',...fs.readdirSync(path.join(root,'sub')).map(f=>'sub/'+f)]){
 const html=fs.readFileSync(path.join(root,file),'utf8');
 assert(html.includes('property="og:image"'),file);
 assert(html.includes('rel="canonical"'),file);
 assert(html.includes('name="description"'),file);
 assert(html.includes('class="seo-fallback"'),file);
}
assert(fs.existsSync(path.join(root,'img','og-image.jpg')));
assert(fs.existsSync(path.join(root,'img','hanji-background.jpg')));
assert(fs.existsSync(path.join(root,'sitemap.xml')));
console.log('PASS: 24 balanced questions, all 16 types, ties, scoring bounds, nickname isolation, record persistence, selection/deletion, cloud disabled, relative links.');
