import Browser from './browser'
import Modal from './modal'
import type { PrintParams } from './params'

export function addWrapper(htmlData: string, params: Pick<PrintParams, 'font' | 'font_size'>): string {
  const bodyStyle = `font-family:${params.font} !important; font-size: ${params.font_size} !important; width:100%;`
  return `<div style="${bodyStyle}">${htmlData}</div>`
}

// Options that take a list also accept a single value
export function toArray(value: string | string[]): string[] {
  return Array.isArray(value) ? value : [value]
}

export function capitalizePrint(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function collectStyles(element: Element, params: PrintParams): string {
  const win = document.defaultView || window
  const targetStyles = toArray(params.targetStyles)

  // String variable to hold styling for each element
  let elementStyle = ''

  // Loop over computed styles
  const styles = win.getComputedStyle(element, '')

  for (const name of Array.from(styles)) {
    // Check if style should be processed. Target styles match every name that contains them.
    if (
      targetStyles.includes('*') ||
      params.targetStyle.includes(name) ||
      targetStyles.some((target) => name.includes(target))
    ) {
      const value = styles.getPropertyValue(name)
      if (value) elementStyle += `${name}:${value};`
    }
  }

  // Print friendly defaults (deprecated)
  elementStyle += `max-width: ${params.maxWidth}px !important; font-size: ${params.font_size} !important;`

  return elementStyle
}

export function addHeader(printElement: Element, params: Pick<PrintParams, 'header' | 'headerStyle'>): void {
  printElement.insertBefore(createSection(params.header, params.headerStyle), printElement.firstChild)
}

export function addFooter(printElement: Element, params: Pick<PrintParams, 'footer' | 'footerStyle'>): void {
  printElement.appendChild(createSection(params.footer, params.footerStyle))
}

// Creates the container of a header or footer
function createSection(content: unknown, style: string): HTMLElement {
  const container = document.createElement('div')
  const text = String(content)

  // Check if the content is text or raw html
  if (isRawHTML(text)) {
    container.innerHTML = text
  } else {
    const heading = document.createElement('h1')
    heading.appendChild(document.createTextNode(text))
    heading.setAttribute('style', style)
    container.appendChild(heading)
  }

  return container
}

export function cleanUp(params: PrintParams): void {
  // If we are showing a feedback message to user, remove it
  if (params.showModal) Modal.close()

  // Check for a finished loading hook function
  if (params.onLoadingEnd) params.onLoadingEnd()

  // If preloading pdf files, clean blob url
  if (params.showModal || params.onLoadingStart) window.URL.revokeObjectURL(params.printable as string)

  // Run onPrintDialogClose callback
  // Ps.: Firefox will require an extra click in the document to fire the focus event.
  const event = Browser.isChrome() || Browser.isFirefox() ? 'focus' : 'mouseover'

  const handler = () => {
    // Make sure the event only happens once.
    window.removeEventListener(event, handler)

    params.onPrintDialogClose()

    // Remove iframe from the DOM
    const iframe = document.getElementById(params.frameId)

    if (iframe) {
      if (params.frameRemoveDelay) {
        setTimeout(() => iframe.remove(), params.frameRemoveDelay)
      } else {
        iframe.remove()
      }
    }
  }

  window.addEventListener(event, handler)
}

export function isRawHTML(raw: string): boolean {
  return /<([A-Za-z][A-Za-z0-9]*)\b[^>]*>(.*?)<\/\1>/.test(raw)
}
