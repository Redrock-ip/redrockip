(() => {
 'use strict';
 const root=document.documentElement;
 const $=selector=>document.querySelector(selector);
 const sampleOrders=[
  {name:"ローテーション住宅用プロキシ · 10 GB",id:'DEMO-1005',amount:'24.00',status:'paid'},
  {name:"固定住宅用プロキシ · 2 IPs",id:'DEMO-1004',amount:'12.00',status:'paid'},
  {name:"モバイル住宅用プロキシ（回転式） · 5 GB",id:'DEMO-1003',amount:'18.00',status:'pending'},
  {name:"データセンタープロキシ · 4 IPs",id:'DEMO-1002',amount:'8.00',status:'paid'},
  {name:"固定住宅用プロキシ · 2 IPs",id:'DEMO-1001',amount:'12.00',status:'paid'}
 ];
 let sampleMode=true;
 const mode=$('#data-mode'),search=$('#order-search'),filter=$('#order-status');
 const status=$('#workspace-status');
 function renderOrders(){
  const query=search.value.trim().normalize('NFKC').toLocaleLowerCase();
  const rows=sampleMode?sampleOrders.filter(order=>(filter.value==='all'||order.status===filter.value)&&(order.name+' '+order.id).normalize('NFKC').toLocaleLowerCase().includes(query)):[];
  const body=$('#order-rows');body.replaceChildren();
  rows.forEach(order=>{
   const row=document.createElement('tr'),product=document.createElement('td'),amount=document.createElement('td'),state=document.createElement('td');
   const name=document.createElement('strong'),id=document.createElement('small'),badge=document.createElement('span');
   name.textContent=order.name;id.textContent=order.id+" ■サンプル";product.append(name,id);
   amount.textContent=order.amount+' USDT';badge.className='workspace-order-status'+(order.status==='pending'?' is-pending':'');badge.textContent=order.status==='paid'?"支払い済み":"保留中";state.append(badge);row.append(product,amount,state);body.append(row);
  });
  $('#orders-table-wrap').hidden=rows.length===0;$('#orders-empty').hidden=rows.length>0;
  $('#empty-title').textContent=sampleMode?"該当するサンプル注文はありません":"アカウントデータは接続されていません。";
  $('#empty-description').textContent=sampleMode?"別のキーワードを試すか、フィルターを再設定するか。":"オリジナルサイトのダッシュボードで実際のオーダーを表示します。";
  $('#order-count').textContent=sampleMode?`Showing ${rows.length} of ${sampleOrders.length} sample orders`:"アカウントデータを待つ";
  $('#order-sample-label').textContent=sampleMode?"サンプルオーダー":"実際のアカウントではありません";
 }
 function renderMode(announce=true){
  root.dataset.previewState=sampleMode?'sample':'unconnected';
  mode.setAttribute('aria-pressed',String(sampleMode));mode.textContent=sampleMode?"解体状態を表示する":"サンプルデータを表示";
  $('#preview-description').textContent=sampleMode?"サンプルデータ · 実際のアカウントではありません · 表示中の数値や注文はサンプルです。アカウント情報は取得していません。":"アカウントデータは接続されていません。バランス、トラフィック、リソース、オーダーを表示するためにオリジナルのサイトにサインインします。";
  const values={'balance-value':sampleMode?'28.00':'—','dynamic-remaining':sampleMode?'6.40':'—','dynamic-total':sampleMode?'10.00 GB':'—','mobile-remaining':sampleMode?'3.20':'—','mobile-total':sampleMode?'5.00 GB':'—','static-count':sampleMode?'4':'—','datacenter-count':sampleMode?'8':'—'};
  Object.entries(values).forEach(([id,value])=>$('#'+id).textContent=value);
  $('#balance-caption').textContent=sampleMode?"サンプルバランス":"現実のアカウントデータを待つ";$('#ip-caption').textContent=sampleMode?"サンプルリソース数":"リアルリソースデータを待つ";
  ['dynamic','mobile'].forEach(type=>{
   const meter=$('#'+type+'-meter');$('#'+type+'-meter-fill').style.width=sampleMode?'36%':'0%';
   if(sampleMode){meter.setAttribute('aria-valuenow','36');meter.setAttribute('aria-valuetext',"例: 36% 使用");}
   else{meter.removeAttribute('aria-valuenow');meter.setAttribute('aria-valuetext',"アカウントデータは接続されていません。");}
   $('#'+type+'-caption').textContent=sampleMode?(type==='dynamic'?"3.60GB 使用":"1.80GB 使用"):"利用データを待つ";
  });
  search.disabled=!sampleMode;filter.disabled=!sampleMode;$('#order-reset').disabled=!sampleMode;
  $('#notice-open').hidden=!sampleMode;$('#notice-empty').hidden=sampleMode;$('#notice-state').textContent=sampleMode?"サンプル":"解体";
  renderOrders();
  if(announce)status.textContent=sampleMode?"サンプルモードが有効です すべての数字とオーダーはインターフェイスサンプルです。":"切断された状態に切り替え、実際のアカウント情報は求められていません。";
 }
 mode.addEventListener('click',()=>{sampleMode=!sampleMode;search.value='';filter.value='all';renderMode();});
 search.addEventListener('input',renderOrders);filter.addEventListener('change',renderOrders);
 $('#order-reset').addEventListener('click',()=>{search.value='';filter.value='all';renderOrders();search.focus();});
 renderMode(false);
 const dialog=$('#notice-dialog');
 $('#notice-open').addEventListener('click',()=>{if(sampleMode)dialog.showModal();});
 $('#notice-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();});
 const sidebar=$('#workspace-sidebar'),shell=$('#workspace-shell'),overlay=$('#workspace-overlay'),menu=$('#workspace-menu'),sidebarClose=$('#sidebar-close');
 let drawerOpen=false,previousOverflow='';
 function setDrawer(open,restore=true){
  open=Boolean(open&&window.innerWidth<=800);
  if(open&&!drawerOpen)previousOverflow=document.body.style.overflow;
  drawerOpen=open;sidebar.classList.toggle('is-open',open);overlay.hidden=!open;menu.setAttribute('aria-expanded',String(open));
  const mobile=window.innerWidth<=800;sidebar.inert=mobile&&!open;shell.inert=open;
  if(open){sidebar.setAttribute('role','dialog');sidebar.setAttribute('aria-modal','true');document.body.style.overflow='hidden';sidebarClose.focus();}
  else{sidebar.removeAttribute('role');sidebar.removeAttribute('aria-modal');document.body.style.overflow=previousOverflow;if(restore&&mobile)menu.focus();}
 }
 menu.addEventListener('click',()=>setDrawer(!drawerOpen));sidebarClose.addEventListener('click',()=>setDrawer(false));overlay.addEventListener('click',()=>setDrawer(false));
 sidebar.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{if(drawerOpen)setDrawer(false,false);}));
 const userMenu=$('#user-menu');
 document.addEventListener('click',event=>{if(!userMenu.contains(event.target))userMenu.open=false;});
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){if(drawerOpen){event.preventDefault();setDrawer(false);}else if(userMenu.open){userMenu.open=false;userMenu.querySelector('summary').focus();}}
  if(event.key==='Tab'&&drawerOpen){const targets=[...sidebar.querySelectorAll('a[href],button,summary,[tabindex="0"]')].filter(element=>element.getClientRects().length>0);const first=targets[0],last=targets.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}}
 });
 window.addEventListener('resize',()=>setDrawer(drawerOpen,false),{passive:true});setDrawer(false,false);
 const preference=window.matchMedia('(prefers-reduced-motion: reduce)');let saved;try{saved=localStorage.getItem('redrock-motion');}catch{}
 let motionEnabled=saved?saved==='on':!preference.matches;
 const motion=$('.motion-control');
 function setMotion(){root.dataset.motion=motionEnabled?'on':'off';motion.setAttribute('aria-pressed',String(motionEnabled));motion.setAttribute('aria-label',motionEnabled?"アニメーションを一時停止":"ページアニメーションを可能にする");$('#motion-label').textContent=motionEnabled?"動きを止める":"動きを再開";$('.motion-icon').textContent=motionEnabled?'Ⅱ':'▷';}
 motion.addEventListener('click',()=>{motionEnabled=!motionEnabled;saved=motionEnabled?'on':'off';try{localStorage.setItem('redrock-motion',saved);}catch{}setMotion();});preference.addEventListener('change',()=>{if(saved==null){motionEnabled=!preference.matches;setMotion();}});setMotion();
})();
