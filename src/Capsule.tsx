import type { Ball } from './pile'
const colors = ['#ff5876', '#e31b10', '#ffb308', '#1762bf', '#87b72b', '#c482c7', '#ff6209', '#ffcd8b']

export function Capsule({ ball }: { ball: Ball }) {
  const { top, bottom, angle, pattern } = ball
  return <div className={`capsule ${pattern ?? ''}`} style={{
    transform: `rotate(${angle}deg)`,
    background: pattern === "stripe" ? `repeating-linear-gradient(#ffdaa0 0 15%, ${colors[top]} 15% 32%)` : `linear-gradient(${colors[top]} 50%, ${colors[bottom]} 50%)`,
  }}>{pattern === 'star' && <span>★</span>}</div>
}
