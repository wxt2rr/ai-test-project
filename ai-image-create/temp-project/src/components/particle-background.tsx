"use client"

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface Particle {
  x: number
  y: number
  size: number
  speedX: number
  speedY: number
  opacity: number
}

export function ParticleBackground() {
  const containerRef = useRef<HTMLDivElement>(null)
  
  useEffect(() => {
    if (!containerRef.current) return
    
    const container = containerRef.current
    const particles: Particle[] = []
    const particleCount = 50
    
    // Create particles
    for (let i = 0; i < particleCount; i++) {
      const particle: Particle = {
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * 5 + 2,
        speedX: Math.random() * 2 - 1,
        speedY: Math.random() * 2 - 1,
        opacity: 0.1 + Math.random() * 0.4
      }
      
      const particleElement = document.createElement('div')
      particleElement.classList.add('particle')
      particleElement.style.width = `${particle.size}px`
      particleElement.style.height = `${particle.size}px`
      particleElement.style.left = `${particle.x}px`
      particleElement.style.top = `${particle.y}px`
      particleElement.style.opacity = `${particle.opacity}`
      
      container.appendChild(particleElement)
      particles.push(particle)
    }
    
    // Animate particles
    const animateParticles = () => {
      const particleElements = container.querySelectorAll('.particle')
      
      particles.forEach((particle, index) => {
        // Update position
        particle.x += particle.speedX
        particle.y += particle.speedY
        
        // Bounce off walls
        if (particle.x <= 0 || particle.x >= window.innerWidth) {
          particle.speedX = -particle.speedX
        }
        if (particle.y <= 0 || particle.y >= window.innerHeight) {
          particle.speedY = -particle.speedY
        }
        
        // Update DOM element
        const element = particleElements[index] as HTMLElement
        if (element) {
          element.style.left = `${particle.x}px`
          element.style.top = `${particle.y}px`
        }
      })
      
      requestAnimationFrame(animateParticles)
    }
    
    const animation = requestAnimationFrame(animateParticles)
    
    // Clean up
    return () => {
      cancelAnimationFrame(animation)
      while (container.firstChild) {
        container.removeChild(container.firstChild)
      }
    }
  }, [])
  
  return (
    <div ref={containerRef} className="particle-container">
      <motion.div 
        className="absolute inset-0 bg-gradient-primary opacity-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.1 }}
        transition={{ duration: 2 }}
      />
    </div>
  )
} 