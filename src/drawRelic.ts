import relics from './collectibles.json' with { type: 'json' }

const pools = {
  Common: relics.filter(item => item.rarity === 'Common'),
  Rare: relics.filter(item => item.rarity === 'Rare'),
  Epic: relics.filter(item => item.rarity === 'Epic'),
  Legendary: relics.filter(item => item.rarity === 'Legendary'),
}

export function drawRelic(random = Math.random) {
  // Cumulative cutoffs give each rarity 50%, 30%, 15% and 5% respectively.
  const roll = random()
  const rarity = roll < 0.5 ? 'Common' : roll < 0.8 ? 'Rare' : roll < 0.95 ? 'Epic' : 'Legendary'
  const pool = pools[rarity]
  return pool[Math.floor(random() * pool.length)]
}
