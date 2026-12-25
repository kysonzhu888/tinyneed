import {createHash} from "node:crypto";
import {homedir} from "node:os";
import {join, resolve} from "node:path";
import {readFile, writeFile, mkdir, lstat, realpath, rename} from "node:fs/promises";
import {fileURLToPath} from "node:url";

const root = fileURLToPath(new URL("../",import.meta.url));
const lock = JSON.parse(await readFile(new URL("cage-studio.lock.json",import.meta.url),"utf8"));
const store = process.env.CAGE_BUNDLE_STORE || join(homedir(),"Library/Application Support/Cage Studio Delivery/bundles");
const sha = data => createHash("sha256").update(data).digest("hex");

export async function loadBundle(parent = store) {
  const folder = resolve(parent,lock.id);
  const files = new Map();
  for (const [name, hash] of Object.entries(lock.files)) {
    if (!/^(public\/[A-Za-z0-9./_-]+|_headers|_redirects|handler\.js)$/.test(name) || name.includes(".."))
      throw new Error("非法清单路径");
    const path = join(folder,name);
    if (!(await lstat(path)).isFile() || await realpath(path) !== path) throw new Error("拒绝链接或特殊文件");
    const data = await readFile(path);
    if (sha(data) !== hash) throw new Error("Cage Studio 文件校验失败 "+name);
    files.set(name,data);
  }
  if (files.size !== 9 || !files.has("handler.js")) throw new Error("Cage Studio 发布清单不完整");
  return files;
}

export async function mergeStudio(files, output) {
  for (const name of ["_headers","_redirects"]) {
    const path = new URL(name,output);
    const previous = await readFile(path,"utf8");
    if (previous.includes("/cage-studio/")) throw new Error("原站规则与产品目录冲突");
    await writeFile(path,previous.trimEnd()+"\n\n"+files.get(name));
  }
  for (const [name,data] of files) {
    if (!name.startsWith("public/")) continue;
    const path = new URL("cage-studio/"+name.slice(7),output);
    await mkdir(new URL(".",path),{recursive:true});
    await writeFile(path,data,{flag:"wx"});
  }
  const server = join(root,".cage-server");
  await mkdir(server,{recursive:true,mode:0o700});
  if (await realpath(server) !== server) throw new Error("拒绝链接");
  const temp = join(server,"handler-"+process.pid);
  await writeFile(temp,files.get("handler.js"),{mode:0o600,flag:"wx"});
  await rename(temp,join(server,"handler.js"));
}
