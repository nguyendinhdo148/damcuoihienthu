import { useEffect, useRef, useState } from 'react'

// Sổ album lật trang như sách thật.
// pages: [bìa trước, trang 1, trang 2, ..., bìa sau] (ảnh dọc, mỗi trang là nửa một trang đôi)
// Máy tính: hiện trang đôi, lật từng tờ. Điện thoại: hiện từng trang một.
const TURN_MS = 900
// Chỉ dựng các tờ quanh tờ đang mở, tờ xa thì bỏ hẳn (cả ảnh lẫn lớp 3D)
// để điện thoại không hết RAM. Ảnh trang 1600px giải mã ra ~14MB mỗi trang.
const AHEAD = 2 // số tờ phía trước được tải sẵn

const useSingle = () => {
  const query = '(max-width: 700px)'
  const [single, setSingle] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const mq = matchMedia(query)
    const onChange = () => setSingle(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return single
}

// backCover: chữ đặt lên bìa sau (trang cuối)
export default function AlbumBook({ pages, renderPage, onZoom, backCover }) {
  const single = useSingle()
  const total = pages.length
  // Mỗi tờ có mặt trước và mặt sau. Điện thoại: mỗi trang là một tờ, mặt sau để trống.
  const leaves = single
    ? pages.map((_, i) => [i, null])
    : Array.from({ length: Math.ceil(total / 2) }, (_, k) => [2 * k, 2 * k + 1 < total ? 2 * k + 1 : null])
  const max = single ? leaves.length - 1 : leaves.length

  const [turned, setTurned] = useState(0) // số tờ đã lật sang trái
  const [moving, setMoving] = useState(null) // tờ đang lật, nằm trên cùng
  const touchX = useRef(null)
  const timer = useRef(0)

  // Đổi giữa điện thoại / máy tính: giữ đúng trang đang xem
  const last = useRef(single)
  useEffect(() => {
    if (last.current === single) return
    last.current = single
    setTurned((t) => (single ? Math.max(0, Math.min(2 * t - 1, total - 1)) : Math.ceil(t / 2)))
  }, [single, total])

  const go = (step) => {
    const next = Math.max(0, Math.min(max, turned + step))
    if (next === turned) return
    setMoving(step > 0 ? turned : next)
    setTurned(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMoving(null), TURN_MS)
  }
  useEffect(() => () => clearTimeout(timer.current), [])

  // Trang đang xem (để phóng to và đếm trang)
  const current = single ? turned : Math.min(Math.max(2 * turned - 1, 0), total - 1)
  const label =
    current === 0 ? 'Bìa' : current === total - 1 ? 'Bìa sau' : single || turned === 0 ? `Trang ${current}` : `Trang ${current} – ${current + 1}`

  // Tờ đã lật nằm bên trái: máy tính cần 2 tờ (tờ đang thấy và tờ dưới nó để lật lại),
  // điện thoại chỉ cần 1 tờ (tờ đã lật thì ẩn)
  const near = (k) => k >= turned - (single ? 1 : 2) && k <= turned + AHEAD

  const face = (page, side) => (
    <div className={`book-face ${side} ${page === 0 ? 'is-cover' : ''} ${page === total - 1 ? 'is-back' : ''}`}>
      {page !== null && renderPage(page)}
      {page === total - 1 && backCover}
    </div>
  )

  const shift = single ? 0 : turned === 0 ? -25 : turned === max ? 25 : 0

  return (
    <div className="book-wrap">
      <div
        className={`book ${single ? 'single' : ''}`}
        style={{
          '--shift': `${shift}%`,
          '--shadow-left': shift < 0 ? '50%' : '0%',
          '--shadow-right': shift > 0 ? '50%' : '0%',
        }}
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect()
          const x = (e.clientX - box.left) / box.width
          go(x < (single ? 0.35 : 0.5) ? -1 : 1)
        }}
        onTouchStart={(e) => (touchX.current = e.touches.length === 1 ? e.touches[0].clientX : null)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return
          const dx = e.changedTouches[0].clientX - touchX.current
          touchX.current = null
          if (Math.abs(dx) > 40) {
            e.preventDefault() // không tính là bấm
            go(dx < 0 ? 1 : -1)
          }
        }}
        role="group"
        aria-roledescription="sổ album"
        aria-label={`Sổ album cưới, ${label}`}
      >
        {leaves.map(([front, back], k) =>
          near(k) && (
          <div
            key={`${single}-${k}`}
            className={`book-leaf ${k < turned ? 'turned' : ''}`}
            style={{ zIndex: moving === k ? 1000 : k < turned ? k + 1 : leaves.length - k }}
            aria-hidden={single ? k !== turned : k !== turned && k !== turned - 1}
          >
            {face(front, 'front')}
            {!single && face(back, 'back')}
          </div>
          ),
        )}
      </div>

      <div className="slider-controls book-controls">
        <button onClick={() => go(-1)} disabled={turned === 0} aria-label="Trang trước">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <span className="book-count" aria-live="polite">{label}</span>
        <button onClick={() => go(1)} disabled={turned === max} aria-label="Trang sau">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
        <button onClick={() => onZoom(current)} aria-label="Xem phóng to">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
        </button>
      </div>
      <p className="book-hint muted">Chạm vào trang hoặc vuốt để lật</p>
    </div>
  )
}
