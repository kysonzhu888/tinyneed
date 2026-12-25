import {test} from "node:test";
import assert from "node:assert/strict";
import {loadBundle} from "./cage-studio.mjs";
import {realpath,mkdtemp,rm,mkdir,readFile,writeFile} from "node:fs/promises";
import {join} from "node:path";
import {tmpdir} from "node:os";

test("missing and changed Studio artifacts stop the build", async()=>{
  const tmp = await realpath(await mkdtemp(join(tmpdir(),"studio-store-")));
  try {
    await assert.rejects(loadBundle(tmp),{code:"ENOENT"});
    const lock=JSON.parse(await readFile(new URL("./cage-studio.lock.json",import.meta.url)));
    await mkdir(join(tmp,lock.id));
    await writeFile(join(tmp,lock.id,Object.keys(lock.files)[0]),"altered");
    await assert.rejects(loadBundle(tmp),/校验失败/);
    const files=await loadBundle();
    assert.equal(files.size,9);
    assert.equal([...files.keys()].filter(x=>x.startsWith("public/")).length,6);
  } finally { await rm(tmp,{recursive:true,force:true}); }
});
