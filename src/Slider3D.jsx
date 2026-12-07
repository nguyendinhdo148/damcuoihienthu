import { useEffect, useLayoutEffect, useRef, useState } from 'react'

// Slide vòng cung 3D với khung kính ở giữa. Chỉnh tốc độ ở đây:
const SPEED = 0.3 // số ảnh mỗi giây khi tự chạy
const FOLLOW = 8 // độ bám khi kéo, càng lớn càng nhanh
const IDLE_MS = 4000 // khách kéo xong, nghỉ bao lâu thì tự chạy lại
// Góc giữa hai ảnh x số ảnh mỗi bên phải dưới 1.57 (90 độ), quá là ảnh lật ra sau
const SIDE = 9 // số ảnh mỗi bên
const SIDE_WIDE = 6 // số ảnh mỗi bên, album ảnh ngang
const LENS_SIDE = 2

const mod = (n, m) => ((n % m) + m) % m
const range = (center, side) => Array.from({ length: side * 2 + 1 }, (_, i) => center - side + i)

// renderPhoto(index, 'lens' | 'card') trả về ảnh; viewing là ảnh đang phóng to (hoặc null)
export default function Slider3D({ count, renderPhoto, onOpen, viewing = null, wide = false }) {
  const side = wide ? SIDE_WIDE : SIDE
  const reduced = useRef(matchMedia('(prefers-reduced-motion: reduce)').matches)
  // Vị trí chạy vô hạn (âm hoặc dương), ảnh thật = mod(vị trí, count).
  // Nhờ vậy chỉ cần dựng các ảnh quanh tâm, album dài cũng không nặng.
  const [center, setCenter] = useState(0)
  const [playing, setPlaying] = useState(!reduced.current)

  const stage = useRef(null)
  const lens = useRef(null)
  const cards = useRef(new Map())
  const slides = useRef(new Map())
  const s = useRef({ position: 0, target: 0, hover: false, drag: null, idleUntil: 0, dragEnd: 0, opening: null })

  const live = useRef({})
  live.current = { playing, viewing, onOpen }

  const draw = useRef(() => {
    const { position } = s.current
    const w = stage.current.clientWidth
    const mobile = w <= 700
    const fit = Math.max(w, 320) / 1440

    const cardWidth = wide ? 330 : 220
    let lensWidth = mobile ? Math.min(286, w * 0.48) : Math.min(300, Math.max(220, w * 0.24))
    if (wide) lensWidth = mobile ? w * 0.7 : Math.min(520, w * 0.4)
    lens.current.style.width = `${lensWidth}px`
    lens.current.style.height = `${wide ? (lensWidth * 2) / 3 : (lensWidth * 300) / 220}px`

    const radius = 650 * fit
    const perspective = 900 * fit
    const base = mobile ? (lensWidth / cardWidth) * 0.62 : 0.74 * Math.min(1.2, Math.max(0.8, fit))
    stage.current.style.perspective = `${perspective}px`

    for (const [k, el] of cards.current) {
      const d = k - position
      const theta = d * (mobile ? 0.14 : 0.17) * (wide ? 1.5 : 1)
      const x = radius * Math.sin(theta)
      const z = radius * (1 - Math.cos(theta)) - 260 * fit
      const screenX = Math.abs((x * perspective) / (perspective - z))
      const scale = base * (1 + (mobile ? 0.65 : 0.9) * Math.min(1, screenX / (w / 2)) ** 3)
      el.style.transform = `translate(-50%,-50%) translateX(${x}px) translateZ(${z}px) rotateY(${-theta}rad) scale(${scale})`
      el.style.zIndex = Math.round((1 - Math.cos(theta)) * 1000)
      el.style.opacity = Math.abs(d) > side - 0.4 || screenX > w / 2 + 260 ? 0 : 1
    }
    for (const [k, el] of slides.current) el.style.transform = `translateX(${(k - position) * 100}%)`
  }).current

  useLayoutEffect(draw, [center, draw])

  useEffect(() => {
    const st = s.current
    let raf = 0
    let last = 0

    const frame = (time) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min((time - last) / 1000, 0.05)
      last = time
      const { playing, viewing, onOpen } = live.current
      if (viewing !== null) return

      const busy = st.hover || st.drag || st.opening !== null || time < st.idleUntil
      if (playing && !busy) st.target += dt * SPEED

      const before = st.position
      st.position += (st.target - st.position) * (reduced.current ? 1 : Math.min(1, dt * FOLLOW))
      if (Math.abs(st.target - st.position) < 0.002 && (busy || !playing)) st.position = st.target
      if (st.position !== before) {
        draw()
        setCenter(Math.round(st.position))
      }
      if (st.opening !== null && st.position === st.opening) {
        st.opening = null
        onOpen(mod(st.position, count))
      }
    }

    // Chỉ chạy khi slide đang hiện trên màn hình, đỡ tốn pin
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (!entry.isIntersecting) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    })
    seen.observe(stage.current)
    const resize = new ResizeObserver(draw)
    resize.observe(stage.current)

    const move = (e) => {
      if (!st.drag || e.pointerId !== st.drag.id) return
      const dx = e.clientX - st.drag.x
      if (!st.drag.moved && Math.abs(dx) <= 6) return
      st.drag.moved = true
      st.target = st.drag.start - dx / (stage.current.clientWidth < 700 ? 60 : 100)
    }
    const up = (e) => {
      if (!st.drag || e.pointerId !== st.drag.id) return
      if (st.drag.moved) {
        st.target = Math.round(st.target)
        st.dragEnd = performance.now()
        st.idleUntil = st.dragEnd + IDLE_MS
      }
      st.drag = null
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      cancelAnimationFrame(raf)
      seen.disconnect()
      resize.disconnect()
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [count, draw])

  // Khách lướt ảnh lúc phóng to thì slide dừng đúng ảnh đó khi đóng lại
  useEffect(() => {
    if (viewing === null) return
    const st = s.current
    const base = Math.round(st.position)
    let delta = mod(viewing - base, count)
    if (delta > count / 2) delta -= count
    st.position = st.target = base + delta
    st.idleUntil = performance.now() + IDLE_MS
    setCenter(st.position)
    draw()
  }, [viewing, count, draw])

  const step = (direction) => {
    const st = s.current
    st.opening = null
    st.target = Math.round(st.target) + direction
    st.idleUntil = performance.now() + IDLE_MS
  }
  // Ảnh trượt vào khung kính rồi mới phóng to
  const open = (k) => {
    if (performance.now() - s.current.dragEnd < 200) return
    s.current.target = s.current.opening = k
  }
  const keep = (map, k) => (el) => {
    if (el) map.current.set(k, el)
    else map.current.delete(k)
  }
  const active = mod(center, count)

  return (
    <div
      className={wide ? 'slider slider-wide' : 'slider'}
      role="group"
      aria-roledescription="slide ảnh"
      aria-label="Ảnh cưới"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') step(-1)
        if (e.key === 'ArrowRight') step(1)
      }}
    >
      <div
        ref={stage}
        className="slider-stage"
        onDragStart={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return
          s.current.opening = null
          s.current.drag = { id: e.pointerId, x: e.clientX, start: s.current.target, moved: false }
        }}
      >
        {range(center, side).map((k) => (
          <div key={k} ref={keep(cards, k)} className="slider-card" aria-hidden="true" onClick={() => open(k)}>
            {renderPhoto(mod(k, count), 'card')}
          </div>
        ))}
        <button
          ref={lens}
          className="slider-lens"
          aria-label={`Phóng to ảnh ${active + 1}`}
          onClick={() => open(Math.round(s.current.position))}
          onPointerEnter={(e) => {
            if (e.pointerType === 'touch') return
            s.current.hover = true
            if (!s.current.drag) s.current.target = Math.round(s.current.target)
          }}
          onPointerLeave={() => (s.current.hover = false)}
        >
          {range(center, LENS_SIDE).map((k) => (
            <span key={k} ref={keep(slides, k)} className="slider-slide">
              {renderPhoto(mod(k, count), 'lens')}
            </span>
          ))}
        </button>
      </div>

      <div className="slider-controls">
        <button onClick={() => step(-1)} aria-label="Ảnh trước">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <span className="slider-count">
          {active + 1} / {count}
        </span>
        <button onClick={() => step(1)} aria-label="Ảnh sau">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
        <button
          onClick={() => {
            s.current.idleUntil = 0
            s.current.target = Math.round(s.current.target)
            setPlaying(!playing)
          }}
          aria-label={playing ? 'Dừng tự chạy' : 'Tự chạy'}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={playing ? 'M9 6v12M15 6v12' : 'M8 5l11 7-11 7Z'} /></svg>
        </button>
      </div>
    </div>
  )
}
