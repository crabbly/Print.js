import { afterEach, beforeEach, describe, expect, it, mock, spyOn } from 'bun:test'
import Html from '../../src/js/html'
import Image from '../../src/js/image'
import Init from '../../src/js/init'
import Json from '../../src/js/json'
import Pdf from '../../src/js/pdf'
import RawHtml from '../../src/js/raw-html'
import { createFrame } from './helpers'

describe('Init Module', () => {
  const modules = { pdf: Pdf, html: Html, 'raw-html': RawHtml, image: Image, json: Json }
  const spies = {}

  beforeEach(() => {
    for (const type in modules) spies[type] = spyOn(modules[type], 'print').mockImplementation(() => {})
  })

  afterEach(() => {
    mock.restore()
    document.body.innerHTML = ''
  })

  it('has a function named init', () => {
    expect(typeof Init.init).toBe('function')
  })

  describe('arguments', () => {
    it('throws when called without arguments', () => {
      expect(() => Init.init()).toThrow('printJS expects at least 1 attribute.')
    })

    it('throws on an unexpected argument type', () => {
      expect(() => Init.init(42)).toThrow('Unexpected argument type! Expected "string" or "object", got number')
    })

    it('throws when there is nothing to print', () => {
      expect(() => Init.init({ type: 'html' })).toThrow('Missing printable information.')
      expect(() => Init.init('')).toThrow('Missing printable information.')
    })

    it('throws on an invalid print type', () => {
      expect(() => Init.init('test', 'docx')).toThrow('Invalid print type.')
      expect(() => Init.init({ printable: 'test', type: 7 })).toThrow('Invalid print type.')
    })

    it('prints a pdf by default and encodes the url', () => {
      Init.init('/my file.pdf')
      const [params] = spies.pdf.mock.calls[0]
      expect(params.type).toBe('pdf')
      expect(params.printable).toBe('/my%20file.pdf')
      expect(params.fallbackPrintable).toBe('/my%20file.pdf')
    })

    it('merges the configuration object with the defaults', () => {
      Init.init({ printable: 'test', type: 'html', maxWidth: 500, scanStyles: false })
      const [params] = spies.html.mock.calls[0]
      expect(params.maxWidth).toBe(500)
      expect(params.scanStyles).toBe(false)
      expect(params.frameId).toBe('printJS')
      expect(params.fallbackPrintable).toBe('test')
    })

    it('does not modify the configuration object', () => {
      const configuration = { printable: 'test', type: 'html', css: 'a.css' }
      Init.init(configuration)
      expect(configuration).toEqual({ printable: 'test', type: 'html', css: 'a.css' })
    })
  })

  for (const type in modules) {
    it(`sends ${type} jobs to the matching print module only`, () => {
      Init.init({ printable: 'test', type })
      for (const other in modules) expect(spies[other]).toHaveBeenCalledTimes(other === type ? 1 : 0)
    })
  }

  describe('print frame', () => {
    it('is hidden and uses the given id', () => {
      Init.init({ printable: 'test', type: 'html', frameId: 'my-frame' })
      const frame = spies.html.mock.calls[0][1]
      expect(frame.tagName).toBe('IFRAME')
      expect(frame.id).toBe('my-frame')
      expect(frame.getAttribute('style')).toContain('visibility: hidden')
    })

    it('replaces a frame left over from a previous job', () => {
      document.body.appendChild(createFrame())
      Init.init('test', 'html')
      expect(document.getElementById('printJS')).toBeNull()
    })

    it('has no srcdoc for pdf jobs', () => {
      Init.init('/test.pdf')
      expect(spies.pdf.mock.calls[0][1].srcdoc).toBeFalsy()
    })

    it('has the document title and a single css file in srcdoc', () => {
      Init.init({ printable: 'test', type: 'html', documentTitle: 'Invoice', css: 'a.css' })
      expect(spies.html.mock.calls[0][1].srcdoc).toBe(
        '<html><head><title>Invoice</title><link rel="stylesheet" href="a.css"></head><body></body></html>'
      )
    })

    it('links every css file', () => {
      Init.init({ printable: 'test', type: 'html', css: ['a.css', 'b.css'] })
      const { srcdoc } = spies.html.mock.calls[0][1]
      expect(srcdoc).toContain('<link rel="stylesheet" href="a.css"><link rel="stylesheet" href="b.css">')
    })
  })

  it('shows the modal and runs the loading hook before printing', () => {
    const onLoadingStart = mock()
    Init.init({ printable: 'test', type: 'html', showModal: true, modalMessage: 'Wait', onLoadingStart })
    expect(document.getElementById('printJS-Modal').textContent).toBe('Wait')
    expect(onLoadingStart).toHaveBeenCalledTimes(1)
  })
})
