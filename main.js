const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
// Every message the script shows comes from the page's #ui block, so each language version carries its own.
const UI = (() => { try { return JSON.parse($('#ui').textContent) } catch { return {} } })()
const say = (key, vars = {}) => String(UI[key] ?? key).replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '')
const nav = $('#nav'), menu = $('#menu')
const smallNav = matchMedia('(max-width:980px)')
const trail = $('.nav-trail')
const tabs = all('#nav a')
const selected = nav.querySelector('[aria-current]')
function showTab(link){
  if(smallNav.matches) return
  // First hover fades in under the pointer. Subsequent moves follow the tabs.
  const first = link && !trail.hasAttribute('data-on')
  if(first) trail.removeAttribute('data-ready')
  if (link) trail.style.setProperty('--centre', (link.offsetLeft + link.offsetWidth/2)+'px')
  if(first) {
    trail.getBoundingClientRect()
    trail.dataset.ready=''
  }
  trail.toggleAttribute('data-on',Boolean(link))
}
function restTab(){
  const focused = nav.querySelector('a:focus-visible')
  showTab(focused || nav.querySelector('a:hover') || selected)
}
tabs.forEach(link=>{
  link.addEventListener('pointerenter',()=>showTab(link))
  link.addEventListener('focus',()=>showTab(link))
})
nav.addEventListener('pointerleave',()=>showTab(nav.querySelector('a:focus-visible')||selected))
nav.addEventListener('focusout',()=>requestAnimationFrame(restTab))
nav.addEventListener('keydown',e=>{
  const i=tabs.indexOf(e.target)
  if(i<0)return
  const direction=smallNav.matches?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight']
  if(!direction.includes(e.key))return
  e.preventDefault()
  tabs[(i+tabs.length+(e.key===direction[0]?-1:1))%tabs.length].focus()
})
restTab()
document.fonts.ready.then(()=>{restTab();requestAnimationFrame(()=>trail.dataset.ready='')})
new ResizeObserver(restTab).observe(nav)
window.addEventListener('pageshow',restTab)
function closeMenus(restore=false){
  nav.classList.remove('open')
  menu.setAttribute('aria-expanded','false')
  nav.inert=smallNav.matches
  if(restore)menu.focus({preventScroll:true})
}
smallNav.addEventListener('change',()=>{closeMenus();restTab()})
closeMenus()
let menuScrollY = 0
let menuTouchY = null
menu.onclick = e => {
  if(nav.classList.contains('open')) return closeMenus()
  menuScrollY = Math.max(0,window.scrollY)
  menuTouchY = null
  nav.inert=false
  nav.classList.add('open')
  menu.setAttribute('aria-expanded','true')
  if(!e.detail)tabs[0].focus({preventScroll:true})
}
window.addEventListener('scroll',()=>{
  if(!nav.classList.contains('open')) return
  const y = Math.max(0,window.scrollY)
  if(y > menuScrollY) closeMenus(nav.contains(document.activeElement))
  menuScrollY = y
},{passive:true})
// Catch downward gestures even when the page is already at the bottom.
function dismissOnScroll(target){
  if(!nav.classList.contains('open')) return
  // On short screens, keep the lower menu links reachable.
  if(nav.contains(target) && nav.scrollTop + nav.clientHeight < nav.scrollHeight - 1) return
  closeMenus(nav.contains(document.activeElement))
}
document.addEventListener('wheel',e=>{
  if(!e.ctrlKey && e.deltaY > Math.abs(e.deltaX)) dismissOnScroll(e.target)
},{passive:true})
document.addEventListener('touchstart',e=>{
  const internalScroll = nav.contains(e.target) && nav.scrollTop + nav.clientHeight < nav.scrollHeight - 1
  menuTouchY = nav.classList.contains('open') && !internalScroll && e.touches.length === 1 ? e.touches[0].clientY : null
},{passive:true})
document.addEventListener('touchmove',e=>{
  if(menuTouchY !== null && e.touches.length === 1 && menuTouchY - e.touches[0].clientY > 8)
    dismissOnScroll(e.target)
},{passive:true})
document.addEventListener('click', e => {
  if(nav.classList.contains('open')&&!e.target.closest('#menu')) closeMenus()
})
document.addEventListener('focusin',e=>{
  if(nav.classList.contains('open')&&!e.target.closest('#nav,#menu'))closeMenus()
})
document.addEventListener('keydown',e => {
  if(e.key==='Escape'&&nav.classList.contains('open'))closeMenus(true)
})

