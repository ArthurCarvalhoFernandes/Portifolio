import {readdirSync,readFileSync,existsSync} from 'node:fs';
import {join,relative} from 'node:path';
import {gzipSync,brotliCompressSync} from 'node:zlib';
const root='dist';
if(!existsSync(root)){console.error('Run npm run build first.');process.exit(1);}
function collect(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?collect(join(dir,e.name)):/\.(js|css|webp|woff2)$/.test(e.name)?[join(dir,e.name)]:[]);}
const files=collect(root).map(file=>{const bytes=readFileSync(file);return {file:relative(root,file),raw:bytes.length,gzip:gzipSync(bytes).length,brotli:brotliCompressSync(bytes).length};}).sort((a,b)=>b.raw-a.raw);
const kib=n=>+(n/1024).toFixed(2);
console.table(files.slice(0,30).map(x=>({file:x.file,rawKiB:kib(x.raw),gzipKiB:kib(x.gzip),brotliKiB:kib(x.brotli)})));
const sums=files.reduce((a,x)=>({raw:a.raw+x.raw,gzip:a.gzip+x.gzip,brotli:a.brotli+x.brotli}),{raw:0,gzip:0,brotli:0});
console.log('Total for all listed asset types (not per-page transfer):',Object.fromEntries(Object.entries(sums).map(([k,v])=>[k+'KiB',kib(v)])));
