import { Check, PencilLine, Undo2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'preact/hooks'
import type { ReviewPost, ReviewStatus } from '../../types/review'

export type AskFor = 'changes' | 'denied'

const QUICK: Record<AskFor, string[]> = {
  changes: ['Make it shorter', 'Change the picture', 'Does not sound like me', 'A fact is wrong'],
  denied: ['Boring', 'Not true', 'Too private', 'Not my style'],
}

const STATE = {
  approved: { text: 'Approved', icon: Check, tone: 'text-emerald-400' },
  changes: { text: 'You asked for a change', icon: PencilLine, tone: 'text-amber-400' },
  denied: { text: 'Refused. It will not be posted', icon: X, tone: 'text-red-400' },
}

interface DecisionBarProps {
  post: ReviewPost
  /** Which note box is open. The page owns it, so keyboard keys can open it too. */
  asking: AskFor | null
  onAsk: (kind: AskFor | null) => void
  onDecide: (status: ReviewStatus, comment: string) => void
  big?: boolean
}

export default function DecisionBar({ post, asking, onAsk, onDecide, big }: DecisionBarProps) {
  const [note, setNote] = useState('')
  const box = useRef<HTMLTextAreaElement>(null)
  const size = big ? 'h-14 text-base' : 'h-11 text-sm'

  useEffect(() => {
    if (asking) box.current?.focus()
    else setNote('')
  }, [asking])

  if (post.status !== 'pending') {
    const state = STATE[post.status]
    return (
      <div className="flex items-center gap-3 rounded-lg border border-border bg-background-secondary px-3 py-2.5">
        <state.icon className={`h-5 w-5 shrink-0 ${state.tone}`} aria-hidden="true" />
        <div className="min-w-0 flex-1 text-sm">
          <p className={`font-semibold ${state.tone}`}>{state.text}</p>
          {post.decision?.comment && (
            <p className="break-words text-muted-foreground">{post.decision.comment}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onDecide('pending', '')}
          className="flex h-11 shrink-0 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-foreground hover:bg-secondary"
        >
          <Undo2 className="h-4 w-4" aria-hidden="true" /> Undo
        </button>
      </div>
    )
  }

  if (asking) {
    const change = asking === 'changes'
    const send = () => {
      if (!change || note.trim()) onDecide(asking, note.trim())
    }
    return (
      <div className="space-y-2.5 rounded-lg border border-border bg-background-secondary p-3">
        <label htmlFor={`note-${post.id}`} className="block text-sm font-semibold">
          {change ? 'What should change?' : 'Why not? (you can leave this empty)'}
        </label>
        <div className="flex flex-wrap gap-2">
          {QUICK[asking].map((text) => (
            <button
              key={text}
              type="button"
              onClick={() => setNote((old) => (old.trim() ? `${old.trim()}. ${text}` : text))}
              className="h-9 rounded-full border border-border-strong px-3 text-xs hover:border-primary hover:text-primary"
            >
              {text}
            </button>
          ))}
        </div>
        <textarea
          id={`note-${post.id}`}
          ref={box}
          value={note}
          maxLength={2000}
          rows={3}
          onInput={(event) => setNote(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) send()
            if (event.key === 'Escape') onAsk(null)
            event.stopPropagation()
          }}
          className="w-full rounded-md border border-border-strong bg-background px-3 py-2 text-base outline-none focus:border-primary"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={send}
            disabled={change && !note.trim()}
            className={`h-11 flex-1 rounded-md text-sm font-bold disabled:opacity-40 ${change ? 'bg-amber-400 text-black' : 'bg-red-500 text-white'}`}
          >
            {change ? 'Send this change' : 'Refuse this post'}
          </button>
          <button
            type="button"
            onClick={() => onAsk(null)}
            className="h-11 rounded-md px-4 text-sm font-medium hover:bg-secondary"
          >
            Cancel
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-[1fr_1fr_1.3fr] gap-2">
      <button
        type="button"
        onClick={() => onAsk('denied')}
        className={`${size} flex items-center justify-center gap-1.5 rounded-lg border border-red-500/50 font-semibold text-red-400 hover:bg-red-500/10`}
      >
        <X className="h-5 w-5" aria-hidden="true" /> Deny
      </button>
      <button
        type="button"
        onClick={() => onAsk('changes')}
        className={`${size} flex items-center justify-center gap-1.5 rounded-lg border border-amber-400/50 font-semibold text-amber-400 hover:bg-amber-400/10`}
      >
        <PencilLine className="h-5 w-5" aria-hidden="true" /> Change
      </button>
      <button
        type="button"
        onClick={() => onDecide('approved', '')}
        className={`${size} flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 font-bold text-black hover:bg-emerald-400`}
      >
        <Check className="h-5 w-5" aria-hidden="true" /> Approve
      </button>
    </div>
  )
}
