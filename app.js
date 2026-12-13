import {pages as P} from './data.js';
let idx=0,timer,start=0;const $=s=>document.querySelector(s);
const diagrams={1:['Tkinter','React','FastAPI','MariaDB + SQLite'],3:['API','Reader','Processor','Writer','Kafka','Message'],5:['상담 종료','Kafka','Spring Worker','Outbox','FastAPI','FAQ / ES'],7:['분류','설정 추출','설정 검색','원문 검색','판정'],8:['현재 임시 저장','충돌 검증','영구 반영 또는 보류']};
function go(i){clearInterval(timer);start=0;idx=Math.max(0,Math.min(9,i));location.hash='p'+(idx+1);render();window.scrollTo(0,0)}
function render(){const p=P[idx];$('nav').innerHTML=P.map((_,i)=>'<button data-page="'+i+'" aria-current="'+(i===idx)+'" title="'+P[i][1]+'">'+String(i+1).padStart(2,'0')+'</button>').join('');$('nav').querySelectorAll('button').forEach(b=>b.onclick=()=>go(+b.dataset.page));$('#sheet').innerHTML='<div class="eyebrow">'+p[0]+' · '+String(idx+1).padStart(2,'0')+' / 10</div><h1>'+p[1]+'</h1><p class="meta">'+p[2]+'</p><p class="lead">'+p[3]+'</p>'+(p[5]?'<div class="stats">'+p[5].map(v=>'<div class="stat">'+v+'</div>').join('')+'</div>':'')+(diagrams[idx]?'<div class="diagram">'+diagrams[idx].map(v=>'<span class="node">'+v+'</span>').join('<span class="arrow">→</span>')+'</div>':'')+'<div class="grid">'+p[4].map(c=>'<section class="card"><h2>'+c[0]+'</h2><p>'+c[1]+'</p><p>'+c[2]+'</p></section>').join('')+'</div><div id="sim"></div>';$('#count').textContent=(idx+1)+' / 10';$('#prev').disabled=idx===0;$('#next').disabled=idx===9;demo()}
function box(title,body){$('#sim').innerHTML='<section class="demo"><div class="eyebrow">INTERACTIVE LAB · 설명용 모형</div><h2>'+title+'</h2><small>실제 운영 시스템이나 성능 측정 결과가 아닌 브라우저 기반 예시입니다.</small>'+body+'</section>'}
function out(t){$('#result').textContent=t}
function buttons(labels,fn){$('#sim').querySelectorAll('button[data-n]').forEach(b=>b.onclick=()=>fn(+b.dataset.n))}
const controls=labels=>'<div class="controls">'+labels.map((l,i)=>'<button data-n="'+i+'">'+l+'</button>').join('')+'</div><output id="result" aria-live="polite">시나리오를 선택하세요.</output>';
let runVersion=0;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function lab(name,title,description,inputs,steps,extra=''){
  box(title,'<div class="lab-window"><div class="lab-head"><span class="lab-dots"><i></i><i></i><i></i></span><code>'+name+'</code><span class="lab-state" id="lab-state">IDLE</span></div><div class="lab-main"><p class="lab-description">'+description+'</p>'+inputs+'<ol class="lab-pipeline" id="lab-pipeline">'+steps.map(([name,desc])=>'<li><span class="step-icon">○</span><div><code>'+name+'</code><small>'+desc+'</small></div><span class="step-value">대기</span></li>').join('')+'</ol>'+extra+'<div class="lab-console"><span>EXECUTION OUTPUT</span><output id="result" aria-live="polite">실행 버튼을 눌러보세요.</output></div><div class="controls"><button class="run-btn" id="run">▶ 실행</button><button id="reset">초기화</button></div></div></div>');
  $('#reset').onclick=()=>{runVersion++;demo()};
}
async function execute(items,summary,onComplete){
  const token=++runVersion,root=$('#lab-pipeline'),button=$('#run'),state=$('#lab-state');button.disabled=true;state.textContent='RUNNING';out('');
  const rows=[...root.children];rows.forEach(row=>{row.className='';row.querySelector('.step-icon').textContent='○';row.querySelector('.step-value').textContent='대기'});
  for(let i=0;i<rows.length;i++){
    if(token!==runVersion||!root.isConnected)return;
    const row=rows[i],item=items[i]||['skip','실행 생략'];
    if(item[0]!=='skip'){row.className='active';row.querySelector('.step-icon').textContent='◉';row.querySelector('.step-value').textContent='처리 중';await wait(850)}
    if(token!==runVersion||!root.isConnected)return;
    row.className=item[0];row.querySelector('.step-icon').textContent=({ok:'✓',fail:'×',skip:'–',warn:'!'})[item[0]]||'✓';row.querySelector('.step-value').textContent=item[1];
    out(items.slice(0,i+1).map((v,j)=>v&&v[0]!=='skip'?'> '+rows[j].querySelector('code').textContent+': '+v[1]:'').filter(Boolean).join('\n'));
  }
  if(token!==runVersion||!root.isConnected)return;
  out($('#result').textContent+'\n\n'+summary);state.textContent=items.some(x=>x[0]==='fail')?'HANDLED':items.some(x=>x[0]==='warn')?'CHECK':'DONE';button.disabled=false;if(onComplete)onComplete();
}
const ok=x=>['ok',x],fail=x=>['fail',x],skip=['skip','생략'],warn=x=>['warn',x];
const select=(id,label,options)=>'<label class="lab-label">'+label+'<select id="'+id+'">'+options.map(([value,label])=>'<option value="'+value+'">'+label+'</option>').join('')+'</select></label>';
function demo(){
 runVersion++;
 if(idx===1||idx===2){
 lab('audit.save_change()','변경 이력은 언제 저장해야 할까?','가상의 보안 설정값을 수정하고 원본 DB와 이력 DB가 각각 어떻게 변경되는지 확인하세요.',
 '<div class="lab-inputs">'+select('setting','설정 변경',[['on','비활성 → 활성'],['off','활성 → 비활성']])+select('fault','실패 조건',[['none','정상'],['audit','이력 DB 저장 실패'],['main','원본 DB 커밋 실패'],['unknown','원본 커밋 응답 유실']])+'</div>',
 [['begin','원본 DB 트랜잭션'],['audit','변경 이력 저장'],['commit','원본 DB 커밋'],['recover','보상 처리 또는 상태 확인']],
 '<div class="lab-note">MariaDB와 SQLite는 독립된 DB입니다. 이 모형은 정상·실패 분기를 설명하며 분산 트랜잭션의 원자성을 보장하지 않습니다.</div>');
 $('#run').onclick=()=>{const f=$('#fault').value,v=$('#setting').value==='on'?'비활성 → 활성':'활성 → 비활성';const cases={none:[[ok(v+' (미커밋)'),ok('before/after 기록'),ok('COMMIT'),skip],'원본과 이력 모두 저장됨'],audit:[[ok(v+' (미커밋)'),fail('INSERT 실패'),skip,ok('원본 ROLLBACK')],'원본 변경 없음 · 이력 없음'],main:[[ok(v+' (미커밋)'),ok('이력 COMMIT'),fail('커밋 실패 확정'),ok('이력 보상 DELETE')],'변경 실패 · 잘못된 이력 제거'],unknown:[[ok(v+' (미커밋)'),ok('이력 COMMIT'),warn('결과 불명'),warn('원본 상태 재확인 필요')],'자동 삭제 금지: 정합성 점검 필요 (개선 시나리오)']};execute(...cases[f])};
 }
 if(idx===3){
 lab('billing.process_user()','정산 오류의 영향 범위에 따른 분기','사용자 1명의 가상 청구 내역을 처리합니다. 개별 오류와 공통 오류를 비교하세요.',
 '<div class="lab-inputs"><label class="lab-label">기본 청구액 (원)<input id="amount" type="number" min="0" max="1000000" value="50000"></label>'+select('fault','오류 유형',[['none','정상'],['data','개별 데이터 오류'],['lock','일시적 잠금 오류'],['cache','공통 정책 캐시 실패']])+'</div>',
 [['beforeJob','정책 캐시 준비'],['read','사용자 및 청구 조회'],['process','금액 계산 및 검증'],['write','결과 저장'],['next','다음 사용자 / 작업 중단']]);
 $('#run').onclick=()=>{const raw=+$('#amount').value;if(!Number.isFinite(raw)||raw<0||raw>1000000){out('0~1,000,000원 사이 값을 입력하세요.');return}const f=$('#fault').value,net=Math.floor(raw*.9/10)*10;const base=[ok('정책 로딩'),ok(raw.toLocaleString()+'원'),ok('예시 10% 할인 → '+net.toLocaleString()+'원')];const cases={none:[[...base,ok('저장 성공'),ok('다음 사용자')],'SUCCESS'],data:[[...base.slice(0,2),fail('잘못된 사용자 데이터'),skip,ok('Skip 후 계속')],'개별 오류 기록 · 다른 사용자는 처리'],lock:[[...base,warn('잠금 → Retry → 성공'),ok('다음 사용자')],'일시적 오류 재시도 예시'],cache:[[fail('공통 정책 로딩 실패'),skip,skip,skip,fail('Job 중단')],'FAIL · 전체 정산 결과 보호']};execute(...cases[f])};
 }
 if(idx===4){
 lab('billing.index_scan()','복합 인덱스 순서에 따른 탐색 범위','20명 × 12개월의 가상 데이터를 정렬합니다. 범위 탐색 모형이며 실제 MySQL 실행 계획과는 다를 수 있습니다.',
 '<div class="lab-inputs">'+select('order','복합 인덱스',[['date','(month, user_id)'],['user','(user_id, month)']])+'<label class="lab-label">조회할 사용자 수 <input id="users" type="range" min="1" max="20" value="3"><span id="users-val">3명</span></label></div>',
 [['predicate','조회 조건 구성'],['range','정렬된 키 범위 탐색'],['filter','조건에 맞는 행 추출']],
 '<div class="cells" id="cells"></div><p class="lab-note">파랑: 조회 대상 · 연한 파랑: 범위 내 다른 행 · 회색: 범위 밖</p>');
 const paint=()=>{const u=+$('#users').value,byUser=$('#order').value==='user';$('#users-val').textContent=u+'명';$('#cells').innerHTML=Array.from({length:240},(_,i)=>{const hit=byUser?Math.floor(i/12)<u:i%20<u;return '<span style="background:'+(hit?'#2b6cb0':byUser?'#e2e8f0':'#b9cce3')+'"></span>'}).join('')};$('#users').oninput=paint;$('#order').onchange=paint;paint();
 $('#run').onclick=()=>{const n=+$('#users').value*12,scan=$('#order').value==='user'?n:240;paint();execute([ok('사용자 '+$('#users').value+'명 · 12개월'),ok(scan+'행 범위'),ok(n+'행 반환')],'모형 탐색 범위 '+scan+' / 240 · 실제 DB 벤치마크 아님')};
 }
 if(idx===5||idx===6){
 lab('faq.match()','의미 유사도가 높아도 LLM을 호출할까?','정규화된 키워드 점수와 변환된 벡터 유사도를 직접 조절해 단순 가중합과 개선 점수를 비교하세요.',
 '<div class="sliders"><label class="lab-label">변환 벡터 유사도 <span id="vval"></span><input id="v" type="range" min="0" max="1" step=".01" value=".95"></label><label class="lab-label">정규화 키워드 점수 <span id="kval"></span><input id="k" type="range" min="0" max="1" step=".01" value=".05"></label></div>'+select('mode','검색 모드',[['.7','FAQ 중복 판정 (7:3)'],['.6','Runtime 검색 (6:4)']]),
 [['normalize','검색 점수 준비'],['weighted','기존 가중합'],['script_score','높은 유사도 보정'],['route','후속 처리 분기']],
 '<div class="lab-metrics"><div><small>기존 가중합</small><strong id="base-score">–</strong><div class="bar"><i id="base-bar"></i></div></div><div><small>개선 점수</small><strong id="new-score">–</strong><div class="bar"><i id="new-bar"></i></div></div></div>');
 const calculate=()=>{const v=+$('#v').value,k=+$('#k').value,w=+$('#mode').value,b=v*w+k*(1-w),a=v>=.85?Math.max(.9,b):b;$('#vval').textContent=v.toFixed(2);$('#kval').textContent=k.toFixed(2);$('#base-score').textContent=b.toFixed(3);$('#new-score').textContent=a.toFixed(3);$('#base-bar').style.width=b*100+'%';$('#new-bar').style.width=a*100+'%';return {v,k,w,b,a}};
 ['v','k','mode'].forEach(x=>$('#'+x).oninput=calculate);calculate();
 $('#run').onclick=()=>{const {v,k,w,b,a}=calculate();const route=w===.6?'답변 생성 LLM 유지':a>=.9?'기존 FAQ 빈도 증가 · 판단 LLM 생략':a>=.6?'LLM 동일 질문 판단':'새 FAQ 생성';execute([ok('vector='+v.toFixed(2)+' / keyword='+k.toFixed(2)),ok(b.toFixed(3)),ok(a.toFixed(3)),ok(route)],route)};
 }
 if(idx===7||idx===8){
 lab('lore_keeper.run()','설정 충돌을 어떻게 판단하는가?','아래 예시 원고를 선택하고 실행하세요. 각 처리 단계는 약 0.85초 간격으로 표시됩니다. 가상의 규칙 기반 데모이며 실제 LLM 호출은 없습니다.',
 '<div class="lore-db"><div><small>RULE · 종족 · L-001 / 1화</small>엘프는 고기를 먹지 않는다.</div><div><small>EXCEPTION · 개인 · L-002 / 2화</small>리아는 고기를 먹을 수 있다.</div></div>'+select('scene','입력 청크 · 3화',[['1','엘프 카이가 고기를 먹었다.'],['0','리아가 고기를 먹었다.'],['2','햇살이 비쳤다.']])+'<label class="lab-check"><input id="fake" type="checkbox"> 검색에 없는 근거를 생성했다고 가정 (충돌 예시 전용)</label>',
 [['classify','청크 유형 분류'],['extract','구조화된 설정 추출'],['search','과거 및 현재 설정 검색'],['judge','규칙·예외 적용'],['verify','근거 출처 확인'],['persist','저장 또는 보류']],
 '<section id="conflict-report" class="conflict-report" hidden aria-live="polite"><div class="report-heading"><span>DETECTION REPORT</span><strong id="report-status"></strong></div><div class="report-pair"><div><small>현재 원고 · 3화</small><p id="report-input"></p></div><div><small>검색된 기존 설정</small><p id="report-evidence"></p></div></div><dl><dt>충돌 항목</dt><dd id="report-field"></dd><dt>판정 이유</dt><dd id="report-reason"></dd><dt>근거 검증</dt><dd id="report-verify"></dd><dt>저장 정책</dt><dd id="report-persist"></dd></dl></section>');
 const sync=()=>{$('#fake').disabled=$('#scene').value!=='1';if($('#fake').disabled)$('#fake').checked=false;$('#conflict-report').hidden=true};$('#scene').onchange=sync;$('#fake').onchange=()=>{$('#conflict-report').hidden=true};sync();
 $('#run').onclick=()=>{
 const s=+$('#scene').value,f=s===1&&$('#fake').checked;
 const scene=['리아가 고기를 먹었다.','엘프 카이가 고기를 먹었다.','햇살이 비쳤다.'][s];
 $('#conflict-report').hidden=true;$('#scene').disabled=true;$('#fake').disabled=true;
 const a=s===2?[ok('단순 묘사 → Early Exit'),skip,skip,skip,skip,skip]:s===0?[ok('사실/행동'),ok('FACT | 리아 | 고기 섭취'),ok('L-001 RULE + L-002 EXCEPTION'),ok('개인 예외 적용 → 충돌 없음'),skip,ok('현재 회차 임시 저장 후보')]:[ok('사실/행동'),ok('FACT | 카이 | 엘프 | 고기 섭취'),ok('L-001 RULE · 적용 가능한 예외 없음'),warn('종족 식습관 규칙과 행동 불일치'),f?fail('생성 근거: 엘프는 물만 마신다. → 검색 결과 없음'):ok('L-001 원문 일치'),warn('회차 영구 반영 보류')];
 const summary=s===2?'PASS · Early Exit':s===0?'충돌 없음 · 현재 회차 임시 저장 후보':f?'근거 검증 실패 · 판정 신뢰 불가':'충돌 감지 · 회차 영구 반영 보류';
 execute(a,summary,()=>{const report=$('#conflict-report');report.dataset.kind=s===1?(f?'invalid':'conflict'):'pass';$('#report-status').textContent=s===1?(f?'근거 검증 실패':'설정 충돌 감지'):'충돌 없음';$('#report-input').textContent=scene;$('#report-evidence').textContent=s===2?'검색 생략':s===0?'[L-001 / 1화] 엘프는 고기를 먹지 않는다. / [L-002 / 2화] 리아는 고기를 먹을 수 있다.':'[L-001 / 1화] 엘프는 고기를 먹지 않는다.';$('#report-field').textContent=s===2?'해당 없음':s===0?'종족 식습관 규칙의 개인 예외':'카이의 행동 ↔ 엘프 종족 식습관 규칙';$('#report-reason').textContent=s===2?'새로운 설정을 추출할 필요가 없는 단순 묘사입니다.':s===0?'리아는 종족 규칙의 적용 대상이지만 개인 예외가 존재하므로 고기 섭취가 허용됩니다.':'카이는 엘프이며 고기를 먹었습니다. 기존 규칙은 엘프의 고기 섭취를 금지하고 카이에게 적용되는 예외가 없어 충돌 후보입니다.';$('#report-verify').textContent=s===2||s===0?'충돌 근거 검증 대상 없음':f?'실패: 생성된 근거 “엘프는 물만 마신다.”는 검색 결과에 없습니다. 충돌을 확정할 수 없습니다.':'통과: 제시한 근거가 L-001 원문에 존재합니다. 문자열 일치가 의미적 타당성을 보장하지는 않습니다.';$('#report-persist').textContent=s===2?'설정 저장 생략':s===0?'현재 회차 임시 저장 후보. 회차 전체 검증 후 영구 반영.':'영구 반영 보류 · 사용자 확인 필요';report.hidden=false;$('#scene').disabled=false;$('#fake').disabled=s!==1;});
 };
 }
 if(idx===9){
 lab('storybook.generate_choices()','사용자가 읽는 동안 다음 장면을 준비한다면?','후보 하나에 2초가 걸리는 모형입니다. 순차와 병렬 생성의 진행 시간을 비교하세요.',
 select('generation','생성 방식',[['serial','선택지 순차 생성'],['parallel','비동기 병렬 선생성']]),
 [['read','현재 장면 읽기'],['generate','세 후보 생성'],['select','사용자 선택'],['persist','선택 장면 반영']],
 '<div id="bars"></div><div class="controls"><button id="pick" disabled>후보 A 선택</button></div>');
 $('#run').onclick=()=>{clearInterval(timer);const p=$('#generation').value==='parallel',token=++runVersion,root=$('#lab-pipeline'),rows=[...root.children];$('#run').disabled=true;$('#pick').disabled=true;$('#lab-state').textContent='RUNNING';rows.forEach(r=>{r.className='';r.querySelector('.step-value').textContent='대기';r.querySelector('.step-icon').textContent='○'});const set=(i,cl,v)=>{rows[i].className=cl;rows[i].querySelector('.step-value').textContent=v;rows[i].querySelector('.step-icon').textContent=cl==='ok'?'✓':cl==='active'?'◉':'○'};set(0,'active','읽는 중');set(1,'active','생성 중');$('#bars').innerHTML=['A','B','C'].map(x=>'<div class="choice-row"><code>후보 '+x+'</code><div class="bar"><i style="width:0%"></i></div></div>').join('');const began=Date.now();out('현재 장면을 읽으며 후보를 준비합니다.');timer=setInterval(()=>{if(token!==runVersion||!root.isConnected){clearInterval(timer);return}const t=(Date.now()-began)/1000;root.parentElement.querySelectorAll('#bars .bar i').forEach((el,i)=>el.style.width=Math.max(0,Math.min(100,(t-(p?0:i*2))/2*100))+'%');if(t>=2){set(0,'ok','읽기 완료');$('#pick').disabled=false;set(2,'active','선택 가능')}if(t>=(p?2:6)){clearInterval(timer);set(1,'ok',p?'약 2초':'약 6초');out('후보 3개 준비 완료. A를 선택하세요.')}},50);$('#pick').onclick=()=>{clearInterval(timer);set(1,'ok','선택 A 준비 완료');set(2,'ok','A 선택');set(3,'ok','A 반영 · B/C 폐기');$('#lab-state').textContent='DONE';$('#run').disabled=false;$('#pick').disabled=true;out('선택 장면만 반영. 미선택 결과 폐기 또는 작업 취소 요청. 실제 외부 작업의 완전 취소를 보장하지 않습니다.')}};
 }
}
$('#prev').onclick=()=>go(idx-1);$('#next').onclick=()=>go(idx+1);window.addEventListener('hashchange',()=>{const n=Number(location.hash.slice(2))-1;if(Number.isInteger(n)&&n>=0&&n<10&&n!==idx){clearInterval(timer);start=0;idx=n;render()}});const n=Number(location.hash.slice(2))-1;if(Number.isInteger(n)&&n>=0&&n<10)idx=n;render();
