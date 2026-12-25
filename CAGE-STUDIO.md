# Tiny Need 主站发布

仅适用于 tinyneed 这个 Pages 项目。其他站点保持原发布流程。

使用带有 tools/cage-studio.lock.json 的版本。node tools/build.mjs 先核验本机私有交付目录中锁定的九份文件。缺文件、摘要不匹配或路径冲突都会中止，禁止继续上传残留的 .deploy。换机需要通过可信方式迁入相同的 bundles 目录，可用 CAGE_BUNDLE_STORE 指向它。勿将服务端文件、运行目录或密钥加入仓库。

在已登录 Wrangler 且拥有组件验证权限的发布 Mac 上，从本仓库运行以下命令。工作区须干净。

    python3 -IB ../cage-studio/scripts/publish_tinyneed.py

默认仅发布预览并显示当前生产 ID。确认本次站点变更可上线后执行下方命令，替换 PREVIOUS_ID。脚本再次建立完整快照，先验收预览，再检查生产 ID 和绑定，最后发布同一快照。不要直接上传静态目录。

    python3 -IB ../cage-studio/scripts/publish_tinyneed.py --promote PREVIOUS_ID

如果发布后验收失败，脚本仅在生产仍指向本次部署时回滚并复验。并发发布、接口超时或身份无法确认时需在 Pages 检查部署历史。禁止用旧快照覆盖别人的新发布。旧分支和手工直传仍能绕开此流程，请将本分支合入所有发布分支。此流程不修改其他项目的部署配置。
