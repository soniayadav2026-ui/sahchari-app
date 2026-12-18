// Developer-only page: every scene side by side, for visual review. Not part of either build.
import { createRoot } from 'react-dom/client'
import '../src/index.css'
import { ArrivalScene, CabinetScene, CompleteScene, ConsultScene, GardenPathScene, GrowthScene, HomeScene, LibraryScene, ResultScene } from '../src/art/scenes'
import { Scene, Woman, WorldDefs } from '../src/art/world'
const L: [string, string] = ['Is this normal?', 'I’m seeing a doctor']
const items: [string, JSX.Element][] = [
  ['Home', <HomeScene labels={L} alt="home" />], ['Arrival', <ArrivalScene alt="a" arrived />], ['Path 1/5', <GardenPathScene step={0} total={5} alt="p" />], ['Path 4/5', <GardenPathScene step={3} total={5} alt="p" />],
  ['Usual', <ResultScene level="usual" alt="r" />], ['Worth', <ResultScene level="worth" alt="r" />], ['Urgent', <ResultScene level="urgent" alt="r" />], ['Consult (rec)', <ConsultScene alt="c" recording />],
  ['Cabinet 4', <CabinetScene alt="c" items={4} />], ['Growth 2', <GrowthScene level={2} alt="g" />], ['Growth 5', <GrowthScene level={5} alt="g" />], ['Library 3', <LibraryScene alt="l" count={3} />], ['Complete', <CompleteScene alt="c" />],
]
const big = new URLSearchParams(location.search).get('woman')
createRoot(document.getElementById('root')!).render(big ? (
  <div style={{ display: 'flex', gap: 0 }}>{(['stand', 'walk', 'wave', 'cheer', 'hold'] as const).map((p) => <svg key={p} viewBox="-40 -165 80 175" width="240" height="525"><WorldDefs /><rect x="-40" y="-165" width="80" height="175" fill="#F2F8F2" /><Woman x={0} y={0} pose={p} outfit={p === 'hold' ? 'doctor' : 'kurta'} /></svg>)}</div>
) : (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 480px)', gap: 12, padding: 12, fontFamily: 'sans-serif' }}>
    {items.map(([n, el]) => <div key={n}><div style={{ fontSize: 13, margin: '0 0 4px' }}>{n}</div><div style={{ borderRadius: 20, overflow: 'hidden' }}>{el}</div></div>)}
  </div>
))
void Scene
