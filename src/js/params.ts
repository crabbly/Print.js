import type { Configuration } from '../types'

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
