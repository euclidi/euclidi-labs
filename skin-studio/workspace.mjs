// Presentation-only mobile workspace state. Existing editor handlers own the project.
export function setupWorkspace(){
 const $=id=>document.getElementById(id),body=document.body,mq=matchMedia('(max-width: 760px), (max-height: 540px) and (max-width: 1100px)');
 const mobile=()=>mq.matches;let drawer='none',surface='model',focus=false,pan=false;
 const tools=$('mobileTools'),project=$('toggleTools'),focusButton=$('mobileFocus'),quick=$('quickTool'),quickColor=$('quickColor');
 const mode=()=>body.dataset.mode||'paint';
 const labels={paint:'Paint tools',create:'Wardrobe',pose:'Pose controls',animate:'Animation',scene:'Scene tools',library:'Skin library'};
 function sync(){body.dataset.layout=mobile()?'mobile':'desktop';body.dataset.drawer=mobile()?drawer:'none';body.dataset.surface=surface;body.dataset.focus=String(mobile()&&focus);body.dataset.uvPan=String(mobile()&&pan);tools.setAttribute('aria-expanded',String(mobile()&&drawer==='tools'));project.setAttribute('aria-expanded',String(mobile()?drawer==='project':!body.classList.contains('project-hidden')));focusButton.setAttribute('aria-pressed',String(focus));focusButton.textContent=focus?'Exit':'Focus';$('mobilePan').setAttribute('aria-pressed',String(pan));$('mobilePan').textContent=pan?'Paint UV':'Pan UV';$('drawerTitle').textContent=labels[mode()]||'Tools';$('mobilePaintControls').hidden=mode()!=='paint';for(const b of document.querySelectorAll('[data-surface]'))if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',String(b.dataset.surface===surface))}
 function setDrawer(next){if(!mobile())return;focus=false;drawer=next;sync()}
 function setSurface(next){surface=next;pan=false;if(next!=='model')$('atlasWrap').hidden=false;sync()}
 function toggleDrawer(which){setDrawer(drawer===which?'none':which)}
 for(const b of document.querySelectorAll('button[data-surface]'))b.onclick=()=>setSurface(b.dataset.surface);
 for(const b of document.querySelectorAll('[data-close-drawer]'))b.onclick=()=>setDrawer('none');
 for(const b of document.querySelectorAll('[data-proxy]'))b.onclick=()=>$(b.dataset.proxy).click();
 project.onclick=()=>{if(mobile())toggleDrawer('project');else{body.classList.toggle('project-hidden');sync()}};
 tools.onclick=()=>toggleDrawer('tools');focusButton.onclick=()=>{focus=!focus;if(focus)drawer='none';sync()};
 $('mobilePan').onclick=()=>{pan=!pan;sync()};
 $('quickSize').onclick=()=>{setDrawer('tools');$('size').scrollIntoView({block:'center',behavior:'instant'})};
 $('size').addEventListener('input',()=>{$('quickSize').textContent=$('size').value+' px'});
 for(const b of $('tools').children){const opt=document.createElement('option');opt.value=b.textContent;opt.textContent=b.textContent;quick.append(opt);b.addEventListener('click',()=>{quick.value=b.textContent})}
 quick.onchange=()=>{[...$('tools').children].find(b=>b.textContent===quick.value)?.click()};
 quickColor.oninput=()=>{$('color').value=quickColor.value;$('color').dispatchEvent(new Event('input',{bubbles:true}))};
 $('color').addEventListener('input',()=>{quickColor.value=$('color').value});
 // Eyedropper and palette update .value directly; sync without introducing competing state.
 document.addEventListener('pointerup',()=>{quickColor.value=$('color').value;quick.value=[...$('tools').children].find(b=>b.getAttribute('aria-pressed')==='true')?.textContent||quick.value});
 for(const b of $('modes').children)b.addEventListener('click',()=>{if(!mobile()){sync();return}if(['pose','animate','scene','create'].includes(b.dataset.mode))surface='model';else if(b.dataset.mode==='paint'&&mode()==='paint')surface=surface||'model';setDrawer(drawer==='tools'&&b.dataset.mode==='paint'?'none':'tools')});
 $('paint3d').addEventListener('click',()=>{if(mobile()){surface='model';sync()}});
 new MutationObserver(()=>{sync()}).observe(body,{attributes:true,attributeFilter:['data-mode']});
 mq.addEventListener('change',()=>{drawer='none';focus=false;pan=false;sync()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobile()&&(drawer!=='none'||focus)){drawer='none';focus=false;sync()}});
 // A deliberate pan mode avoids painting while scrolling a zoomed UV atlas.
 for(const event of ['pointerdown','pointermove','pointerup','pointercancel'])$('atlas').addEventListener(event,e=>{if(mobile()&&pan)e.stopImmediatePropagation()},true);
 sync();
}
