(() => {
 'use strict';
 const main=document.querySelector('main[data-workspace-page="affiliate"]');
 if(!main)return;
 const $=selector=>main.querySelector(selector);
 const invites=[
  {id:'DEMO-INV-003',user:'de***03@example.com',date:'2026-11-17',state:'registered'},
  {id:'DEMO-INV-002',user:'de***02@example.com',date:'2026-11-16',state:'linked'},
  {id:'DEMO-INV-001',user:'de***01@example.com',date:'2026-11-14',state:'linked'}
 ];
 const commissions=[
  {id:'DEMO-COM-002',order:'DEMO-ORD-008',user:'de***02@example.com',date:'2026-11-17',amount:1.20,state:'pending'},
  {id:'DEMO-COM-001',order:'DEMO-ORD-004',user:'de***01@example.com',date:'2026-11-16',amount:2.40,state:'settled'}
 ];
 const demoLink='https://example.com/register?invitecode=DEMO-ONLY';
 const mode=$('#affiliate-mode'),search=$('#affiliate-search'),filter=$('#affiliate-filter'),copy=$('#affiliate-copy'),link=$('#affiliate-link'),status=$('#affiliate-status');
 const tabs=[...main.querySelectorAll('[data-affiliate-tab]')];
 let sample=false,tab='invites';
 const normalize=value=>value.normalize('NFKC').toLocaleLowerCase().trim();
 const money=value=>'$'+value.toFixed(2);
 const sum=(items,predicate=()=>true)=>items.filter(predicate).reduce((total,row)=>total+row.amount,0);
 const labels={all:"전체 상태",registered:"등록된",linked:"링크",pending:"퇴직기간의 해결",settled:"정산 완료"};
 function setFilterOptions(){
  filter.replaceChildren();
  (tab==='invites'?['all','registered','linked']:['all','pending','settled']).forEach(value=>{const option=document.createElement('option');option.value=value;option.textContent=labels[value];filter.append(option);});
  filter.value='all';
 }
 function makeCell(value){const cell=document.createElement('td');cell.textContent=value;return cell;}
 function renderRows(){
  const rows=tab==='invites'?invites:commissions;
  const terms=normalize(search.value).split(/\s+/u).filter(Boolean);
  const visible=sample?rows.filter(row=>(filter.value==='all'||row.state===filter.value)&&terms.every(term=>normalize(row.id+' '+row.user+' '+(row.order||'')+' '+row.date+' '+labels[row.state]).includes(term))):[];
  ['invites','commissions'].forEach(type=>{
   const panel=$('#affiliate-'+type+'-panel');panel.hidden=type!==tab;
   $('#affiliate-'+type+'-rows').replaceChildren();
   $('#affiliate-'+type+'-table').hidden=type!==tab||visible.length===0;
  });
  const tbody=$('#affiliate-'+tab+'-rows');
  visible.forEach(row=>{
   const tr=document.createElement('tr'),identifier=document.createElement('td'),title=document.createElement('strong');title.textContent=row.id;identifier.append(title);
   if(tab==='commissions'){const order=document.createElement('small');order.textContent=row.order;identifier.append(order);}
   const state=document.createElement('td'),badge=document.createElement('span');badge.className='ws-affiliate-record-status'+(row.state==='pending'?' is-pending':row.state==='registered'?' is-neutral':'');badge.textContent=labels[row.state];state.append(badge);
   tr.append(identifier,makeCell(row.user));
   if(tab==='commissions')tr.append(makeCell(money(row.amount)),state,makeCell(row.date));else tr.append(makeCell(row.date),state);
   tbody.append(tr);
  });
  $('#affiliate-empty').hidden=visible.length>0;
  $('#affiliate-empty-title').textContent=sample?"샘플 기록이 맞지 않음":"Affiliate 기록은 연결되지 않습니다.";
  $('#affiliate-empty-description').textContent=sample?"다른 키워드를 시도하거나 필터를 다시 설정합니다.":"초대 링크, 유효한 참조 및 수수료 세부 사항을 볼 수있는 공식 사이트에 로그인하십시오.";
  $('#affiliate-empty-link').hidden=sample;
  $('#affiliate-result-count').textContent=sample?`Showing ${visible.length} of ${rows.length} sample records`:"계정 데이터를 기다리는";
  $('#affiliate-source-label').textContent=sample?"샘플 기록 · 실제 계정이 아닌":"실제 계좌는 납부되지 않았습니다.";
 }
 function renderMode(announce=false){
  main.dataset.affiliateState=sample?'sample':'unconnected';
  mode.setAttribute('aria-pressed',String(sample));mode.textContent=sample?"분리된 국가로 돌아가기":"샘플 데이터 보기";
  $('#affiliate-notice').querySelector('p').textContent=sample?"샘플 데이터 · 실제 계정이 아닙니다. 링크, 참조 및 수수료는 인터페이스를 설명하고 초대 또는 수익을 창출하지 않습니다.":"계정 데이터가 연결되지 않습니다. 이 초대 링크, 수수료 및 기록을 볼 수있는 공식 사이트에 로그인하십시오.";
  $('#affiliate-state').textContent=sample?"데모 모드":"분리된";
  link.value=sample?demoLink:'';copy.disabled=!sample;
  $('#affiliate-link-note').textContent=sample?"샘플 초대 링크 · 복사만 표시합니다. 참조에 사용할 수 없습니다.":"계정 초대 코드가 수신되지 않았습니다.";
  $('#affiliate-code-label').textContent=sample?"샘플 초대 코드: DEMO-ONLY":"초대 코드 : -";
  $('#affiliate-invite-count').textContent=sample?String(invites.length):'—';
  $('#affiliate-total-commission').textContent=sample?money(sum(commissions)):'—';
  $('#affiliate-available').textContent=sample?money(sum(commissions,row=>row.state==='settled')):'—';
  $('#affiliate-invite-caption').textContent=sample?`Corresponds to the ${invites.length} sample invitations below`:"계좌 기록을 기다리는";
  $('#affiliate-total-caption').textContent=sample?"아래의 모든 샘플 수수료에 해당합니다.":"위원회 데이터를 기다리고 있습니다.";
  $('#affiliate-pending-caption').textContent=sample?`Sample pending settlement: ${money(sum(commissions,row=>row.state==='pending'))}`:"정리 데이터는 연결되지 않습니다";
  $('#affiliate-record-badge').textContent=sample?"샘플 데이터":"계좌 기록을 기다리는";
  search.disabled=!sample;filter.disabled=!sample;$('#affiliate-reset').disabled=!sample;
  renderRows();
  if(announce)status.textContent=sample?"인터페이스 샘플이 표시됩니다 실제 계정이 요청되지 않았으며 초대 또는 수수료가 생성되지 않았습니다.":"샘플 링크 및 기록이 삭제되었습니다.";
 }
 function selectTab(next,focus=false){
  tab=next;
  tabs.forEach(button=>{const active=button.dataset.affiliateTab===tab;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;if(active&&focus)button.focus();});
  search.value='';setFilterOptions();renderRows();
 }
 mode.addEventListener('click',()=>{sample=!sample;search.value='';filter.value='all';renderMode(true);});
 tabs.forEach((button,index)=>{
  button.addEventListener('click',()=>selectTab(button.dataset.affiliateTab));
  button.addEventListener('keydown',event=>{
   let next;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index-1+tabs.length)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;
   event.preventDefault();selectTab(tabs[next].dataset.affiliateTab,true);
  });
 });
 search.addEventListener('input',renderRows);filter.addEventListener('change',renderRows);
 $('#affiliate-reset').addEventListener('click',()=>{search.value='';filter.value='all';renderRows();search.focus();});
 copy.addEventListener('click',async()=>{
  if(!sample)return;
  try{if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(demoLink);status.textContent="샘플 링크 복사. 그것은 실제 참조에 사용할 수 없습니다.";}
  catch{link.focus();link.select();status.textContent="자동으로 복사할 수 없습니다. 샘플 링크는 수동 복사에 선택됩니다.";}
 });
 setFilterOptions();renderMode();
})();
