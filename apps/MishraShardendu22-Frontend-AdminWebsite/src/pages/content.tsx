import type { AxiosError } from 'axios'
import { CheckCircle2, Grid3x3, LayoutList, Play } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'preact/hooks'
import toast from 'react-hot-toast'
import { MediaItem } from '../components/review/bits'
import FocusReview from '../components/review/FocusReview'
import { ReviewCard } from '../components/review/ReviewCard'
import { ErrorState } from '../components/shared'
import type { ReviewPost, ReviewStatus } from '../types/review'
import { reviewAPI } from '../utils/apiResponse.util'
import {
  countStatus,
  dayLabel,
  firstOpenWeek,
  groupDays,
  groupWeeks,
  NO_DATE,
} from '../utils/review.util'

const PLATFORMS = ['Instagram', 'YouTube', 'X', 'LinkedIn', 'Blog'] as const
const SHOW: { value: ReviewStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'To check' },
  { value: 'approved', label: 'Approved' },
  { value: 'changes', label: 'Changes' },
  { value: 'denied', label: 'Refused' },
]

/** The free server sleeps when nobody uses it, so the first call can time out. */
async function loadPosts(): Promise<ReviewPost[]> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await reviewAPI.getPosts()
    } catch (error) {
      const status = (error as AxiosError).response?.status
      if (attempt >= 3 || (status && status < 500)) throw error
      await new Promise((resolve) => setTimeout(resolve, 3000))
    }
  }
}

const chip = (on: boolean) =>
  `h-10 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors ${
    on
      ? 'border-primary bg-primary text-primary-foreground'
      : 'border-border text-muted-foreground hover:border-border-strong hover:text-foreground'
  }`

/** The profile grid on Instagram: newest first, three in a row, cover slides only. */
function InstagramGrid({ posts }: { posts: ReviewPost[] }) {
  const feed = posts
    .filter((post) => post.platform === 'Instagram' && post.date && post.status !== 'denied')
    .sort((a, b) => b.date.localeCompare(a.date))
  return (
    <div className="mx-auto max-w-2xl">
      {feed.length > 0 && (
        <p className="pb-3 text-center text-sm text-muted-foreground">
          Your Instagram profile on {dayLabel(feed[0].date)}, newest post first.
        </p>
      )}
      <div className="grid grid-cols-3 gap-0.5">
        {feed.map((post) => {
          const cover = post.media[0]
          return (
            <figure
              key={post.id}
              title={post.title}
              className="relative aspect-[4/5] overflow-hidden bg-[#0f1115]"
            >
              {cover ? (
                <MediaItem
                  media={
                    cover.kind === 'video' && cover.poster
                      ? { ...cover, kind: 'image', hash: cover.poster }
                      : cover
                  }
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full items-center justify-center p-2 text-center text-xs text-neutral-400">
                  {post.title}
                </span>
              )}
              <figcaption className="absolute bottom-1 left-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white">
                {post.date.slice(8)}/{post.date.slice(5, 7)}
              </figcaption>
            </figure>
          )
        })}
      </div>
    </div>
  )
}

