// Builds the site data and project pages from the content/ folder.
//   content/projects/<slug>.json  one file per project (edited in /admin or by hand)
//   content/home.json             homepage text, services, process, questions
//   content/pages/<page>.json     text of the other pages; shared.json is the menu, footer and project page labels
//   content/site.json             links, client names, kind words
// Writes js/projects.js (the data every page reads) and work/<slug>.html (one page per project).
// Cloudflare (tools/build-cloudflare.js) and Netlify (netlify.toml) run this on every deploy. Run it locally with:  node tools/make-project-pages.js
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const rel=p=>path.join(root,p);
const TAGS=['Brand Identity','Graphic Design','Motion','3D'];
const clean=s=>String(s||'').trim().replace(/^\/+/,'');          // CMS paths may start with "/"
const slugify=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g,'').trim().replace(/[\s_]+/g,'-').replace(/-+/g,'-');
const list=v=>Array.isArray(v)?v.map(x=>typeof x==='string'?x:(x&&(x.item||x.name||x.value))||'').filter(Boolean):String(v||'').split(/\n|,/).map(s=>s.trim()).filter(Boolean);
const problems=[];

const site=JSON.parse(fs.readFileSync(rel('content/site.json'),'utf8'));
const read=f=>fs.existsSync(rel(f))?JSON.parse(fs.readFileSync(rel(f),'utf8')):{};
const home=read('content/home.json'),shared=read('content/pages/shared.json'),about=read('content/pages/about.json');
const files=fs.readdirSync(rel('content/projects')).filter(f=>f.endsWith('.json'));
let projects=files.map(f=>{
  let j;
  try{j=JSON.parse(fs.readFileSync(rel('content/projects/'+f),'utf8'))}catch(e){problems.push(`${f}: not valid JSON (${e.message})`);return null}
  const slug=slugify(j.slug||f.replace(/\.json$/,''));
  if(!j.title)problems.push(`${f}: missing title`);
  if(!clean(j.loop_video))problems.push(`${f}: missing loop_video`);
  const tags=list(j.tags).filter(t=>TAGS.includes(t));
  if(!tags.length)problems.push(`${f}: needs at least one tag (${TAGS.join(', ')})`);
  return {
    slug, order:Number(j.order)||999, draft:!!j.draft,
    name:j.title||slug, kind:j.industry||'', client:j.client||'', year:j.year?String(j.year):'',
    line:j.one_liner||'', tags,
    video:clean(j.loop_video), t:Number(j.still_second)||0.5,
    film:clean(j.film_with_sound), portrait:clean(j.portrait_film), poster:clean(j.poster), share:clean(j.share_image), featured:!!j.featured,
    role:j.role||'', deliver:list(j.deliverables), description:j.description||'',
    media:(j.gallery||[]).filter(g=>g&&clean(g.file)).map(g=>{
      const file=clean(g.file),isVid=g.type==='video'||/\.(mp4|webm|mov)$/i.test(file);
      const o={alt:g.caption||'',full:!!g.full_width,tall:!!g.tall};return isVid?{video:file,...o}:{src:file,...o};
    }),
    mediaTitle:j.gallery_title||'',
    hiTitle:j.highlights_title||'',
    highlights:(j.highlights||[]).filter(h=>h&&h.title).map(h=>({title:h.title,text:h.text||''})),
    stats:(j.stats||[]).filter(s=>s&&s.value).map(s=>({value:String(s.value),label:s.label||''})),
    sections:(j.sections||[]).filter(s=>s&&s.heading).map(s=>({
      nav:s.nav||s.heading, heading:s.heading, text:s.text||'',
      swatches:(s.swatches||[]).filter(c=>c&&/^#[0-9a-f]{6}$/i.test(c.hex||'')).map(c=>({name:c.name||'',hex:c.hex})),
      groups:(s.groups||[]).filter(g=>g&&g.title).map(g=>({title:g.title,items:list(g.items)})),
      media:(s.media||[]).filter(m=>m&&clean(m.file)).map(m=>({type:m.type||'image',src:clean(m.file),poster:clean(m.poster),alt:m.caption||'',size:m.size||'half'}))
    })),
    confirm:!!j.needs_check
  };
}).filter(p=>p&&!p.draft).sort((a,b)=>a.order-b.order||a.name.localeCompare(b.name));

// Missing files are a warning, not a failure, so one bad upload never takes the site down
for(const p of projects)for(const f of [p.video,p.film,p.portrait,p.poster,p.share,...p.media.map(m=>m.src||m.video),...p.sections.flatMap(s=>s.media.flatMap(m=>[m.src,m.poster]))])
  if(f&&!/^https?:/.test(f)&&!fs.existsSync(rel(f)))problems.push(`${p.slug}: file not found: ${f}`);

// Playground: personal images and videos from content/playground.json
const pg=fs.existsSync(rel('content/playground.json'))?JSON.parse(fs.readFileSync(rel('content/playground.json'),'utf8')):{};
// Width / height read from the file itself, so "auto" tiles fit the picture. 0 when unknown.
function ratio(file){
  try{
    const b=fs.readFileSync(rel(file)),s=(a,z)=>b.toString('latin1',a,z);
    if(s(1,4)==='PNG')return b.readUInt32BE(16)/b.readUInt32BE(20);
    if(s(0,3)==='GIF')return b.readUInt16LE(6)/b.readUInt16LE(8);
    if(s(0,4)==='RIFF'&&s(8,12)==='WEBP'){
      const k=s(12,16);
      if(k==='VP8X')return (b.readUIntLE(24,3)+1)/(b.readUIntLE(27,3)+1);
      if(k==='VP8L'){const v=b.readUInt32LE(21);return ((v&0x3fff)+1)/(((v>>>14)&0x3fff)+1)}
      return (b.readUInt16LE(26)&0x3fff)/(b.readUInt16LE(28)&0x3fff);
    }
    if(b[0]===0xff&&b[1]===0xd8){
      let turned=false;
      for(let i=2;i<b.length-9;){
        if(b[i]!==0xff){i++;continue}
        const m=b[i+1],n=b.readUInt16BE(i+2);
        if(m===0xe1&&s(i+4,i+8)==='Exif'){ // phone photos can be stored sideways
          const t=i+10,le=s(t,t+2)==='II',r16=o=>le?b.readUInt16LE(o):b.readUInt16BE(o),r32=o=>le?b.readUInt32LE(o):b.readUInt32BE(o),d=t+r32(t+4);
          for(let e=0;e<r16(d);e++)if(r16(d+2+e*12)===0x112)turned=r16(d+10+e*12)>4;
        }
        if(m>=0xc0&&m<=0xcf&&![0xc4,0xc8,0xcc].includes(m)){const r=b.readUInt16BE(i+7)/b.readUInt16BE(i+5);return turned?1/r:r}
        i+=2+n;
      }
    }
    // MP4 and MOV: the picture track is the first one with a size
    for(let i=b.indexOf('tkhd');i>0;i=b.indexOf('tkhd',i+4)){
      const o=i+4+(b[i+4]?88:76),w=b.readUInt32BE(o),h=b.readUInt32BE(o+4);
      if(w&&h)return Math.abs(b.readInt32BE(o-32))>1000?h/w:w/h; // rotated phone clips
    }
  }catch(e){}
  return 0;
}
const PLAY={title:pg.title||'Playground',intro:pg.intro||'',items:(pg.items||[]).filter(i=>i&&clean(i.file)&&!i.hidden).map(i=>{
  const file=clean(i.file),r=ratio(file);
  if(!fs.existsSync(rel(file)))problems.push(`playground: file not found: ${file}`);
  const auto=!r?'small':r>=1.3?'wide':r<=.8?'tall':'small';
  return {src:file,video:/\.(mp4|webm|mov|m4v)$/i.test(file),caption:i.caption||'',size:['small','wide','tall','big'].includes(i.size)?i.size:auto};
})};

// Light versions and stills for slow connections: assets/video/lite/<name>.mp4 and .webp, made with ffmpeg
const lite={};
for(const f of ['assets/video/reel-v6-1080.mp4',...projects.flatMap(p=>[p.video,p.film,p.portrait,...p.media.map(m=>m.video),...p.sections.flatMap(s=>s.media.map(m=>m.src))]),...PLAY.items.map(i=>i.src)]){
  if(!f||!/\.(mp4|webm|mov|m4v)$/i.test(f))continue;
  const n='assets/video/lite/'+f.replace('assets/','').replace('video/','').replace(/\.[^.]+$/,'').replace(/[\/ ]/g,'-'),o={};
  if(fs.existsSync(rel(n+'.mp4')))o.m=n+'.mp4';
  if(fs.existsSync(rel(n+'.webp')))o.s=n+'.webp';
  if(o.m||o.s)lite[f]=o;
}

const L=site.links||{};
const http=u=>u&&!/^(https?:|mailto:)/.test(u)?'https://'+u:u;
const wa=u=>!u?'':/^\+?[\d\s()-]+$/.test(u)?'https://wa.me/'+u.replace(/\D/g,''):http(u);
const SITE={
  links:{
    email:L.email?(L.email.startsWith('mailto:')?L.email:'mailto:'+L.email):'',
    call:http(L.booking), whatsapp:wa(L.whatsapp), resume:http(L.resume),
    linkedin:http(L.linkedin), behance:http(L.behance), instagram:http(L.instagram), x:http(L.x)
  },
  photo:clean(site.photo),
  clients:(site.clients&&site.clients.length?site.clients:projects.map(p=>({name:p.name})))
    .map(c=>typeof c==='string'?{name:c}:{name:c.name||'',logo:clean(c.logo)}).filter(c=>c.name),
  open_to_work:about.open_to_work!==false
};
const out=`/* GENERATED by tools/make-project-pages.js from the content/ folder. Do not edit this file:
   edit the files in content/ instead (or use /admin). */
window.PROJECTS = ${JSON.stringify(projects.map(({order,draft,share,...p})=>p),null,1)};
window.KIND_WORDS = ${JSON.stringify(site.kind_words||[])};
window.SITE = ${JSON.stringify(SITE,null,1)};
window.LITE = ${JSON.stringify(lite)};${process.env.SIZED?`\nwindow.SIZED = ${fs.readFileSync(process.env.SIZED,'utf8')};`:''}
window.SHARED = ${JSON.stringify(shared,null,1)};
window.HOME = ${JSON.stringify(home,null,1)};
window.PLAYGROUND = ${JSON.stringify(PLAY,null,1)};
`;
fs.writeFileSync(rel('js/projects.js'),out);

// One small page per project. js/site.js fills it from the data.
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
// Link card shown when a page is shared (WhatsApp, LinkedIn, X...). Image, first one that exists: the project's
// "Link card image" from /admin, assets/img/share/<slug>.jpg (1200x630), the poster, the main card.
const SITE_URL=process.env.SITE_URL||'https://dinduportfolio.netlify.app/';
const HOME_MADE='assets/img/share/home.jpg',there=f=>f&&fs.existsSync(rel(f)),homeCard=there(clean(site.share_image))?clean(site.share_image):HOME_MADE;
const share=p=>{
  const own=`assets/img/share/${p.slug}.jpg`,img=[p.share,own,p.poster].find(there)||homeCard;
  const sized=img===own||img===HOME_MADE;
  return [['og:type','article'],['og:site_name','Dili'],['og:title',`${p.name}, ${p.kind}`],['og:description',p.line],['og:url',`${SITE_URL}work/${p.slug}.html`],
    ['og:image',SITE_URL+encodeURI(img)],...(sized?[['og:image:width','1200'],['og:image:height','630']]:[]),['og:image:alt',`${p.name} by Dili`]]
    .map(([k,v])=>`<meta property="${k}" content="${esc(v)}">`).join('\n')+'\n<meta name="twitter:card" content="summary_large_image">';
};
const page=p=>`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.name)}, Dili</title>
<meta name="description" content="${esc(p.name)}: ${esc(p.line)}">
${share(p)}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300..600;1,6..72,300..600&family=Geist:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../css/site.css">
</head>
<body data-page="project">
<!-- Generated by tools/make-project-pages.js. Edit the project in content/projects/${p.slug}.json, not here. -->
<header id="site-head" class="nav"></header>
<main id="main"><noscript><section class="band"><div class="wrap"><h1>${esc(p.name)}</h1><p>${esc(p.line)}</p></div></section></noscript></main>
<footer id="site-foot"></footer>
<script src="../js/projects.js"></script>
<script src="../js/site.js"></script>
</body>
</html>
`;
// The main pages share one card, set in /admin > Site settings
for(const n of ['index','work','brand','motion','3d','playground','about']){
  const f=rel(n+'.html'),W=n==='index'?home:n==='playground'?pg:read(`content/pages/${n}.json`);
  const was=fs.readFileSync(f,'utf8');
  const nl=was.includes('\r\n')?'\r\n':'\n',size=homeCard===HOME_MADE?`${nl}<meta property="og:image:width" content="1200">${nl}<meta property="og:image:height" content="630">`:'';
  // Words: a tag marked data-text="field" (or "part.field") gets its text from this page's file; an empty field hides the tag.
  // data-paragraphs="field" is the same for a list of paragraphs. A field that is missing leaves the page as it is.
  const words=t=>esc(t).replace(/\*([^*]+)\*/g,'<em>$1</em>');
  const get=k=>k.split('.').reduce((o,x)=>o==null?o:o[x],W);
  const seo=W.seo||{},meta=(h,at,v)=>v?h.replace(new RegExp(`(<meta ${at} content=")[^"]*`,'g'),(m,a)=>a+esc(v)):h;
  let now=was.replace(/<(\w+)([^>]*) data-text="([\w.]+)"([^>]*)>[\s\S]*?<\/\1>/g,(m,tag,a,k,b)=>{
      const v=get(k);if(v==null)return m;
      return `<${tag}${a} data-text="${k}"${b.replace(/ hidden\b/,'')}${v?'':' hidden'}>${words(v)}</${tag}>`})
    .replace(/(<(\w+)[^>]* data-paragraphs="(\w+)"[^>]*>)[\s\S]*?(\s*<\/\2>)/g,(m,open,tag,k,close)=>Array.isArray(get(k))?open+get(k).filter(Boolean).map(t=>`${nl}        <p>${words(t)}</p>`).join('')+close:m);
  if(seo.title)now=now.replace(/<title>[^<]*/,()=>'<title>'+esc(seo.title));
  now=meta(meta(meta(now,'property="og:title"',seo.title),'name="description"',seo.description),'property="og:description"',seo.description);
  now=now
    .replace(/<meta property="og:image" content="[^"]*">(\s*<meta property="og:image:(width|height)" content="\d+">)*/,()=>`<meta property="og:image" content="${esc(SITE_URL+encodeURI(homeCard))}">${size}`)
    .replace(/(<meta property="og:url" content=")https?:\/\/[^\/"]+\//,(m,a)=>a+SITE_URL);
  if(now!==was)fs.writeFileSync(f,now);
}
fs.mkdirSync(rel('work'),{recursive:true});
const keep=new Set(projects.map(p=>p.slug+'.html'));
for(const f of fs.readdirSync(rel('work'))){
  // remove pages of deleted or draft projects, but only pages this script made
  if(f.endsWith('.html')&&!keep.has(f)&&fs.readFileSync(rel('work/'+f),'utf8').includes('Generated by tools/make-project-pages.js'))fs.unlinkSync(rel('work/'+f));
}
for(const p of projects)fs.writeFileSync(rel(`work/${p.slug}.html`),page(p));
console.log(`Built ${projects.length} projects.`);
if(problems.length)console.warn('Check these:\n - '+problems.join('\n - '));
