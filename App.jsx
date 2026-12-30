import { useEffect, useRef, useState } from 'react'
import { CONFIG as C } from './config.js'
import hands from './assets/hands.jpg'
import walking from './assets/walking.jpg'
import playful from './assets/playful.jpg'
import temple from './assets/temple.jpg'
import twirl from './assets/twirl.jpg'
import together from './assets/together.jpg'

const GALLERY = [
  { src: twirl, alt: 'Sreeshna twirling as Sajeesh holds her hand' },
  { src: playful, alt: 'Sajeesh playfully measuring Sreeshna’s height' },
  { src: temple, alt: 'Holding hands beside a laterite arch' },
  { src: together, alt: 'Arm in arm before the palms' },
  { src: walking, alt: 'Walking hand in hand' },
  { src: hands, alt: 'Hands held, with bangles and mehndi' },
]

/* Mango-leaf thoranam hung across the top */
function Thoranam() {
  return (
    <div className="thoranam" aria-hidden="true">
      {Array.from({ length: 60 }, (_, i) => (
        <span key={i} className={i % 3 === 0 ? 'bloom' : 'leaf'} style={{ animationDelay: `${(i % 7) * -0.4}s` }} />
      ))}
    </div>
  )
}

function Jasmine() {
  return (
    <div className="petals" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-i * 1.3}s`, animationDuration: `${11 + (i % 5) * 2}s` }} />
      ))}
    </div>
  )
}

const Kasavu = () => <div className="kasavu" aria-hidden="true" />

function Reveal({ children, className = '' }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect() }
    }, { threshold: 0.08 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className={`reveal ${seen ? 'in' : ''} ${className}`}>{children}</div>
}

const Heading = ({ eyebrow, title }) => (
  <header className="heading">
    <p className="eyebrow">{eyebrow}</p>
    <h2>{title}</h2>
    <span className="divider">❀</span>
  </header>
)

function Countdown() {
  const target = new Date(C.events[0].start).getTime()
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const s = Math.max(0, Math.floor((target - now) / 1000))
  if (s === 0) return <p className="married">The celebration has begun!</p>
  const parts = [['Days', s / 86400], ['Hours', (s / 3600) % 24], ['Minutes', (s / 60) % 60], ['Seconds', s % 60]]
  return (
    <div className="count">
      {parts.map(([label, v]) => (
        <div key={label}><b>{String(Math.floor(v)).padStart(2, '0')}</b><small>{label}</small></div>
      ))}
    </div>
  )
}

const stamp = (d) => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, '')

function calendarLink(e) {
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${C.groom} & ${C.bride}: ${e.title}`,
    dates: `${stamp(e.start)}/${stamp(e.end)}`,
    location: `${e.venue}, ${e.place}`,
  })
  return `https://calendar.google.com/calendar/render?${q}`
}

const mapLink = (e) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.venue}, ${e.place}`)}`

