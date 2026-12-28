/* Dili portfolio, shared script for every page.
   Load after js/projects.js. Builds the header, footer, work grids, shared sections and project pages. */
{
  // Links, photo, client names and about text come from content/site.json (edit in /admin).
  // Any link left empty stays hidden. "Book a call" falls back to email while the booking link is empty.
  const SITE=window.SITE||{},LINKS=SITE.links||{},PHOTO=SITE.photo||'';

  const ROOT=document.currentScript.src.replace(/js\/site\.js(\?.*)?$/,'');
  const P=window.PROJECTS||[],KW=window.KIND_WORDS||[];
  const B='Brand Identity',G='Graphic Design',M='Motion',D='3D',CATS=[B,G,M,D];
  const PAGE_OF={[B]:'brand.html',[G]:'brand.html',[M]:'motion.html',[D]:'3d.html'};
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const local=/^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname);
  const page=document.body.dataset.page||'';
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const url=p=>ROOT+p;

  /* Slow connections. Every clip can have a light version and a still (assets/video/lite, listed in window.LITE).
     The light one is used when the browser reports a slow network, or, in browsers that report nothing (Safari, Firefox),
     when clips keep struggling to play. A connection reported as good always gets full quality. */
  const LITE=window.LITE||{},net=navigator.connection||{};
  let slow=!!(net.saveData||/2g|3g/.test(net.effectiveType||'')||(net.downlink&&net.downlink<.6));
  // Safari does not report network speed, so look at how long the page and its small files took to answer.
  // All of them must be slow: a single pause on the server is not a slow connection.
  const took=(performance.getEntriesByType?performance.getEntriesByType('resource'):[]).filter(r=>r.name.startsWith(ROOT)&&/\/(site\.css|projects\.js)/.test(r.name)).map(r=>r.duration);
  const nav=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];
  if(!net.effectiveType&&took.length>1&&nav&&nav.responseEnd-nav.requestStart>350&&Math.min(...took)>450)slow=true;
  try{slow=slow||sessionStorage.slowNet==='1'}catch(e){}
  const lean=!!(net.saveData||/2g/.test(net.effectiveType||'')); // data saver: stills, no autoplay
  const quiet=still||lean;
  const clip=(f,t='')=>url((slow&&LITE[f]&&LITE[f].m)||f)+t;
  // Pictures load at the size the screen needs; the original opens in the larger view.
  // Cloudflare: copies made by tools/build-cloudflare.js (window.SIZED = {file:[own width, copy widths...]}). Netlify: its image service.
  const SIZED=window.SIZED,netlify=/\.netlify\.app$/.test(location.hostname);
  const web=f=>/^https?:/.test(f);
  const own=f=>web(f)?f:url(f);
  const cdn=(f,w)=>{
    if(SIZED&&SIZED[f]){const s=SIZED[f].slice(1).find(x=>x>=w);return s?url(`assets/sized/${s}/${encodeURI(f.replace('assets/',''))}.webp`):own(f)}
    return !netlify||web(f)||/\.(svg|gif)$/i.test(f)?own(f):`/.netlify/images?url=${encodeURIComponent('/'+f)}&w=${w}&q=85`;
  };
  const pic=(f,sizes,extra='')=>{
    const c=cdn(f,1280),full=esc(own(f)),S=SIZED&&SIZED[f];
    // commas split a srcset and spaces end an address, so both are encoded
    const set=S?[...S.slice(1),S[0]].map(w=>`${esc((w===S[0]?own(f):cdn(f,w)).replace(/ /g,'%20').replace(/,/g,'%2C'))} ${w}w`).join(', '):[480,828,1280,1920,2560].map(w=>esc(cdn(f,w))+` ${w}w`).join(', ');
    return S||c.startsWith('/.netlify')?`<img src="${esc(c)}" srcset="${set}" sizes="${sizes}" data-full="${full}" onerror="this.onerror=null;this.removeAttribute('srcset');this.src=this.dataset.full" ${extra}>`:`<img src="${full}" data-full="${full}" ${extra}>`;
  };
  // Attributes for a clip: source, and a still that only loads when the clip is close (now=true loads it straight away)
  const vid=(f,{t='',poster='',now=false}={})=>{
    const s=poster?cdn(poster,innerWidth<=720?828:1920):LITE[f]&&LITE[f].s?url(LITE[f].s):'';
    return `src="${esc(clip(f,t))}" data-clip="${esc(f)}" data-t="${t}"${s?` ${now?'':'data-'}poster="${esc(s)}"`:''}`;
  };
  const vsrc=p=>vid(p.video,{t:`#t=${p.t||.5}`});

  /* Header */
  const NAV=[['Home','index.html','home'],['Work','work.html','work'],['Brand Design','brand.html','brand'],['Motion','motion.html','motion'],['3D','3d.html','3d'],['About','about.html','about']];
  // The playground joins the menu once it has something in it
  const PLAY=window.PLAYGROUND||{},ITEMS=PLAY.items||[];
  if(ITEMS.length)NAV.splice(5,0,['Playground','playground.html','playground']);
  const cur=page==='project'?'work':page;
  const head=$('#site-head');
  if(head){
    head.className='nav';
    head.innerHTML=`<a class="skip" href="#main">Skip to content</a><div class="nav-in">
      <a class="logo" href="${url('index.html')}" aria-label="Dili, home">dili</a>
      <button class="btn ghost menu" type="button" aria-expanded="false" aria-controls="mainnav">Menu</button>
      <nav id="mainnav" aria-label="Main">${NAV.map(([t,h,k])=>`<a href="${url(h)}"${k===cur?' aria-current="page"':''}>${t}</a>`).join('')}</nav>
      <a class="btn" data-link="call">Book a call</a></div>`;
    const menu=$('.menu',head);
    const setMenu=o=>{head.classList.toggle('open',o);menu.setAttribute('aria-expanded',String(o));menu.textContent=o?'Close':'Menu'};
    menu.addEventListener('click',()=>setMenu(!head.classList.contains('open')));
    addEventListener('keydown',e=>{if(e.key==='Escape'&&head.classList.contains('open')){setMenu(false);menu.focus()}});
    $('#mainnav',head).addEventListener('click',()=>setMenu(false));
    const solid=()=>head.classList.toggle('solid',scrollY>8);
    addEventListener('scroll',solid,{passive:true});solid();
  }

  /* Shared sections: <div data-section="services|process|clients|about-line|faq|cta"></div> */
  const SECTIONS={
    services:()=>`<div class="head"><h2>Ways to work <em>together</em></h2><p>Three clear offers. Each has a fixed scope, timeline and price, agreed before we start.</p></div>
      <div class="svc">
        <article><h3>Brand sprint</h3><p>A new or refreshed identity, built to move from day one.</p><h4>What you get</h4><ul><li>Strategy and positioning</li><li>Logo, colour and type</li><li>Motion principles for the brand</li><li>Brand guidelines</li></ul><p class="t">About 3 to 4 weeks</p></article>
        <article><h3>Launch motion pack</h3><p>Everything you need to launch a product or a feature.</p><h4>What you get</h4><ul><li>Launch or explainer film</li><li>Logo animation</li><li>3D product and card shots</li><li>Social cutdowns and ads</li></ul><p class="t">About 2 to 3 weeks</p></article>
        <article><h3>Design retainer</h3><p>A monthly design partner for teams that ship every week.</p><h4>What you get</h4><ul><li>Campaign and social graphics</li><li>Motion for content and ads</li><li>Ongoing brand care</li><li>Priority turnaround</li></ul><p class="t">Monthly, cancel anytime</p></article>
      </div>`,
    process:()=>`<div class="head"><h2>How a project <em>runs</em></h2><p>The same four stages every time, with two rounds of feedback in each.</p></div>
      <div class="steps">
        <div><span>1</span><h3>Discover</h3><p>A call and a short brief to agree goals, audience, scope and dates.</p></div>
        <div><span>2</span><h3>Direct</h3><p>Moodboards and style frames, so we agree the look before anything moves.</p></div>
        <div><span>3</span><h3>Design</h3><p>Identity, layouts, animation and 3D, shared in previews as it grows.</p></div>
        <div><span>4</span><h3>Deliver</h3><p>Final files in every format and size, plus a handover guide.</p></div>
      </div>`,
    clients:()=>{
      // One line that slides across the screen. The set is drawn twice so the loop is seamless.
      const C=(SITE.clients&&SITE.clients.length?SITE.clients:P.map(p=>({name:p.name})));
      const item=c=>{const pr=P.find(p=>p.name===c.name),inner=c.logo?`<img src="${url(c.logo)}" alt="${esc(c.name)}" loading="lazy">`:esc(c.name);
        return `<li>${pr?`<a href="${url('work/'+pr.slug+'.html')}">${inner}</a>`:`<span>${inner}</span>`}</li>`};
      const set=C.map(item).join('');
      return `<div class="head"><h2>Brands I've <em>worked with</em></h2></div>
      <div class="marquee"><ul class="clients" aria-label="Clients">${set}</ul><ul class="clients" aria-hidden="true">${set.replace(/<a /g,'<a tabindex="-1" ')}</ul></div>${SECTIONS._quotes()}`},
    _quotes:()=>`
      ${KW.length?`<div class="quotes">${KW.map(q=>`<figure><blockquote>${esc(q.quote)}</blockquote><figcaption>${esc(q.name)}, ${esc(q.role)}${q.company?', '+esc(q.company):''}</figcaption></figure>`).join('')}</div>`:''}`,
    'about-line':()=>`<div class="about">
        <div class="face" aria-hidden="true">${PHOTO?`<img src="${url(PHOTO)}" alt="">`:'D'}</div>
        <div><p class="kick" style="margin:0 0 8px">About <span class="avail">Open to work</span></p><h2>I'm Dili. I design brands, then make them move in 2D and 3D.</h2><p>Based in Lagos, working with fintech, crypto and AI teams anywhere. Open to freelance projects and full-time roles.</p></div>
        <a class="btn ghost" href="${url('about.html')}">More about me</a>
      </div>`,
    faq:()=>`<div class="faq"><h2>Before you <em>ask</em></h2><div>
        <details open><summary>How long does a project take?</summary><p>A launch motion pack takes 2 to 3 weeks and a brand sprint 3 to 4 weeks. The retainer runs month to month.</p></details>
        <details><summary>How many revisions do I get?</summary><p>Two rounds at every stage. We agree the look in style frames before anything moves, so there are few surprises later.</p></details>
        <details><summary>How does pricing work?</summary><p>Each project has a clear scope and a fixed price, agreed before we start. The design retainer is monthly.</p></details>
        <details><summary>What do I get at the end?</summary><p>Final files in every format and size you need, plus a handover guide.</p></details>
        <details><summary>Are you open to full-time roles?</summary><p>Yes, both freelance projects and full-time roles. I'm based in Lagos and work with teams anywhere.</p></details>
      </div></div>`,
    cta:()=>`<div class="cta"><h2>Got a launch <em>coming up?</em></h2>
        <p>Tell me what you're building and when it ships. I reply within one working day.</p>
        <div class="pill"><a class="btn" data-link="call">Book a call</a><a class="btn ghost" data-link="whatsapp">WhatsApp</a><a class="btn ghost" data-link="email">Email</a></div></div>`
  };
  $$('[data-section]').forEach(el=>{const f=SECTIONS[el.dataset.section];if(f)el.innerHTML=f()});

  /* Project page: work/<slug>.html */
  if(page==='project'){
    const slug=(new URLSearchParams(location.search).get('p')||location.pathname.split('/').pop().replace(/\.html$/,''));
    const i=Math.max(0,P.findIndex(p=>p.slug===slug)),p=P[i],n=P[(i+1)%P.length];
    document.title=`${p.name}, Dili`;
    const md=$('meta[name=description]');if(md)md.content=`${p.name}: ${p.line}`;
    // Case study chapters (optional "sections" in the project file): text, colours and media, with a chapter index
    const secs=p.sections||[],chId=s=>'ch-'+s.nav.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    const paras=t=>t.split(/\n\s*\n/).map(x=>`<p>${esc(x.trim())}</p>`).join('');
    const dark=h=>{const [r,g,b]=[1,3,5].map(i=>{const c=parseInt(h.slice(i,i+2),16)/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b<.179};
    const chMedia=m=>m.type==='film'
      ?`<figure class="film ${m.size}"><div class="reel"><video ${vid(m.src,{poster:m.poster})} preload="none" playsinline aria-label="${esc(m.alt)}"></video><button class="btn" type="button" aria-pressed="false" aria-label="Play with sound: ${esc(m.alt)}">Play with sound</button></div><figcaption>${esc(m.alt)}</figcaption></figure>`
      :m.type==='video'
      ?`<video class="${m.size}" ${vid(m.src)} ${quiet?'controls':''} muted loop playsinline preload="none" aria-label="${esc(m.alt)}"></video>`
      :`<button type="button" class="zoom ${m.size}" aria-label="View larger: ${esc(m.alt||'image')}">${pic(m.src,m.size==='full'?'(max-width:1400px) 94vw, 1320px':'(max-width:720px) 94vw, 50vw',`alt="${esc(m.alt)}" loading="lazy"`)}</button>`;
    const chapters=secs.length?`<nav class="chapters" aria-label="Case study chapters">${secs.map(s=>`<a href="#${chId(s)}">${esc(s.nav)}</a>`).join('')}</nav>
      ${secs.map(s=>`<section class="chapter" id="${chId(s)}" aria-labelledby="${chId(s)}-h"><div class="ch-head"><div><p class="kick">${esc(s.nav)}</p><h2 id="${chId(s)}-h">${esc(s.heading)}</h2></div>${s.text?`<div class="ch-text">${paras(s.text)}</div>`:''}</div>
        ${s.swatches.length?`<ul class="swatches">${s.swatches.map(c=>`<li style="background:${c.hex};color:${dark(c.hex)?'#fff':'#000'}"><b>${esc(c.name)}</b><span>${esc(c.hex)}</span></li>`).join('')}</ul>`:''}
        ${s.groups.length?`<div class="made">${s.groups.map(g=>`<div><h3>${esc(g.title)}</h3><ul>${g.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>`:''}
        ${s.media.length?`<div class="gallery case">${s.media.map(chMedia).join('')}</div>`:''}</section>`).join('')}`:'';
    // "Why it stands out": three reasons and the size of the work, straight after the film
    const his=p.highlights||[],stats=p.stats||[];
    const standout=his.length||stats.length?`<section class="band standout" aria-labelledby="standout-h"><div class="wrap"><p class="kick">Why it stands out</p><h2 id="standout-h">${esc(p.hiTitle||p.name)}</h2>
      ${his.length?`<div class="reasons">${his.map((h,i)=>`<div><span aria-hidden="true">${i+1}</span><h3>${esc(h.title)}</h3><p>${esc(h.text)}</p></div>`).join('')}</div>`:''}
      ${stats.length?`<dl class="stats">${stats.map(s=>`<div><dt>${esc(s.label)}</dt><dd>${esc(s.value)}</dd></div>`).join('')}</dl>`:''}</div></section>`:'';
    const lightbox=`<dialog class="lightbox" id="lightbox"><img alt=""><button class="btn" type="button">Close</button></dialog>`;
    $('#main').innerHTML=`
      <section class="band proj" style="padding-bottom:40px"><div class="wrap">
        <a class="back" href="${url('work.html')}">&larr; All work</a>
        <p class="kick" style="margin-top:20px">${esc([p.kind,p.year].filter(Boolean).join(', '))}${p.confirm&&local?'<span class="check">Dili to confirm</span>':''}</p>
        <h1>${esc(p.name)}</h1>
        <p class="line">${esc(p.line)}</p>
        <div class="tags">${p.tags.map(t=>`<a href="${url(PAGE_OF[t])}">${esc(t)}</a>`).join('')}</div>
      </div></section>
      <div class="reelbox"><div class="reel" id="film"><video ${vid(p.video,{t:still?'#t='+(p.t||.5):'',poster:p.poster,now:true})} ${quiet?'preload="none" playsinline':'autoplay loop playsinline preload="auto"'} muted aria-label="${esc(p.name)} loop"></video>
        ${p.film?`<button class="btn" type="button" aria-pressed="false">Play with sound</button>`:''}</div></div>
      ${p.portrait?`<section class="band portrait"><div class="wrap"><div class="phone" id="pfilm"><video ${vid(p.portrait,{t:still?'#t='+(p.t||.5):''})} ${still?'preload="metadata"':'loop playsinline preload="none"'} muted aria-label="${esc(p.name)} portrait film"></video><button class="btn" type="button" aria-pressed="false">Play with sound</button></div>
        <div><p class="kick">Portrait cut, 9:16</p><h2>Made for <em>the phone</em></h2><p>The same film, rebuilt for Reels, TikTok and Status, so nothing important gets cropped.</p></div></div></section>`:''}
      ${standout}
      <section class="band${standout?' tight':''}"><div class="wrap">
        <div class="facts">
          <div><h2>Role</h2><p>${esc(p.role)}</p></div>
          <div><h2>Deliverables</h2><ul>${p.deliver.map(d=>`<li>${esc(d)}</li>`).join('')}</ul></div>
          <div><h2>Disciplines</h2><ul>${p.tags.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>
        </div>
        ${p.description?`<div class="story">${p.description.split(/\n\s*\n/).map(t=>`<p>${esc(t.trim())}</p>`).join('')}</div>`:''}
        ${p.media&&p.media.length?`${p.mediaTitle?`<h2 class="gal-title">${esc(p.mediaTitle)}</h2>`:''}<div class="gallery" style="margin-top:${p.mediaTitle?24:56}px">${p.media.map(m=>{const c=m.full?'full':m.tall?'tall':'';return m.video
          ?`<video class="${c}" ${vid(m.video)} ${quiet?'controls':''} muted loop playsinline preload="none" aria-label="${esc(m.alt||'')}"></video>`
          :`<button type="button" class="zoom ${c}" aria-label="View larger: ${esc(m.alt||'image')}">${pic(m.src,m.full?'(max-width:1400px) 94vw, 1320px':'(max-width:720px) 94vw, 50vw',`alt="${esc(m.alt||'')}" loading="lazy"`)}</button>`}).join('')}</div>
        `:''}
        ${chapters}
        ${secs.length||(p.media&&p.media.length)?lightbox:''}
      </div></section>
      <section class="band tight"><div class="wrap">
        <a class="next" href="${url('work/'+n.slug+'.html')}"><span><small>Next project</small><strong>${esc(n.name)} &rarr;</strong></span>
          <span class="vid"><video ${vsrc(n)} muted loop playsinline preload="none" aria-hidden="true"></video></span></a>
      </div></section>
      <section class="band tight" data-section="cta">${SECTIONS.cta()}</section>`;
    // Films start as silent loops. "Play with sound" (swaps in the full film if there is one) restarts with audio and controls.
    // Only one film plays with sound at a time.
    const players=[];
    const soundify=(box,src,label)=>{
      const v=$('video',box),b=$('button',box);
      if(!b){if(still)v.controls=true;return}
      const set=on=>{b.setAttribute('aria-pressed',String(on));b.textContent=on?'Pause':'Play with sound'};
      const hush=()=>{v.muted=true;v.pause();set(false)};
      players.push(hush);
      b.addEventListener('click',()=>{
        if(b.getAttribute('aria-pressed')==='true'){hush();return}
        players.forEach(q=>q!==hush&&q());
        if(!box.classList.contains('on-sound')){
          box.classList.add('on-sound');v.loop=false;v.controls=true;v.setAttribute('aria-label',label);
          if(src){v.dataset.clip=src;v.dataset.t='';v.src=clip(src)}else v.currentTime=0;
        }
        v.muted=false;v.play().catch(()=>{});set(true);
      });
      v.addEventListener('play',()=>{if(box.classList.contains('on-sound')&&!v.muted)set(true)});
      v.addEventListener('pause',()=>{if(box.classList.contains('on-sound'))set(false)});
      v.addEventListener('volumechange',()=>{if(box.classList.contains('on-sound')&&v.muted&&!v.paused)set(false)});
    };
    // Images open larger in a dialog; click anywhere or press Escape to close
    const lb=$('#lightbox');
    if(lb){
      const li=$('img',lb);
      $$('.gallery .zoom').forEach(b=>b.addEventListener('click',()=>{const im=$('img',b);li.src=im.dataset.full||im.src;li.alt=im.alt;lb.showModal()}));
      lb.addEventListener('click',()=>lb.close());
    }
    soundify($('#film'),p.film,`${p.name} film with sound`);
    $$('.film .reel').forEach(r=>soundify(r,'',$('video',r).getAttribute('aria-label')));
    if(p.portrait)soundify($('#pfilm'),'',`${p.name} portrait film with sound`);
  }

  /* Playground: personal images and videos in a bento grid, from content/playground.json */
  const bento=$('#bento');
  if(bento){
    if(PLAY.title)$('[data-play-title]').textContent=PLAY.title;
    const intro=$('[data-play-intro]');intro.textContent=PLAY.intro||'';intro.hidden=!PLAY.intro;
    bento.innerHTML=ITEMS.length?ITEMS.map((m,i)=>`<button class="tile ${m.size}" type="button" data-i="${i}" aria-label="Open ${m.video?'video':'image'}: ${esc(m.caption||`${i+1} of ${ITEMS.length}`)}">
      ${m.video?`<video ${vid(m.src,{t:'#t=0.1'})} muted loop playsinline preload="none" aria-hidden="true"></video>`:pic(m.src,/wide|big/.test(m.size)?'(max-width:860px) 94vw, 50vw':'(max-width:860px) 47vw, 25vw',`alt="" loading="${i<3?'eager':'lazy'}" decoding="async"`)}${m.caption?`<span>${esc(m.caption)}</span>`:''}</button>`).join('')
      :'<p class="empty">Nothing here yet. Come back soon.</p>';
    const dlg=$('#playbox'),stage=$('.pstage',dlg);let at=0;
    const show=i=>{
      at=(i+ITEMS.length)%ITEMS.length;const m=ITEMS[at];
      stage.innerHTML=(m.video?`<video ${vid(m.src,{now:true})} controls loop playsinline ${still?'':'autoplay'} aria-label="${esc(m.caption||'Video')}"></video>`:pic(m.src,'94vw',`alt="${esc(m.caption||'')}"`))+(m.caption?`<p>${esc(m.caption)}</p>`:'');
    };
    bento.addEventListener('click',e=>{const b=e.target.closest('.tile');if(!b)return;$$('video',bento).forEach(v=>v.pause());show(+b.dataset.i);dlg.showModal()});
    dlg.addEventListener('click',e=>{const s=e.target.closest('[data-step]');if(s)show(at+ +s.dataset.step);else if(e.target.closest('[data-close]')||!e.target.closest('video,img,p,button'))dlg.close()});
    dlg.addEventListener('keydown',e=>{if(e.target.tagName!=='VIDEO'&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();show(at+(e.key==='ArrowRight'?1:-1))}});
    dlg.addEventListener('close',()=>{stage.innerHTML='';if(!still)$$('video',bento).forEach(v=>{const r=v.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)v.play().catch(()=>{})})});
    $$('[data-step]',dlg).forEach(b=>b.hidden=ITEMS.length<2);
  }

  /* Work grids: <div data-grid="All" | "Motion" | "Brand Identity|Graphic Design" data-limit="n"></div>
     with an optional strip: <div data-strip-for="gridId"></div> */
  $$('[data-grid]').forEach(grid=>{
    const only=grid.dataset.grid==='All'?CATS:grid.dataset.grid.split('|');
    // On a one-discipline page, projects that are only that discipline come first
    const solo=p=>only.length===1&&p.tags.length===1?0:1;
    const list=P.filter(p=>p.tags.some(t=>only.includes(t))).sort((a,b)=>solo(a)-solo(b));
    grid.innerHTML=list.map((p,i)=>`<a class="card${p.featured&&i===0?' feature':''}" href="${url('work/'+p.slug+'.html')}" data-t="${esc(p.tags.join('|'))}">
      <div class="vid"><video ${vsrc(p)} muted loop playsinline preload="none" aria-hidden="true"></video><span class="go">View project &rarr;</span></div>
      <div class="meta"><h3>${esc(p.name)}</h3><span>${esc(p.kind)}</span></div>
      <div class="tags">${p.tags.map(t=>`<b>${esc(t)}</b>`).join('')}</div></a>`).join('');
    const strip=$(`[data-strip-for="${grid.id}"]`);
    if(!strip)return;
    const cats=['All',...only.filter(c=>list.some(p=>p.tags.includes(c)))];
    strip.setAttribute('role','group');
    strip.innerHTML=cats.map((c,i)=>`<button type="button" aria-pressed="${i===0}" data-c="${esc(c)}">${esc(c==='All'?'All work':c)}<sup>${c==='All'?list.length:list.filter(p=>p.tags.includes(c)).length}</sup></button>`).join('');
    strip.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      $$('button',strip).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      const c=b.dataset.c;
      $$('.card',grid).forEach(k=>{k.hidden=!(c==='All'||k.dataset.t.split('|').includes(c))});
    });
  });

  /* About page: one line per project */
  const wl=$('[data-worklist]');
  if(wl)wl.innerHTML=P.map(p=>`<a href="${url('work/'+p.slug+'.html')}"><strong>${esc(p.name)}</strong><span>${esc(p.line)}</span><i>${esc(p.tags.join(', '))}</i></a>`).join('');
  const ab=$('[data-about]'),A=SITE.about||{};
  if(ab&&A.paragraphs&&A.paragraphs.length){
    const h1=$('[data-about-headline]');if(h1&&A.headline)h1.innerHTML=esc(A.headline).replace(/move\.?$/,m=>`<em>${m.replace('.','')}</em>${m.endsWith('.')?'.':''}`);
    const tl=$('[data-about-title]');if(tl&&A.title_line)tl.firstChild.textContent=A.title_line+' ';
    const av=$('.avail');if(av&&A.open_to_work===false)av.hidden=true;
    ab.innerHTML=A.paragraphs.map(t=>`<p>${esc(t)}</p>`).join('');
  }
  if(PHOTO)$$('[data-photo]').forEach(f=>f.innerHTML=`<img src="${url(PHOTO)}" alt="Dili">`);
  if(local)document.documentElement.classList.add('local');

  /* Footer */
  const foot=$('#site-foot');
  if(foot){
    foot.className='foot';
    foot.innerHTML=`<div class="foot-in">
      <div class="foot-top"><a class="logo" href="${url('index.html')}">dili</a>
        <nav aria-label="Footer">${NAV.map(([t,h])=>`<a href="${url(h)}">${t}</a>`).join('')}</nav></div>
      <div class="foot-bot"><span>&copy; ${new Date().getFullYear()} Dili. Brand, motion and 3D, Lagos.</span>
        <nav aria-label="Social"><a data-link="email">Email</a><a data-link="linkedin">LinkedIn</a><a data-link="behance">Behance</a><a data-link="instagram">Instagram</a><a data-link="x">X</a><a data-link="resume">Resume</a></nav></div>
    </div>`;
  }

  /* Links: fill from LINKS, hide the empty ones */
  $$('[data-link]').forEach(a=>{
    let u=LINKS[a.dataset.link];
    if(!u&&a.dataset.link==='call'&&LINKS.email)u=LINKS.email+'?subject='+encodeURIComponent('Booking a call');
    if(u){a.href=u;if(u.startsWith('http')){a.target='_blank';a.rel='noopener'}}
    else a.hidden=true;
  });

  /* Loops play only while on screen, never under reduced motion */
  const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting&&!quiet)v.play().catch(()=>{});else v.pause()}),{threshold:.2});
  $$('.card video,.next video,.gallery video[loop],.portrait video,.tile video').forEach(v=>io.observe(v));

  // Loops only start loading when they are close, so the film at the top gets the connection first
  const near=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const v=e.target;if(v.dataset.poster)v.poster=v.dataset.poster;if(!slow&&!quiet&&!v.closest('.film'))v.preload='metadata';near.unobserve(v)}}),{rootMargin:'500px'});
  $$('video[data-clip]').forEach(v=>near.observe(v));

  // A clip that is meant to play but has waited 8 seconds moves to its light version. When a second clip
  // struggles too, the connection is slow and every clip moves.
  let stalls=0;
  const goLite=one=>{
    if(++stalls>1){slow=true;try{sessionStorage.slowNet='1'}catch(e){}}
    (slow?$$('video[data-clip]'):[one]).forEach(v=>{
      const L=LITE[v.dataset.clip],want=L&&L.m?url(L.m)+v.dataset.t:clip(v.dataset.clip,v.dataset.t);
      if(v.src===new URL(want,location.href).href||(v.readyState===4&&!v.paused))return;
      const at=v.currentTime,on=!v.paused;v.src=want;
      if(at>.5&&!v.dataset.t)v.addEventListener('loadedmetadata',()=>{v.currentTime=at},{once:true});
      if(on)v.play().catch(()=>{});
    });
  };
  const waits=new WeakMap();
  const wait=e=>{const v=e.target;if(slow||net.effectiveType||!v.dataset||!LITE[v.dataset.clip]||/\/lite\//.test(v.src))return;if(waits.get(v))return;waits.set(v,setTimeout(()=>{waits.delete(v);if(!v.paused&&v.readyState<3&&!document.hidden)goLite(v)},8000))};
  ['play','waiting'].forEach(n=>document.addEventListener(n,wait,true));
  document.addEventListener('playing',e=>{clearTimeout(waits.get(e.target));waits.delete(e.target)},true);
  $$('video[data-clip]').forEach(v=>{if(v.autoplay||!v.paused)wait({target:v})});

  /* Homepage reel */
  const reel=$('#reel'),snd=$('#snd');
  if(reel){
    if(slow&&!reel.src&&LITE[reel.dataset.clip])reel.src=clip(reel.dataset.clip);
    if(still){reel.removeAttribute('autoplay');reel.pause();const hold=()=>{reel.currentTime=5};reel.readyState?hold():reel.addEventListener('loadedmetadata',hold,{once:true})} // rests on the title, the first frame is black
    else if(!lean){const go=()=>reel.play().catch(()=>{});reel.addEventListener('canplay',go,{once:true});go()}
    // Silent play skips the reel's end card
    const IN=0,OUT=62;
    const skip=()=>{if(reel.muted&&!still&&!reel.seeking&&(reel.currentTime<IN-.1||reel.currentTime>OUT)&&reel.seekable.length&&reel.seekable.end(0)>IN)reel.currentTime=IN};
    reel.addEventListener('timeupdate',skip);reel.addEventListener('loadedmetadata',skip);
    snd&&snd.addEventListener('click',()=>{
      const on=reel.muted;reel.muted=!on;
      if(on){reel.currentTime=0;reel.play().catch(()=>{})}
      snd.setAttribute('aria-pressed',String(on));snd.textContent=on?'Mute reel':'Play reel with sound';
    });
  }
}
