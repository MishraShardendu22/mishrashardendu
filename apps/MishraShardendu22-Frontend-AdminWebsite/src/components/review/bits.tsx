import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState } from 'preact/hooks'
import type { ReviewMedia, ReviewPost } from '../../types/review'
import { mediaURL } from '../../utils/apiResponse.util'
import { splitLinks } from '../../utils/review.util'

export const OWNER = {
  name: 'Shardendu Mishra',
  instagram: 'shardendumishra22',
  x: '@Shardendu_M',
  photo: 'https://github.com/MishraShardendu22.png?size=96',
}

export function Avatar({ className = '' }: { className?: string }) {
  const [broken, setBroken] = useState(false)
  if (broken) {
    return (
      <span
        className={`flex shrink-0 items-center justify-center rounded-full bg-[#d9a55b] text-xs font-bold text-black ${className}`}
      >
        SM
      </span>
    )
  }
  return (
    <img
      src={OWNER.photo}
      alt=""
      onError={() => setBroken(true)}
      className={`shrink-0 rounded-full object-cover ${className}`}
    />
  )
}

/** Post text with the line breaks and link colours of the real app. */
export function RichText({ text, linkClass }: { text: string; linkClass: string }) {
  return (
    <span className="whitespace-pre-wrap break-words">
      {splitLinks(text).map((piece, index) =>
        piece.link ? (
          <span key={index} className={linkClass}>
            {piece.text}
          </span>
        ) : (
          piece.text
        )
      )}
    </span>
  )
}

export function MediaItem({ media, className = '' }: { media: ReviewMedia; className?: string }) {
  if (media.kind === 'video') {
    return (
      // biome-ignore lint/a11y/useMediaCaption: previews of short clips whose words are burned in
      <video
        src={mediaURL(media.hash)}
        poster={media.poster ? mediaURL(media.poster) : undefined}
        controls
        playsInline
        preload="none"
        aria-label={media.alt}
        className={className}
      />
    )
  }
  return (
    <img
      src={mediaURL(media.hash)}
      alt={media.alt ?? ''}
      width={media.width}
      height={media.height}
      loading="lazy"
      decoding="async"
      className={className}
    />
  )
}

/** Stands in for a slide that has words but no picture yet. */
function DraftSlide({ text, number }: { text: string; number: number }) {
  return (
    <div className="flex h-full w-full flex-col justify-center gap-3 bg-[#0f1115] p-7 text-left">
      <span className="text-sm font-bold text-[#f5a524]">{number}</span>
      <p className="overflow-y-auto whitespace-pre-wrap text-[17px] font-semibold leading-snug text-white">
        {text.replace(/^(Slide|Scene|Frame) \d+(?: \([^)]*\))?: */, '')}
      </p>
    </div>
  )
}

/** The slides of a post, one at a time, with swipe, arrows, dots and a counter. */
export function Carousel({ post }: { post: ReviewPost }) {
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const drawn = post.media.length > 0
  const count = drawn ? post.media.length : post.slides.length
  const tall = post.format === 'Reel' || post.format === 'Short'
  const first = post.media[0]
  const ratio = tall ? '9 / 16' : first ? `${first.width} / ${first.height}` : '4 / 5'

  const go = (to: number) => {
    const el = track.current
    if (el) el.scrollTo({ left: to * el.clientWidth, behavior: 'smooth' })
  }

  if (count === 0) {
    return (
      <div className="flex aspect-[4/5] w-full items-center justify-center bg-[#0f1115] p-8 text-center text-sm text-neutral-400">
        No picture for this post yet
      </div>
    )
  }

  return (
    <div className="group/slides relative">
      <div
        ref={track}
        onScroll={(event) => {
          const el = event.currentTarget
          setIndex(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)))
        }}
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
        style={{ aspectRatio: ratio }}
      >
        {drawn
          ? post.media.map((media) => (
              <div key={media.hash} className="h-full w-full shrink-0 snap-center bg-black">
                <MediaItem media={media} className="h-full w-full object-contain" />
              </div>
            ))
          : post.slides.map((text, slide) => (
              <div key={text} className="h-full w-full shrink-0 snap-center">
                <DraftSlide text={text} number={slide + 1} />
              </div>
            ))}
      </div>
      {count > 1 && (
        <>
          <span className="absolute right-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-xs font-medium text-white">
            {index + 1}/{count}
          </span>
          {index > 0 && (
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => go(index - 1)}
              className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-black shadow"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          {index < count - 1 && (
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => go(index + 1)}
              className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-black shadow"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
          <div
            className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5"
            aria-hidden="true"
          >
            {Array.from({ length: count }, (_, dot) => (
              <span
                key={dot}
                className={`h-1.5 w-1.5 rounded-full shadow ${dot === index ? 'bg-[#0095f6]' : 'bg-white/60'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
