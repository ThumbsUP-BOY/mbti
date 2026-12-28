/* 내일 Supabase를 연결할 때 아래 3개 설정만 수정하세요.
   공개 클라이언트용 publishable 또는 anon key만 사용합니다. service_role/secret key 금지! */
window.FOLK_SUPABASE = { enabled:false, url:'https://YOUR_PROJECT.supabase.co', key:'YOUR_PUBLISHABLE_OR_ANON_KEY' };
(function(){
  let clientPromise;
  async function client(){
    const config=FOLK_SUPABASE;
    if(!config.enabled||config.url.includes('YOUR_PROJECT')||config.key.startsWith('YOUR_'))throw new Error('Supabase 연결 설정이 아직 완료되지 않았습니다.');
    if(!clientPromise)clientPromise=(async()=>{
      // CDN은 클라우드 연동을 실제로 실행할 때만 로드합니다. 일반 검사는 오프라인에서도 동작합니다.
      if(!globalThis.supabase){await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';s.onload=resolve;s.onerror=()=>reject(new Error('Supabase SDK를 불러오지 못했습니다.'));document.head.appendChild(s);});}
      const db=supabase.createClient(config.url,config.key);
      let {data,error}=await db.auth.getSession();if(error)throw error;
      if(!data.session){const res=await db.auth.signInAnonymously();if(res.error)throw res.error;}
      return db;
    })().catch(e=>{clientPromise=null;throw e;});
    return clientPromise;
  }
  // 명시적으로 버튼을 눌렀을 때에만 현재 참여 코드의 데이터가 전송됩니다.
  window.FolkCloud={async sync(){
    const code=FolkStore.active();if(!FolkStore.validCode(code))throw new Error('참여 코드를 선택하세요.');
    const db=await client();const deleted=FolkStore.deleted(code).map(x=>x.id);
    if(deleted.length){const {error}=await db.from('folk_test_results').delete().eq('participant_code',code).in('id',deleted);if(error)throw error;}
    const records=FolkStore.records(code);
    if(records.length){const payload=records.map(r=>({id:r.id,participant_code:r.code,created_at:r.createdAt,test_version:r.version,personality_type:r.type,answers:r.answers,scores:r.scores,ties:r.ties||[]}));const {error}=await db.from('folk_test_results').upsert(payload,{onConflict:'id'});if(error)throw error;}
    const {data,error}=await db.from('folk_test_results').select('id,participant_code,created_at,test_version,personality_type,answers,scores,ties').eq('participant_code',code).order('created_at',{ascending:false});if(error)throw error;
    const received=data.map(r=>({id:r.id,code:r.participant_code,createdAt:r.created_at,version:r.test_version,type:r.personality_type,answers:r.answers,scores:r.scores,ties:r.ties}));
    if(FolkStore.active()!==code)throw new Error('동기화 도중 참여 코드가 변경되었습니다. 다시 시도해 주세요.');
    const added=FolkStore.merge(received);FolkStore.confirmDeleted(deleted);return {sent:records.length,added};
  }};
})();
