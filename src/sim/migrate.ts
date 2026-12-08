import {allowanceByWealth, catchUp} from './growingUp.ts'
import type {Job, Life} from './types.ts'
import {formTeam, genericObjectives, newCompany, newProject} from './work.ts'

type Fields = Record<string, unknown>
const isObject = (v: unknown): v is Fields => !!v && typeof v === 'object' && !Array.isArray(v)

/**
 * Bring saves from older versions up to date before validation. Each step upgrades one version;
 * add a step here whenever the Save or Life shape changes.
 */
const steps: Record<number, (save: Fields) => Fields> = {
  // Version 2 added school life, skills, pets, part-time work and family changes.
  1: save => ({
    ...save,
    version: 2,
    lives: Array.isArray(save.lives) ? save.lives.map(upgradeLifeToV2) : save.lives,
  }),
  // Version 3 replaced the three free moments a year with a yearly limit on each action.
  2: save => ({
    ...save,
    version: 3,
    lives: Array.isArray(save.lives) ? save.lives.map(life => {
      if (!isObject(life)) return life
      const {moments: _moments, ...rest} = life
      return {...rest, thisYear: []}
    }) : save.lives,
  }),
  // Version 5 made work project-based: jobs have a company, points, a project and a team.
  4: save => ({
    ...save,
    version: 5,
    lives: Array.isArray(save.lives) ? save.lives.map(upgradeJobToV5) : save.lives,
  }),
  // Version 6 made bonus objectives data: a bonus name ('team', 'early', 'boss') becomes an objective.
  5: save => ({
    ...save,
    version: 6,
    lives: Array.isArray(save.lives) ? save.lives.map(life => {
      if (!isObject(life) || !isObject(life.job) || !isObject(life.job.project)) return life
      const bonus = life.job.project.bonus
      const objective = typeof bonus === 'string' ? genericObjectives[bonus as keyof typeof genericObjectives] ?? null : bonus
      return {...life, job: {...life.job, project: {...life.job.project, bonus: objective}}}
    }) : save.lives,
  }),
  // Version 4 replaced the driving license flag with a list of licenses (car, motorcycle, boat, pilot).
  3: save => ({
    ...save,
    version: 4,
    lives: Array.isArray(save.lives) ? save.lives.map(life => {
      if (!isObject(life)) return life
      const {license, ...rest} = life
      return {...rest, licenses: license ? ['car'] : []}
    }) : save.lives,
  }),
}

function upgradeJobToV5(value: unknown) {
  if (!isObject(value) || !isObject(value.job)) return value
  const {performance, ...old} = value.job
  const life = {...value, family: Array.isArray(value.family) ? [...value.family] : value.family} as unknown as Life
  try {
    const job = {...old, company: newCompany(old.track as string), points: Math.max(0, Math.round((performance as number) - 40)), misses: 0, warned: false, finished: 0} as Omit<Job, 'project'>
    life.job = {...job, project: newProject(job)}
    formTeam(life)
  } catch {
    // Validation will reject the life if its job is too damaged to upgrade.
  }
  return life
}

function upgradeLifeToV2(value: unknown) {
  if (!isObject(value)) return value
  const {club: _club, milestones: _milestones, ...rest} = value
  const life = {
    subjects: {}, clubs: [], popularity: 50, detentions: 0, college: '',
    skills: {}, firsts: [], pets: [], partTime: null, allowance: allowanceByWealth[rest.wealth as string] ?? 80,
    license: false, drivingLessons: 0, parentsTogether: true, thisYear: [],
    ...rest,
  } as unknown as Life
  try {
    catchUp(life)
  } catch {
    // Validation will reject the life if it is too damaged to set up.
  }
  return life
}

export function migrate(value: unknown): unknown {
  let save = value
  while (isObject(save) && typeof save.version === 'number' && steps[save.version]) save = steps[save.version](save)
  return save
}
