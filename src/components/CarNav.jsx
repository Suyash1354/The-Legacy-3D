import React, { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollToPlugin)

const PAPER = '#ede5d3'
const INK = '#1d1a17'

// Same order as COLORS in Experience.jsx, with the original blue first
const CARS = [
  { name: 'Blue', color: '#0b3d91', text: PAPER },
  { name: 'Red', color: '#a3140f', text: PAPER },
  { name: 'Yellow', color: '#e0a100', text: INK },
  { name: 'Green', color: '#14563a', text: PAPER },
  { name: 'Cream', color: '#cfc4a3', text: INK },
  { name: 'Black', color: '#111111', text: PAPER },
]

const CarNav = () => {
  const nav = useRef(null)
  const pill = useRef(null)

  useGSAP(() => {
    const buttons = nav.current.querySelectorAll('button')
    let active = -1

    const paint = (index) => {
      if (index === active) return
      active = index
      const car = CARS[index]
      gsap.to(pill.current, { backgroundColor: car.color, duration: 0.3, overwrite: 'auto' })
      buttons.forEach((button, i) => {
        button.style.color = i === index ? car.text : INK
        button.setAttribute('aria-pressed', i === index)
      })
    }

    const onProgress = (e) => {
      gsap.set(pill.current, { xPercent: e.detail * 100 }) // moves with the car
      paint(Math.round(e.detail)) // changes color with the car
    }

    paint(0)
    window.addEventListener('car-progress', onProgress)
    return () => window.removeEventListener('car-progress', onProgress)
  }, { scope: nav })

  const goToCar = (i) => {
    gsap.to(window, {
      scrollTo: { y: (i / (CARS.length - 1)) * ScrollTrigger.maxScroll(window), autoKill: true },
      duration: 2,
      ease: 'power2.inOut',
      overwrite: true,
    })
  }

  return (
    <nav ref={nav} className='relative grid grid-cols-6 border-t-2 pt-2' style={{ borderColor: '#c9231a' }} aria-label='Choose a color'>
      <span ref={pill} className='absolute left-0 top-2 bottom-0 w-1/6' style={{ backgroundColor: CARS[0].color }} />
      {CARS.map((car, i) => (
        <button key={car.name} onClick={() => goToCar(i)} className='relative py-1 text-xs md:text-base font-black uppercase'>
          {car.name}
        </button>
      ))}
    </nav>
  )
}

export default CarNav