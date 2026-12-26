import { afterEach, beforeEach, describe, expect, it, type Mock, mock, spyOn } from 'bun:test'
import Html from '../../src/js/html'
import type { PrintModule } from '../../src/js/params'
import Print from '../../src/js/print'
import { createFrame, createParams } from './helpers'

describe('Html', () => {
  let send: Mock<PrintModule['print']>

  beforeEach(() => {
    send = spyOn(Print, 'send').mockImplementation(() => {})
  })

  afterEach(() => {
    mock.restore()
    document.body.innerHTML = ''
  })

  it('has a method named print', () => {
    expect(typeof Html.print).toBe('function')
  })

  it('logs an error and does not print when the element is missing', () => {
    const error = spyOn(window.console, 'error').mockImplementation(() => {})
    Html.print(createParams({ printable: 'missing' }), createFrame())
    expect(error).toHaveBeenCalledWith('Invalid HTML element id: missing')
    expect(send).not.toHaveBeenCalled()
  })

  it('prints a clone of the element with the given id', () => {
    document.body.innerHTML = '<div id="test"><p>One</p>Two</div>'
    const params = createParams({ printable: 'test', scanStyles: false })
    const frame = createFrame()
    Html.print(params, frame)
    expect(params.printableElement).not.toBe(document.getElementById('test'))
    expect(params.printableElement!.outerHTML).toBe('<div id="test"><p>One</p>Two</div>')
    expect(send).toHaveBeenCalledWith(params, frame)
  })

  it('accepts an element', () => {
    const element = document.createElement('section')
    element.textContent = 'Hello'
    const params = createParams({ printable: element, scanStyles: false })
    Html.print(params, createFrame())
    expect(params.printableElement!.outerHTML).toBe('<section>Hello</section>')
  })

  it('skips ignored elements at any depth', () => {
    document.body.innerHTML = '<div id="test"><p id="a">A</p><div><p id="b">B</p><p>C</p></div></div>'
    const params = createParams({ printable: 'test', scanStyles: false, ignoreElements: ['a', 'b'] })
    Html.print(params, createFrame())
    expect(params.printableElement!.innerHTML).toBe('<div><p>C</p></div>')
  })

  it('accepts the id of a single ignored element', () => {
    document.body.innerHTML = '<div id="test"><p id="a">A</p><p id="ab">AB</p><p>C</p>D</div>'
    const params = createParams({ printable: 'test', scanStyles: false, ignoreElements: 'ab' })
    Html.print(params, createFrame())
    expect(params.printableElement!.innerHTML).toBe('<p id="a">A</p><p>C</p>D')
  })

  it('copies the selected option', () => {
    document.body.innerHTML = '<div id="test"><select><option value="1">1</option><option value="2">2</option></select>'
    document.querySelector('select')!.value = '2'
    const params = createParams({ printable: 'test', scanStyles: false })
    Html.print(params, createFrame())
    expect(params.printableElement!.querySelector('select')!.value).toBe('2')
  })

  it('inlines computed styles when scanStyles is on', () => {
    document.body.innerHTML = '<div id="test" style="display: flex"></div>'
    const params = createParams({ printable: 'test' })
    Html.print(params, createFrame())
    const style = params.printableElement!.getAttribute('style')
    expect(style).toContain('display:flex;')
    expect(style).toContain('max-width: 800px !important; font-size: 12pt !important;')
  })

  it('adds the header first and the footer last', () => {
    document.body.innerHTML = '<div id="test"><p>Body</p></div>'
    const params = createParams({ printable: 'test', scanStyles: false, header: 'Top', footer: 'Bottom' })
    Html.print(params, createFrame())
    expect(params.printableElement!.textContent).toBe('TopBodyBottom')
  })
})
