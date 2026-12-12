import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'assets', 'demo-architecture-v4', 'images');
fs.mkdirSync(out, { recursive: true });
const doc = (a, b, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="light" x2="1" y2="1"><stop stop-color="#ffe0a3"/><stop offset="1" stop-color="#b86635"/></linearGradient></defs><rect width="1600" height="1000" fill="url(#sky)"/>${body}</svg>`;
const facade = (x, y, w, h, cols, rows) => {
  let s = `<g transform="translate(${x} ${y}) skewX(-7)"><rect width="${w}" height="${h}" fill="#293137"/>`;
  const cw = w / cols, ch = h / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const lit = (i * 3 + j * 5) % 7 < 3;
    s += `<rect x="${(i * cw + 5).toFixed(1)}" y="${(j * ch + 5).toFixed(1)}" width="${(cw - 10).toFixed(1)}" height="${(ch - 10).toFixed(1)}" fill="${lit ? 'url(#light)' : '#71828a'}"/>`;
  }
  return s + `<rect width="${w}" height="${h}" fill="none" stroke="#c9d0cf" stroke-width="8"/></g>`;
};
const scenes = {
  'sanya-exterior': doc('#91a9b8', '#435761', `<rect y="770" width="1600" height="230" fill="#26382f"/>${facade(330, 150, 1050, 650, 8, 5)}<path d="M220 830h1200" stroke="#c4d0d0" stroke-width="3"/>`),
  'sanya-interior': doc('#c9b899', '#ece7db', `${facade(40, 30, 620, 880, 4, 6)}<path d="M-100 1060C240 830 320 740 570 620C810 505 1000 395 1100 120L1370 40C1260 450 1050 690 760 820C520 925 400 1010 340 1100Z" fill="#f4f3ee"/><path d="M80 980C380 800 510 730 750 610C950 510 1110 390 1190 180" fill="none" stroke="#b7b9b5" stroke-width="12"/><g stroke="#a9aaa4" stroke-width="4">${Array.from({length:14},(_,i)=>`<path d="M${170+i*48} ${900-i*34}l120-32"/>`).join('')}</g>`),
  'qingdao-facade': doc('#8eb7e4', '#d9e7f4', `${Array.from({length:15},(_,i)=>`<rect x="${100+i*100}" y="${120+(i%3)*35}" width="72" height="${700-(i%3)*35}" fill="${i%2?'#d7dce0':'#f4f5f2'}" stroke="#a2abb2" stroke-width="3"/>`).join('')}<path d="M810 280h430v260H810z" fill="#3c566a"/><path d="M1060 600l-280 400h280z" fill="#33485a"/>`),
  'sanlitun-office': doc('#c6cdd0', '#f0f1ef', `<path d="M0 0l600 1000H0z" fill="#9ba6ab"/><path d="M1600 0L950 1000h650z" fill="#b8c0c3"/><path d="M1000 180h240v650h-240z" fill="#a64028" opacity=".86"/><path d="M710 170h170v680H710z" fill="#e6e8e7" opacity=".8"/><g fill="#25292b"><circle cx="800" cy="470" r="22"/><path d="M780 500h40l25 220h-65z"/><circle cx="540" cy="510" r="20"/><path d="M520 535h40l20 190h-60z"/></g><path d="M600 930h450" stroke="#fff" stroke-width="8" opacity=".6"/>`),
  'hongmeng-facade': doc('#a9c8e8', '#e2e9ef', `${Array.from({length:8},(_,i)=>`<path d="M${i*205-40} ${180+(i%2)*45}l180-55v660l-180 35z" fill="${i%2?'#8f3325':'#bd4930'}"/>`).join('')}<path d="M0 860h1600v140H0z" fill="#293135"/>${Array.from({length:7},(_,i)=>`<rect x="${130+i*205}" y="470" width="100" height="330" fill="#25343d"/>`).join('')}`),
  'future-city': doc('#dce7e6', '#f7f4ee', `<g stroke="#b4c4c5" stroke-width="5">${Array.from({length:10},(_,i)=>`<path d="M${i*170} 0l220 420"/>`).join('')}</g><rect x="530" y="180" width="520" height="560" fill="#a83229"/>${facade(570, 210, 440, 490, 5, 6)}<path d="M0 820h1600v180H0z" fill="#ccd5cd"/>${Array.from({length:16},(_,i)=>`<circle cx="${80+i*97}" cy="${760-(i%3)*40}" r="${65+(i%4)*12}" fill="${i%2?'#59775d':'#78917a'}"/>`).join('')}`),
  'kunming-market': doc('#4c5d73', '#bf9970', `<rect y="760" width="1600" height="240" fill="#263c32"/><rect x="510" y="300" width="580" height="480" fill="#232b31"/><rect x="560" y="350" width="480" height="380" fill="url(#light)"/><path d="M420 800h760" stroke="#d9c8a0" stroke-width="10"/>${Array.from({length:12},(_,i)=>`<path d="M${i*145-30} 850l60-480 55 480z" fill="${i%2?'#263a31':'#314a3b'}"/>`).join('')}<path d="M560 800l-250 200M1040 800l250 200" stroke="#9a9c91" stroke-width="8"/>`),
  'studio-team': doc('#b8c8d0', '#e5e3dc', `<path d="M0 520h1600v480H0z" fill="#6e716c"/>${Array.from({length:14},(_,i)=>`<rect x="${i*125}" y="${420-(i%4)*70}" width="86" height="${100+(i%4)*70}" fill="${i%2?'#7f9099':'#9faeb5'}"/>`).join('')}<path d="M0 700h1600v300H0z" fill="#4d514a"/>${Array.from({length:5},(_,i)=>`<g transform="translate(${280+i*230} ${690-(i%2)*30})"><circle r="24" cy="-120" fill="#252a2b"/><path d="M-25-90h50l18 160h-65z" fill="#252a2b"/></g>`).join('')}<path d="M100 830h1400" stroke="#979b91" stroke-width="8"/>`),
  'pavilion-model': doc('#e8e6df', '#fbfaf5', `<path d="M0 760h1600v240H0z" fill="#dedbd2"/><path d="M380 680l480-400 430 400z" fill="#f4f2eb" stroke="#b9b8ae" stroke-width="6"/><path d="M480 620h720v180H480z" fill="#f7f6f1" stroke="#b9b8ae" stroke-width="5"/><path d="M570 400l90-90 90 90v210H570zM850 360l90-90 90 90v210H850z" fill="none" stroke="#a9aaa3" stroke-width="5"/>${Array.from({length:7},(_,i)=>`<g transform="translate(${280+i*170} ${720-(i%2)*35})"><circle r="16" cy="-55" fill="#d75576"/><path d="M-12-35h24l10 70h-44z" fill="#d75576"/></g>`).join('')}<path d="M200 850h1200" stroke="#c4c0b6" stroke-width="5"/>`)
};
for (const [name, svg] of Object.entries(scenes)) fs.writeFileSync(path.join(out, `${name}.svg`), svg);
console.log(`Generated ${Object.keys(scenes).length} original SVG assets in ${out}`);
