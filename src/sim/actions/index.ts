import type {Life} from '../types.ts'
import {bind, type Action, type ActionSource} from './action.ts'
import {leisureActions, lifestyleActions, moveChoices, relocationActions} from './activities.ts'
import {bankingActions, businessActions, holdingActions} from './assets.ts'
import {careerActions} from './career.ts'
import {allStoreItems, licenseActions, marketplaceActions, storeItems} from './market.ts'
import {goalActions, goalChoices} from './goals.ts'
import {earnActions, gigChoices, partTimeChoices} from './money.ts'
import {custodyActions, hearingActions, offerActions} from './legal.ts'
import {interactions, relationshipActions} from './relationships.ts'
import {clubActions, clubChoices, schoolActions} from './school.ts'
import {homeActions, milestoneActions, petActions, petInteractions, socialActions} from './social.ts'

export type {Action} from './action.ts'
export {clubChoices, gigChoices, goalChoices, interactions, moveChoices, partTimeChoices, petInteractions, storeItems}

export const actionSections = ['Activities', 'Career', 'Relationships', 'Assets'] as const
export type ActionSection = (typeof actionSections)[number]

/**
 * Where each section's actions come from, in display order. Groups appear in the order
 * their first action does. To add actions, write an ActionSource and list it here.
 * Relationships shows people rather than actions; meeting people lives in Activities.
 */
const sources: Record<ActionSection, ActionSource[]> = {
  Activities: [goalActions, hearingActions, milestoneActions, lifestyleActions, relationshipActions, socialActions, homeActions, licenseActions, petActions, offerActions, leisureActions, relocationActions],
  Career: [schoolActions, clubActions, earnActions, careerActions],
  Relationships: [],
  Assets: [marketplaceActions, holdingActions, bankingActions, businessActions],
}

export function available(l: Life, section: string): Action[] {
  if (l.sentence) return section === 'Activities' ? custodyActions(l).map(spec => bind(l, spec)) : []
  const list = sources[section as ActionSection] ?? []
  return list.flatMap(source => source(l)).map(spec => bind(l, spec))
}

export const findAction = (l: Life, id: string) =>
  [...actionSections.flatMap(section => available(l, section)), ...clubChoices(l), ...partTimeChoices(l), ...gigChoices(l), ...goalChoices(l), ...moveChoices(l), ...(l.sentence ? [] : allStoreItems(l))].find(a => a.id === id)

export function findInteraction(l: Life, personId: string, actionId: string) {
  const p = l.family.find(p => p.id === personId)
  if (p) return interactions(l, p).find(a => a.id === actionId)
  const pet = l.pets.find(p => p.id === personId)
  return pet ? petInteractions(l, pet).find(a => a.id === actionId) : undefined
}
