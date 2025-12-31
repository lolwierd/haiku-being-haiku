import { useEffect, useRef, useState } from 'react'
import Head from 'next/head'

export default function Home() {
  const canvasRef = useRef(null)
  const [isActive, setIsActive] = useState(false)
  const particlesRef = useRef([])
  const mouseRef = useRef({ x: 0, y: 0 })
  const animationRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    class Particle {
      constructor(x, y) {
        this.x = x
        this.y = y
        this.vx = (Math.random() - 0.5) * 8
        this.vy = (Math.random() - 0.5) * 8
        this.radius = Math.random() * 3 + 1
        this.life = 1
        this.decay = Math.random() * 0.01 + 0.005
        this.hue = Math.random() * 60 + 200
        this.gravity = 0.1
        this.friction = 0.98
      }

      update() {
        this.vx *= this.friction
        this.vy *= this.friction
        this.vy += this.gravity
        this.x += this.vx
        this.y += this.vy
        this.life -= this.decay
      }

      draw(ctx) {
        ctx.save()
        ctx.globalAlpha = this.life
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
        ctx.fillStyle = `hsl(${this.hue}, 70%, 60%)`
        ctx.shadowBlur = 10
        ctx.shadowColor = `hsl(${this.hue}, 70%, 60%)`
        ctx.fill()
        ctx.restore()
      }
    }

    const createParticles = (x, y, count = 15) => {
      for (let i = 0; i < count; i++) {
        particlesRef.current.push(new Particle(x, y))
      }
    }

    const animate = () => {
      ctx.fillStyle = 'rgba(10, 10, 25, 0.2)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      particlesRef.current = particlesRef.current.filter(particle => {
        particle.update()
        particle.draw(ctx)
        return particle.life > 0
      })

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    const handleMouseMove = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY }
      if (isActive) {
        createParticles(e.clientX, e.clientY, 5)
      }
    }

    const handleClick = (e) => {
      createParticles(e.clientX, e.clientY, 30)
    }

    const handleTouchMove = (e) => {
      e.preventDefault()
      const touch = e.touches[0]
      mouseRef.current = { x: touch.clientX, y: touch.clientY }
      if (isActive) {
        createParticles(touch.clientX, touch.clientY, 5)
      }
    }

    const handleTouchStart = (e) => {
      const touch = e.touches[0]
      createParticles(touch.clientX, touch.clientY, 30)
      setIsActive(true)
    }

    canvas.addEventListener('mousemove', handleMouseMove)
    canvas.addEventListener('click', handleClick)
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false })
    canvas.addEventListener('touchstart', handleTouchStart)

    return () => {
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('mousemove', handleMouseMove)
      canvas.removeEventListener('click', handleClick)
      canvas.removeEventListener('touchmove', handleTouchMove)
      canvas.removeEventListener('touchstart', handleTouchStart)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isActive])

  return (
    <>
      <Head>
        <title>✨</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
        <canvas
          ref={canvasRef}
          style={{ display: 'block', cursor: 'crosshair' }}
          onMouseDown={() => setIsActive(true)}
          onMouseUp={() => setIsActive(false)}
          onMouseLeave={() => setIsActive(false)}
          onTouchEnd={() => setIsActive(false)}
        />
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          color: 'rgba(255, 255, 255, 0.6)',
          fontSize: '14px',
          fontFamily: 'monospace',
          userSelect: 'none',
          pointerEvents: 'none',
          textAlign: 'center'
        }}>
          click or drag
        </div>
      </div>
    </>
  )
}
