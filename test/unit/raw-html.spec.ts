import { afterEach, describe, expect, it, mock, spyOn } from 'bun:test'
import Print from '../../src/js/print'
import RawHtml from '../../src/js/raw-html'
import { createFrame, createParams } from './helpers'

describe('RawHtml', () => {
  afterEach(() => {
    mock.restore()
  })

  it('prints the html between header and footer', () => {
    const send = spyOn(Print, 'send').mockImplementation(() => {})
    const params = createParams({ printable: '<p>Body</p>', type: 'raw-html', header: 'Top', footer: 'Bottom' })
    const frame = createFrame()
    RawHtml.print(params, frame)
    expect(params.printableElement!.getAttribute('style')).toBe('width:100%')
    expect(params.printableElement!.innerHTML).toBe(
      '<div><h1 style="font-weight: 300;">Top</h1></div>' +
        '<p>Body</p>' +
        '<div><h1 style="font-weight: 300;">Bottom</h1></div>'
    )
    expect(send).toHaveBeenCalledWith(params, frame)
  })
})
