import fs from 'node:fs/promises'
import { defineConfig, type Plugin } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { nitro } from 'nitro/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { marked } from 'marked'

function markdownHtml(): Plugin {
  const suffix = '?html'
  return {
    name: 'markdown-html',
    enforce: 'pre',
    async load(id) {
      if (!id.endsWith(`.md${suffix}`)) return null
      const filePath = id.slice(0, -suffix.length)
      this.addWatchFile(filePath)
      const raw = await fs.readFile(filePath, 'utf8')
      const html = marked.parse(raw, { async: false })
      return `export default ${JSON.stringify(html)}`
    },
  }
}

export default defineConfig({
  server: {
    port: 3000,
  },
  plugins: [
    markdownHtml(),
    tanstackStart({
      prerender: {
        enabled: true,
        crawlLinks: true,
      },
      // Experimental. Puts the imported stylesheets in the prerendered HTML, so
      // no page waits for a CSS request and the CSS stays out of the JS bundle.
      server: { build: { inlineCss: true } },
    }),
    nitro(),
    viteReact(),
    tailwindcss(),
  ],
})
