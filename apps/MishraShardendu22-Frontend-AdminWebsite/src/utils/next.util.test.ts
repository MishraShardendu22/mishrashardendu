import { describe, expect, it } from 'vitest'
import { safeNext } from './next.util'

describe('safeNext', () => {
  it('only accepts pages of this site', () => {
    expect(safeNext('?next=/admin/skills')).toBe('/admin/skills')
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
