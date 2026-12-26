import { describe, expect, it } from 'bun:test'
import Html from '../../src/js/html'

describe('Html', () => {
  it('has a method named print', () => {
    expect(typeof Html.print).toBe('function')
  })
})
