// Every naming region. Each country names one in its seed (`naming` in src/data/world/).
import {albanian} from './albanian.ts'
import {arabic} from './arabic.ts'
import {caucasus} from './caucasus.ts'
import {chinese} from './chinese.ts'
import {eastAfrican} from './eastAfrican.ts'
import {eastSlavic} from './eastSlavic.ts'
import {englishSpeaking} from './englishSpeaking.ts'
import {french} from './french.ts'
import {germanic} from './germanic.ts'
import {greek} from './greek.ts'
import {hebrew} from './hebrew.ts'
import {hispanic} from './hispanic.ts'
import {hornOfAfrica} from './hornOfAfrica.ts'
import {hungarian} from './hungarian.ts'
import {icelandic} from './icelandic.ts'
import {italian} from './italian.ts'
import {japanese} from './japanese.ts'
import {korean} from './korean.ts'
import {lusophone} from './lusophone.ts'
import {mongolian} from './mongolian.ts'
import {nordic} from './nordic.ts'
import {pacificIslander} from './pacificIslander.ts'
import {persian} from './persian.ts'
import {romanian} from './romanian.ts'
import {southAsian} from './southAsian.ts'
import {southSlavic} from './southSlavic.ts'
import {southernAfrican} from './southernAfrican.ts'
import {turkic} from './turkic.ts'
import {vietnamese} from './vietnamese.ts'
import {westAfrican} from './westAfrican.ts'
import {westSlavicBaltic} from './westSlavicBaltic.ts'
import {southeastAsian, southeastAsianMononym} from './southeastAsian.ts'
import type {NamingRegion} from './types.ts'

export const namingRegions: NamingRegion[] = [
  englishSpeaking, hispanic, lusophone, french, germanic, nordic, icelandic, italian, greek, eastSlavic, westSlavicBaltic, southSlavic, albanian, hungarian, romanian, arabic, turkic, persian, hebrew, southAsian, chinese, japanese, korean, vietnamese, southeastAsian, southeastAsianMononym, westAfrican, eastAfrican, hornOfAfrica, southernAfrican, pacificIslander, caucasus, mongolian,
]

const byId = new Map(namingRegions.map(r => [r.id, r]))

export function findNaming(id: string): NamingRegion {
  const region = byId.get(id)
  if (!region) throw new Error(`Unknown naming region: ${id}`)
  return region
}

export const isNaming = (id: unknown): id is string => typeof id === 'string' && byId.has(id)
