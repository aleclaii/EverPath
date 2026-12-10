import {useGame} from '../../app/GameContext.tsx'
import {tell} from '../../sim/cast.ts'
import {decide, isSecondStory, pendingStory} from '../../sim/stories.ts'
import {EventCard} from '../EventCard.tsx'
import {changes, newLines} from '../outcome.ts'
import type {Life} from '../../sim/types.ts'
import {categoryTheme} from '../theme.ts'

/** The year's story and its choices; the result card then shows the outcome and the rest of the year. */
export function DecisionDialog({before}: {before?: Life}) {
  const {life: l, update, show} = useGame()
  const found = pendingStory(l)
  if (!found) return null
  const story = tell(l, found)
  const {emoji} = categoryTheme(story.category)
  const choose = (index: number) => {
    const next = update(life => { decide(life, index) })
    // The journal line opens with the scene; the card, which just showed it, opens with the outcome.
    const [, ...rest] = newLines(l, next)
    // The year's other events happened when the player aged up, before this decision.
    // A second story's card leaves them out: the first story's card already showed them.
    const year = isSecondStory(l) ? [] : l.entries.filter(e => e.age === next.age).reverse().map(e => ({emoji: categoryTheme(e.category).emoji, title: e.title, text: e.text}))
    show({tag: `Age ${next.age} · ${story.category}`, emoji, title: story.title, lines: [{text: story.choices[index].outcome}, ...rest, ...year], changes: changes(before ?? l, next)})
  }
  return (
    <EventCard tag={`Age ${l.age} · ${story.category}`} emoji={emoji} title={story.title}
      choices={story.choices.map((c, i) => <button key={i} onClick={() => choose(i)}>{c.text}</button>)}>
      <p>{story.description}</p>
      <p className="event-prompt">What will you do?</p>
    </EventCard>
  )
}
