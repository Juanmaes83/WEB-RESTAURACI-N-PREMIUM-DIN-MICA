import {chromium} from 'playwright';
const {alertMail}=await import(process.argv[2]+'/server/pos-out.mjs');
const m=alertMail({restaurantId:'demo',name:'Casa Marina',items:[{ref:'R7F3K2',kind:'sale',amountMinor:2900,waiting:false},{ref:'R8M1QD',kind:'sale',amountMinor:3450,waiting:true},{ref:'R5TT01',kind:'refund',amountMinor:500,waiting:true}]},'https://demo.invalid');
const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:700},deviceScaleFactor:2});
await p.setContent(`<body style="margin:0;background:#e9e4d8;padding:16px"><p style="font:14px/1.4 Arial;margin:0 0 12px;color:#5f594e">Asunto: <b>${m.subject}</b></p>${m.html}`);
await p.screenshot({path:process.argv[3],fullPage:true});await b.close();console.log(m.text);
