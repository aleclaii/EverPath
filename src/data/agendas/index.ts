import {careerAims} from './careers.ts'
import {lifeAims} from './life.ts'
import {motives} from './motives.ts'
import type {Aim, Motive} from './types.ts'

export type {Aim, AimFamily, HelpId, Motive, Steer} from './types.ts'

/** Every aim a person can have: one per career track, then aims about life itself. */
export const aims: Aim[] = [...careerAims, ...lifeAims]
export {motives}

export const findAim = (id: string): Aim | undefined => aims.find(a => a.id === id)
export const findMotive = (id: string): Motive | undefined => motives.find(m => m.id === id)
