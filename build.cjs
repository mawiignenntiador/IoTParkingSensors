const fs=require('fs')
const js=require('esbuild').buildSync({entryPoints:['src/main.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
fs.writeFileSync('index.html',fs.readFileSync('src/template.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/gi,'<\\/script')))
