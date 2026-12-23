import { Canvas } from '@react-three/fiber'
import React from 'react'
import Experience from './experience'

const Threejs = () => {
  return (
    <div className="fixed inset-0 z-20 pointer-events-none">
      <Canvas>
        <Experience />
      </Canvas>
    </div>
  )
}

export default Threejs