import { useEffect, useRef, useState } from 'react'
import relics from './collectibles.json'
import './album.scss'

type Relic = typeof relics[number]
type Counts = Record<string, number>
const image = (item: Relic) => `/relics/${item.id}.png`
const rarities = ['Common', 'Rare', 'Epic', 'Legendary']

function AlbumCard({ item, count, open }: { item: Relic, count: number, open: () => void }) {
  if (!count) return <div className="card locked" role="img" aria-label="Locked relic">
    <svg viewBox="0 0 40 48" aria-hidden="true">
      <path d="M10 21V13a10 10 0 0 1 20 0v8" fill="none" stroke="currentColor" strokeWidth="4"/>
      <rect x="3" y="19" width="34" height="26" rx="6" fill="currentColor"/>
      <path d="M18 32a4 4 0 1 1 4 0l1 7h-6Z" fill="#541748"/>
    </svg>
  </div>

  return <button className="card found" data-rarity={item.rarity} onClick={open}>
    <span className="edition">{item.franchise} {count > 1 && <b>×{count}</b>}</span>
    <img loading="lazy" src={image(item)} alt="" />
    <strong>{item.name}</strong>
    <small>{item.rarity}</small>
  </button>
}

export function RelicDialog({ counts, progress, prize, close }: {
  counts: Counts, progress: string, prize?: Relic, close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const area = useRef<HTMLDivElement>(null)
  const [selected, select] = useState(prize)
  const [rarity, setRarity] = useState('')
  const [owned, setOwned] = useState(false)
  const filtered = relics.filter(item =>
    (!rarity || item.rarity === rarity) && (!owned || counts[item.id]))

  useEffect(() => { ref.current?.showModal() }, [])
  useEffect(() => { area.current?.scrollTo(0, 0) }, [rarity, owned])
  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>('.close-dialog')?.focus()
  }, [selected])

  function dismiss() {
    if (selected && !prize) select(undefined)
    else ref.current?.close()
  }

  return <dialog ref={ref} className={selected ? 'detail' : 'album'}
    aria-label={selected?.name ?? 'My collection'} onClose={close}
    onCancel={event => { event.preventDefault(); dismiss() }}>
    <button className="close-dialog" aria-label="Close" onClick={dismiss}>×</button>
    <div className="album-head" hidden={!!selected}>
      <h2>My collection</h2>
      <div className="progress">
        <progress aria-label="Collection progress" value={Object.keys(counts).length} max={relics.length} />
        <strong>{progress}</strong>
      </div>
      <div className="filters">
        <select aria-label="Rarity" value={rarity} onChange={event => setRarity(event.target.value)}>
          <option value="">All rarities</option>
          {rarities.map(value => <option key={value}>{value}</option>)}
        </select>
        <label><input type="checkbox" checked={owned} onChange={event => setOwned(event.target.checked)} /> Discovered only</label>
      </div>
    </div>
    <div className="pages" ref={area} hidden={!!selected}>
      {filtered.map(item => <AlbumCard key={item.id} item={item} count={counts[item.id]}
        open={() => select(item)} />)}
      {!filtered.length && <p role="status">No relics match these filters.</p>}
    </div>
    {selected && <article data-rarity={selected.rarity}>
      <strong>{counts[selected.id] > 1 ? `×${counts[selected.id]} owned` : selected === prize ? 'New relic!' : 'Collected'}</strong>
      <img src={image(selected)} alt={selected.name} />
      <small>{selected.franchise} ✦ {selected.rarity}</small>
      <h2>{selected.name}</h2>
      <p>{selected.description}</p>
      <button onClick={() => select(undefined)}>My collection</button>
    </article>}
  </dialog>
}
