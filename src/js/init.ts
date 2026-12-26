import type { Configuration, PrintTypes } from '../types'
import Browser from './browser'
import Html from './html'
import Image from './image'
import Json from './json'
import Modal from './modal'
import type { PrintParams } from './params'
import Pdf from './pdf'
import RawHtml from './raw-html'

const printTypes: string[] = ['pdf', 'html', 'image', 'json', 'raw-html'] satisfies PrintTypes[]

function init(configuration: Configuration): void
function init(source: string, type?: PrintTypes): void
function init(source: string | Configuration, type?: PrintTypes): void {
  const params = createParams(source, type)

  // Validate printable
  if (!params.printable) throw new Error('Missing printable information.')

  // Validate type
  if (!params.type || typeof params.type !== 'string' || !printTypes.includes(params.type.toLowerCase())) {
    throw new Error('Invalid print type. Available types are: pdf, html, image and json.')
  }

  // Check if we are showing a feedback message to the user (useful for large files)
  if (params.showModal) Modal.show(params)

  // Check for a print start hook function
  if (params.onLoadingStart) params.onLoadingStart()

  // To prevent duplication and issues, remove any used printFrame from the DOM
  document.getElementById(params.frameId)?.remove()

  const printFrame = createPrintFrame(params)

  // Check printable type
  switch (params.type) {
    case 'pdf':
      // Check browser support for pdf and if not supported we will just open the pdf file instead
      if (Browser.isIE()) {
        openPdf(params)
      } else {
        Pdf.print(params, printFrame)
      }
      break
    case 'image':
      Image.print(params, printFrame)
      break
    case 'html':
      Html.print(params, printFrame)
      break
    case 'raw-html':
      RawHtml.print(params, printFrame)
      break
    case 'json':
      Json.print(params, printFrame)
      break
  }
}

// Merges the arguments of printJS() with the default parameters
function createParams(source: string | Configuration, type?: PrintTypes): PrintParams {
  const params: PrintParams = {
    printable: null,
    fallbackPrintable: null,
    type: 'pdf',
    header: null,
    headerStyle: 'font-weight: 300;',
    footer: null,
    footerStyle: 'font-weight: 300;',
    maxWidth: 800,
    properties: null,
    gridHeaderStyle: 'font-weight: bold; padding: 5px; border: 1px solid #dddddd;',
    gridStyle: 'border: 1px solid lightgray; margin-bottom: -1px;',
    showModal: false,
    onError: (error) => {
      throw error
    },
    onLoadingStart: null,
    onLoadingEnd: null,
    onPrintDialogClose: () => {},
    onIncompatibleBrowser: () => {},
    modalMessage: 'Retrieving Document...',
    frameId: 'printJS',
    frameRemoveDelay: null,
    printableElement: null,
    documentTitle: 'Document',
    targetStyle: ['clear', 'display', 'width', 'min-width', 'height', 'min-height', 'max-height'],
    targetStyles: ['border', 'box', 'break', 'text-decoration'],
    ignoreElements: [],
    repeatTableHeader: true,
    css: null,
    style: null,
    scanStyles: true,
    base64: false,

    // Deprecated
    onPdfOpen: null,
    font: 'TimesNewRoman',
    font_size: '12pt',
    honorMarginPadding: true,
    honorColor: false,
    imageStyle: 'max-width: 100%;'
  }

  // Check if a printable document or object was supplied
  if (source === undefined) {
    throw new Error('printJS expects at least 1 attribute.')
  }

  // Process parameters
  switch (typeof source) {
    case 'string':
      params.printable = encodeURI(source)
      params.fallbackPrintable = params.printable as string
      params.type = type || params.type
      break
    case 'object': {
      // Take over the known options that have a value
      const options = source as unknown as Record<string, unknown>
      const known = Object.keys(params).filter((key) => options[key] !== undefined)
      Object.assign(params, Object.fromEntries(known.map((key) => [key, options[key]])))
      params.fallbackPrintable = source.fallbackPrintable !== undefined ? source.fallbackPrintable : source.printable
      break
    }
    default:
      throw new Error('Unexpected argument type! Expected "string" or "object", got ' + typeof source)
  }

  return params
}

function createPrintFrame(params: PrintParams): HTMLIFrameElement {
  // Create a new iframe for the print job
  const printFrame = document.createElement('iframe')

  if (Browser.isFirefox()) {
    // Set the iframe to be is visible on the page (guaranteed by fixed position) but hidden using opacity 0, because
    // this works in Firefox. The height needs to be sufficient for some part of the document other than the PDF
    // viewer's toolbar to be visible in the page
    printFrame.setAttribute(
      'style',
      'width: 1px; height: 100px; position: fixed; left: 0; top: 0; opacity: 0; border-width: 0; margin: 0; padding: 0'
    )
  } else {
    // Hide the iframe in other browsers
    printFrame.setAttribute('style', 'visibility: hidden; height: 0; width: 0; position: absolute; border: 0')
  }

  // Set iframe element id
  printFrame.setAttribute('id', params.frameId)

  // For non pdf printing, pass an html document string to srcdoc (force onload callback)
  if (params.type !== 'pdf') {
    // Create link tags for each css file
    const files = Array.isArray(params.css) ? params.css : params.css ? [params.css] : []
    const links = files.map((file) => `<link rel="stylesheet" href="${file}">`).join('')

    printFrame.srcdoc = `<html><head><title>${params.documentTitle}</title>${links}</head><body></body></html>`
  }

  return printFrame
}

// Opens the pdf in a new window for browsers that can't print it from a frame
function openPdf(params: PrintParams): void {
  try {
    console.info("Print.js doesn't support PDF printing in Internet Explorer.")
    window.open(params.fallbackPrintable!, '_blank')!.focus()
    params.onIncompatibleBrowser()
  } catch (error) {
    params.onError(error)
  } finally {
    // Make sure there is no loading modal opened
    if (params.showModal) Modal.close()
    if (params.onLoadingEnd) params.onLoadingEnd()
  }
}

export default { init }
