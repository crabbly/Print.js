import type { PrintModule } from '../types'
import { addFooter, addHeader } from './functions'
import Print from './print'

const RawHtml: PrintModule = {
  print: (params, printFrame) => {
    // Create printable element (container)
    params.printableElement = document.createElement('div')
    params.printableElement.setAttribute('style', 'width:100%')

    // Set our raw html as the printable element inner html content
    params.printableElement.innerHTML = params.printable as string

    // Add header
    if (params.header) addHeader(params.printableElement, params)

    // Add footer
    if (params.footer) addFooter(params.printableElement, params)

    // Print html contents
    Print.send(params, printFrame)
  }
}

export default RawHtml
