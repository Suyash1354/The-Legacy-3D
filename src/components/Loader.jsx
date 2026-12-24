import React, { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

const RED = '#c9231a'
const PAPER = '#ede5d3'
const INK = '#1d1a17'

const Loader = () => {
  const { progress, active } = useProgress()
  const [done, setDone] = useState(false)
  const [hidden, setHidden] = useState(false)
  const root = useRef(null)
  const needle = useRef(null)
  const number = useRef(null)
  const rev = useRef({ value: 0 })

  // Finished once nothing is loading (longer wait if nothing was reported)
  useEffect(() => {
    if (active) return
    const timer = setTimeout(() => setDone(true), progress === 100 ? 500 : 4000)
    return () => clearTimeout(timer)
  }, [active, progress])

  useGSAP(() => {
    const draw = () => {
      const value = rev.current.value
      number.current.textContent = `${Math.round(value)}%`
      gsap.set(needle.current, { rotation: -120 + value * 2.4, svgOrigin: '50 50' })
    }
    draw()

    const rise = gsap.to(rev.current, {
      value: done ? 100 : Math.min(progress, 90),
      duration: done ? 1 : 1.5,
      ease: 'power2.inOut',
      overwrite: true,
      onUpdate: draw,
    })

    if (done) {
      gsap.to(root.current, {
        yPercent: -100,
        duration: 1,
        delay: rise.duration() + 0.3,
        ease: 'power4.inOut',
        onComplete: () => {
          window.loaderDone = true
          window.dispatchEvent(new Event('loader-done')) // car drives in now
          setHidden(true)
        },
      })
    }
  }, [progress, done])

  if (hidden) return null

  return (
    <div ref={root} className='fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 px-6'
      style={{ backgroundColor: PAPER, color: INK, fontFamily: "'Archivo', sans-serif" }} role='status'>
      <p className='text-6xl md:text-9xl leading-none' style={{ color: RED, fontFamily: "'Dela Gothic One', sans-serif" }}>
        REDLINE
      </p>

      <svg viewBox='0 0 100 100' className='w-40 md:w-56' aria-hidden='true'>
        <circle cx='50' cy='50' r='48' fill={INK} />
        <circle cx='50' cy='50' r='39' fill='none' stroke={PAPER} strokeWidth='6' strokeDasharray='1.5 8' pathLength='239' />
        <path d='M 77 23 A 38 38 0 0 1 77 77' fill='none' stroke={RED} strokeWidth='8' />
        <line ref={needle} x1='50' y1='50' x2='50' y2='18' stroke={RED} strokeWidth='3.5' strokeLinecap='round' />
        <circle cx='50' cy='50' r='6' fill={PAPER} />
      </svg>

      <p ref={number} className='text-3xl font-black' style={{ color: RED }} />
      <p className='text-xs md:text-sm uppercase tracking-widest'>Warming up the engine</p>
    </div>
  )
}

export default Loader