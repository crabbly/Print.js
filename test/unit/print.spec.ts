import { afterEach, beforeEach, describe, expect, it, jest, type Mock, mock } from 'bun:test'
import type { PrintParams } from '../../src/js/params'
import Print from '../../src/js/print'
import { createFrame, createParams } from './helpers'

describe('Print', () => {
  let printDocument: Document
  let print: Mock<() => void>

  // Sends the job and waits for the frame to load
  const send = async (overrides?: Partial<PrintParams>) => {
    const frame = createFrame()
    const params = createParams({ printableElement: document.createElement('main'), ...overrides })
    Print.send(params, frame)
    expect(document.getElementById('printJS')).toBe(frame)
    frame.contentWindow!.print = print
    printDocument = frame.contentWindow!.document
    await new Promise((resolve) => frame.addEventListener('load', resolve))
    return params
  }

  beforeEach(() => {
    jest.useFakeTimers()
    print = mock()
  })

  afterEach(() => {
    jest.useRealTimers()
    document.body.innerHTML = ''
  })

  it('has a method named send', () => {
    expect(typeof Print.send).toBe('function')
  })

  it('adds the printable element to the frame and prints after a second', async () => {
    const params = await send()
    expect(params.printableElement!.parentNode).toBe(printDocument.body)
    jest.advanceTimersByTime(999)
    expect(print).not.toHaveBeenCalled()
    jest.advanceTimersByTime(1)
    expect(print).toHaveBeenCalledTimes(1)
  })

  it('adds the custom style to the frame', async () => {
    await send({ style: 'p { color: red }' })
    expect(printDocument.head.querySelector('style')!.innerHTML).toBe('p { color: red }')
  })

  it('prints a pdf without touching the frame document', async () => {
    await send({ type: 'pdf', style: 'p { color: red }' })
    expect(printDocument.body.childNodes.length).toBe(0)
    expect(printDocument.head.querySelector('style')).toBeNull()
    jest.advanceTimersByTime(1000)
    expect(print).toHaveBeenCalledTimes(1)
  })

  it('runs the loading end hook', async () => {
    const onLoadingEnd = mock()
    await send({ onLoadingEnd })
    expect(onLoadingEnd).toHaveBeenCalledTimes(1)
  })

  it('waits for images to load', async () => {
    const printableElement = document.createElement('div')
    const image = document.createElement('img')
    image.setAttribute('src', 'http://localhost/a.jpg')
    let naturalWidth = 0
    Object.defineProperty(image, 'naturalWidth', { get: () => naturalWidth })
    Object.defineProperty(image, 'complete', { get: () => naturalWidth > 0 })
    printableElement.appendChild(image)
    await send({ printableElement })

    jest.advanceTimersByTime(5000)
    await Promise.resolve()
    expect(print).not.toHaveBeenCalled()

    naturalWidth = 10
    jest.advanceTimersByTime(500)
    for (let i = 0; i < 5; i++) await Promise.resolve()
    jest.advanceTimersByTime(1000)
    expect(print).toHaveBeenCalledTimes(1)
  })
})
