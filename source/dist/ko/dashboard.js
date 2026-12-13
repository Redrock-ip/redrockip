(() => {
 'use strict';
 const root=document.documentElement;
 const $=selector=>document.querySelector(selector);
 const sampleOrders=[
  {name:"회전형 가정용 프록시 · 10 GB",id:'DEMO-1005',amount:'24.00',status:'paid'},
  {name:"고정 가정용 프록시 · 2 IPs",id:'DEMO-1004',amount:'12.00',status:'paid'},
  {name:"회전형 모바일 가정용 프록시 · 5 GB",id:'DEMO-1003',amount:'18.00',status:'pending'},
  {name:"데이터센터 프록시 · 4 IPs",id:'DEMO-1002',amount:'8.00',status:'paid'},
  {name:"고정 가정용 프록시 · 2 IPs",id:'DEMO-1001',amount:'12.00',status:'paid'}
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
   name.textContent=order.name;id.textContent=order.id+" · 샘플";product.append(name,id);
   amount.textContent=order.amount+' USDT';badge.className='workspace-order-status'+(order.status==='pending'?' is-pending':'');badge.textContent=order.status==='paid'?"결제 완료":"대기 중";state.append(badge);row.append(product,amount,state);body.append(row);
  });
  $('#orders-table-wrap').hidden=rows.length===0;$('#orders-empty').hidden=rows.length>0;
  $('#empty-title').textContent=sampleMode?"일치하는 샘플 주문이 없습니다":"계정 데이터가 연결되지 않습니다.";
  $('#empty-description').textContent=sampleMode?"다른 키워드를 시도하거나 필터를 다시 설정합니다.":"공식 사이트 다이어트 보드에서 실제 주문을 볼 수 있습니다.";
  $('#order-count').textContent=sampleMode?`Showing ${rows.length} of ${sampleOrders.length} sample orders`:"계정 데이터를 기다리는";
  $('#order-sample-label').textContent=sampleMode?"샘플 주문":"실제 계정이 아닙니다";
 }
 function renderMode(announce=true){
  root.dataset.previewState=sampleMode?'sample':'unconnected';
  mode.setAttribute('aria-pressed',String(sampleMode));mode.textContent=sampleMode?"분리된 상태를 표시합니다.":"샘플 데이터 보기";
  $('#preview-description').textContent=sampleMode?"샘플 데이터 · 실제 계정이 아닙니다 · 표시된 수치와 주문은 예시입니다. 실제 계정 데이터를 불러오지 않았습니다.":"계정 데이터가 연결되지 않습니다. 당신의 잔액, 트래픽, 자원 및 주문을 볼 수있는 공식 사이트에 로그인하십시오.";
  const values={'balance-value':sampleMode?'28.00':'—','dynamic-remaining':sampleMode?'6.40':'—','dynamic-total':sampleMode?'10.00 GB':'—','mobile-remaining':sampleMode?'3.20':'—','mobile-total':sampleMode?'5.00 GB':'—','static-count':sampleMode?'4':'—','datacenter-count':sampleMode?'8':'—'};
  Object.entries(values).forEach(([id,value])=>$('#'+id).textContent=value);
  $('#balance-caption').textContent=sampleMode?"샘플 잔액":"실제 계정 데이터를 기다리는";$('#ip-caption').textContent=sampleMode?"샘플 리소스 계산":"실제 데이터를 기다리고 있습니다.";
  ['dynamic','mobile'].forEach(type=>{
   const meter=$('#'+type+'-meter');$('#'+type+'-meter-fill').style.width=sampleMode?'36%':'0%';
   if(sampleMode){meter.setAttribute('aria-valuenow','36');meter.setAttribute('aria-valuetext',"샘플 : 사용되는 36 %");}
   else{meter.removeAttribute('aria-valuenow');meter.setAttribute('aria-valuetext',"계정 데이터가 연결되지 않습니다.");}
   $('#'+type+'-caption').textContent=sampleMode?(type==='dynamic'?"사용된 3.60GB":"사용된 1.80GB"):"사용 데이터를 기다리는";
  });
  search.disabled=!sampleMode;filter.disabled=!sampleMode;$('#order-reset').disabled=!sampleMode;
  $('#notice-open').hidden=!sampleMode;$('#notice-empty').hidden=sampleMode;$('#notice-state').textContent=sampleMode?"샘플":"분리된";
  renderOrders();
  if(announce)status.textContent=sampleMode?"샘플 모드가 활성화되었습니다. 모든 숫자와 명령은 인터페이스 샘플입니다.":"연결된 상태로 전환. 실제 계정 정보가 요청되지 않았습니다.";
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
 function setMotion(){root.dataset.motion=motionEnabled?'on':'off';motion.setAttribute('aria-pressed',String(motionEnabled));motion.setAttribute('aria-label',motionEnabled?"애니메이션 일시 정지":"페이지 애니메이션 가능");$('#motion-label').textContent=motionEnabled?"애니메이션 정지":"애니메이션 재생";$('.motion-icon').textContent=motionEnabled?'Ⅱ':'▷';}
 motion.addEventListener('click',()=>{motionEnabled=!motionEnabled;saved=motionEnabled?'on':'off';try{localStorage.setItem('redrock-motion',saved);}catch{}setMotion();});preference.addEventListener('change',()=>{if(saved==null){motionEnabled=!preference.matches;setMotion();}});setMotion();
})();
