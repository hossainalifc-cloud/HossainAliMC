const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const out=path.join(root,'dist');
fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(out,{recursive:true});
for(const item of fs.readdirSync(root,{withFileTypes:true})){
  if(['dist','node_modules','.git','supabase'].includes(item.name)||item.name==='server.js'||item.name==='scripts') continue;
  const src=path.join(root,item.name),dest=path.join(out,item.name);
  fs.cpSync(src,dest,{recursive:true});
}
console.log('Static website built to dist/');