function Rsvp() {
  const [f, setF] = useState({ name: '', guests: '1', wedding: '', reception: '', wish: '' })
  const [error, setError] = useState('')
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setError('') }

  const send = (via) => {
    if (!f.name.trim() || !f.wedding || !f.reception) {
      setError('Please add your name and answer for both events.')
      return
    }
    const text = `RSVP for ${C.groom} & ${C.bride}\nName: ${f.name}\nGuests: ${f.guests}\nWedding: ${f.wedding}\nReception: ${f.reception}${f.wish ? `\nWishes: ${f.wish}` : ''}`
    if (via === 'wa') window.open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
    else window.location.href = `mailto:${C.email}?subject=${encodeURIComponent('Wedding RSVP')}&body=${encodeURIComponent(text)}`
  }

  return (
    <form className="rsvp" onSubmit={(e) => { e.preventDefault(); send('wa') }}>
      <label>Your name<input value={f.name} onChange={set('name')} placeholder="Full name" autoComplete="name" /></label>
      <label>Number of guests (including you)<input type="number" min="1" max="20" value={f.guests} onChange={set('guests')} /></label>
      {['wedding', 'reception'].map((k) => (
        <fieldset key={k}>
          <legend>{k} attendance</legend>
          <div className="choices">
            {['Yes', "Can't attend", 'Maybe'].map((o) => (
              <label key={o} className={f[k] === o ? 'on' : ''}>
                <input type="radio" name={k} value={o} checked={f[k] === o} onChange={set(k)} />{o}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <label>Your wishes (optional)<textarea rows="3" value={f.wish} onChange={set('wish')} placeholder="Bless the couple…" /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className="btn gold">Send via WhatsApp</button>
      {C.email && <button type="button" className="btn ghost" onClick={() => send('mail')}>Send via email</button>}
    </form>
  )
}

function Lightbox({ index, setIndex }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setIndex(null)
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % GALLERY.length)
      if (e.key === 'ArrowLeft') setIndex((i) => (i + GALLERY.length - 1) % GALLERY.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setIndex])
  const step = (d) => (e) => { e.stopPropagation(); setIndex((index + d + GALLERY.length) % GALLERY.length) }
  return (
    <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setIndex(null)}>
      <img src={GALLERY[index].src} alt={GALLERY[index].alt} />
      <button className="prev" onClick={step(-1)} aria-label="Previous photo">‹</button>
      <button className="next" onClick={step(1)} aria-label="Next photo">›</button>
      <button className="close" aria-label="Close">×</button>
    </div>
  )
}

export default function App() {
  const [open, setOpen] = useState(false)
  const [photo, setPhoto] = useState(null)
  const [playing, setPlaying] = useState(false)
  const audio = useRef(null)

  useEffect(() => {
    document.body.style.overflow = !open || photo !== null ? 'hidden' : ''
  }, [open, photo])

  const openInvite = () => {
    setOpen(true)
    audio.current?.play().then(() => setPlaying(true)).catch(() => {})
  }
  const toggleMusic = () => {
    if (playing) { audio.current.pause(); setPlaying(false) }
    else audio.current.play().then(() => setPlaying(true)).catch(() => {})
  }

  return (
    <>
      <div className={`gate ${open ? 'gone' : ''}`} inert={open}>
        <div className="door left" />
        <div className="door right" />
        <div className="seal">
          <div className="medallion"><img src={hands} alt="" /></div>
          <p className="ml" lang="ml">ശുഭവിവാഹം</p>
          <h1>{C.groom}<span>&amp;</span>{C.bride}</h1>
          <button className="btn gold" onClick={openInvite}>Open invitation</button>
        </div>
      </div>

      {C.music && (
        <>
          <audio ref={audio} src={`./${C.music}`} loop />
          <button className="music" onClick={toggleMusic} aria-label={playing ? 'Pause music' : 'Play music'}>{playing ? '❚❚' : '♪'}</button>
        </>
      )}

      <main inert={!open}>
        {open && <Jasmine />}
        <section className="hero">
          <Thoranam />
          <p className="eyebrow">You’re invited to our wedding</p>
          <div className="arch"><img src={walking} alt={`${C.bride} and ${C.groom} walking hand in hand`} /></div>
          <h1>{C.groom}<span>&amp;</span>{C.bride}</h1>
          <p className="date">31 January 2027 · Kannur</p>
        </section>
        <Kasavu />

        <section className="cream">
          <Reveal>
            <Heading eyebrow="With the blessings of our families" title="Together Forever" />
            <p className="ml big" lang="ml">ഞങ്ങളുടെ വിവാഹത്തിന് ഏവർക്കും സ്വാഗതം</p>
            <div className="families">
              <div><h3>{C.groom}</h3><p>Son of<br />{C.groomParents}</p></div>
              <span aria-hidden="true">❦</span>
              <div><h3>{C.bride}</h3><p>Daughter of<br />{C.brideParents}</p></div>
            </div>
            <p className="note">We joyfully invite you to witness the beginning of our forever. Your presence and blessings would mean the world to us.</p>
          </Reveal>
        </section>
        <Kasavu />

        <section className="maroon">
          <Reveal>
            <Heading eyebrow="Almost time" title="Counting Down" />
            <Countdown />
          </Reveal>
        </section>
        <Kasavu />

        <section className="sand" id="venue">
          <Reveal>
            <Heading eyebrow="Please join us" title="Wedding & Reception" />
            <div className="events">
              {C.events.map((e) => (
                <article key={e.key}>
                  <h3>{e.title}</h3>
                  <p className="when">{e.when}<br />{e.time}</p>
                  <p><strong>{e.venue}</strong><br />{e.place}</p>
                  <div className="actions">
                    <a className="btn solid" href={mapLink(e)} target="_blank" rel="noreferrer">Get directions</a>
                    <a className="btn line" href={calendarLink(e)} target="_blank" rel="noreferrer">Add to calendar</a>
                  </div>
                </article>
              ))}
            </div>
          </Reveal>
        </section>
        <Kasavu />

        <section className="cream" id="photos">
          <Reveal>
            <Heading eyebrow="Moments" title="Our Gallery" />
            <p className="swipe">Swipe to see more →</p>
            <div className="gallery">
              {GALLERY.map((g, i) => (
                <button key={g.src} onClick={() => setPhoto(i)}><img src={g.src} alt={g.alt} /></button>
              ))}
            </div>
          </Reveal>
        </section>
        <Kasavu />

        <section className="maroon" id="rsvp">
          <Reveal>
            <Heading eyebrow="Kindly respond" title="Will you join us?" />
            <Rsvp />
          </Reveal>
        </section>

        <footer>
          <p className="script">{C.groom} &amp; {C.bride}</p>
          <p>We can’t wait to celebrate with you</p>
        </footer>
      </main>

      {open && (
        <nav className="tabbar" aria-label="Quick links">
          <a href="#venue">Venue</a>
          <a href="#photos">Photos</a>
          <a href="#rsvp">RSVP</a>
        </nav>
      )}

      {photo !== null && <Lightbox index={photo} setIndex={setPhoto} />}
    </>
  )
}
