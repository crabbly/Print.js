import { afterEach, beforeEach, describe, expect, it, type Mock, mock, spyOn } from 'bun:test'
import type { PrintModule, PrintParams } from '../../src/js/params'
import Pdf from '../../src/js/pdf'
import Print from '../../src/js/print'
import { createFrame, createParams } from './helpers'

describe('Pdf', () => {
  const { XMLHttpRequest } = window
  class FakeRequest {
    listeners: Record<string, () => void> = {}
    send = mock()
    method = ''
    url = ''
    responseType = ''
    response: unknown
    status = 0
    statusText = ''

    constructor() {
      requests.push(this)
    }

    addEventListener(name: string, listener: () => void) {
      this.listeners[name] = listener
    }

    open(method: string, url: string) {
      this.method = method
      this.url = url
    }
  }

  let send: Mock<PrintModule['print']>
  let requests: FakeRequest[]
  let blobs: Blob[]

  beforeEach(() => {
    requests = []
    blobs = []
    send = spyOn(Print, 'send').mockImplementation(() => {})
    spyOn(window.URL, 'createObjectURL').mockImplementation((blob) => {
      blobs.push(blob as Blob)
      return 'blob:test'
    })
    window.XMLHttpRequest = FakeRequest as unknown as typeof XMLHttpRequest
  })

  afterEach(() => {
    mock.restore()
    window.XMLHttpRequest = XMLHttpRequest
  })

  it('has a method named print', () => {
    expect(typeof Pdf.print).toBe('function')
  })

  describe('base64', () => {
    for (const prefix of ['', 'data:application/pdf;base64,']) {
      it(`prints data ${prefix ? 'with' : 'without'} a data url prefix`, async () => {
        const params = createParams({ printable: prefix + btoa('%PDF-1.3'), type: 'pdf', base64: true })
        const frame = createFrame()
        Pdf.print(params, frame)
        expect(blobs[0]!.type).toBe('application/pdf')
        expect(await blobs[0]!.text()).toBe('%PDF-1.3')
        expect(frame.getAttribute('src')).toBe('blob:test')
        expect(send).toHaveBeenCalledWith(params, frame)
        expect(requests.length).toBe(0)
      })
    }
  })

  describe('url', () => {
    const print = (overrides?: Partial<PrintParams>) => {
      const params = createParams({ type: 'pdf', printable: '/test.pdf', ...overrides })
      const frame = createFrame()
      Pdf.print(params, frame)
      return { params, frame, request: requests[0]! }
    }

    for (const [printable, url] of [
      ['/test.pdf', `${window.location.origin}/test.pdf`],
      ['test.pdf', `${window.location.origin}/test.pdf`],
      ['https://example.com/test.pdf', 'https://example.com/test.pdf'],
      ['//example.com/test.pdf', '//example.com/test.pdf'],
      ['blob:http://localhost/1', 'blob:http://localhost/1']
    ] as const) {
      it(`requests ${url} for ${printable}`, () => {
        const { request } = print({ printable })
        expect(request.method).toBe('GET')
        expect(request.url).toBe(url)
        expect(request.responseType).toBe('arraybuffer')
        expect(request.send).toHaveBeenCalledTimes(1)
      })
    }

    it('prints the downloaded file', async () => {
      const { params, frame, request } = print()
      request.status = 200
      request.response = new TextEncoder().encode('%PDF-1.3').buffer
      request.listeners.load!()
      expect(await blobs[0]!.text()).toBe('%PDF-1.3')
      expect(send).toHaveBeenCalledWith(params, frame)
    })

    it('reports a http error and does not print', () => {
      const onError = mock()
      const { request } = print({ onError })
      request.status = 404
      request.statusText = 'Not Found'
      request.listeners.load!()
      expect(onError).toHaveBeenCalledWith('Not Found', request)
      expect(send).not.toHaveBeenCalled()
    })

    it('reports a network error and does not print', () => {
      const onError = mock()
      const { request } = print({ onError })
      request.statusText = ''
      request.listeners.error!()
      expect(onError).toHaveBeenCalledWith('', request)
      expect(send).not.toHaveBeenCalled()
    })
  })
})
