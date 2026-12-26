/* eslint-disable @typescript-eslint/no-explicit-any -- part of the published types */

export type PrintTypes = 'pdf' | 'html' | 'image' | 'json' | 'raw-html'

/** The options that printJS() accepts */
export interface Configuration {
  printable: any
  fallbackPrintable?: string
  type?: PrintTypes
  documentTitle?: string
  header?: any
  headerStyle?: string
  footer?: any
  footerStyle?: string
  maxWidth?: number
  targetStyle?: string | string[]
  targetStyles?: string | string[]
  properties?: any
  gridHeaderStyle?: string
  gridStyle?: string
  showModal?: boolean
  onLoadingStart?: () => void
  onLoadingEnd?: () => void
  modalMessage?: string
  frameId?: string
  frameRemoveDelay?: number
  ignoreElements?: string | string[]
  repeatTableHeader?: boolean
  css?: string | string[]
  style?: string
  scanStyles?: boolean
  onError?: (error: any, xmlHttpRequest?: XMLHttpRequest) => void
  onPrintDialogClose?: () => void
  onIncompatibleBrowser?: () => void
  base64?: boolean

  // Deprecated
  onPdfOpen?: () => void
  font?: string
  font_size?: string
  honorMarginPadding?: boolean
  honorColor?: boolean
  imageStyle?: string
}

/** Options that have no default value. They are null unless the caller sets them. */
type OptionalParams =
  'fallbackPrintable' | 'onLoadingStart' | 'onLoadingEnd' | 'frameRemoveDelay' | 'css' | 'style' | 'onPdfOpen'

type UntypedParams = 'printable' | 'header' | 'footer' | 'properties'

/** The parameters of a print job: the configuration merged with the defaults */
export type PrintParams = Required<Omit<Configuration, OptionalParams | UntypedParams>> & {
  [K in OptionalParams]: NonNullable<Configuration[K]> | null
} & {
  [K in UntypedParams]: unknown
} & {
  printableElement: HTMLElement | null
}

/** Prepares the printable element of one print type and sends it to the print frame */
export interface PrintModule {
  print(params: PrintParams, printFrame: HTMLIFrameElement): void
}
