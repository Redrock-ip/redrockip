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
 const labels={all:"すべての状態",registered:"登録",linked:"リンク",pending:"安定期間",settled:"精算済み"};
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
  $('#affiliate-empty-title').textContent=sample?"サンプル記録に合わない":"アフィリエイトレコードは接続されていません。";
  $('#affiliate-empty-description').textContent=sample?"別のキーワードを試すか、フィルターを再設定するか。":"オリジナルのサイトにサインインして、招待リンク、資格のある参照、委員会の詳細を見ることができます。";
  $('#affiliate-empty-link').hidden=sample;
  $('#affiliate-result-count').textContent=sample?`Showing ${visible.length} of ${rows.length} sample records`:"アカウントデータを待つ";
  $('#affiliate-source-label').textContent=sample?"サンプルレコード · 実際のアカウントではない":"実際のアカウントは取り出されていません。";
 }
 function renderMode(announce=false){
  main.dataset.affiliateState=sample?'sample':'unconnected';
  mode.setAttribute('aria-pressed',String(sample));mode.textContent=sample?"解体状態に戻る":"サンプルデータを表示";
  $('#affiliate-notice').querySelector('p').textContent=sample?"サンプルデータ · 実際のアカウントではありません。リンク、参照および委員会はインターフェイスを示し、招待や収益を作成しません。":"アカウントデータは接続されていません。オリジナルのサイトにサインインして、招待リンク、プロミス、レコードを表示します。";
  $('#affiliate-state').textContent=sample?"デモモード":"解体";
  link.value=sample?demoLink:'';copy.disabled=!sample;
  $('#affiliate-link-note').textContent=sample?"サンプル招待リンク · コピーのみを表示します。参照には使用できません。":"アカウント招待コードは取得されていません。";
  $('#affiliate-code-label').textContent=sample?"サンプル 招待コード: DEMO-ONLY":"招待コード: -";
  $('#affiliate-invite-count').textContent=sample?String(invites.length):'—';
  $('#affiliate-total-commission').textContent=sample?money(sum(commissions)):'—';
  $('#affiliate-available').textContent=sample?money(sum(commissions,row=>row.state==='settled')):'—';
  $('#affiliate-invite-caption').textContent=sample?`Corresponds to the ${invites.length} sample invitations below`:"会計記録を待つ";
  $('#affiliate-total-caption').textContent=sample?"すべてのサンプル委員会に適合":"委員会データを待つ";
  $('#affiliate-pending-caption').textContent=sample?`Sample pending settlement: ${money(sum(commissions,row=>row.state==='pending'))}`:"データは接続されていない。";
  $('#affiliate-record-badge').textContent=sample?"サンプルデータ":"会計記録を待つ";
  search.disabled=!sample;filter.disabled=!sample;$('#affiliate-reset').disabled=!sample;
  renderRows();
  if(announce)status.textContent=sample?"インターフェイス サンプルが表示されます 実際のアカウントは求められず、招待状や委員会は作成されていません。":"解約状態に戻りました サンプルリンクと記録が削除されました。";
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
  try{if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(demoLink);status.textContent="サンプルリンクがコピーされ、実際の参照には使用できません。";}
  catch{link.focus();link.select();status.textContent="自動コピーはできません。サンプルリンクは手動コピーのために選択されます。";}
 });
 setFilterOptions();renderMode();
})();
