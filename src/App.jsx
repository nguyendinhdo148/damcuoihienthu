import { useEffect, useRef, useState } from 'react'
import config from './config'
import images from './anh.json'
import Slider3D from './Slider3D'

const { groom, bride, events, rsvp } = config
const showEmpty = config.showEmptyFrames
const weddingTime = new Date(`${config.date}:00+07:00`).getTime()
const [year, month, day] = config.date.slice(0, 10).split('-').map(Number)
const weekday = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][
  new Date(year, month - 1, day).getDay()
]
const pad = (n) => String(n).padStart(2, '0')
const dateText = `${pad(day)}.${pad(month)}.${year}`
const formatPhone = (p) => p.replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3')

// Tên khách lấy từ link: ...?khach=Anh Minh
const guest = (new URLSearchParams(window.location.search).get('khach') ?? '').trim().slice(0, 60)

function Photo({ image, alt, sizes, eager, className, contain, folder }) {
  if (!image) {
    // Chưa có ảnh: hiện khung trống để giữ bố cục (bật / tắt ở config.showEmptyFrames)
    return showEmpty && folder ? (
      <div className={`placeholder ${className ?? ''}`}>{import.meta.env.DEV && `Bỏ ảnh vào anh-goc/${folder}`}</div>
    ) : null
  }
  return (
    <img
      className={className}
      src={`anh/${image.sizes.at(-1).file}`}
      srcSet={image.sizes.map((s) => `anh/${s.file} ${s.w}w`).join(', ')}
      sizes={sizes}
      width={image.w}
      height={image.h}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      style={contain ? undefined : { backgroundImage: `url(${image.blur})` }}
    />
  )
}

// Hoa giấy trang trí; corners: tl, tr, bl, br
function Blooms({ corners }) {
  return corners.split(' ').map((c) => <img key={c} className={`bloom ${c}`} src="nen/hoa.webp" alt="" width="1200" height="1200" />)
}

function Gate({ opening, onOpen }) {
  return (
    <div className={`gate ${opening ? 'is-opening' : ''}`}>
      <div className="gate-leaf gate-left">
        <Blooms corners="tl bl" />
      </div>
      <div className="gate-leaf gate-right">
        <Blooms corners="tr br" />
      </div>
      <div className="gate-card">
        <p>Trân trọng kính mời</p>
        <p className="gate-guest">{guest || 'Quý khách'}</p>
        <p>đến chung vui cùng</p>
        <p className="gate-names">
          {groom.name} <span>&amp;</span> {bride.name}
        </p>
        <button className="button" onClick={onOpen} autoFocus disabled={opening}>
          Mở thiệp
        </button>
      </div>
    </div>
  )
}

