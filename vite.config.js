import fs from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import config from './src/config.js'

// Điền tiêu đề và thẻ xem trước (Zalo, Facebook) từ src/config.js
function meta() {
  return {
    name: 'thiep-cuoi-meta',
    transformIndexHtml(html) {
      const { groom, bride, date, lunar } = config
      const title = `Thiệp cưới ${bride.name} & ${groom.name}`.replace('&', '&amp;')
      const [y, m, d] = date.slice(0, 10).split('-')
      const description = `Trân trọng kính mời quý khách đến dự lễ cưới ngày ${d}.${m}.${y}. ${lunar}`
      const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
      const site = (config.siteUrl || (vercel ? `https://${vercel}` : '')).replace(/\/$/, '')
      const images = JSON.parse(fs.readFileSync(new URL('./src/anh.json', import.meta.url), 'utf8'))
      const tag = (attrs) => ({ tag: 'meta', attrs, injectTo: 'head' })
      const tags = [
        tag({ name: 'description', content: description }),
        tag({ property: 'og:type', content: 'website' }),
        tag({ property: 'og:title', content: title.replace('&amp;', '&') }),
        tag({ property: 'og:description', content: description }),
      ]
      if (site && images.bia?.og) {
        tags.push(tag({ property: 'og:image', content: `${site}/anh/${images.bia.og}` }))
      }
      return { html: html.replace(/<title>.*<\/title>/, () => `<title>${title}</title>`), tags }
    },
  }
}

export default defineConfig({
  base: './', // chạy được trên Vercel, Netlify lẫn GitHub Pages
  plugins: [react(), meta()],
})
