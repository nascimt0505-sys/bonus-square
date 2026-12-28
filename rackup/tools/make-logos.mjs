// Makes every app icon from the drawings in web/logos.js: Android's icons and manifest entries, and the web icons with a manifest for each.
// Run: node tools/make-logos.mjs   (needs Playwright, to draw the pictures)
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import '../web/logos.js';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=fileURLToPath(new URL('..',import.meta.url)),web=root+'web/',main=root+'android/app/src/main/',res=main+'res/',{LOGOS,svg}=globalThis.LOGO;
const NS='xmlns:android="http://schemas.android.com/apk/res/android"',put=(f,s)=>{mkdirSync(f.slice(0,f.lastIndexOf('/')),{recursive:true});writeFileSync(f,s)};
const first=LOGOS[0][0],others=LOGOS.slice(1);

for(const [id,,bg,art] of LOGOS){
  // Phones show the middle two thirds, so the gradient runs over that part, as in logos.js.
  put(`${res}drawable/logo_${id}_bg.xml`,Array.isArray(bg)
    ?`<layer-list ${NS}><item><shape><solid android:color="${bg[1]}"/></shape></item><item android:bottom="18dp"><shape><solid android:color="${bg[0]}"/></shape></item><item android:top="18dp" android:bottom="18dp"><shape><gradient android:angle="270" android:startColor="${bg[0]}" android:endColor="${bg[1]}"/></shape></item></layer-list>\n`
    :`<shape ${NS}><solid android:color="${bg}"/></shape>\n`);
  put(`${res}drawable/logo_${id}_fg.xml`,`<vector ${NS} android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
${art.map(a=>`  <group android:translateX="${54+a.x}" android:translateY="${54+a.y}" android:rotation="${a.r}" android:scaleX="${a.k}" android:scaleY="${a.k}">
${a.p.map(p=>`    <path android:pathData="${p.d}"${p.f?` android:fillColor="${p.f}"`:''}${p.s?` android:strokeColor="${p.s}" android:strokeWidth="${p.w}" android:strokeLineCap="round" android:strokeLineJoin="round"`:''}/>`).join('\n')}
  </group>`).join('\n')}
</vector>\n`);
  put(`${res}mipmap-anydpi-v26/logo_${id}.xml`,`<adaptive-icon ${NS}><background android:drawable="@drawable/logo_${id}_bg"/><foreground android:drawable="@drawable/logo_${id}_fg"/></adaptive-icon>\n`);
}
put(`${res}values/logos.xml`,`<resources><string-array name="logo_ids" translatable="false">${LOGOS.map(l=>`<item>${l[0]}</item>`).join('')}</string-array></resources>\n`);
const entry=id=>`    <activity-alias android:name=".${id==first?'MainActivity':'Logo_'+id}" android:targetActivity=".AppActivity" android:exported="true" android:enabled="${id==first}" android:icon="@mipmap/logo_${id}" android:roundIcon="@mipmap/logo_${id}">
      <intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter></activity-alias>\n`;
const mf=main+'AndroidManifest.xml';
writeFileSync(mf,readFileSync(mf,'utf8').replace(/(<!-- logos -->\n)[^]*?( *<!-- \/logos -->)/,(_,a,b)=>a+LOGOS.map(l=>entry(l[0])).join('')+b));

const browser=await chromium.launch(),page=await browser.newPage();
const png=async(id,size,view,file,css='')=>{await page.setViewportSize({width:size,height:size});
  await page.setContent(`<style>*{margin:0}html{background:none}svg{display:block;width:100vw;height:100vh;${css}}</style>${svg(id,view)}`);mkdirSync(file.slice(0,file.lastIndexOf('/')),{recursive:true});await page.screenshot({path:file,omitBackground:true})};
const base=JSON.parse(readFileSync(web+'manifest.webmanifest','utf8'));
for(const [id] of LOGOS)await png(id,192,72,`${res}mipmap-xxxhdpi/logo_${id}.png`,'border-radius:22%');// Android 7, which has no adaptive icons
// Some phones cut web icons to a circle, so they show a little more around the drawing. The first logo keeps its icon-192.png and icon-512.png.
for(const [id] of others){for(const n of [192,512])await png(id,n,80,`${web}logo-${id}-${n}.png`);
  writeFileSync(`${web}logo-${id}.webmanifest`,JSON.stringify({...base,icons:base.icons.map(i=>({...i,src:i.src.replace('icon-',`logo-${id}-`)}))})+'\n')}
await browser.close();
