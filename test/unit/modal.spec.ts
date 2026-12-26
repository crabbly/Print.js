import { afterEach, describe, expect, it } from 'bun:test'
import Modal from '../../src/js/modal'
import { createParams } from './helpers'

describe('Modal', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('has a method named show', () => {
    expect(typeof Modal.show).toBe('function')
  })

  it('has a method named close', () => {
    expect(typeof Modal.close).toBe('function')
  })

  it('shows the message and closes again', () => {
    Modal.show(createParams({ modalMessage: 'Please wait' }))
    expect(document.getElementById('printJS-Modal')!.textContent).toBe('Please wait')
    Modal.close()
    expect(document.getElementById('printJS-Modal')).toBeNull()
  })

  it('closes with the close button', () => {
    Modal.show(createParams())
    document.getElementById('printClose')!.click()
    expect(document.getElementById('printJS-Modal')).toBeNull()
  })

  it('ignores close when it is not open', () => {
    expect(() => Modal.close()).not.toThrow()
  })
})
