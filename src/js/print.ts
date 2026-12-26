import Browser from './browser'
import { cleanUp } from './functions'
import type { PrintModule, PrintParams } from './params'

const Print = {
  send: (params: PrintParams, printFrame: HTMLIFrameElement): void => {
    // Append iframe element to document body
    document.body.appendChild(printFrame)

    // Wait for iframe to load all content
    printFrame.onload = () => {
      if (params.type === 'pdf') {
        // Add a delay for Firefox. In my tests, 1000ms was sufficient but 100ms was not
        if (isFirefoxBefore110()) {
          setTimeout(() => performPrint(printFrame, params), 1000)
        } else {
          performPrint(printFrame, params)
        }
        return
      }

      // Get iframe element document
      const printDocument = printFrame.contentDocument!

      // Append printable element to the iframe body
      printDocument.body.appendChild(params.printableElement!)

      // Add custom style
      if (params.style) {
        // Create style element
        const style = document.createElement('style')
        style.innerHTML = params.style

        // Append style element to iframe's head
        printDocument.head.appendChild(style)
      }

      // If printing images, wait for them to load inside the iframe
      const images = Array.from(printDocument.getElementsByTagName('img'))

      if (images.length > 0) {
        loadIframeImages(images).then(() => performPrint(printFrame, params))
      } else {
        performPrint(printFrame, params)
      }
    }
  }
} satisfies { send: PrintModule['print'] }

function isFirefoxBefore110(): boolean {
  return Browser.isFirefox() && (Browser.getFirefoxMajorVersion() ?? 110) < 110
}

function performPrint(iframeElement: HTMLIFrameElement, params: PrintParams): void {
  const printLater = () => setTimeout(() => iframeElement.contentWindow!.print(), 1000)

  try {
    iframeElement.focus()

    // If Edge or IE, try catch with execCommand
    if (Browser.isEdge() || Browser.isIE()) {
      try {
        iframeElement.contentWindow!.document.execCommand('print', false)
      } catch {
        printLater()
      }
    } else {
      // Other browsers
      printLater()
    }
  } catch (error) {
    params.onError(error)
  } finally {
    if (isFirefoxBefore110()) {
      // Move the iframe element off-screen and make it invisible
      iframeElement.style.visibility = 'hidden'
      iframeElement.style.left = '-1px'
    }

    cleanUp(params)
  }
}

function loadIframeImages(images: HTMLImageElement[]): Promise<unknown> {
  return Promise.all(images.filter((image) => image.src && image.src !== window.location.href).map(loadIframeImage))
}

function loadIframeImage(image: HTMLImageElement): Promise<void> {
  return new Promise((resolve) => {
    const pollImage = () => {
      if (image.complete && image.naturalWidth > 0) resolve()
      else setTimeout(pollImage, 500)
    }
    pollImage()
  })
}

export default Print
