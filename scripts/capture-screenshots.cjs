const { chromium } = require('playwright');
const fs = require('node:fs');
(async () => {
  fs.mkdirSync('screenshots', {recursive:true});
  const browser = await chromium.launch({headless:true});
  const page = await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1.5});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.waitForFunction(()=>document.querySelector('#metrics').children.length===8);
  await page.screenshot({path:'screenshots/01-workspace.png',fullPage:true});
  await page.locator('#soil').screenshot({path:'screenshots/02-soil.png'});
  await page.locator('#loadpanel').screenshot({path:'screenshots/03-loading.png'});
  await page.locator('#pvd').screenshot({path:'screenshots/04-pvd-section.png'});
  await page.locator('#results').screenshot({path:'screenshots/05-results.png'});
  await page.locator('#sensitivity').screenshot({path:'screenshots/06-sensitivity.png'});
  await page.locator('#aexample').click();
  await page.waitForFunction(()=>document.querySelector('#asaoka').textContent.includes('ultimate'));
  await page.locator('#amon').click();
  const table = page.locator('#asensitivity');
  if(await table.locator('thead th').count()!==7) throw Error('Expected seven sampling sensitivity columns');
  if(await table.locator('tbody tr').count()<4) throw Error('Missing sensitivity rows');
  for(const width of [1440,1024,768,390]){
    await page.setViewportSize({width,height:1000});
    const layout=await table.evaluate(t=>{const w=t.parentElement,sec=t.closest('section');return {table:t.scrollWidth,wrapper:w.clientWidth,wrapperRight:w.getBoundingClientRect().right,sectionRight:sec.getBoundingClientRect().right,scroll:getComputedStyle(w).overflowX}});
    if(layout.wrapperRight>layout.sectionRight+1)throw Error('Sensitivity wrapper overflows monitoring section at '+width);
    if(width>=768&&layout.table>layout.wrapper+1)throw Error('Sensitivity table requires scrolling at '+width);
    if(layout.table>layout.wrapper+1&&!['auto','scroll'].includes(layout.scroll))throw Error('Sensitivity overflow not scrollable at '+width);
  }
  await page.setViewportSize({width:1440,height:1000});
  await page.locator('.monitor-interval').screenshot({path:'screenshots/08-interval-sensitivity.png'});
  await page.locator('#monitor').screenshot({path:'screenshots/07-asaoka.png'});
  await browser.close();
  if(errors.length)throw Error(errors.join('\n'));
})().catch(e=>{console.error(e);process.exitCode=1});
