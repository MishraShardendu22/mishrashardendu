import { describe, expect, it } from 'vitest'
import type { ReviewPost } from '../types/review'
import {
  firstOpenWeek,
  groupDays,
  groupWeeks,
  isNewVersion,
  mondayOf,
  NO_DATE,
  parseArticle,
  safeNext,
  splitLinks,
} from './review.util'

const post = (id: string, date: string, extra: Partial<ReviewPost> = {}): ReviewPost => ({
  id,
  date,
  title: id,
  platform: 'X',
  format: 'Post',
  pillar: 'Gym',
  board_status: 'Drafted',
  parts: ['text'],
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
  ...extra,
})

describe('weeks', () => {
  it('starts a week on Monday', () => {
    expect(mondayOf('2027-01-01')).toBe('2026-12-28')
    expect(mondayOf('2027-01-03')).toBe('2026-12-28')
    expect(mondayOf('2027-01-04')).toBe('2027-01-04')
  })

  it('groups posts by week, with spare posts last', () => {
    const weeks = groupWeeks([
      post('spare', ''),
      post('b', '2027-01-04'),
      post('a', '2027-01-01', { status: 'approved' }),
      post('ig', '2027-01-04', { platform: 'Instagram' }),
      post('yt', '2027-01-04', { platform: 'YouTube' }),
    ])
    expect(weeks.map((week) => week.key)).toEqual(['2026-12-28', '2027-01-04', NO_DATE])
    expect(weeks.map((week) => week.label)).toEqual(['28 Dec – 3 Jan', '4 – 10 Jan', 'Spare posts'])
    expect(weeks.map((week) => week.waiting)).toEqual([0, 3, 1])
    expect(weeks[1].posts.map((p) => p.id)).toEqual(['yt', 'ig', 'b'])
    expect(groupDays(weeks[1].posts)).toHaveLength(1)
  })

  it('opens the first week that still needs the owner', () => {
    const weeks = groupWeeks([
      post('old', '2026-12-01'),
      post('done', '2027-01-01', { status: 'approved' }),
      post('open', '2027-01-04'),
      post('spare', ''),
    ])
    expect(firstOpenWeek(weeks, '2026-12-28')).toBe('2027-01-04')
    expect(firstOpenWeek(weeks, '2027-03-01')).toBe('2026-11-30')
    expect(firstOpenWeek([], '2027-03-01')).toBe(NO_DATE)
  })
})

describe('new versions', () => {
  const decision = { status: 'changes', comment: 'shorter', decided_at: '' } as const
  it('needs an answer about an older version', () => {
    expect(isNewVersion(post('a', ''))).toBe(false)
    expect(isNewVersion(post('a', '', { decision: { ...decision, revision: 'r0' } }))).toBe(true)
    expect(isNewVersion(post('a', '', { decision: { ...decision, revision: 'r1' } }))).toBe(false)
  })
})

describe('splitLinks', () => {
  const links = (text: string) =>
    splitLinks(text)
      .filter((piece) => piece.link)
      .map((piece) => piece.text)

  it('finds links, tags and names', () => {
    expect(links('Log: mishrashardendu22.dev/gym. #gym and @someone')).toEqual([
      'mishrashardendu22.dev/gym',
      '#gym',
      '@someone',
    ])
    expect(links('see https://www.git.gp/me, now')).toEqual(['https://www.git.gp/me'])
  })

  it('leaves files, numbers and C# alone, and loses no text', () => {
    const text = 'WEEKLY-REVIEW.md says 56.25 kg, C# and #1 in agent.md'
    expect(links(text)).toEqual([])
    expect(
      splitLinks(`${text} #tag end`)
        .map((piece) => piece.text)
        .join('')
    ).toBe(`${text} #tag end`)
  })
})

describe('parseArticle', () => {
  it('reads the header lines and keeps the body', () => {
    expect(parseArticle('TITLE: A: b\nSUBTITLE: c\n\nTAGS: ai, linux\n\nHello\n\n## Next')).toEqual(
      {
        title: 'A: b',
        subtitle: 'c',
        tags: ['ai', 'linux'],
        body: 'Hello\n\n## Next',
      }
    )
    expect(parseArticle('Just text').body).toBe('Just text')
  })
})

describe('safeNext', () => {
  it('only accepts pages of this site', () => {
    expect(safeNext('?next=/admin/content')).toBe('/admin/content')
    for (const bad of [
      '',
      '?next=https://evil.example',
      '?next=//evil.example',
      '?next=/admin/login',
      '?next=/admin/..//evil.example',
    ])
      expect(safeNext(bad)).toBe('/admin/dashboard')
  })
})
