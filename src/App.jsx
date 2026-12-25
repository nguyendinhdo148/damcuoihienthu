import { useEffect, useRef, useState } from 'react'
import config from './config'
import images from './anh.json'
import Slider3D from './Slider3D'
import AlbumBook from './AlbumBook'

const { groom, bride, events, rsvp } = config
const showEmpty = config.showEmptyFrames
const weddingTime = new Date(`${config.date}:00+07:00`).getTime()
const pad = (n) => String(n).padStart(2, '0')
const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']
const parseDate = (iso) => iso.slice(0, 10).split('-').map(Number)
// '2027-01-02' -> 'Thứ Bảy, 02.01.2027'
const formatDate = (iso) => {
  const [y, m, d] = parseDate(iso)
  return `${WEEKDAYS[new Date(y, m - 1, d).getDay()]}, ${pad(d)}.${pad(m)}.${y}`
}
const [year, month, day] = parseDate(config.date)
// Các ngày tiệc khác trong cùng tháng, đánh dấu thêm trên lịch
const parties = events
  .map((e) => ({ ...e, ymd: parseDate(e.date) }))
  .filter(({ ymd: [y, m, d] }) => y === year && m === month && d !== day)
// Váy cưới = nhà gái, nơ = nhà trai
const ICONS = {
  gai: 'M9 2h2l1 2 1-2h2l-1 6 7 13c-6 2-12 2-18 0L10 8Z',
  trai: 'M2 6l8 4h4l8-4v12l-8-4h-4l-8 4Z',
}
const PartyIcon = ({ name }) =>
  ICONS[name] ? (
    <svg className={`party-icon ${name}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  ) : null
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
          {bride.name} <span>&amp;</span> {groom.name}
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
          alt={`Ảnh cưới của ${bride.name} và ${groom.name}`}
          sizes="(min-width: 860px) 50vw, 100vw"
          eager
        />
      </div>
      <div className="hero-text">
        <h1>
          <span>{bride.name}</span>
          <span className="amp">&amp;</span>
          <span>{groom.name}</span>
        </h1>
      </div>
    </header>
  )
}

function Person({ person, title, folder, side }) {
  return (
    <article className="person">
      {(images[folder] || showEmpty) && (
        <div className="person-frame">
          <div className={`person-arch ${folder}`}>
            <Photo
              className="person-photo"
              image={images[folder]}
              folder={folder}
              alt={`${title} ${person.fullName}`}
              sizes="(min-width: 860px) 800px, 140vw"
            />
          </div>
          <img className="person-flowers" src="nen/khung-hoa.webp" alt="" width="1040" height="1220" loading="lazy" />
        </div>
      )}
      <p className="person-rank">{person.rank}</p>
      <h3>
        {person.saint && <span className="person-saint">{person.saint}</span>}
        <span className="script">{person.fullName}</span>
      </h3>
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
        lễ vu&nbsp;quy và tân&nbsp;hôn của chúng tôi
      </h2>
      <div className="couple">
        <Person person={groom} title="Chú rể" side="Con của" folder="chu-re" />
        <Person person={bride} title="Cô dâu" side="Con của" folder="co-dau" />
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

function DayCell({ date }) {
  const party = parties.find((e) => e.ymd[2] === date)
  if (!party) return <span>{date}</span>
  return (
    <span className="calendar-party" title={party.title}>
      {date}
      <PartyIcon name={party.icon} />
    </span>
  )
}

function Calendar() {
  const blanks = (new Date(year, month - 1, 1).getDay() + 6) % 7 // tuần bắt đầu từ Thứ Hai
  const total = new Date(year, month, 0).getDate()
  return (
    <div className="calendar">
      {/* Thánh giá toả sáng, hai nhẫn cưới lồng nhau */}
      <svg className="calendar-cross" viewBox="0 0 120 92" aria-hidden="true">
        <path className="rays" d="M60 8V2M43 14l-5-6M77 14l5-6M35 28l-8-3M85 28l8-3M37 43l-7 3M83 43l7 3" />
        <path className="cross" d="M57 14h6v14h13v6H63v28h-6V34H44v-6h13Z" />
        <circle cx="52" cy="77" r="11" />
        <circle cx="68" cy="77" r="11" />
      </svg>
      <p className="calendar-title">
        Tháng {month} năm {year}
      </p>
      <div className="calendar-grid" aria-label={`Ngày cưới ${formatDate(config.date)}`}>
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
            <DayCell key={i} date={i + 1} />
          ),
        )}
      </div>
      <ul className="calendar-legend">
        {parties.map((e) => (
          <li key={e.title}>
            <PartyIcon name={e.icon} />
            {e.title} {e.ymd[2]}/{e.ymd[1]}
          </li>
        ))}
      </ul>
      <p className="lunar">{config.lunar}</p>
      {config.verse?.text && (
        <blockquote className="verse">
          <p>“{config.verse.text}”</p>
          <cite>{config.verse.ref}</cite>
        </blockquote>
      )}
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
                <h3>{e.title}</h3>
                <p className="event-time">
                  {e.time} <span>{formatDate(e.date)}</span>
                </p>
                <p>{e.place}</p>
                {e.address && <p className="muted">{e.address}</p>}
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

function Lightbox({ photos, index, onChange, onClose }) {
  const dialog = useRef(null)
  const touchX = useRef(null)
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

// wide: album ảnh ngang (anh-goc/album_ngang), nằm ngay dưới album chính
function Album({ photos, wide }) {
  const [index, setIndex] = useState(null)
  if (!photos.length && (wide || !showEmpty)) return null
  return (
    <section className="album-section" aria-label={wide ? 'Album ảnh ngang' : undefined}>
      {!wide && <h2>Album ảnh cưới</h2>}
      {photos.length === 0 ? (
        <>
          <DemoSlider />
          {import.meta.env.DEV && <p className="album-more muted">Bỏ ảnh vào anh-goc/album</p>}
        </>
      ) : (
        <>
          <Slider3D
            count={photos.length}
            wide={wide}
            viewing={index}
            onOpen={setIndex}
            renderPhoto={(i, kind) => (
              // Ảnh nhỏ trên điện thoại: chọn bản 480px thay vì 960px, đỡ RAM rất nhiều
              <Photo
                image={photos[i]}
                alt=""
                sizes={
                  wide
                    ? kind === 'lens' ? '(min-width: 700px) 520px, 70vw' : '(max-width: 700px) 160px, 330px'
                    : kind === 'lens' ? '(max-width: 700px) 240px, 300px' : '(max-width: 700px) 150px, 220px'
                }
              />
            )}
          />
        </>
      )}
      {index !== null && <Lightbox photos={photos} index={index} onChange={setIndex} onClose={() => setIndex(null)} />}
    </section>
  )
}

// Bảng "Save the date" của từng buổi tiệc (anh-goc/save-the-date).
// Tên file chứa ngày-tháng, ví dụ 1-nha-gai-03-01.jpg, để ghép với buổi tiệc trong config.
function SaveTheDate() {
  const [index, setIndex] = useState(null)
  const boards = images['save-the-date'] ?? []
  if (!boards.length) return null
  const eventOf = (image) => {
    const m = image.id.match(/(\d{2})-(\d{2})-[0-9a-f]{8}$/)
    return m && events.find((e) => e.date.endsWith(`-${m[2]}-${m[1]}`))
  }
  return (
    <section className="section save-date">
      <p className="eyebrow">Save the date</p>
      <h2>Hẹn ngày chung vui</h2>
      <div className="boards">
        {boards.map((image, i) => {
          const e = eventOf(image)
          return (
            <figure key={image.id} className="board">
              <button className="board-frame" onClick={() => setIndex(i)} aria-label={`Xem lớn bảng ${e?.title ?? i + 1}`}>
                <Photo image={image} alt={`Save the date ${bride.name} và ${groom.name}${e ? `, ${e.title}` : ''}`} sizes="(min-width: 860px) 400px, 44vw" />
              </button>
              {e && (
                <figcaption>
                  <PartyIcon name={e.icon} />
                  <strong>{e.title}</strong>
                  <span>
                    {e.time} · {formatDate(e.date)}
                  </span>
                </figcaption>
              )}
            </figure>
          )
        })}
      </div>
      {index !== null && <Lightbox photos={boards} index={index} onChange={setIndex} onClose={() => setIndex(null)} />}
    </section>
  )
}

// Sổ album lật trang (anh-goc/so-album): bìa trước, các trang, bìa sau
function Book() {
  const [index, setIndex] = useState(null)
  const pages = images['so-album'] ?? []
  if (pages.length < 2) return null
  return (
    <section className="book-section">
      <p className="eyebrow">Our wedding album</p>
      <h2>Lật từng trang kỷ niệm</h2>
      <AlbumBook
        pages={pages}
        onZoom={setIndex}
        renderPage={(i) => <Photo image={pages[i]} alt={`Trang album ${i}`} sizes="(max-width: 700px) 320px, 470px" />}
        backCover={
          <div className="book-thanks">
            <p className="book-thanks-eyebrow">Thank you</p>
            <p className="book-thanks-title">Cảm ơn</p>
            <p className="book-thanks-text">
              {guest || 'quý khách'} đã cùng chúng tôi
              <br />
              lật lại những trang kỷ niệm
              <br />
              và chung vui trong ngày trọng đại
            </p>
            <span className="book-thanks-line" aria-hidden="true" />
            <p className="book-thanks-names">
              {bride.name} &amp; {groom.name}
            </p>
            <p className="book-thanks-date">
              {parseDate(config.backCoverDate ?? config.date).reverse().map(pad).join(' · ')}
            </p>
          </div>
        }
      />
      {index !== null && <Lightbox photos={pages} index={index} onChange={setIndex} onClose={() => setIndex(null)} />}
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
            ['Cô dâu', bride],
            ['Chú rể', groom],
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
        <SaveTheDate />
        <When />
        <Album photos={images.album} />
        <Book />
        <Reply />
        <Album photos={images.album_ngang ?? []} wide />
        <footer className="footer flowers">
          <Blooms corners="bl br" />
          <p className="script">
            {bride.name} &amp; {groom.name}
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
