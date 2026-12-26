import { afterEach, beforeEach, describe, expect, it, jest, mock, spyOn } from 'bun:test'
import Browser from '../../src/js/browser'
import {
  addFooter,
  addHeader,
  addWrapper,
  capitalizePrint,
  cleanUp,
  collectStyles,
  isRawHTML
} from '../../src/js/functions'
import { createFrame, createParams } from './helpers'

describe('addWrapper()', () => {
  it('add a div wrapper to a raw html', () => {
    const params = {
      font: 'TimesNewRoman',
      font_size: '12px'
    }
    expect(addWrapper('<span>Test</span>', params)).toBe(
      '<div style="font-family:' +
        params.font +
        ' !important; font-size: ' +
        params.font_size +
        ' !important; width:100%;"><span>Test</span></div>'
    )
  })
})

describe('capitalizePrint()', () => {
  it('should capitalize the first letter of a string', () => {
    expect(capitalizePrint('test')).toBe('Test')
  })
})

describe('isRawHTML()', () => {
  it('string `My Header` return `false`', () => {
    expect(isRawHTML('My Header')).toBe(false)
  })

  it('`<h1>My HTML Header</h1>` return `true`', () => {
    expect(isRawHTML('<h1>My HTML Header</h1>')).toBe(true)
  })

  it('`<h1>HTML syntax error` return `false`', () => {
    expect(isRawHTML('<h1>HTML syntax error')).toBe(false)
  })
})

describe('addHeader() and addFooter()', () => {
  let element: HTMLElement

  beforeEach(() => {
    element = document.createElement('div')
    element.innerHTML = '<p>Body</p>'
  })

  it('wrap text in a styled heading', () => {
    addHeader(element, createParams({ header: 'a < b', headerStyle: 'color: red;' }))
    addFooter(element, createParams({ footer: 'End', footerStyle: 'color: blue;' }))
    expect(element.innerHTML).toBe(
      '<div><h1 style="color: red;">a &lt; b</h1></div><p>Body</p><div><h1 style="color: blue;">End</h1></div>'
    )
  })

  it('insert html as is', () => {
    addHeader(element, createParams({ header: '<h2>Top</h2>' }))
    addFooter(element, createParams({ footer: '<h3>End</h3>' }))
    expect(element.innerHTML).toBe('<div><h2>Top</h2></div><p>Body</p><div><h3>End</h3></div>')
  })
})

describe('collectStyles()', () => {
  let element: HTMLElement

  beforeEach(() => {
    element = document.createElement('div')
    element.setAttribute('style', 'display: flex; color: red')
    document.body.appendChild(element)
  })

  afterEach(() => {
    element.remove()
  })

  it('collects only the target styles', () => {
    const style = collectStyles(element, createParams({ targetStyle: ['display'] }))
    expect(style).toBe('display:flex;max-width: 800px !important; font-size: 12pt !important;')
  })

  it('collects styles whose name contains a target', () => {
    element.setAttribute('style', 'display: flex; color: red; border-top-color: blue; text-decoration-color: green')
    for (const targetStyles of ['border', ['border']]) {
      const style = collectStyles(element, createParams({ targetStyle: [], targetStyles }))
      expect(style).toContain('border-top-color:blue;')
      expect(style).not.toContain('text-decoration')
      expect(style).not.toContain('display:')
    }
  })

  it('collects every style with a wildcard', () => {
    for (const targetStyles of ['*', ['*']]) {
      const style = collectStyles(element, createParams({ targetStyle: [], targetStyles }))
      expect(style).toContain('display:flex;')
      expect(style).toContain('color:red;')
    }
  })
})

describe('cleanUp()', () => {
  beforeEach(() => {
    document.body.appendChild(createFrame())
  })

  afterEach(() => {
    mock.restore()
    jest.useRealTimers()
    document.body.innerHTML = ''
  })

  it('calls onPrintDialogClose once and removes the frame when the page gets the focus back', () => {
    spyOn(Browser, 'isChrome').mockReturnValue(true)
    const onPrintDialogClose = mock()
    cleanUp(createParams({ onPrintDialogClose }))
    expect(onPrintDialogClose).not.toHaveBeenCalled()
    window.dispatchEvent(new window.Event('focus'))
    window.dispatchEvent(new window.Event('focus'))
    expect(onPrintDialogClose).toHaveBeenCalledTimes(1)
    expect(document.getElementById('printJS')).toBeNull()
  })

  it('waits for the mouse in other browsers', () => {
    spyOn(Browser, 'isChrome').mockReturnValue(false)
    spyOn(Browser, 'isFirefox').mockReturnValue(false)
    cleanUp(createParams())
    window.dispatchEvent(new window.Event('mouseover'))
    expect(document.getElementById('printJS')).toBeNull()
  })

  it('delays removing the frame', () => {
    jest.useFakeTimers()
    spyOn(Browser, 'isChrome').mockReturnValue(true)
    cleanUp(createParams({ frameRemoveDelay: 200 }))
    window.dispatchEvent(new window.Event('focus'))
    expect(document.getElementById('printJS')).not.toBeNull()
    jest.advanceTimersByTime(200)
    expect(document.getElementById('printJS')).toBeNull()
  })
})
