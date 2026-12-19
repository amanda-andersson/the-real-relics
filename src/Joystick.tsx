import { useEffect, useRef, useState, type PointerEvent } from 'react'

export type Direction = 'left' | 'right' | 'front' | 'back'

export function Joystick({ locked, move, keyboard }: {
  locked: boolean, move: (direction: Direction) => void, keyboard?: Direction
}) {
  const [held, setHeld] = useState<Direction>()
  const origin = useRef<{ x: number, y: number, id: number } | null>(null)

  useEffect(() => {
    if (!held || locked) return
    move(held)
    const timer = window.setInterval(() => move(held), held === 'front' || held === 'back' ? 350 : 95)
    return () => clearInterval(timer)
  }, [held, locked, move])

  function drag(event: PointerEvent<HTMLButtonElement>) {
    const start = origin.current
    if (!start || start.id !== event.pointerId) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.hypot(dx, dy) < 6) setHeld(undefined)
    else if (Math.abs(dx) > Math.abs(dy)) setHeld(dx < 0 ? 'left' : 'right')
    else setHeld(dy < 0 ? 'back' : 'front')
  }

  function release() {
    origin.current = null
    setHeld(undefined)
  }

  return <button className="stick" aria-label="Joystick, drag or use arrow keys"
    aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown" disabled={locked}
    data-direction={held ?? keyboard}
    onPointerDown={event => {
      if (event.button !== 0 || origin.current) return
      event.currentTarget.setPointerCapture(event.pointerId)
      origin.current = { x: event.clientX, y: event.clientY, id: event.pointerId }
    }}
    onPointerMove={drag} onPointerUp={release} onLostPointerCapture={release} onPointerCancel={release}
    onBlur={release}>
    <img src="/real-relics-design/joystick.png" alt="" draggable="false" />
  </button>
}