export default function ContentPage() {
  const [posts, setPosts] = useState<ReviewPost[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [week, setWeek] = useState('')
  const [platform, setPlatform] = useState('')
  const [show, setShow] = useState<ReviewStatus | 'all'>('all')
  const [view, setView] = useState<'week' | 'grid'>('week')
  const [queue, setQueue] = useState<string[] | null>(null)

  const load = useCallback(async () => {
    setFailed(false)
    try {
      const fresh = await loadPosts()
      setPosts(fresh)
      setWeek(
        (old) => old || firstOpenWeek(groupWeeks(fresh), new Date().toLocaleDateString('en-CA'))
      )
    } catch {
      setFailed(true)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const decide = useCallback(
    async (post: ReviewPost, status: ReviewStatus, comment: string) => {
      const put = (next: ReviewPost) =>
        setPosts((all) => all?.map((item) => (item.id === next.id ? next : item)) ?? all)
      // Show the answer at once, and put the old one back if the server refuses it.
      put({
        ...post,
        status,
        decision: { status, comment, revision: post.revision, decided_at: '' },
      })
      try {
        await reviewAPI.decide(post, status, comment)
      } catch (error) {
        const response = (error as AxiosError<{ message?: string }>).response
        put(post)
        toast.error(
          response?.status === 409
            ? `“${post.title}” was updated meanwhile. Look at the new version.`
            : `“${post.title}” was not saved. Try again.`,
          { duration: 8000 }
        )
        if (response?.status === 409) load()
      }
    },
    [load]
  )

  const weeks = useMemo(() => groupWeeks(posts ?? []), [posts])

  if (failed) {
    return (
      <ErrorState
        title="The posts did not load"
        message="The server did not answer. Try again in a minute."
        onRetry={load}
      />
    )
  }
  if (!posts) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="text-muted-foreground">
          Loading your posts. The first time can take a minute.
        </p>
      </div>
    )
  }
  if (posts.length === 0) {
    return <p className="py-20 text-center text-muted-foreground">Nothing to check right now.</p>
  }

  const current = weeks.find((item) => item.key === week) ?? weeks[0]
  const count = countStatus(current.posts)
  const answered = current.posts.length - count.pending
  const shown = current.posts.filter(
    (post) => (!platform || post.platform === platform) && (show === 'all' || post.status === show)
  )
  const toCheck = current.posts.filter(
    (post) => post.status === 'pending' && (!platform || post.platform === platform)
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Content</h1>
          <p className="mt-1 text-muted-foreground">
            Every post as it will look. Nothing goes out without your approval.
          </p>
        </div>
        <fieldset className="flex rounded-lg border border-border p-1" aria-label="View">
          {(
            [
              ['week', 'Week', LayoutList],
              ['grid', 'Instagram grid', Grid3x3],
            ] as const
          ).map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              aria-pressed={view === value}
              onClick={() => setView(value)}
              className={`flex h-10 items-center gap-2 rounded-md px-3 text-sm font-medium ${view === value ? 'bg-secondary text-foreground' : 'text-muted-foreground'}`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" /> {label}
            </button>
          ))}
        </fieldset>
      </div>

      {view === 'grid' ? (
        <InstagramGrid posts={posts} />
      ) : (
        <>
          <nav
            aria-label="Weeks"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:thin] sm:mx-0 sm:px-0"
          >
            {weeks.map((item) => (
              <button
                key={item.key}
                type="button"
                aria-pressed={item.key === current.key}
                onClick={() => setWeek(item.key)}
                className={`${chip(item.key === current.key)} flex items-center gap-2`}
              >
                {item.label}
                {item.waiting > 0 ? (
                  <span className="rounded-full bg-black/25 px-2 py-0.5 text-xs tabular-nums">
                    {item.waiting}
                  </span>
                ) : (
                  <CheckCircle2 className="h-4 w-4" aria-label="all checked" />
                )}
              </button>
            ))}
          </nav>

          <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xl font-bold">
                  {answered} of {current.posts.length} checked
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {count.approved} approved, {count.changes} to change, {count.denied} refused
                </p>
              </div>
              {toCheck.length > 0 && (
                <button
                  type="button"
                  onClick={() => setQueue(toCheck.map((post) => post.id))}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 font-bold text-primary-foreground hover:bg-primary-hover sm:w-auto"
                >
                  <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                  Check {toCheck.length} one by one
                </button>
              )}
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full bg-emerald-500 transition-[width]"
                style={{ width: `${(answered / current.posts.length) * 100}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={platform === name}
                onClick={() => setPlatform(platform === name ? '' : name)}
                className={chip(platform === name)}
              >
                {name}
              </button>
            ))}
            <label className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
              Show
              <select
                value={show}
                onChange={(event) => setShow(event.currentTarget.value as ReviewStatus | 'all')}
                className="h-10 rounded-md border border-border bg-card px-3 text-foreground"
              >
                {SHOW.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {shown.length === 0 && (
            <p className="py-16 text-center text-muted-foreground">
              No posts here with this filter.
            </p>
          )}
          {groupDays(shown).map(([day, list]) => (
            <section key={day || NO_DATE} className="space-y-4 border-t border-border pt-5">
              <h2 className="text-xl font-bold">
                {day ? dayLabel(day) : 'Ready to use when a slot is free'}
              </h2>
              <div className="grid grid-cols-1 items-start gap-x-6 gap-y-10 sm:grid-cols-[repeat(auto-fill,minmax(340px,1fr))]">
                {list.map((post) => (
                  <ReviewCard key={post.id} post={post} onDecide={decide} />
                ))}
              </div>
            </section>
          ))}
        </>
      )}

      {queue && (
        <FocusReview
          posts={queue.flatMap((id) => posts.find((post) => post.id === id) ?? [])}
          onDecide={decide}
          onClose={() => setQueue(null)}
        />
      )}
    </div>
  )
}
