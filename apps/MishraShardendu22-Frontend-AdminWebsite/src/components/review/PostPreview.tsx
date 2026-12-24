import {
  BarChart2,
  Bookmark,
  Globe2,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Repeat2,
  Send,
  Share,
  ThumbsUp,
} from 'lucide-react'
import type { ComponentChildren } from 'preact'
import { useState } from 'preact/hooks'
import ReactMarkdown from 'react-markdown'
import type { ReviewPost } from '../../types/review'
import { mediaURL } from '../../utils/apiResponse.util'
import { parseArticle } from '../../utils/review.util'
import { Avatar, Carousel, MediaItem, OWNER, RichText } from './bits'

interface PreviewProps {
  post: ReviewPost
  /** Shows the whole text at once, the way it looks after "more". */
  expanded?: boolean
}

function InstagramPreview({ post, expanded }: PreviewProps) {
  const [open, setOpen] = useState(!!expanded)
  const caption = post.parts.join('\n\n')
  const cut = !open && caption.length > 125
  return (
    <article className="overflow-hidden rounded-lg border border-neutral-800 bg-black text-sm text-neutral-100">
      <header className="flex items-center gap-3 px-3 py-2.5">
        <span className="rounded-full bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#4f5bd5] p-[2px]">
          <Avatar className="h-8 w-8 border-2 border-black" />
        </span>
        <span className="font-semibold">{OWNER.instagram}</span>
        <MoreHorizontal className="ml-auto h-5 w-5" aria-hidden="true" />
      </header>
      <Carousel post={post} />
      <div className="flex items-center gap-4 px-3 pt-3" aria-hidden="true">
        <Heart className="h-6 w-6" />
        <MessageCircle className="h-6 w-6 -scale-x-100" />
        <Send className="h-6 w-6" />
        <Bookmark className="ml-auto h-6 w-6" />
      </div>
      <p className="px-3 pb-4 pt-2 leading-[1.4]">
        <span className="mr-1.5 font-semibold">{OWNER.instagram}</span>
        <RichText
          text={cut ? `${caption.slice(0, 125).trimEnd()}…` : caption}
          linkClass="text-[#a5c7ff]"
        />
        {cut && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="ml-1 inline min-h-0! p-0! text-[length:inherit]! text-neutral-400"
          >
            more
          </button>
        )}
      </p>
    </article>
  )
}

/** The first line of a YouTube post is the title, the rest is the description. A long video comes in short pieces. */
function YouTubePreview({ post, expanded }: PreviewProps) {
  const [open, setOpen] = useState(!!expanded)
  const [title, ...rest] = post.parts.join('\n\n').split('\n')
  const description = rest.join('\n').trim()
  const cut = !open && description.length > 160
  return (
    <article className="overflow-hidden rounded-lg border border-neutral-800 bg-[#0f0f0f] text-sm text-[#f1f1f1]">
      <Carousel post={post} />
      <div className="px-4 pb-4 pt-3">
        {post.format !== 'Short' && post.media.length > 1 && (
          <p className="pb-2 text-xs text-neutral-400">
            The video is cut into {post.media.length} parts here. On YouTube it is one video.
          </p>
        )}
        <h3 className="text-lg! font-semibold leading-snug">{title || post.title}</h3>
        <p className="mt-2 flex items-center gap-2">
          <Avatar className="h-8 w-8" />
          <span className="font-medium">{OWNER.name}</span>
        </p>
        {description && (
          <p className="mt-3 rounded-lg bg-white/10 px-3 py-2.5 leading-[1.45]">
            <RichText
              text={cut ? `${description.slice(0, 160).trimEnd()}…` : description}
              linkClass="text-[#3ea6ff]"
            />
            {cut && (
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="ml-1 inline min-h-0! p-0! text-[length:inherit]! font-semibold"
              >
                more
              </button>
            )}
          </p>
        )}
      </div>
    </article>
  )
}

function XPreview({ post }: PreviewProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-neutral-800 bg-black px-4 pb-1 pt-3 text-[15px] leading-[1.35] text-[#e7e9ea]">
      {post.parts.map((text, index) => {
        const last = index === post.parts.length - 1
        return (
          <div key={text} className="flex gap-3">
            <div className="flex flex-col items-center">
              <Avatar className="h-10 w-10" />
              {!last && <span className="my-1 w-0.5 flex-1 bg-neutral-700" />}
            </div>
            <div className="min-w-0 flex-1 pb-3">
              <p className="flex flex-wrap gap-x-1.5">
                <span className="font-bold">{OWNER.name}</span>
                <span className="text-neutral-500">{OWNER.x} · now</span>
              </p>
              <RichText text={text} linkClass="text-[#1d9bf0]" />
              {index === 0 && post.media.length > 0 && (
                <div
                  className={`mt-3 grid gap-0.5 overflow-hidden rounded-2xl border border-neutral-800 ${post.media.length > 1 ? 'grid-cols-2' : ''}`}
                >
                  {post.media.slice(0, 4).map((media) => (
                    <MediaItem key={media.hash} media={media} className="h-auto w-full" />
                  ))}
                </div>
              )}
              <div
                className="mt-3 flex max-w-sm justify-between text-neutral-500"
                aria-hidden="true"
              >
                <MessageCircle className="h-[18px] w-[18px]" />
                <Repeat2 className="h-[18px] w-[18px]" />
                <Heart className="h-[18px] w-[18px]" />
                <BarChart2 className="h-[18px] w-[18px]" />
                <Share className="h-[18px] w-[18px]" />
              </div>
            </div>
          </div>
        )
      })}
    </article>
  )
}

