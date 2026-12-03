> For AI agents: the complete documentation index is available at /rspress-plugin-annotation-words/llms.txt, the full documentation bundle is available at /rspress-plugin-annotation-words/llms-full.txt.

# 模块加载

[宿主](#glossary-宿主)先加载[远程入口](#glossary-远程入口-2)，再请求模块。[Remote Entry](#glossary-远程入口-2) 是同一个词条，[宿主](#glossary-宿主)可以再次使用[远程入口](#glossary-远程入口-2)。

不要注解 `远程入口`、[远程入口](/rspress-plugin-annotation-words/config.md) 或远程办公。

## glossary-远程入口

这个原有标题也应当保持有效。

## glossary-远程入口-1

这个数字后缀已经被占用，插件不能复用它。

## 本页术语

### glossary-宿主

发起模块加载的应用。

### glossary-远程入口-2

远程模块对外暴露的入口文件。

别名：Remote Entry、远程

常见文件名是 `remoteEntry.js`。

**排查提示：** 即使状态码是 200，也要确认响应不是 HTML。

**相关文档**

- [入口配置](/rspress-plugin-annotation-words/config.md)

**外部资源**

- [Module Federation](https://module-federation.io/)
