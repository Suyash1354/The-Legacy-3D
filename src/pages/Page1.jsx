import React, { useEffect, useRef, useState } from 'react'
import CarNav from '../components/CarNav'

const RED = '#c9231a'
const PAPER = '#ede5d3'
const INK = '#1d1a17'
const ERAS = ['1950', '1960', '1970', '1980', '1990', '2000']

const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E")`

// Stretches a word to fill its box exactly, like the poster lettering
const BigWord = ({ children, className = '' }) => (
  <svg viewBox='0 0 1000 100' preserveAspectRatio='none' className={`block w-full overflow-visible ${className}`} role='img' aria-label={children}>
    <text x='0' y='100' textLength='1000' lengthAdjust='spacingAndGlyphs' fill={RED} fontSize='137.7'
      style={{ fontFamily: "'Dela Gothic One', sans-serif" }}>
      {children}
    </text>
  </svg>
)

const Tachometer = () => (
  <svg viewBox='0 0 100 100' className='w-20 lg:w-28 shrink-0' aria-hidden='true'>
    <circle cx='50' cy='50' r='47' fill={INK} />
    <circle cx='50' cy='50' r='38' fill='none' stroke={PAPER} strokeWidth='6' strokeDasharray='1.5 8' pathLength='239' />
    <path d='M 77 23 A 38 38 0 0 1 77 77' fill='none' stroke={RED} strokeWidth='8' />
    <path d='M50 50 L76 34' stroke={RED} strokeWidth='4' strokeLinecap='round' />
    <circle cx='50' cy='50' r='6' fill={PAPER} />
  </svg>
)

// Side view painted on a canvas. Offsets use vh so the road stays level with the car
const paintRoad = (canvas) => {
  const w = (canvas.width = canvas.clientWidth)
  const h = (canvas.height = canvas.clientHeight)
  if (!w || !h) return
  const c = canvas.getContext('2d')
  const v = window.innerHeight / 100
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const box = (color, x, y, bw, bh) => { c.fillStyle = color; c.fillRect(x, y, bw, bh) }
  const speckle = (y, height, count, size) => {
    for (let i = 0; i < count; i++) {
      const tone = rnd() > 0.5 ? '190,195,190' : '0,0,0'
      box(`rgba(${tone},${rnd() * 0.22})`, rnd() * w, y + rnd() * height, 1 + rnd() * size, 1 + rnd() * size * 0.6)
    }
  }
  const stain = (x, y, r, color, squash = 1) => {
    c.save(); c.translate(x, y); c.scale(1, squash)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r)
    g.addColorStop(0, color); g.addColorStop(1, 'transparent')
    box(g, -r, -r, r * 2, r * 2)
    c.restore()
  }

  // Weathered brick wall
  box('#14100f', 0, 0, w, 16 * v)
  for (let y = 0, row = 0; y < 16 * v; y += 13, row++)
    for (let x = row % 2 ? -18 : 0; x < w; x += 36)
      box(`hsl(${8 + rnd() * 14} ${18 + rnd() * 20}% ${12 + rnd() * 12}%)`, x, y, 34, 11)
  for (let i = 0; i < 40; i++) stain(rnd() * w, rnd() * 16 * v, 30 + rnd() * 110, 'rgba(8,8,8,.6)')
  speckle(0, 16 * v, w * 6, 3)

  // Pavement, kerb and asphalt
  box('#56564f', 0, 16 * v, w, 2 * v)
  box('#77766c', 0, 18 * v, w, 1.2 * v)
  for (let x = 0; x < w; x += 70 + rnd() * 60) box('#24241f', x, 18 * v, 2, 1.2 * v)
  box('#202624', 0, 19.2 * v, w, h)
  speckle(16 * v, 3.2 * v, w * 2, 3)
  speckle(19.2 * v, h - 19.2 * v, (w * (h - 19.2 * v)) / 14, 2.5)
  for (let i = 0; i < 60; i++)
    stain(rnd() * w, 20 * v + rnd() * (h - 20 * v), 40 + rnd() * 140, 'rgba(0,0,0,.35)', 0.15)

  // Worn white paint, thinner and greyer in places
  const line = (y, height, length, gap) => {
    for (let x = 0; x < w; x += length + gap)
      for (let px = x; px < x + length; px += 3)
        box(`rgba(222,220,205,${0.45 + rnd() * 0.4})`, px, y + rnd() * 1.5, 3, height - rnd() * 2)
    speckle(y, height, w, 2)
  }
  line(29 * v, 0.7 * v, 110, 80)
  line(h - 3 * v, 0.9 * v, w, 0)

  // Street lamp over the car, dark edges
  c.globalCompositeOperation = 'screen'
  stain(w / 2, 22 * v, w * 0.36, 'rgba(150,160,100,.45)', 0.55)
  c.globalCompositeOperation = 'source-over'
  const shade = c.createRadialGradient(w / 2, 22 * v, w * 0.15, w / 2, 22 * v, w * 0.65)
  shade.addColorStop(0, 'transparent'); shade.addColorStop(1, 'rgba(0,0,0,.75)')
  box(shade, 0, 0, w, h)
}

