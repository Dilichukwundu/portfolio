// Cloudflare Pages build. Cloudflare runs "npm run build" on every push to main and publishes the dist folder.
// 1. makes the pages from content/ (tools/make-project-pages.js), with this site's own address in the link cards
// 2. copies the site to dist
// 3. makes smaller copies of every picture, so phones do not download the full size
const fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');
const root = path.join(__dirname, '..'), dist = path.join(root, 'dist');
const LIMIT = 25 * 1024 * 1024; // Cloudflare Pages refuses larger files
const WIDTHS = [480, 828, 1280, 1920];

// https://<hash>.<project>.pages.dev becomes https://<project>.pages.dev/ ; set SITE_URL in Cloudflare when there is a custom domain
const site = (process.env.SITE_URL || (process.env.CF_PAGES_URL || 'https://dinduportfolio.pages.dev').replace(/^https:\/\/[^.]+\.([^.]+\.pages\.dev)/, 'https://$1')).replace(/\/*$/, '/');

const walk = d => fs.readdirSync(d, {withFileTypes: true}).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const rel = f => path.relative(root, f).replace(/\\/g, '/');

(async () => {
  const sharp = require('sharp');
  fs.rmSync(dist, {recursive: true, force: true});
  fs.mkdirSync(dist);

  // Smaller pictures: assets/sized/<width>/<same path>.webp
  const sized = {};
  const pics = ['assets/img', 'assets/playground'].filter(d => fs.existsSync(path.join(root, d))).flatMap(d => walk(path.join(root, d)))
    .filter(f => /\.(webp|jpe?g|png)$/i.test(f) && !/\/share\//.test(rel(f)));
  const queue = [...pics];
  const work = async () => {
    for (let f; (f = queue.shift());) {
      try {
        const m = await sharp(f, {limitInputPixels: false}).metadata();
        if ((m.pages || 1) > 1) continue; // moving pictures stay as they are
        const w0 = (m.orientation || 1) > 4 ? m.height : m.width, list = WIDTHS.filter(w => w < w0);
        for (const w of list) {
          const out = path.join(dist, 'assets/sized', String(w), rel(f).replace('assets/', '') + '.webp');
          fs.mkdirSync(path.dirname(out), {recursive: true});
          await sharp(f, {limitInputPixels: false}).rotate().resize(w).webp({quality: 85}).toFile(out);
        }
        sized[rel(f)] = [w0, ...list];
      } catch (e) { console.warn(`Left as it is: ${rel(f)} (${e.message})`); }
    }
  };
  await Promise.all([work(), work(), work()]);

  fs.writeFileSync(path.join(dist, 'sized.json'), JSON.stringify(sized));
  execFileSync(process.execPath, [path.join(__dirname, 'make-project-pages.js')], {stdio: 'inherit', env: {...process.env, SITE_URL: site, SIZED: path.join(dist, 'sized.json')}});
  fs.unlinkSync(path.join(dist, 'sized.json'));

  const items = [...fs.readdirSync(root).filter(f => f.endsWith('.html') && f !== 'index-v4-layout.html'), 'work', 'js', 'css', 'assets', 'admin', 'content', '_redirects', '_headers'];
  for (const i of items) if (fs.existsSync(path.join(root, i))) fs.cpSync(path.join(root, i), path.join(dist, i), {recursive: true});

  // A file over the limit would stop the whole site from publishing, so leave it out and say so
  for (const f of walk(dist)) if (fs.statSync(f).size > LIMIT) {
    console.warn(`TOO BIG for Cloudflare (over 25 MB), left out: ${path.relative(dist, f)}`);
    fs.unlinkSync(f);
  }

  // The editor: this address, sign in with a GitHub token, and every save publishes (500 a month are free)
  const cfg = path.join(dist, 'admin/config.yml');
  fs.writeFileSync(cfg, fs.readFileSync(cfg, 'utf8')
    .replace(/https:\/\/dinduportfolio\.netlify\.app/g, site.replace(/\/$/, ''))
    .replace(/^  skip_ci: true\r?$/m, '  auth_methods: [token]'));
  console.log(`Ready: ${walk(dist).length} files for ${site}`);
})().catch(e => { console.error(e); process.exit(1); });