function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37 + 5) % 100}%`,
            '--size': `${9 + ((i * 5) % 8)}px`,
            '--drift': `${((i * 53) % 160) - 80}px`,
            animationDuration: `${13 + ((i * 7) % 9)}s`,
            animationDelay: `${-i * 2.3}s`,
          }}
        />
      ))}
    </div>
  )
}

function Hero() {
  return (
    <header className="hero flowers">
      <Blooms corners="tr bl" />
      <div className="hero-arch">
        <Photo
          className="hero-photo"
          image={images.bia}
          folder="bia"
          alt={`Ảnh cưới của ${groom.name} và ${bride.name}`}
          sizes="(min-width: 860px) 50vw, 100vw"
          eager
        />
      </div>
      <div className="hero-text">
        <h1>
          <span>{groom.name}</span>
          <span className="amp">&amp;</span>
          <span>{bride.name}</span>
        </h1>
        <p className="hero-date">
          {weekday}, {dateText}
        </p>
      </div>
    </header>
  )
}

function Person({ person, title, folder, side }) {
  return (
    <article className="person">
      {(images[folder] || showEmpty) && (
        <div className="person-frame">
          <Photo
            className="person-photo"
            image={images[folder]}
            folder={folder}
            alt={`${title} ${person.fullName}`}
            sizes="(min-width: 860px) 360px, 66vw"
          />
          <img className="person-flowers" src="nen/khung-hoa.webp" alt="" width="1040" height="1220" loading="lazy" />
        </div>
      )}
      <p className="person-rank">{person.rank}</p>
      <h3 className="script">{person.fullName}</h3>
      <div className="parents">
        <p>{side}</p>
        <p>
          <strong>{person.parents[0]}</strong>
          <br />
          <strong>{person.parents[1]}</strong>
        </p>
        <p>{person.address}</p>
      </div>
    </article>
  )
}

function Couple() {
  return (
    <section className="section">
      <h2>
        Trân trọng báo tin
        <br />
        lễ&nbsp;tân&nbsp;hôn của con chúng tôi
      </h2>
      <div className="couple">
        <Person person={groom} title="Chú rể" side="Con ông bà" folder="chu-re" />
        <Person person={bride} title="Cô dâu" side="Con ông bà" folder="co-dau" />
      </div>
    </section>
  )
}

function Countdown() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const left = Math.floor((weddingTime - now) / 1000)
  if (left <= 0) {
    return <p className="countdown-done">Cảm ơn quý khách đã chung vui cùng chúng tôi.</p>
  }
  const parts = [
    [Math.floor(left / 86400), 'ngày'],
    [Math.floor(left / 3600) % 24, 'giờ'],
    [Math.floor(left / 60) % 60, 'phút'],
    [left % 60, 'giây'],
  ]
  return (
    <div className="countdown" role="timer" aria-label="Đếm ngược đến ngày cưới">
      {parts.map(([value, label]) => (
        <div key={label}>
          <b>{pad(value)}</b>
          <span>{label}</span>
        </div>
      ))}
    </div>
  )
}

function Calendar() {
  const blanks = (new Date(year, month - 1, 1).getDay() + 6) % 7 // tuần bắt đầu từ Thứ Hai
  const total = new Date(year, month, 0).getDate()
  return (
    <div className="calendar">
      <p className="calendar-title">
        Tháng {month} năm {year}
      </p>
      <div className="calendar-grid" aria-label={`Ngày cưới ${dateText}`}>
        {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => (
          <span key={d} className="calendar-head">
            {d}
          </span>
        ))}
        {Array.from({ length: blanks }, (_, i) => (
          <span key={`b${i}`} />
        ))}
        {Array.from({ length: total }, (_, i) =>
          i + 1 === day ? (
            <strong key={i} className="calendar-day">
              <svg viewBox="0 0 24 22" aria-hidden="true">
                <path d="M12 21.5C5 16 .8 12 .8 7.2A6.2 6.2 0 0 1 12 3.6a6.2 6.2 0 0 1 11.2 3.6C23.2 12 19 16 12 21.5Z" />
              </svg>
              <span>{i + 1}</span>
            </strong>
          ) : (
            <span key={i}>{i + 1}</span>
          ),
        )}
      </div>
      <p className="lunar">{config.lunar}</p>
    </div>
  )
}

function When() {
  return (
    <section className="section when-section flowers">
      <Blooms corners="tl br" />
      <div className="when">
        <h2>Ngày chung đôi</h2>
        <Countdown />
        <div className="when-body">
          <div className="events">
            {events.map((e) => (
              <article key={e.title}>
                <p className="event-time">{e.time}</p>
                <h3>{e.title}</h3>
                <p>{e.place}</p>
                <p className="muted">{e.address}</p>
                {e.map && (
                  <a href={e.map} target="_blank" rel="noreferrer">
                    Xem chỉ đường
                  </a>
                )}
              </article>
            ))}
          </div>
          <Calendar />
        </div>
      </div>
    </section>
  )
}

function Lightbox({ index, onChange, onClose }) {
  const dialog = useRef(null)
  const touchX = useRef(null)
  const photos = images.album
  const go = (step) => onChange((index + step + photos.length) % photos.length)

  useEffect(() => {
    dialog.current.showModal()
    document.documentElement.classList.add('locked')
    return () => document.documentElement.classList.remove('locked')
  }, [])

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-label="Xem ảnh cưới"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current.close()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1)
        if (e.key === 'ArrowLeft') go(-1)
      }}
      onTouchStart={(e) => (touchX.current = e.touches.length === 1 ? e.touches[0].clientX : null)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        touchX.current = null
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
      }}
    >
      <Photo key={index} image={photos[index]} alt={`Ảnh cưới ${index + 1}`} sizes="100vw" eager contain />
      <button className="lb-close" onClick={() => dialog.current.close()}>
        Đóng
      </button>
      <button className="lb-prev" onClick={() => go(-1)} aria-label="Ảnh trước">
        ‹
      </button>
      <button className="lb-next" onClick={() => go(1)} aria-label="Ảnh sau">
        ›
      </button>
      <p className="lb-count">
        {index + 1} / {photos.length}
      </p>
    </dialog>
  )
}

// Chưa có ảnh: vẫn hiện slide với ô mẫu để xem hiệu ứng
function DemoSlider() {
  return (
    <Slider3D
      count={8}
      onOpen={() => {}}
      renderPhoto={(i) => (
        <span className="slider-demo" style={{ '--tone': `${93 - (i % 4) * 3}%` }}>
          {import.meta.env.DEV && `Ảnh ${i + 1}`}
        </span>
      )}
    />
  )
}

function Album() {
  const [index, setIndex] = useState(null)
  const [showAll, setShowAll] = useState(false)
  const photos = images.album
  if (!photos.length && !showEmpty) return null
  return (
    <section className="album-section">
      <h2>Album ảnh cưới</h2>
      {photos.length === 0 ? (
        <>
          <DemoSlider />
          {import.meta.env.DEV && <p className="album-more muted">Bỏ ảnh vào anh-goc/album</p>}
        </>
      ) : (
        <>
          <Slider3D
            count={photos.length}
            viewing={index}
            onOpen={setIndex}
            renderPhoto={(i, kind) => (
              <Photo image={photos[i]} alt="" sizes={kind === 'lens' ? '300px' : '220px'} />
            )}
          />
          <p className="album-more">
            <button className="text-button" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
              {showAll ? 'Thu gọn' : `Xem tất cả ${photos.length} ảnh`}
            </button>
          </p>
        </>
      )}
      {showAll && (
        <div className="album">
          {photos.map((image, i) => (
            <button
              key={image.id}
              className={image.w > image.h ? 'wide' : undefined}
              onClick={() => setIndex(i)}
              aria-label={`Phóng to ảnh ${i + 1}`}
            >
              <Photo
                image={image}
                alt={`Ảnh cưới ${i + 1}`}
                sizes={image.w > image.h ? '(min-width: 1100px) 1080px, 100vw' : '(min-width: 1100px) 360px, (min-width: 700px) 33vw, 50vw'}
              />
            </button>
          ))}
        </div>
      )}
      {index !== null && <Lightbox index={index} onChange={setIndex} onClose={() => setIndex(null)} />}
    </section>
  )
}

function Reply() {
  return (
    <section className="section reply">
      <div>
        <h2>Xác nhận tham dự</h2>
        <p>
          Sự hiện diện của {guest || 'quý khách'} là niềm vinh hạnh cho gia đình chúng tôi.
          {rsvp.deadline && ` Vui lòng xác nhận trước ngày ${rsvp.deadline} để gia đình đón tiếp chu đáo.`}
        </p>
        {rsvp.zalo && (
          <a className="button" href={`https://zalo.me/${rsvp.zalo}`} target="_blank" rel="noreferrer">
            Xác nhận qua Zalo
          </a>
        )}
        <ul className="phones">
          {[
            ['Chú rể', groom],
            ['Cô dâu', bride],
          ].map(
            ([role, p]) =>
              p.phone && (
                <li key={role}>
                  {role} {p.name}: <a href={`tel:${p.phone}`}>{formatPhone(p.phone)}</a>
                </li>
              ),
          )}
        </ul>
      </div>
      {(images.qr || showEmpty) && (
        <div className="gift">
          <h2>Mừng cưới</h2>
          {images.qr ? (
            <a href={`anh/${images.qr.sizes.at(-1).file}`} target="_blank" rel="noreferrer" aria-label="Mở mã QR kích thước lớn">
              <Photo image={images.qr} alt="Mã QR chuyển khoản mừng cưới" sizes="260px" contain />
            </a>
          ) : (
            <Photo className="qr-empty" folder="qr" />
          )}
        </div>
      )}
    </section>
  )
}

