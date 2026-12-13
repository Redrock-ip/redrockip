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
 const labels={all:'全部狀態',registered:'已註冊',linked:'已關聯',pending:'待結算',settled:'已結算'};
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
  $('#affiliate-empty-title').textContent=sample?'沒有匹配的示例記錄':'推廣記錄尚未接入';
  $('#affiliate-empty-description').textContent=sample?'試試其他關鍵詞，或重置篩選條件。':'登入原站檢視專屬邀請連結、有效邀請與佣金明細。';
  $('#affiliate-empty-link').hidden=sample;
  $('#affiliate-result-count').textContent=sample?`顯示 ${visible.length} / ${rows.length} 條示例記錄`:'等待帳戶資料';
  $('#affiliate-source-label').textContent=sample?'示例記錄 · 非真實帳戶':'未讀取真實帳戶';
 }
 function renderMode(announce=false){
  main.dataset.affiliateState=sample?'sample':'unconnected';
  mode.setAttribute('aria-pressed',String(sample));mode.textContent=sample?'返回未接入狀態':'檢視示例資料';
  $('#affiliate-notice').querySelector('p').textContent=sample?'示例資料 · 非真實帳戶。連結、邀請與佣金僅用於展示介面，不會產生邀請或收益。':'未接入帳戶資料。邀請連結、佣金與記錄將在原站登入後顯示。';
  $('#affiliate-state').textContent=sample?'示例模式':'未接入';
  link.value=sample?demoLink:'';copy.disabled=!sample;
  $('#affiliate-link-note').textContent=sample?'示例邀請連結 · 僅供複製互動演示，不可用於邀請。':'當前未讀取任何帳戶邀請碼。';
  $('#affiliate-code-label').textContent=sample?'示例邀請碼：DEMO-ONLY':'邀請碼：—';
  $('#affiliate-invite-count').textContent=sample?String(invites.length):'—';
  $('#affiliate-total-commission').textContent=sample?money(sum(commissions)):'—';
  $('#affiliate-available').textContent=sample?money(sum(commissions,row=>row.state==='settled')):'—';
  $('#affiliate-invite-caption').textContent=sample?`對應下方 ${invites.length} 條示例邀請`:'等待帳戶記錄';
  $('#affiliate-total-caption').textContent=sample?'對應下方全部示例佣金':'等待佣金資料';
  $('#affiliate-pending-caption').textContent=sample?`示例待結算：${money(sum(commissions,row=>row.state==='pending'))}`:'結算狀態待接入';
  $('#affiliate-record-badge').textContent=sample?'示例資料':'等待帳戶記錄';
  search.disabled=!sample;filter.disabled=!sample;$('#affiliate-reset').disabled=!sample;
  renderRows();
  if(announce)status.textContent=sample?'已顯示介面示例。未查詢真實帳戶，也未生成任何邀請或佣金。':'已返回未接入狀態，示例連結與記錄已清除。';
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
  try{if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(demoLink);status.textContent='示例連結已複製。此連結不能用於真實邀請。';}
  catch{link.focus();link.select();status.textContent='無法自動複製，示例連結已選中，請手動複製。';}
 });
 setFilterOptions();renderMode();
})();
