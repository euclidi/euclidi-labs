import {build} from 'vite';
import {resolve,dirname} from 'node:path';
import {mkdir,cp,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'..'),out=resolve(process.argv[2]||resolve(here,'vendor'));
await mkdir(out,{recursive:true});
await build({configFile:false,root,publicDir:false,build:{target:'es2022',outDir:out,emptyOutDir:false,minify:'esbuild',lib:{entry:resolve(here,'rapier-runtime.ts'),name:'AcousticaRapier',formats:['es'],fileName:()=> 'rapier-runtime.mjs'},rollupOptions:{output:{inlineDynamicImports:true}}}});
const source=resolve(root,'node_modules/@dimforge/rapier3d-compat');
for(const name of await readdir(source))if(/^licen[cs]e|^notice/i.test(name))await cp(resolve(source,name),resolve(out,'RAPIER-'+name),{recursive:true});