// Month guide: the page carries each region's monthly averages and each place's best months (#climate);
// the words for every month sit on its button, so nothing here needs translating.
if($('#climate')){
  const data=JSON.parse($('#climate').textContent)
  const monthButtons=all('.months button'), rows=all('.regions li'), areas=all('.areas path')
  const rates=all('.legend [data-rate]').map(li=>li.textContent)
  const inSeason=([,start,end],month)=>{month++;return start>end?month>=start||month<=end:month>=start&&month<=end}
  function showMonth(i){
    const b=monthButtons[i]
    monthButtons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
    $('#coast').textContent=b.dataset.coast
    $('#tip').textContent=b.dataset.tip
    $('#monthPlan').href='plan-my-trip.html?month='+encodeURIComponent(b.dataset.name)
    $('#monthPlan').firstChild.textContent=b.dataset.label+' '
    rows.forEach((row,r)=>{
      const [low,high,rain]=data.r[r][i], level=rain<100?0:rain<200?1:2
      row.dataset.rate=areas[r].dataset.rate=level
      row.querySelector('.rate').textContent=rates[level]
      row.querySelector('.temp b').textContent=low+'–'+high
      row.querySelector('.rain b').textContent=rain
    })
    all('[data-place]').forEach(el=>{
      const on=inSeason(data.p[el.dataset.place],i)
      el.classList.toggle('in',on)
      const note=el.querySelector('.vh')
      if(note)note.hidden=!on
    })
  }
  monthButtons.forEach((b,i)=>b.onclick=()=>showMonth(i))
}
const likes=all('[name=likes]')
let chosen=[]
// Saved experiences match the planner's checkboxes; anything else saved (places from the map or the
// Places to see list) is listed in the planner as a stop the traveller can remove.
const isLike=item=>likes.some(c=>c.value===item)
// Places are saved by their English name and shown in the page's language.
const placeName=item=>UI.names?.[item]||item
function saveInterests(){
  try { sessionStorage.setItem('tripLanka.interests',JSON.stringify(chosen)) } catch {}
  likes.forEach(c=>c.checked=chosen.includes(c.value))
  all('[data-save]').forEach(b=>{
    const on=chosen.includes(b.dataset.save)
    b.setAttribute('aria-pressed',String(on))
    if(b.classList.contains('save'))b.innerHTML=on?'<span>✓</span> '+say('saved'):'<span>＋</span> '+say('save')
  })
  const saved=$('#saved')
  if(saved) saved.textContent=chosen.length?say('count',{n:chosen.length}):(saved.dataset.empty||say('empty'))
  const stops=$('#stops')
  if(stops){
    const extra=chosen.filter(item=>!isLike(item))
    stops.hidden=!extra.length
    stops.querySelector('.stop-list').replaceChildren(...extra.map(name=>{
      const b=document.createElement('button')
      b.type='button'
      b.className='stop-chip'
      b.innerHTML='<span></span><i aria-hidden="true">×</i><span class="vh"></span>'
      b.firstChild.textContent=placeName(name)
      b.lastChild.textContent=' '+say('remove')
      b.onclick=()=>{
        chosen=chosen.filter(item=>item!==name)
        saveInterests()
        const next=$('#stops .stop-chip')
        ;(next||likes[0])?.focus()
      }
      return b
    }))
  }
}
function readSaved(){
  try {
    const stored=JSON.parse(sessionStorage.getItem('tripLanka.interests')||'[]')
    if(Array.isArray(stored)) chosen=stored
  } catch {}
  saveInterests()
}
likes.forEach(c=>c.addEventListener('change',()=>{
  chosen=[...likes.filter(box=>box.checked).map(box=>box.value),...chosen.filter(item=>!isLike(item))]
  saveInterests()
}))
all('[data-save]').forEach(b=>b.onclick=()=>{
  const item=b.dataset.save
  chosen=chosen.includes(item)?chosen.filter(x=>x!==item):[...chosen,item]
  saveInterests()
})
readSaved()
window.addEventListener('pageshow',e=>{if(e.persisted)readSaved()})

