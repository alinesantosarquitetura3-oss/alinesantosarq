// Gera assets/cafezinho-logo-nNN.png: logo do Cafezinho com a linha da edição ("Nº X, MÊS DE ANO").
// Uso: node logo-edicao.js 02 "Dezembro de 2026" <pasta com jost-latin-300-normal.woff2>
// Requer python3 + Pillow. Parâmetros calibrados para reproduzir a linha original da Nº 01.
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');const {execFileSync}=require('child_process');
const [num,mes,fontDir,sizeArg,spaceArg]=process.argv.slice(2);
const root=path.resolve(__dirname,'../..');
const size=+(sizeArg||25), space=+(spaceArg||8.4);
const txt=`Nº${parseInt(num,10)}, ${mes.toUpperCase()}`;
const tmp=path.join(require('os').tmpdir(),'logo-edicao.html');
fs.writeFileSync(tmp,`<html><head><style>@font-face{font-family:J;src:url('file://${path.join(fontDir,'jost-latin-300-normal.woff2')}')}
body{margin:0;background:transparent}.t{position:absolute;left:0;top:0;font:300 ${size}px J;letter-spacing:${space}px;color:#fff;white-space:nowrap;line-height:1}</style></head>
<body><div class="t">${txt}</div></body></html>`);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:80}});
await p.goto('file://'+tmp);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);
const txtPng=path.join(require('os').tmpdir(),'logo-txt.png');await p.screenshot({path:txtPng,omitBackground:true});await b.close();
const out=path.join(root,'assets',`cafezinho-logo-n${String(num).padStart(2,'0')}.png`);
execFileSync('python3',['-c',`
from PIL import Image
base=Image.open('${root}/assets/cafezinho-logo.png').convert('RGBA')
t=Image.open('${txtPng}').convert('RGBA'); t=t.crop(t.split()[3].getbbox())
clear=Image.new('RGBA',(base.width-205,base.height-199),(0,0,0,0)); base.paste(clear,(205,199))
base.alpha_composite(t,(217,203)); base.save('${out}')
print(t.size)`],{stdio:'inherit'});console.log(out)})();
