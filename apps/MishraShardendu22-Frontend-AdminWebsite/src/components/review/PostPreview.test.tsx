import { render } from 'preact'
import { act } from 'preact/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ReviewMedia, ReviewPost } from '../../types/review'

// The icons need React's own forwardRef here, and say nothing about the behaviour.
vi.mock(
  'lucide-react',
  () =>
    new Proxy({}, { has: () => true, get: (_, name) => (name === 'then' ? undefined : () => null) })
)
vi.stubEnv('VITE_BACKEND_1', 'https://api.example')
vi.stubEnv('VITE_BLOG_BACKEND', 'https://blog.example')
const { default: PostPreview } = await import('./PostPreview')

const clip = (hash: string, width: number, height: number): ReviewMedia => ({
  hash,
  kind: 'video',
  width,
  height,
  alt: '',
})

const video = (patch: Partial<ReviewPost>): ReviewPost => ({
  id: 'GP1-YT',
  title: 'Card title',
  platform: 'YouTube',
  format: 'Long video',
  pillar: 'AI workflow',
  date: '2027-01-10',
  board_status: 'Drafted',
  parts: ['I raced Claude\n\nThe game is git.gp.\n0:00 Start'],
  slides: [],
  extra: [],
  media: [clip('a', 480, 270), clip('b', 480, 270)],
  media_state: 'final',
  media_note: '',
  needs: '',
  questions: [],
  chat_yes: '',
  revision: 'r1',
  status: 'pending',
  ...patch,
})

let root: HTMLElement
const show = (post: ReviewPost) => {
  root = document.createElement('div')
  document.body.append(root)
  act(() => render(<PostPreview post={post} expanded />, root))
}
afterEach(() => {
  render(null, root)
  root.remove()
})

describe('YouTube preview', () => {
  it('uses the first line as the title and the rest as the description', () => {
    show(video({}))
    expect(root.querySelector('h3')?.textContent).toBe('I raced Claude')
    expect(root.textContent).toContain('The game is git.gp.\n0:00 Start')
    expect(root.textContent).not.toContain('Card title')
  })

  it('says that a long video comes in parts', () => {
    show(video({}))
    expect(root.querySelectorAll('video')).toHaveLength(2)
    expect(root.textContent).toContain('cut into 2 parts')
  })

  it('shows a Short upright and in one piece', () => {
    show(video({ format: 'Short', media: [clip('a', 540, 960)] }))
    expect(root.querySelector<HTMLElement>('[style]')?.style.aspectRatio).toBe('9 / 16')
    expect(root.textContent).not.toContain('parts')
  })
})
