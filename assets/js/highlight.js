// Highlight.js setup
// The vendor build is CommonJS. esbuild handles `module.exports` as default export.
import hljs from "../vendor/highlight.min.js"

// Make hljs globally available BEFORE language plugins try to use it.
// Static imports are hoisted by esbuild, so language files (which reference
// global `hljs`) must be loaded dynamically after window.hljs is set.
window.hljs = hljs

async function loadLanguages() {
  await import("../vendor/highlight-elixir.min.js")
  await import("../vendor/highlight-javascript.min.js")
  await import("../vendor/highlight-bash.min.js")
  await import("../vendor/highlight-css.min.js")
}

const languagesReady = loadLanguages()

// LiveView hook that highlights code blocks on mount and update
export const HighlightHook = {
  mounted() {
    languagesReady.then(() => this.highlight())
  },
  updated() {
    languagesReady.then(() => this.highlight())
  },
  highlight() {
    this.el.querySelectorAll("pre code").forEach((block) => {
      if (!block.dataset.highlighted) {
        hljs.highlightElement(block)
      }
    })
  }
}
