/* LocalStorage 저장소: 앱 전용 키만 사용합니다. 저장소 접근 실패 시 현재 탭 메모리로 대체합니다. */
(function(){
  const KEY='folk-career-v1', memory={};
  let persistent=true;
  try { localStorage.setItem(KEY+'-check','1');localStorage.removeItem(KEY+'-check'); } catch(e){persistent=false;}
  const read=()=>{try{return JSON.parse(persistent?localStorage.getItem(KEY):memory[KEY])||{active:'',records:[],deleted:[],selected:''};}catch(e){return {active:'',records:[],deleted:[],selected:''};}};
  const write=data=>{const str=JSON.stringify(data); if(persistent){try{localStorage.setItem(KEY,str);return;}catch(e){persistent=false;}} memory[KEY]=str;};
  // 기존 저장 필드 code는 닉네임 식별자로 유지하여 이전 기록과 호환합니다.
  const validCode=code=>typeof code==='string' && /^[가-힣ㄱ-ㅎㅏ-ㅣA-Za-z0-9_ -]{2,20}$/.test(code) && /[가-힣ㄱ-ㅎㅏ-ㅣA-Za-z0-9]/.test(code) && code===code.trim();
  const normalizeCode=code=>String(code||'').normalize('NFC').trim();
  function uuid(){ if(globalThis.crypto?.randomUUID)return crypto.randomUUID(); return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const n=Math.floor(Math.random()*16);return(c==='x'?n:(n&3)|8).toString(16);}); }
  const validateRecord=r=>r&&/^[0-9a-f-]{36}$/i.test(r.id)&&validCode(r.code)&&FOLK_CHARACTERS[r.type]&&Array.isArray(r.answers)&&r.answers.length===24&&r.answers.every(v=>Number.isInteger(v)&&v>=1&&v<=5)&&!Number.isNaN(Date.parse(r.createdAt))&&typeof r.version==='string'&&FOLK_AXES.every(a=>r.scores?.[a.key]&&Number.isFinite(r.scores[a.key].left)&&r.scores[a.key].left>=0&&r.scores[a.key].left<=100);
  window.FolkStore={
    get persistent(){return persistent;}, validCode, normalizeCode, validateRecord,
    active:()=>read().active||'',
    codes:()=>[...new Set(read().records.filter(validateRecord).map(r=>r.code))].sort(),
    setCode(code){code=normalizeCode(code);if(!validCode(code))throw new Error('닉네임은 한글·영문·숫자·공백·-·_ 조합 2~20자로 입력해 주세요.');const d=read();if(d.active!==code)d.selected='';d.active=code;write(d);return code;},
    records(code=read().active){return read().records.filter(r=>validateRecord(r)&&r.code===code).sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt));},
    get selected(){return read().selected;},
    select(id){const d=read();d.selected=id;write(d);},
    latest(){const d=read(),records=this.records();return records.find(r=>r.id===d.selected)||records[0]||null;},
    add(answers){const d=read();if(!validCode(d.active))throw new Error('닉네임을 먼저 설정하세요.');const result=scoreFolk(answers);const record={id:uuid(),code:d.active,createdAt:new Date().toISOString(),version:FOLK_VERSION,answers:[...answers],...result};d.records.push(record);d.selected=record.id;write(d);return record;},
    remove(id){const d=read(),r=d.records.find(x=>x.id===id&&x.code===d.active);if(!r)return;d.records=d.records.filter(x=>x.id!==id);d.deleted.push({id,code:r.code});if(d.selected===id)d.selected='';write(d);},
    removeAll(){const d=read();for(const r of d.records.filter(x=>x.code===d.active))d.deleted.push({id:r.id,code:r.code});d.records=d.records.filter(x=>x.code!==d.active);d.selected='';write(d);},
    deleted(code){return read().deleted.filter(x=>x.code===code);},
    confirmDeleted(ids){const d=read();d.deleted=d.deleted.filter(x=>!ids.includes(x.id));write(d);},
    merge(rows){const d=read(),blocked=new Set(d.deleted.map(x=>x.id));let n=0;for(const r of rows){if(validateRecord(r)&&r.code===d.active&&!blocked.has(r.id)&&!d.records.some(x=>x.id===r.id)){d.records.push(r);n++;}}write(d);return n;}
  };
})();
