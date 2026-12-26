import { describe, expect, it } from 'bun:test'
import Init from '../../src/js/init'

describe('Init Module', () => {
  it('has a function named init', () => {
    expect(typeof Init.init).toBe('function')
  })
})
