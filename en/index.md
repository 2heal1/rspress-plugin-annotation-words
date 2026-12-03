> For AI agents: the complete documentation index is available at /rspress-plugin-annotation-words/en/llms.txt, the full documentation bundle is available at /rspress-plugin-annotation-words/en/llms-full.txt.

# Loading remote modules

The [host](#glossary-host) loads the [Remote Entry](#glossary-remote-entry) before it requests an exposed module.

Hover over [Remote Entry](#glossary-remote-entry) or focus it with the keyboard to see its definition. The exported Markdown uses the same glossary, so readers can look up the term without running JavaScript.

## Troubleshooting

A successful request does not always mean that a module loaded. Check the response body before changing the [host](#glossary-host) configuration.

## Glossary

### glossary-host

The application that requests an exposed module.

### glossary-remote-entry

The entry file that exposes a remote module to its host.

Aliases: Remote entry point

A common filename is `remoteEntry.js`. Even a successful HTTP response may contain HTML instead of JavaScript.

**Documentation**

- [Entry configuration](/rspress-plugin-annotation-words/en/config.md)

**Resources**

- [Module Federation](https://module-federation.io/)