const planner=$('#planner')
if(planner){
  const form=$('#tripForm'), fields=form.elements
  const query=new URLSearchParams(location.search)
  const routeIndex=['best-of-sri-lanka','wildlife-and-tea','two-weeks'].indexOf(query.get('tour'))+1
  fields.route.selectedIndex=routeIndex
  fields.month.value=(query.get('month')||'').slice(0,60)
  // Package price links say how many are travelling: 1 to 9 match the first nine options.
  const party=Number(query.get('party'))
  if(Number.isInteger(party)&&party>=1&&party<=9) fields.party.selectedIndex=party-1
  let stage=0, online=false, busy=false
  // Only enable direct sending when a configured deployment explicitly advertises it.
  if(location.protocol==='https:'){
    fetch('/api/enquiry',{cache:'no-store'}).then(r=>r.ok?r.json():{}).then(data=>{online=data.available===true}).catch(()=>{})
  }
  function showStep(n){
    stage=n
    $('#prefs').hidden=n!==0
    $('#contact').hidden=n!==1
    $('#ready').hidden=n!==2
    fields.customer.disabled=fields.email.disabled=n!==1
    planner.dataset.stage=n
    $('#planTitle').textContent=UI.steps?.[n]??$('#planTitle').textContent
    if(n===1){
      $('#recap').textContent=summary().join('\n')
      $('#send').firstChild.textContent=say(online?'send':'prepare')+' '
    }
    $('.plan-sheet').scrollIntoView({block:'start',behavior:'instant'})
    $('#planTitle').focus({preventScroll:true})
  }
  all('.back').forEach(b=>b.onclick=()=>{if(!busy) showStep(stage-1)})
  function summary(){
    const interests=all('[name=likes]:checked').map(c=>c.closest('label').textContent.trim()).join(', ')
    const places=chosen.filter(item=>!isLike(item)).map(placeName).join(', ')
    return [say('tour')+': '+fields.route.value,say('when')+': '+(fields.month.value.trim()||say('flexible')),say('party')+': '+fields.party.value,
      interests?say('interests')+': '+interests:'',places?say('places')+': '+places:'',fields.notes.value.trim()].filter(Boolean)
  }
  function prepare(message,failed){
    $('#outcome').textContent=say(failed?'failed':'ready')
    $('#draft').hidden=false
    $('#draft textarea').value=message
    $('#copy').textContent=say('copy')
    $('#emailLink').href='mailto:serenev@sltnet.lk?subject='+encodeURIComponent(say('subject'))+'&body='+encodeURIComponent(message)
  }
  $('#copy').onclick=async()=>{
    const draft=$('#draft textarea')
    try{await navigator.clipboard.writeText(draft.value);$('#copy').textContent=say('copied')}
    catch{draft.focus();draft.select();$('#copy').textContent=say('select')}
  }
  form.onsubmit=async e=>{
    e.preventDefault()
    if(stage===0){showStep(1);return}
    if(stage!==1||busy) return
    const email=fields.email.value.trim(), name=fields.customer.value.trim()
    const message=[say('hello'),say('ask'),'',...summary(),'',name,email,UI.site?'\n('+UI.site+')':''].filter((line,i,lines)=>line||i<lines.length-1).join('\n')
    if(!online) {prepare(message,false);showStep(2);return}
    busy=true
    $('#send').disabled=true
    $('#send').firstChild.textContent=say('sending')
    try {
      const r=await fetch('/api/enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,message}),signal:AbortSignal.timeout(16000)})
      if(!r.ok||(await r.json()).accepted!==true) throw Error()
      $('#outcome').textContent=say('thanks',{name,email})
      $('#draft').hidden=true
      form.reset(); chosen=[]; saveInterests()
      fields.route.selectedIndex=routeIndex
    }catch{prepare(message,true)}
    finally{busy=false;$('#send').disabled=false;showStep(2)}
  }

}

if($('#reviews')){
  const filters=all('[data-filter]')
  const notes=all('[data-review]')
  let results=notes, index=0
  function showNote(offset){
    index=(index+offset+results.length)%results.length
    notes.forEach(note=>note.hidden=note!==results[index])
    $('#position').textContent=String(index+1).padStart(2,'0')+' / '+String(results.length).padStart(2,'0')
  }
  filters.forEach(b=>b.onclick=()=>{
    filters.forEach(item=>item.setAttribute('aria-pressed',String(b===item)))
    results=notes.filter(note=>!b.dataset.filter||b.dataset.filter===note.dataset.review)
    index=0
    showNote(0)
  })
  $('#previousNote').onclick=()=>showNote(-1)
  $('#nextNote').onclick=()=>showNote(1)
  showNote(0)
}
if($('#searchNotes')){
  const search=$('#searchNotes'),source=$('#noteSource'),kind=$('#noteType'),order=$('#noteOrder')
  const list=$('.archive-grid'),entries=all('[data-source]')
  const more=$('#moreNotes')
  let shown=9
  function refreshArchive(){
    const term=search.value.trim().toLowerCase()
    const matching=entries.filter(el=>
      (!source.value||el.dataset.source===source.value)&&
      (!kind.value||el.dataset.type===kind.value)&&el.textContent.toLowerCase().includes(term))
    if(order.value==='name')matching.sort((a,b)=>a.dataset.author.localeCompare(b.dataset.author,'en'))
    if(order.value==='oldest')matching.reverse()
    if(order.value==='written')matching.sort((a,b)=>
      a.dataset.rank-b.dataset.rank || Number(b.dataset.type==='review')-Number(a.dataset.type==='review'))
    list.replaceChildren(...matching.slice(0,shown))
    more.hidden=matching.length<=shown
    $('#reviewCount').textContent=matching.length?
      say(matching.length===1?'showingOne':'showing',{shown:list.childElementCount,total:matching.length}):say('none')
  }
  function firstPage(){shown=9;refreshArchive()}
  search.addEventListener('input',firstPage)
  for(const select of [source,kind,order])select.addEventListener('change',firstPage)
  $('#resetNotes').onclick=()=>{
    search.value=''
    for(const select of [source,kind,order])select.selectedIndex=0
    firstPage()
  }
  more.onclick=()=>{
    const start=shown
    shown+=9
    refreshArchive()
    const first=list.children[start]
    first.tabIndex=-1
    first.focus({preventScroll:true})
    first.scrollIntoView({block:'start'})
  }
  window.addEventListener('pageshow',refreshArchive)
  refreshArchive()
}
// Open a question when a link points straight at it, e.g. faq.html#payment
function openLinkedAnswer(){
  const target=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)))
  if(target&&target.tagName==='DETAILS')target.open=true
}
openLinkedAnswer()
window.addEventListener('hashchange',openLinkedAnswer)
if($('#find')){
  const questions=all('#questions details')
  $('#find').oninput=e=>{
    const term=e.currentTarget.value.trim().toLowerCase()
    questions.forEach(row=>{
      row.hidden=!row.textContent.toLowerCase().includes(term)
      row.open=!!term&&!row.hidden
    })
    $('#noMatches').hidden=questions.some(row=>!row.hidden)
  }
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const layers=all('img.depth')
const sections=all('.reveal')
let frame=0
function paintDepth(){
  frame=0
  if(reduced.matches)return
  const height=window.innerHeight
  const transforms=layers.map(img=>{
    const box=img.parentElement.getBoundingClientRect()
    if(box.bottom<0||box.top>height)return null
    const scale=Number(img.dataset.speed||.145)
    const progress=(height/2-box.top-box.height/2)/(height+box.height)
    return progress * box.height * scale
  })
  layers.forEach((img,i)=>{
    if(transforms[i]!==null)img.style.setProperty('--y',transforms[i].toFixed(2)+'px')
  })
}
function requestPaint(){
  if(!frame&&!reduced.matches)frame=requestAnimationFrame(paintDepth)
}
function motion(){
  if(reduced.matches){
    document.documentElement.classList.remove('motion')
    layers.forEach(el=>el.style.removeProperty('--y'))
  }else {
    if('IntersectionObserver' in window){
      const obs=new IntersectionObserver(entries=>entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('visible')
          obs.unobserve(entry.target)
        }
      }),{rootMargin:'0px 0px 3% 0px'})
      sections.forEach(s=>obs.observe(s))
      document.documentElement.classList.add('motion')
    }
    requestPaint()
  }
}
motion()
reduced.addEventListener('change',motion)
for(const event of ['scroll','resize','load','pageshow'])window.addEventListener(event,requestPaint,{passive:true})