function LinkedInPreview({ post, expanded }: PreviewProps) {
  const [open, setOpen] = useState(!!expanded)
  const text = post.parts.join('\n\n')
  const cut = !open && text.length > 210
  return (
    <article className="overflow-hidden rounded-lg border border-neutral-300 bg-white text-sm text-[#1f1f1f]">
      <header className="flex items-center gap-2.5 px-4 pb-2 pt-3">
        <Avatar className="h-12 w-12" />
        <div className="leading-tight">
          <p className="font-semibold">{OWNER.name}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-neutral-500">
            Now · <Globe2 className="h-3 w-3" aria-hidden="true" />
          </p>
        </div>
        <MoreHorizontal className="ml-auto h-5 w-5 text-neutral-500" aria-hidden="true" />
      </header>
      <p className="px-4 pb-3 leading-[1.45]">
        <RichText
          text={cut ? text.slice(0, 210).trimEnd() : text}
          linkClass="font-semibold text-[#0a66c2]"
        />
        {cut && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline min-h-0! p-0! text-[length:inherit]! text-neutral-500"
          >
            … more
          </button>
        )}
      </p>
      {post.media.map((media) => (
        <MediaItem key={media.hash} media={media} className="h-auto w-full" />
      ))}
      <footer
        className="flex justify-around border-t border-neutral-200 py-2.5 text-xs font-semibold text-neutral-600"
        aria-hidden="true"
      >
        <span className="flex items-center gap-1.5">
          <ThumbsUp className="h-4 w-4" /> Like
        </span>
        <span className="flex items-center gap-1.5">
          <MessageCircle className="h-4 w-4" /> Comment
        </span>
        <span className="flex items-center gap-1.5">
          <Repeat2 className="h-4 w-4" /> Repost
        </span>
        <span className="flex items-center gap-1.5">
          <Send className="h-4 w-4" /> Send
        </span>
      </footer>
    </article>
  )
}

const markdown = {
  h1: (props: { children?: ComponentChildren }) => (
    <h3 className="mb-2 mt-7 text-xl! font-bold">{props.children}</h3>
  ),
  h2: (props: { children?: ComponentChildren }) => (
    <h3 className="mb-2 mt-7 text-xl! font-bold">{props.children}</h3>
  ),
  h3: (props: { children?: ComponentChildren }) => (
    <h4 className="mb-2 mt-5 text-base! font-bold">{props.children}</h4>
  ),
  p: (props: { children?: ComponentChildren }) => <p className="my-3">{props.children}</p>,
  ul: (props: { children?: ComponentChildren }) => (
    <ul className="my-3 list-disc space-y-1.5 pl-5">{props.children}</ul>
  ),
  ol: (props: { children?: ComponentChildren }) => (
    <ol className="my-3 list-decimal space-y-1.5 pl-5">{props.children}</ol>
  ),
  pre: (props: { children?: ComponentChildren }) => (
    <pre className="my-4 overflow-x-auto rounded-md border border-border bg-background p-3 text-xs leading-relaxed [&_code]:bg-transparent [&_code]:p-0">
      {props.children}
    </pre>
  ),
  code: (props: { children?: ComponentChildren }) => (
    <code className="rounded bg-background px-1 py-0.5 font-mono text-[0.85em]">
      {props.children}
    </code>
  ),
  a: (props: { href?: string; children?: ComponentChildren }) => (
    <a
      href={props.href}
      target="_blank"
      rel="noreferrer"
      className="text-primary underline underline-offset-2"
    >
      {props.children}
    </a>
  ),
  // The article points at /media/<hash>; the file itself lives on the API.
  img: (props: { src?: string; alt?: string }) => (
    <img
      src={props.src?.startsWith('/media/') ? mediaURL(props.src.slice(7)) : props.src}
      alt={props.alt ?? ''}
      loading="lazy"
      className="my-5 w-full rounded-md"
    />
  ),
}

function BlogPreview({ post, expanded }: PreviewProps) {
  const [open, setOpen] = useState(!!expanded)
  const article = parseArticle(post.article ?? post.parts.join('\n\n'))
  const [cover, ...rest] = post.media
  const loose = rest.filter((media) => !article.body.includes(media.hash))
  return (
    <article className="overflow-hidden rounded-lg border border-border bg-card text-[15px] leading-relaxed">
      {cover && <MediaItem media={cover} className="h-auto w-full" />}
      <div className="px-5 pb-5 pt-4">
        <h2 className="text-2xl! font-bold leading-tight">{article.title || post.title}</h2>
        {article.subtitle && <p className="mt-2 text-muted-foreground">{article.subtitle}</p>}
        {article.tags.length > 0 && (
          <p className="mt-3 flex flex-wrap gap-2 text-xs text-primary">
            {article.tags.map((tag) => (
              <span key={tag}>#{tag}</span>
            ))}
          </p>
        )}
        <div className={`relative mt-3 ${open ? '' : 'max-h-80 overflow-hidden'}`}>
          {/* biome-ignore lint/suspicious/noExplicitAny: react-markdown types are for React, this app is Preact */}
          <ReactMarkdown components={markdown as any}>{article.body}</ReactMarkdown>
          {loose.map((media) => (
            <MediaItem key={media.hash} media={media} className="my-5 h-auto w-full rounded-md" />
          ))}
          {!open && (
            <div className="absolute inset-x-0 bottom-0 flex h-32 items-end justify-center bg-gradient-to-t from-card to-transparent">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold text-primary"
              >
                Read the whole article
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

const PREVIEWS = {
  Instagram: InstagramPreview,
  YouTube: YouTubePreview,
  X: XPreview,
  LinkedIn: LinkedInPreview,
  Blog: BlogPreview,
}

export default function PostPreview(props: PreviewProps) {
  const Preview = PREVIEWS[props.post.platform] ?? LinkedInPreview
  return <Preview {...props} />
}
