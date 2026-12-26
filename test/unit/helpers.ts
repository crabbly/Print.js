import type { PrintParams } from '../../src/js/params'

// Print job parameters as the init module hands them to the print modules
export function createParams(overrides: Partial<PrintParams> = {}): PrintParams {
  return {
    printable: null,
    fallbackPrintable: null,
    type: 'html',
    header: null,
    headerStyle: 'font-weight: 300;',
    footer: null,
    footerStyle: 'font-weight: 300;',
    maxWidth: 800,
    properties: null,
    gridHeaderStyle: 'font-weight: bold;',
    gridStyle: 'border: 1px solid lightgray;',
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
    onPdfOpen: null,
    font: 'TimesNewRoman',
    font_size: '12pt',
    honorMarginPadding: true,
    honorColor: false,
    imageStyle: 'max-width: 100%;',
    ...overrides
  }
}

export function createFrame(id = 'printJS'): HTMLIFrameElement {
  const frame = document.createElement('iframe')
  frame.id = id
  frame.srcdoc = '<html><head></head><body></body></html>'
  return frame
}