const Road = () => {
  const ref = useRef(null)
  useEffect(() => {
    const observer = new ResizeObserver(() => paintRoad(ref.current))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return <canvas ref={ref} className='absolute inset-0 w-full h-full' role='img' aria-label='A road at night seen from the side' />
}


const Page1 = ({ title = 'REDLINE', subtitle = 'CLUB' }) => {
  const [era, setEra] = useState(1)

  return (
    <div
      className='relative z-10 w-full min-h-screen md:h-screen flex flex-col gap-3 px-[3.5vw] py-4 overflow-hidden'
      style={{ backgroundColor: PAPER, color: INK, fontFamily: "'Archivo', sans-serif" }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400;62..125,900&family=Dela+Gothic+One&display=swap');`}</style>
      <div className='pointer-events-none absolute inset-0 opacity-30 mix-blend-multiply' style={{ backgroundImage: GRAIN }} />

      <header className='grid grid-cols-3 gap-4 text-xs md:text-sm leading-tight'>
        <p>Classic car club<br />restorers<br />weekend tinkerers</p>
        <p className='justify-self-center'>bolts out.<br />rust off.<br />engine on.</p>
        <p className='justify-self-end'>before the meet<br />the garage wakes<br />old metal runs</p>
      </header>

      <BigWord className='h-[16vh] md:h-[23vh]'>{title}</BigWord>

      <div className='relative h-[36vh] md:h-auto md:flex-1 min-h-0 bg-[#1d1a17]'>
        <Road />
      </div>

      <div className='flex flex-col md:flex-row md:items-stretch gap-4'>
        <div className='md:w-[58%] flex items-end'>
          <BigWord className='h-[12vh] md:h-[19vh]'>{subtitle}</BigWord>
        </div>

        <div className='flex-1 flex items-start gap-3 text-xs lg:text-sm leading-snug'>
          <p className='max-w-[22ch]'>
            The garage opens. Someone has already found the leak. Coffee's on.
            <br /><br />
            Old metal, kept running since the {ERAS[era]}s.
          </p>
          <svg viewBox='0 0 24 80' className='h-24 shrink-0' fill='none' stroke={INK} strokeWidth='1.5' aria-hidden='true'>
            <path d='M10 2h4v10h-4zM8 12h8v22H8zM6 34h12v10H6zM8 44h8v18H8zM8 49h8M8 54h8M8 59h8M12 62v9h5' />
          </svg>
        </div>

        <div className='flex items-end gap-3'>
          <p className='font-black uppercase leading-[0.9] text-3xl lg:text-5xl' style={{ color: RED, fontStretch: '75%' }}>
            Keep it<br />running<br />right
          </p>
          <Tachometer />
        </div>
      </div>

      <CarNav />
    </div>
  )
}

export default Page1