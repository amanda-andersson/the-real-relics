export interface Ball {
  id: number
  lane: number
  x: number
  y: number
  size: number
  top: number
  bottom: number
  angle: number
  pattern?: 'star' | 'stripe'
}

// One coordinate system for the sprites, capsule centres and hit tests.
export const lanes = [
  { name: 'Back', scale: .78, y: 212 },
  { name: 'Middle', scale: .9, y: 232 },
  { name: 'Front', scale: 1, y: 251 },
]

type Placement = [x: number, y: number, top: number, bottom: number, angle: number, pattern?: Ball['pattern']]
const rows: Placement[][] = [
  [[110,217,2,2,23],[137,204,1,1,-7],[163,193,0,1,14],[189,202,4,4,-21],
   [213,197,2,2,8],[238,207,3,3,14,'star'],[264,202,0,1,-8],[289,219,2,2,24]],
  [[104,236,0,0,13],[132,225,1,1,-24,'stripe'],[159,219,5,1,-9],[192,229,7,3,-17],
   [222,220,1,1,11],[250,228,2,2,-6,'star'],[280,232,3,3,22,'stripe']],
  [[105,251,3,7,-17],[141,248,0,0,-18,'star'],[178,255,4,7,19],
   [216,249,1,1,2],[252,257,5,5,12],[288,249,6,6,10,'stripe']],
]

export const pile: Ball[] = rows.flatMap((row, lane) =>
  row.map(([x, y, top, bottom, angle, pattern]) => ({
    lane, x, y, size: 40 * lanes[lane].scale, top, bottom, angle, pattern,
  }))
).map((ball, id) => ({ ...ball, id }))

export function atClaw(balls: Ball[], lane: number, x: number) {
  return balls.find(ball => ball.lane === lane && Math.abs(ball.x - x) <= ball.size * .26)
}
