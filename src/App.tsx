import { useCallback, useEffect, useState } from 'react'
import { useRelics } from './Relics'
import { Joystick, type Direction } from './Joystick'
import body from './assets/claw-body.png'
import left from './assets/claw-left.png'
import right from './assets/claw-right.png'
import { Capsule } from './Capsule'
import { atClaw, lanes, pile, type Ball } from './pile'

const sequence = ['ready', 'settle', 'lower', 'close', 'lift', 'carry', 'release', 'fall', 'return'] as const
type Phase = typeof sequence[number] | 'slip'
const durations = { settle: 280, lower: 850, close: 360, lift: 850, carry: 950, release: 300, fall: 650, return: 950, slip: 620 }
const keys = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'back', ArrowDown: 'front', ' ': 'drop' } as const
type Action = typeof keys[keyof typeof keys]
const rail = 94
const reach = 64
const horizontal = (value: number) => `${value / 4.8}%`
const vertical = (value: number) => `${value / (4.8 * 1191 / 1320)}%`
const chute = 352

function Prize({ ball, x, y, lane, active }: {
  ball: Ball, x: number, y: number, lane: number, active: boolean
}) {
  return <div className="prize" style={{
    left: horizontal(x), top: vertical(y), width: horizontal(40 * lanes[lane].scale),
    zIndex: lane * 3 + Number(active),
  }}>
    <Capsule ball={ball} />
  </div>
}

function Claw({ x, lane, down, y }: { x: number, lane: number, down: boolean, y: number }) {
  const { scale } = lanes[lane]
  // Scale from the rail. Compensate for that scale when extending the shaft.
  const extension = down ? (y - rail) / scale - reach : 0
  return <div className="claw" style={{
    left: horizontal(x), transform: `scale(${scale})`, zIndex: lane * 3 + 2,
  }}>
    <div className="shaft" style={{ height: vertical(extension + 17) }}>
      <div className="head">
        <img className="left" src={left} alt="" />
        <img className="right" src={right} alt="" />
        <img className="body" src={body} alt="" />
      </div>
    </div>
  </div>
}

function App() {
  const { panel, modal, reveal } = useRelics()
  const [keyboard, setKeyboard] = useState<Direction>()
  const [x, setX] = useState(252)
  const [balls, setBalls] = useState(pile)
  const [lane, setLane] = useState(2)
  const [phase, setPhase] = useState<Phase>('ready')
  const [slips, setSlips] = useState(false)
  const [won, setWon] = useState<Ball>()
  const [message, setMessage] = useState('')
  const locked = phase !== 'ready' || !!won || !!modal
  const down = phase === 'lower' || phase === 'close'
  const delivering = phase === 'carry' || phase === 'release' || phase === 'fall'
  const held = phase === 'lift' || delivering
  const target = atClaw(balls, lane, x)
  const clawLane = delivering ? 2 : lane

  useEffect(() => {
    if (phase === 'ready') return
    const timer = window.setTimeout(() => {
      if (phase === 'lift' && !target) {
        setMessage('Missed! Try again.')
        setPhase('ready')
      } else if (phase === 'lift' && slips) {
        setPhase('slip')
        setMessage('Slipped out!')
      } else if (phase === 'slip' || phase === 'return') {
        setPhase('ready')
      } else {
        if (phase === 'fall' && target) {
          setWon(target)
          setMessage('Open capsule!')
          setBalls(current => current.length === 1 ? pile : current.filter(b => b.id !== target.id))
        }
        setPhase(sequence[sequence.indexOf(phase) + 1])
      }
    }, durations[phase])
    return () => clearTimeout(timer)
  }, [phase, target, slips])

  const play = useCallback((action: Action) => {
    if (locked) return
    setMessage('')
    if (action === 'drop') {
      setSlips(Math.random() < .12)
      setPhase('settle')
    } else if (action === 'front' || action === 'back') {
      setLane(value => Math.min(2, Math.max(0, value + (action === 'front' ? 1 : -1))))
    } else {
      setX(value => Math.min(357, Math.max(105, value + (action === 'left' ? -7 : 7))))
    }
  }, [locked])

  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (modal || event.altKey || event.ctrlKey || event.metaKey || !(event.key in keys)) return
      if (event.key === ' ' && event.target instanceof HTMLElement &&
        event.target.closest('header, .winner')) return
      event.preventDefault()
      if (event.key === ' ' && event.repeat) return
      const action = keys[event.key as keyof typeof keys]
      if (!locked && action !== 'drop') setKeyboard(action)
      play(action)
    }
    const reset = () => setKeyboard(undefined)
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', reset)
    window.addEventListener('blur', reset)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('keyup', reset)
      window.removeEventListener('blur', reset)
    }
  }, [locked, modal, play])

  return <main>
    {panel}
    {modal}
    <section className={`machine ${phase}`} aria-label="Claw machine" aria-describedby="instructions">
      <img className="cabinet" src="/real-relics-design/machine.png" alt="" draggable="false" />
      <div className="glass" aria-hidden="true">
        {balls.map(ball => {
          const grabbed = held && target === ball
          return <Prize key={ball.id} ball={ball}
            lane={grabbed ? clawLane : ball.lane} active={grabbed}
            x={grabbed ? delivering ? chute : x : ball.x}
            y={grabbed ? phase === 'fall' ? 294 : rail + reach * lanes[clawLane].scale : ball.y} />
        })}
        <Claw x={delivering ? chute : x} lane={clawLane} down={down} y={target?.y ?? lanes[lane].y} />
      </div>
      <Joystick locked={locked} move={play} keyboard={keyboard} />
      <button id="drop" aria-label="Drop" aria-keyshortcuts="Space" aria-disabled={locked} onClick={() => play('drop')} />
      <div className="depth" role="status"><span>Depth {lanes[clawLane].name}</span>
        {lanes.map((row, i) => <i key={row.name} className={clawLane === i ? "lit" : ""} />)}
      </div>
      {won && <button className="winner" aria-label="Open capsule" onClick={() => {
        setWon(undefined)
        setMessage('')
        reveal()
        document.getElementById('drop')?.focus()
      }}><Capsule ball={won} /></button>}
      <output>{message}</output>
      <p id="instructions">Use Left and Right to aim, Up for the back, Down for the front and Space to drop. You can also drag the joystick and press DROP.</p>
    </section>
  </main>
}

export default App
