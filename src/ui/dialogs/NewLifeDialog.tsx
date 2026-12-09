import {useState} from 'react'
import {useGame} from '../../app/GameContext.tsx'
import {continents, countries, countriesIn, detailedCountries} from '../../data/countries.ts'
import {genders} from '../../data/people.ts'
import {toneKnobs, tones, type Tone} from '../../data/tones.ts'
import {createLife} from '../../sim/life.ts'
import {randomName} from '../../sim/people.ts'
import {pick} from '../../sim/random.ts'
import {Icon} from '../Icon.tsx'
import {Modal} from '../Modal.tsx'
import {categoryTheme} from '../theme.ts'

function randomCharacter() {
  const country = pick(detailedCountries)
  return {name: randomName(), gender: pick(genders), country, city: pick(countries[country].cities), tone: 'Standard' as Tone}
}

export function NewLifeDialog() {
  const {update, go, show} = useGame()
  const [form, setForm] = useState(randomCharacter)
  const set = (changes: Partial<typeof form>) => setForm({...form, ...changes})
  const name = form.name.trim()

  const begin = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name) return
    const life = update((_, save) => {
      const life = createLife(name, form.gender, form.country, form.city, form.tone)
      save.lives.push(life)
      save.active = life.id
    })
    go('Life overview')
    show({tag: 'New life', emoji: '👶', title: life.name, lines: [{text: `A new life begins in ${form.city}.`}, ...[...life.entries].reverse().map(e => ({emoji: categoryTheme(e.category).emoji, title: e.title, text: e.text}))], changes: []})
  }

  return (
    <Modal title="Start a new life">
      <form className="creation" onSubmit={begin}>
        <p>Start at birth with a new family, personality, and set of possibilities. Your other lives stay saved.</p>
        <button className="btn subtle" type="button" onClick={() => setForm({...randomCharacter(), tone: form.tone})}><Icon name="dice" size={17} /> Randomize character</button>
        <label>Character name<input maxLength={44} required value={form.name} onChange={e => set({name: e.target.value})} /></label>
        <label>Gender
          <select value={form.gender} onChange={e => set({gender: e.target.value})}>{genders.map(g => <option key={g}>{g}</option>)}</select>
        </label>
        <div className="form-row">
          <label>Birth country
            <select value={form.country} onChange={e => set({country: e.target.value, city: countries[e.target.value].cities[0]})}>
              {continents.map(continent => (
                <optgroup key={continent} label={continent}>{countriesIn(continent).map(c => <option key={c.name} value={c.name}>{c.flag} {c.name}</option>)}</optgroup>
              ))}
            </select>
          </label>
          <label>City
            <select value={form.city} onChange={e => set({city: e.target.value})}>
              {countries[form.country].regions.map(r => r.name
                ? <optgroup key={r.name} label={r.name}>{r.cities.map(c => <option key={c}>{c}</option>)}</optgroup>
                : r.cities.map(c => <option key={c}>{c}</option>))}
            </select>
          </label>
        </div>
        <label>Story tone
          <select value={form.tone} onChange={e => set({tone: e.target.value as Tone})}>
            {tones.map(t => <option key={t} value={t}>{t}: {toneKnobs[t].description}</option>)}
          </select>
        </label>
        <button className="btn primary" disabled={!name}><Icon name="sprout" size={18} /> Begin life</button>
      </form>
    </Modal>
  )
}
