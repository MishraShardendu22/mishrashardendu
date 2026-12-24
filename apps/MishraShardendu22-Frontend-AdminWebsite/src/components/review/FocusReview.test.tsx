import { render } from 'preact'
import { useState } from 'preact/hooks'
import { act } from 'preact/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ReviewPost, ReviewStatus } from '../../types/review'

// The icons need React's own forwardRef here, and say nothing about the behaviour.
vi.mock(
  'lucide-react',
  () =>
    new Proxy({}, { has: () => true, get: (_, name) => (name === 'then' ? undefined : () => null) })
)
vi.stubEnv('VITE_BACKEND_1', 'https://api.example')
vi.stubEnv('VITE_BLOG_BACKEND', 'https://blog.example')
const { default: FocusReview } = await import('./FocusReview')

const post = (id: string): ReviewPost => ({
  id,
  title: `Title ${id}`,
  platform: 'X',
  format: 'Post',
  pillar: 'Gym',
  date: '2027-01-04',
  board_status: 'Drafted',
  parts: [`Text of ${id}`],
  slides: [],
  extra: [],
  media: [],
  media_state: 'none',
  media_note: '',
  needs: '',
  questions: [],
  chat_yes: '',
  revision: 'r1',
  status: 'pending',
})

const saved = vi.fn()
const close = vi.fn()

function Desk() {
  const [posts, setPosts] = useState([post('one'), post('two'), post('three')])
  return (
    <FocusReview
      posts={posts}
      onClose={close}
      onDecide={(target: ReviewPost, status: ReviewStatus, comment: string) => {
        saved(target.id, status, comment)
        setPosts((all) => all.map((item) => (item.id === target.id ? { ...item, status } : item)))
      }}
    />
  )
}

// Testing Library renders with React itself, which cannot draw Preact elements.
const button = (name: string) => {
  const found = [...document.querySelectorAll('button')].find(
    (item) => (item.getAttribute('aria-label') ?? item.textContent ?? '').trim() === name
  )
  if (!found) throw new Error(`no button called ${name}`)
  return found
}
const click = (name: string) => act(() => button(name).click())
const press = (key: string, target: EventTarget = window) =>
  act(() => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
  })
const see = (text: string) => expect(document.body.textContent).toContain(text)

describe('checking posts one by one', () => {
  beforeEach(() => {
    saved.mockClear()
    close.mockClear()
    act(() => render(<Desk />, document.body))
  })
  afterEach(() => act(() => render(null, document.body)))

  it('moves on after every answer and counts what was skipped', () => {
    see('Text of one')
    click('Approve')
    expect(saved).toHaveBeenLastCalledWith('one', 'approved', '')

    see('Text of two')
    click('Change')
    expect(button('Send this change').disabled).toBe(true) // a change needs words
    click('Make it shorter')
    click('Send this change')
    expect(saved).toHaveBeenLastCalledWith('two', 'changes', 'Make it shorter')

    see('Text of three')
    click('Next post')
    see('2 checked, 1 skipped')
  })

  it('answers with the keyboard, but not while a note is being typed', () => {
    press('a')
    expect(saved).toHaveBeenLastCalledWith('one', 'approved', '')
    press('d')
    see('Why not?')
    press('a', document.querySelector('textarea') as HTMLTextAreaElement)
    press('a')
    expect(saved).toHaveBeenCalledTimes(1)
    click('Refuse this post')
    expect(saved).toHaveBeenLastCalledWith('two', 'denied', '')

    press('ArrowLeft')
    see('Refused. It will not be posted')
    press('a') // already answered
    expect(saved).toHaveBeenCalledTimes(2)
    click('Undo')
    expect(saved).toHaveBeenLastCalledWith('two', 'pending', '')
    see('Text of two')
    press('Escape')
    expect(close).toHaveBeenCalled()
  })
})
