import type { PrintModule } from '../types'
import Browser from './browser'
import { addFooter, addHeader } from './functions'
import Print from './print'

const Image: PrintModule = {
  print: (params, printFrame) => {
    // Check if we are printing one image or multiple images
    const sources: string[] = Array.isArray(params.printable) ? params.printable : [params.printable]
    params.printable = sources

    // Create printable element (container)
    const container = document.createElement('div')
    params.printableElement = container

    // Create all image elements and append them to the printable container
    sources.forEach((src) => {
      // Create the image element
      const img = document.createElement('img')
      img.setAttribute('style', params.imageStyle)

      // Set image src with the file url
      img.src = src

      // The following block is for Firefox, which for some reason requires the image's src to be fully qualified in
      // order to print it
      if (Browser.isFirefox()) {
        const fullyQualifiedSrc = img.src
        img.src = fullyQualifiedSrc
      }

      // Create the image wrapper
      const imageWrapper = document.createElement('div')

      // Append image to the wrapper element
      imageWrapper.appendChild(img)

      // Append wrapper to the printable element
      container.appendChild(imageWrapper)
    })

    // Check if we are adding a print header
    if (params.header) addHeader(container, params)

    // Check if we are adding a print footer
    if (params.footer) addFooter(container, params)

    // Print image
    Print.send(params, printFrame)
  }
}

export default Image
