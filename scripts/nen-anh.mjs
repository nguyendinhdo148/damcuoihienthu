// Nén toàn bộ ảnh trong anh-goc/ thành WebP nhiều kích thước ở public/anh/.
// Tự chạy trước `npm run dev` và `npm run build`. Ảnh đã nén rồi thì bỏ qua.
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC = path.join(ROOT, 'anh-goc')
const OUT = path.join(ROOT, 'public/anh')
const MANIFEST = path.join(ROOT, 'src/anh.json')

const WIDTHS = [480, 960, 1600] // px: điện thoại, máy tính, xem phóng to
const QUALITY = 78
const VERSION = 1 // tăng lên để ép nén lại tất cả

// Thư mục nhiều ảnh (danh sách) và thư mục chỉ 1 ảnh
const LISTS = ['album', 'album_ngang', 'so-album', 'save-the-date']
const SINGLES = ['bia', 'chu-re', 'co-dau']

const IMAGE = /\.(jpe?g|png|webp|avif|tiff?)$/i
const open = (file) => sharp(file, { limitInputPixels: false }).autoOrient()
const mb = (bytes) => (bytes / 1024 / 1024).toFixed(2) + 'MB'

function listImages() {
  if (!fs.existsSync(SRC)) return []
  return fs
    .readdirSync(SRC, { recursive: true })
    .map((f) => f.replaceAll('\\', '/'))
    .filter((f) => fs.statSync(path.join(SRC, f)).isFile())
    .filter((f) => {
      if (/\.hei[cf]$/i.test(f)) {
        console.warn(`[ảnh] Bỏ qua ${f}: HEIC của iPhone chưa hỗ trợ, hãy đổi sang JPG.`)
      }
      return IMAGE.test(f)
    })
    .sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }))
}

const files = listImages()
if (files.length === 0) {
  // Ví dụ: deploy từ git, nơi không có ảnh gốc. Dùng ảnh đã nén sẵn.
  if (!fs.existsSync(MANIFEST)) fs.writeFileSync(MANIFEST, JSON.stringify(Object.fromEntries(LISTS.map((l) => [l, []]))) + '\n')
  console.log('[ảnh] Không có ảnh gốc, giữ nguyên ảnh đã nén.')
  process.exit(0)
}

fs.mkdirSync(OUT, { recursive: true })
let previous = {}
try {
  previous = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'))
} catch {
  // lần chạy đầu tiên
}
const cached = new Map(
  Object.values(previous).flat().filter((e) => e?.id).map((e) => [e.id, e]),
)

const manifest = Object.fromEntries(LISTS.map((l) => [l, []]))
const keep = new Set()
let before = 0
let after = 0

for (const file of files) {
  const full = path.join(SRC, file)
  const stat = fs.statSync(full)
  before += stat.size

  // Tên thư mục quyết định ảnh dùng ở đâu
  const name = file.split('/')[0]
  if (![...SINGLES, ...LISTS].includes(name)) {
    console.warn(`[ảnh] Bỏ qua ${file}: hãy bỏ vào một trong các thư mục ${[...SINGLES, ...LISTS].join(', ')}.`)
    continue
  }
  const inAlbum = LISTS.includes(name)
  if (manifest[name] && !inAlbum) {
    console.warn(`[ảnh] Bỏ qua ${file}: mục "${name}" chỉ dùng 1 ảnh.`)
    continue
  }

  // Tên file xuất ra: <tên ảnh>-<mã>-<rộng>.webp. Mã đổi khi ảnh đổi nên trình duyệt không giữ ảnh cũ.
  const slug = path.parse(file).name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const hash = createHash('sha1')
    .update(`${file}|${stat.size}|${stat.mtimeMs}|${WIDTHS}|${QUALITY}|${VERSION}`)
    .digest('hex')
    .slice(0, 8)
  const id = `${slug}-${hash}`

  let entry = cached.get(id)
  const outputs = (e) => [...e.sizes.map((s) => s.file), ...(e.og ? [e.og] : [])]
  if (!entry || !outputs(entry).every((f) => fs.existsSync(path.join(OUT, f)))) {
    try {
      const { width, height } = (await open(full).metadata()).autoOrient
      const sizes = []
      for (const w of new Set(WIDTHS.map((t) => Math.min(t, width)))) {
        const out = `${id}-${w}.webp`
        await open(full)
          .resize({ width: w })
          .webp({ quality: QUALITY, effort: 5, smartSubsample: true })
          .toFile(path.join(OUT, out))
        sizes.push({ file: out, w })
      }
      const tiny = await open(full).resize({ width: 16 }).webp({ quality: 40 }).toBuffer()
      entry = { id, w: width, h: height, sizes, blur: `data:image/webp;base64,${tiny.toString('base64')}` }
      if (!inAlbum && name === 'bia') {
        // Ảnh xem trước khi gửi link qua Zalo / Facebook
        entry.og = `${id}-og.jpg`
        await open(full)
          .resize(1200, 630, { fit: 'cover', position: 'attention' })
          .jpeg({ quality: 80, mozjpeg: true })
          .toFile(path.join(OUT, entry.og))
      }
      console.log(`[ảnh] ${file}: ${mb(stat.size)}, đã nén`)
    } catch (err) {
      console.error(`[ảnh] Lỗi ở ${file}: ${err.message}`)
      process.exitCode = 1
      continue
    }
  }

  for (const f of outputs(entry)) {
    keep.add(f)
    after += fs.statSync(path.join(OUT, f)).size
  }
  if (inAlbum) manifest[name].push(entry)
  else manifest[name] = entry
}

// Dọn các bản nén của ảnh đã bị xóa hoặc thay thế
if (!process.exitCode) {
  // Chỉ xóa file .webp / .jpg do script tạo ra, không đụng thư mục hay file khác
  for (const f of fs.readdirSync(OUT, { withFileTypes: true })) {
    if (f.isFile() && /\.(webp|jpg)$/.test(f.name) && !keep.has(f.name)) fs.unlinkSync(path.join(OUT, f.name))
  }
  const json = JSON.stringify(manifest, null, 1) + '\n'
  if (!fs.existsSync(MANIFEST) || fs.readFileSync(MANIFEST, 'utf8') !== json) fs.writeFileSync(MANIFEST, json)
  console.log(`[ảnh] ${files.length} ảnh: ${mb(before)} -> ${mb(after)} (gồm mọi kích thước)`)
}
