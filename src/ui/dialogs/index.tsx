import {Fragment} from 'react'
import {dialogKey, type Dialog} from '../../app/navigation.ts'
import {ActionDialog} from './ActionDialog.tsx'
import {CandidateDialog} from './CandidateDialog.tsx'
import {DecisionDialog} from './DecisionDialog.tsx'
import {HelpDialog, JournalDialog, MenuDialog, ProfileDialog} from './InfoDialogs.tsx'
import {LivesDialog} from './LivesDialog.tsx'
import {NewLifeDialog} from './NewLifeDialog.tsx'
import {ClubPickerDialog} from './ClubPickerDialog.tsx'
import {EarnDialog} from './EarnDialog.tsx'
import {GiftDialog} from './GiftDialog.tsx'
import {ListingDialog} from './ListingDialog.tsx'
import {OfferDialog} from './OfferDialog.tsx'
import {ToneDialog} from './ToneDialog.tsx'
import {FamilyTreeDialog} from './PeopleDialogs.tsx'
import {SummaryDialog} from './SummaryDialog.tsx'
import {ResultCard} from '../EventCard.tsx'

function render(d: Dialog) {
  switch (d.kind) {
    case 'decision': return <DecisionDialog before={d.before} />
    case 'new': return <NewLifeDialog />
    case 'profile': return <ProfileDialog />
    case 'journal': return <JournalDialog />
    case 'lives': return <LivesDialog />
    case 'tree': return <FamilyTreeDialog />
    case 'summary': return <SummaryDialog />
    case 'menu': return <MenuDialog />
    case 'help': return <HelpDialog />
    case 'clubs': return <ClubPickerDialog />
    case 'earn': return <EarnDialog />
    case 'tone': return <ToneDialog />
    case 'action': return <ActionDialog actionId={d.actionId} />
    case 'interaction': return <ActionDialog actionId={d.actionId} personId={d.personId} />
    case 'gift': return <GiftDialog personId={d.personId} />
    case 'listing': return <ListingDialog storeId={d.storeId} listingId={d.listingId} />
    case 'offer': return <OfferDialog holdingId={d.holdingId} amount={d.amount} />
    case 'candidate': return <CandidateDialog before={d.before} from={d.from} bars={d.bars} />
    case 'result': return <ResultCard outcome={d.outcome} toJournal={d.toJournal} />
  }
}

/** The open dialog. The key remounts it when switching dialogs, so focus handling restarts. */
export function DialogView({dialog}: {dialog: Dialog}) {
  return <Fragment key={dialogKey(dialog)}>{render(dialog)}</Fragment>
}
