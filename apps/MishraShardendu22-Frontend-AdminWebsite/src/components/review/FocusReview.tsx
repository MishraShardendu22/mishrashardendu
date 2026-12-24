import { ArrowLeft, ArrowRight, PartyPopper, X } from 'lucide-react'
import { useEffect, useState } from 'preact/hooks'
import type { ReviewPost, ReviewStatus } from '../../types/review'
import { mediaURL } from '../../utils/apiResponse.util'
import { countStatus } from '../../utils/review.util'
import type { AskFor } from './DecisionBar'
import { FocusCard } from './ReviewCard'

interface FocusReviewProps {
  /** The posts to go through, fixed when the review starts. */
  posts: ReviewPost[]
  onDecide: (post: ReviewPost, status: ReviewStatus, comment: string) => void
  onClose: () => void
}

/** Full screen, one post at a time. Every answer moves on to the next post. */
export default function FocusReview({ posts, onDecide, onClose }: FocusReviewProps) {
  const [index, setIndex] = useState(0)
  const [asking, setAsking] = useState<AskFor | null>(null)
  const post = posts[index] as ReviewPost | undefined
  const answered = posts.length - countStatus(posts).pending

  const move = (to: number) => {
    setAsking(null)
    setIndex(Math.max(0, Math.min(posts.length, to)))
  }

  const decide = (target: ReviewPost, status: ReviewStatus, comment: string) => {
    onDecide(target, status, comment)
    if (status === 'pending') setAsking(null)
    else move(index + 1)
  }

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  // Load the next post's pictures while the owner looks at this one.
  useEffect(() => {
    for (const media of posts[index + 1]?.media ?? []) {
      new Image().src = mediaURL(media.kind === 'video' ? (media.poster ?? '') : media.hash)
    }
  }, [index, posts])

  const keys: Record<string, () => void> = {
    escape: onClose,
    arrowleft: () => move(index - 1),
    arrowright: () => move(index + 1),
  }
  if (post?.status === 'pending' && !asking) {
    keys.a = () => decide(post, 'approved', '')
    keys.c = () => setAsking('changes')
    keys.d = () => setAsking('denied')
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const action = keys[event.key.toLowerCase()]
      if (!action || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      event.preventDefault() // or the letter lands in the note box that opens
      action()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Check posts one by one"
      className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-background"
    >
      <div className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-2xl items-center gap-1 px-2">
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-md hover:bg-secondary"
          >
            <X className="h-5 w-5" />
          </button>
          <p className="flex-1 text-center text-sm font-semibold tabular-nums">
            {post ? `${index + 1} of ${posts.length}` : 'Finished'}
            {post && (
              <span className="ml-3 hidden text-xs font-normal text-muted-foreground lg:inline">
                Keys: A approve, C change, D deny, ← →
              </span>
            )}
          </p>
          <button
            type="button"
            aria-label="Previous post"
            disabled={index === 0}
            onClick={() => move(index - 1)}
            className="flex h-11 w-11 items-center justify-center rounded-md hover:bg-secondary disabled:opacity-30"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Next post"
            disabled={!post}
            onClick={() => move(index + 1)}
            className="flex h-11 w-11 items-center justify-center rounded-md hover:bg-secondary disabled:opacity-30"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
        <div className="h-1 bg-secondary">
          <div
            className="h-full bg-emerald-500 transition-[width]"
            style={{ width: `${(answered / Math.max(posts.length, 1)) * 100}%` }}
          />
        </div>
      </div>
      {post ? (
        <FocusCard key={post.id} post={post} onDecide={decide} asking={asking} onAsk={setAsking} />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <PartyPopper className="h-12 w-12 text-primary" aria-hidden="true" />
          <p className="text-2xl font-bold">
            {answered === posts.length
              ? 'All checked'
              : `${answered} checked, ${posts.length - answered} skipped`}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-lg bg-primary px-6 font-bold text-primary-foreground"
          >
            Back to the plan
          </button>
        </div>
      )}
    </div>
  )
}
