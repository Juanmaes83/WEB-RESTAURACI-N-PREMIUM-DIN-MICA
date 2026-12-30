import {chromium,webkit} from 'playwright';
import fs from 'node:fs';
import {startServer} from './static-server.mjs';

const baselineMode=process.env.BASELINE==='1';
const local=await startServer(0);
const url=local.url;
const phase=baselineMode?'before':'after';
const cases=[
  {engine:'chromium',width:390,height:844},
  {engine:'chromium',width:1440,height:900},
  {engine:'webkit',width:390,height:844}
];
const report={
  phase,
  source:process.env.GITHUB_SHA||'local',
  date:new Date().toISOString(),
  limitations:[
    'Local cold browser contexts; not field Core Web Vitals.',
    'Cross-origin transferSize may be zero without Timing-Allow-Origin.',
    'WebKit is lab automation, not a physical iPhone.'
  ],
  runs:[]
};
const extType=name=>{
  const clean=name.split('?')[0].toLowerCase();
  if(/\.m?js$/.test(clean))return 'js';
  if(/\.css$/.test(clean))return 'css';
  if(/\.(png|webp|jpe?g|gif|svg|avif)$/.test(clean))return 'image';
  if(/\.(mp4|webm|mov)$/.test(clean))return 'video';
  if(/\.(woff2?|ttf|otf)$/.test(clean))return 'font';
  return 'other';
};
for(const spec of cases){
  const engine=spec.engine==='webkit'?webkit:chromium;
  const browser=await engine.launch({headless:true});
  const context=await browser.newContext({viewport:{width:spec.width,height:spec.height},reducedMotion:'no-preference'});
  const page=await context.newPage();
  const pageErrors=[],failed=[];
  page.on('pageerror',e=>pageErrors.push(String(e)));
  page.on('requestfailed',r=>failed.push({url:r.url(),error:r.failure()?.errorText||''}));
  await page.addInitScript(()=>{
    window.__hcVitals={cls:0,lcp:null};
    if('PerformanceObserver' in window){
      if(PerformanceObserver.supportedEntryTypes.includes('layout-shift'))new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__hcVitals.cls+=e.value}).observe({type:'layout-shift',buffered:true});
      if(PerformanceObserver.supportedEntryTypes.includes('largest-contentful-paint'))new PerformanceObserver(list=>{for(const e of list.getEntries())window.__hcVitals.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});
    }
  });
  await page.goto(url,{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig&&document.querySelectorAll('.orbit-dish').length>2,{timeout:30000});
  await page.waitForTimeout(1000);
  const metrics=await page.evaluate(()=>{
    const resources=performance.getEntriesByType('resource');
    const nav=performance.getEntriesByType('navigation')[0];
    return {
      resources:resources.map(r=>({name:r.name,transferSize:r.transferSize||0,decodedBodySize:r.decodedBodySize||0,duration:r.duration,initiatorType:r.initiatorType})),
      dcl:nav?.domContentLoadedEventEnd||0,
      load:nav?.loadEventEnd||0,
      cls:window.__hcVitals?.cls||0,
      lcp:window.__hcVitals?.lcp??null,
      domNodes:document.getElementsByTagName('*').length,
      studioOpen:document.body.classList.contains('studio-open'),
      mediaPolicy:{
        hero:(()=>{const n=document.querySelector('[data-media-host="hero"] img');return n&&{loading:n.loading,fetchPriority:n.fetchPriority,decoding:n.decoding,width:n.getAttribute('width'),height:n.getAttribute('height')}})(),
        below:[...document.querySelectorAll('[data-media-host="origin"] img,[data-media-host="atmosphere"] img,[data-media-host="chef"] img')].map(n=>({loading:n.loading,fetchPriority:n.fetchPriority,decoding:n.decoding})),
        dish:[...document.querySelectorAll('#orbit-stage img')].map(n=>({loading:n.loading,fetchPriority:n.fetchPriority,decoding:n.decoding})),
        fontSwap:[...document.styleSheets].some(s=>/assets\/fuentes\/css\//.test(s.href||'')&&[...s.cssRules].every(r=>r.style?.getPropertyValue('font-display')==='swap'))
      }
    };
  });
  const buckets={js:{count:0,bytes:0},css:{count:0,bytes:0},image:{count:0,bytes:0},video:{count:0,bytes:0},font:{count:0,bytes:0},other:{count:0,bytes:0}};
  for(const r of metrics.resources){const type=extType(r.name);buckets[type].count++;buckets[type].bytes+=r.transferSize||0;}
  const names=metrics.resources.map(r=>r.name.split('/').pop().split('?')[0]);
  const run={
    ...spec,
    requests:metrics.resources.length+1,
    transferBytes:metrics.resources.reduce((s,r)=>s+(r.transferSize||0),0),
    unmeasured:metrics.resources.filter(r=>!r.transferSize).length,
    buckets,dcl:metrics.dcl,load:metrics.load,lcp:metrics.lcp,cls:metrics.cls,domNodes:metrics.domNodes,
    initialStudioScripts:names.filter(n=>/studio|seo-geo-release-c-studio|seo-geo-studio|modules-studio/i.test(n)),
    initialOptionalModuleScripts:names.filter(n=>/class1[678]-|class20-modules/i.test(n)),
    initialInactiveEngineScripts:names.filter(n=>/class(?:7-editorial-flow|8-depth-carousel|9-anchor-scenes|10-orbital-food|11-pizza-slice|12-pizza-premium|14-scroll-traveler|19-motion-library|23-memories|25-beverage|26-anatomy)/i.test(n)),
    mediaPolicy:metrics.mediaPolicy,
    initialResources:names,
    pageErrors,failed
  };
  report.runs.push(run);
  await context.close();
  await browser.close();
}
local.server.close();
fs.mkdirSync('output/playwright/hardening-c',{recursive:true});
fs.writeFileSync(`output/playwright/hardening-c/${phase}.json`,JSON.stringify(report,null,2));
if(baselineMode)fs.writeFileSync('output/playwright/hardening-c/baseline-candidate.json',JSON.stringify(report,null,2));
console.log('HARDENING_C_METRICS='+JSON.stringify(report));
let failed=false;
if(report.runs.some(r=>r.pageErrors.length||r.failed.length))failed=true;
if(!baselineMode){
  const baselinePath='docs/hardening-c-baseline-2026-09-18.json';
  if(fs.existsSync(baselinePath)){
    const baseline=JSON.parse(fs.readFileSync(baselinePath,'utf8'));
    const comparisons=[];
    for(const run of report.runs){
      const before=baseline.runs.find(x=>x.engine===run.engine&&x.width===run.width&&x.height===run.height);
      if(!before)continue;
      const row={
        engine:run.engine,width:run.width,height:run.height,
        before:{requests:before.requests,js:before.jsRequests,images:before.imageRequests,bytes:before.transferBytes},
        after:{requests:run.requests,js:run.buckets.js.count,images:run.buckets.image.count,bytes:run.transferBytes},
        deltas:{
          requests:run.requests-before.requests,
          js:run.buckets.js.count-before.jsRequests,
          images:run.buckets.image.count-before.imageRequests,
          bytes:run.transferBytes-before.transferBytes
        }
      };
      comparisons.push(row);
      if(run.requests>before.requests-20)failed=true;
      if(run.buckets.js.count>before.jsRequests-15)failed=true;
      if(run.buckets.image.count>before.imageRequests-8)failed=true;
      if(run.initialOptionalModuleScripts.length!==0)failed=true;
      if(run.initialInactiveEngineScripts.length!==0)failed=true;
      if(run.initialStudioScripts.some(n=>/seo-geo-studio|release-c-studio|modules-studio|memories-studio|beverages-studio|anatomy-studio|studio-real-preview/i.test(n)))failed=true;
      if(run.mediaPolicy?.hero?.loading==='lazy')failed=true;
      if(run.mediaPolicy?.below?.some(x=>x.loading!=='lazy'))failed=true;
      if(run.mediaPolicy?.dish?.some(x=>x.loading!=='lazy'))failed=true;
      if(!run.mediaPolicy?.fontSwap)failed=true;
    }
    console.log('HARDENING_C_COMPARE='+JSON.stringify(comparisons));
  }
}
if(failed)process.exitCode=1;
