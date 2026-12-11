import {useGame} from '../../app/GameContext.tsx'
import {tell} from '../../sim/cast.ts'
import {yearCauses} from '../../sim/causes.ts'
import {isMoment} from '../../sim/moments.ts'
import {decide, decidedThisYear, isSecondStory, pendingStory} from '../../sim/stories.ts'
import {EventCard} from '../EventCard.tsx'
import {changes, newLines} from '../outcome.ts'
import type {Life} from '../../sim/types.ts'
import {categoryTheme} from '../theme.ts'

/** The year's story (or a person's moment) and its choices; the result card then shows the outcome and the rest of the year. */
export function DecisionDialog({before}: {before?: Life}) {
  const {life: l, update, show} = useGame()
  const found = pendingStory(l)
  if (!found) return null
  const story = tell(l, found)
  const {emoji} = categoryTheme(story.category)
  const choose = (index: number) => {
    const next = update(life => { decide(life, index) })
    // The journal line opens with the scene; the card, which just showed it, opens with the outcome.
    // A clue the person let slip is added to that journal line, so it stays on the card too.
    const [first, ...rest] = newLines(l, next)
    const scene = story.description + ' '
    const lead = first?.text.startsWith(scene) ? first.text.slice(scene.length) : story.choices[index].outcome
    // The year's other events happened when the player aged up, before this decision.
    // A second story's card and a person's moment leave them out: the year's first card already
    // showed them (a moment shows them only when no story came before it this year).
    // So do the year's causes ("Why"), which belong with the year's events.
    const later = isSecondStory(l) || (isMoment(l) && decidedThisYear(l))
    const year = later ? [] : [
      ...l.entries.filter(e => e.age === next.age).reverse().map(e => ({emoji: categoryTheme(e.category).emoji, title: e.title, text: e.text})),
      ...yearCauses(next),
    ]
    show({tag: `Age ${next.age} · ${story.category}`, emoji, title: story.title, lines: [{text: lead}, ...rest, ...year], changes: changes(before ?? l, next)})
  }
  return (
    <EventCard tag={`Age ${l.age} · ${story.category}`} emoji={emoji} title={story.title}
      choices={story.choices.map((c, i) => <button key={i} onClick={() => choose(i)}>{c.text}</button>)}>
      <p>{story.description}</p>
      <p className="event-prompt">What will you do?</p>
    </EventCard>
  )
}
