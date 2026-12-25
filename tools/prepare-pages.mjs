// Produce a complete direct-upload snapshot with no wrangler.toml or static Functions source.
import {execFileSync} from "node:child_process";
import {cp,mkdir,rename,rm,access} from "node:fs/promises";
import {join} from "node:path";
import {fileURLToPath} from "node:url";

const root = fileURLToPath(new URL("../",import.meta.url));
const release = join(root,".pages-release");
const pending = join(release,"pending-"+process.pid);
execFileSync(process.execPath,["tools/build.mjs"],{cwd:root,stdio:"inherit"});
await mkdir(pending,{recursive:true,mode:0o700});
try {
  const assets = join(pending,".deploy");
  await cp(join(root,".deploy"),assets,{recursive:true,filter:path=>path!==join(root,".deploy/functions")});
  await cp(join(root,"functions"),join(pending,"functions"),{recursive:true});
  for (const path of ["functions/api/aurora-email.js","functions/api/comments.js"]) await access(join(pending,path));
  const target = join(release,"snapshot-"+Date.now());
  await rename(pending,target);
  console.log(target);
} finally {
  await rm(pending,{recursive:true,force:true});
}
