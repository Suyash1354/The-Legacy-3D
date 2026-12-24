import { Canvas } from '@react-three/fiber'
import React from 'react'
import Experience from './Experience.jsx'
const Threejs = () => {
  return (
    <div className="fixed inset-0 z-20 pointer-events-none">
   <Canvas camera={{ position: [0, 0, 10], fov: 75 }}>
        <Experience />
      </Canvas>
    </div>
  )
}

export default Threejs