export default function App() {
  const [stage, setStage] = useState('closed') // closed -> opening -> open
  const [playing, setPlaying] = useState(false)
  const audio = useRef(null)

  useEffect(() => {
    document.documentElement.classList.toggle('locked', stage === 'closed')
  }, [stage])

  const play = () => audio.current?.play().catch(() => {}) // trình duyệt chặn thì khách bấm nút nhạc
  const open = () => {
    setStage('opening')
    play()
    setTimeout(() => setStage('open'), 1500)
  }

  return (
    <>
      {stage !== 'open' && <Gate opening={stage === 'opening'} onOpen={open} />}
      <main inert={stage === 'closed'}>
        <Hero />
        <Couple />
        <When />
        <Album />
        <Reply />
        <footer className="footer flowers">
          <Blooms corners="bl br" />
          <p className="script">
            {groom.name} &amp; {bride.name}
          </p>
          <p>Trân trọng cảm ơn</p>
        </footer>
      </main>
      <Petals />
      {config.music && (
        <>
          <audio
            ref={audio}
            src={config.music}
            loop
            preload="none"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
          {stage !== 'closed' && (
            <button
              className={`music ${playing ? 'is-playing' : ''}`}
              onClick={() => (playing ? audio.current.pause() : play())}
              aria-label={playing ? 'Tắt nhạc' : 'Bật nhạc'}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm11-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                {!playing && <path d="M2 2l20 20" />}
              </svg>
            </button>
          )}
        </>
      )}
    </>
  )
}
