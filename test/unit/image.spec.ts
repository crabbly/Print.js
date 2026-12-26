import { afterEach, beforeEach, describe, expect, it, type Mock, mock, spyOn } from 'bun:test'
import Image from '../../src/js/image'
import type { PrintModule } from '../../src/js/params'
import Print from '../../src/js/print'
import { createFrame, createParams } from './helpers'

describe('Image', () => {
  let send: Mock<PrintModule['print']>

  beforeEach(() => {
    send = spyOn(Print, 'send').mockImplementation(() => {})
  })

  afterEach(() => {
    mock.restore()
  })

  it('has a method named print', () => {
    expect(typeof Image.print).toBe('function')
  })

  it('prints a single image', () => {
    const params = createParams({ printable: 'a.jpg', type: 'image' })
    const frame = createFrame()
    Image.print(params, frame)
    const images = params.printableElement!.querySelectorAll('div > img')
    expect(images.length).toBe(1)
    expect(images[0]!.getAttribute('src')).toBe('a.jpg')
    expect(images[0]!.getAttribute('style')).toBe('max-width: 100%;')
    expect(send).toHaveBeenCalledWith(params, frame)
  })

  it('prints several images between header and footer', () => {
    const params = createParams({ printable: ['a.jpg', 'b.jpg'], type: 'image', header: 'Top', footer: 'Bottom' })
    Image.print(params, createFrame())
    const { children } = params.printableElement!
    expect(children.length).toBe(4)
    expect(children[0]!.textContent).toBe('Top')
    expect(children[1]!.querySelector('img')!.getAttribute('src')).toBe('a.jpg')
    expect(children[2]!.querySelector('img')!.getAttribute('src')).toBe('b.jpg')
    expect(children[3]!.textContent).toBe('Bottom')
  })
})
