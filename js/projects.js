/* Projects data. One entry per project; the order here is the order on the site.
   To add a project: add an entry below, put its loop in assets/video/<video>.mp4,
   then run  node tools/make-project-pages.js  (or copy any file in work/ and rename it to <slug>.html).

   Fields
   slug      page address: work/<slug>.html
   name      project name
   kind      short label under the tile
   line      one-line description at the top of the project page
   tags      any of: 'Brand Identity', 'Graphic Design', 'Motion', '3D'
   video     file name in assets/video (without .mp4): the short silent loop
   film      optional full-length film WITH sound (assets/video/full/<slug>.mp4); adds a "Play with sound" button. Leave out if the source has no audio.
   t         second the still frame is taken from (so no tile opens on a blank frame)
   role      what Dili did
   deliver   list of deliverables
   media     more stills or clips for the project page: {src:'assets/img/x.webp', alt:'...'} or {video:'assets/video/x.mp4', alt:'...'}
   confirm   true while the words are Claude's guesses. Shows a small "Dili to confirm" badge on local preview only.
             Delete the line once Dili has checked the entry. Never add client results or quotes that are not real. */
window.PROJECTS = [
  {slug:'vent', film:'assets/video/full/vent.mp4', name:'Vent', kind:'Crypto app', video:'vent', t:6,
   tags:['Graphic Design','Motion','3D'],
   line:'Launch motion and 3D visuals for a crypto app.',
   role:'Motion and 3D designer',
   deliver:['Launch film','3D app and coin renders','Social graphics'],
   media:[], confirm:true},

  {slug:'mooon', name:'Mooon', kind:'Fintech card', video:'moon', t:4,
   tags:['Brand Identity','Motion','3D'],
   line:'Brand identity and a 3D card launch for a fintech card product.',
   role:'Brand, motion and 3D designer',
   deliver:['Brand identity','3D card renders','Launch film'],
   media:[], confirm:true},

  {slug:'krwq', film:'assets/video/full/krwq.mp4', name:'KRWQ', kind:'Stablecoin', video:'krwq', t:6,
   tags:['Motion'],
   line:'A brand film introducing a Korean won stablecoin.',
   role:'Motion designer',
   deliver:['Brand film','Social cutdowns'],
   media:[], confirm:true},

  {slug:'send', film:'assets/video/full/send.mp4', name:'Send', kind:'Payments app', video:'send', t:2.4,
   tags:['Motion'],
   line:'App launch motion for a payments product.',
   role:'Motion designer',
   deliver:['App launch film','UI motion','Social cutdowns'],
   media:[], confirm:true},

  {slug:'unifai', film:'assets/video/full/unifai.mp4', name:'UnifAI', kind:'AI agents', video:'unifai', t:2.4,
   tags:['Motion'],
   line:'A product film for an AI agents platform.',
   role:'Motion designer',
   deliver:['Product film','UI motion'],
   media:[], confirm:true},

  {slug:'salypay-ai', film:'assets/video/full/salypay-ai.mp4', name:'Salypay AI', kind:'Fintech app', video:'salypay', t:6,
   tags:['Motion'],
   line:'App launch motion for an AI-powered fintech app.',
   role:'Motion designer',
   deliver:['App launch film','UI motion'],
   media:[], confirm:true},

  {slug:'tradepal-ai', film:'assets/video/full/tradepal-ai.mp4', name:'Tradepal AI', kind:'AI trading', video:'tradepal', t:6,
   tags:['Brand Identity','Motion'],
   line:'Logo and launch film for an AI trading assistant.',
   role:'Brand and motion designer',
   deliver:['Logo','Logo animation','Launch film'],
   media:[], confirm:true},

  {slug:'hackrowd', film:'assets/video/full/hackrowd.mp4', name:'Hackrowd', kind:'Security', video:'hackrowd', t:2.4,
   tags:['Motion'],
   line:'An explainer film for a security platform.',
   role:'Motion designer',
   deliver:['Explainer film','Social cutdowns'],
   media:[], confirm:true},

  {slug:'glona', name:'Glona', kind:'Brand identity', video:'glona', t:1,
   tags:['Brand Identity'],
   line:'A bold, yellow-and-black brand identity built around a single G mark.',
   role:'Brand designer',
   deliver:['Logo and mark','Colour and type','Brand guidelines'],
   media:[], confirm:true},

  {slug:'pryse', name:'Pryse', kind:'Shopping', video:'pryse', t:1,
   tags:['Brand Identity','Graphic Design'],
   line:'Brand and campaign graphics for a shopping app.',
   role:'Brand and graphic designer',
   deliver:['Brand identity','Campaign ads','Social graphics'],
   media:[], confirm:true},

  {slug:'silverline', name:'Silverline', kind:'Content studio', video:'silverline', t:1,
   tags:['Graphic Design'],
   line:'Graphics for a content studio and its rentable sets.',
   role:'Graphic designer',
   deliver:['Social graphics','Set catalogue'],
   media:[], confirm:true},

  {slug:'roost', name:'Roost', kind:'Real estate', video:'roost', t:4,
   tags:['Brand Identity','Motion'],
   line:'Brand identity and logo animation for a real estate company.',
   role:'Brand and motion designer',
   deliver:['Logo','Logo animation'],
   media:[], confirm:true},

  {slug:'aworan-ai', film:'assets/video/full/aworan-ai.mp4', name:'Aworan.ai', kind:'AI', video:'aworan', t:2.4,
   tags:['Motion'],
   line:'A brand film for an AI image product.',
   role:'Motion designer',
   deliver:['Brand film'],
   media:[], confirm:true}
];

/* Kind words. Leave empty until real quotes exist; the section stays hidden while it is empty.
   Example: {quote:'...', name:'Ada Obi', role:'Founder', company:'Mooon'} */
window.KIND_WORDS = [];
