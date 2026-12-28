// PNG do Blender -> webp aparado, e ícones do app
const sharp=require('sharp'),fs=require('fs'),dir=process.argv[2];
(async()=>{fs.mkdirSync('public/arte',{recursive:true});
for(const f of fs.readdirSync(dir)){if(f==='j_rolha.png')continue;const n=f.replace('.png','');const t=n.startsWith('av_')?320:n.startsWith('arma')?720:480;
 await sharp(dir+'/'+f).trim({threshold:4}).resize(t,t,{fit:'inside'}).webp({quality:86}).toFile(`public/arte/${n}.webp`)}
const l=await sharp(dir+'/logo.png').trim({threshold:4}).toBuffer();
for(const [n,t,p] of [['icone-192',192,.8],['icone-512',512,.8],['icone-mask',512,.62],['icone-apple',180,.78]]){const w=Math.round(t*p);const b=await sharp(l).resize(w,w,{fit:'inside'}).toBuffer({resolveWithObject:true});
 await sharp({create:{width:t,height:t,channels:3,background:'#ddf3c8'}}).composite([{input:b.data,left:Math.round((t-b.info.width)/2),top:Math.round((t-b.info.height)/2)}]).png().toFile(`public/${n}.png`)}
})()
