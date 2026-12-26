import { cleanUp } from './functions'
import type { PrintModule, PrintParams } from './params'
import Print from './print'

const Pdf: PrintModule = {
  print: (params, printFrame) => {
    const printable = params.printable as string

    // Check if we have base64 data
    if (params.base64) {
      // The data can start with `data:application/pdf;base64,`, which atob does not accept
      const base64 = printable.includes(',') ? printable.split(',')[1]! : printable
      const bytesArray = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
      createBlobAndPrint(params, printFrame, bytesArray)
      return
    }

    // Format pdf url
    const url = /^(blob|http|\/\/)/i.test(printable)
      ? printable
      : window.location.origin + (printable.startsWith('/') ? printable : `/${printable}`)

    // Clean up revokes this url in case it is a blob
    params.printable = url

    // Get the file through a http request (Preload)
    const req = new window.XMLHttpRequest()
    req.responseType = 'arraybuffer'

    // Without a pdf document available, we stop the print job
    const fail = () => {
      cleanUp(params)
      params.onError(req.statusText, req)
    }

    req.addEventListener('error', fail)

    req.addEventListener('load', () => {
      // Check for errors
      if (req.status !== 200 && req.status !== 201) {
        fail()
        return
      }

      // Print requested document
      createBlobAndPrint(params, printFrame, req.response)
    })

    req.open('GET', url, true)
    req.send()
  }
}

function createBlobAndPrint(params: PrintParams, printFrame: HTMLIFrameElement, data: BlobPart): void {
  // Pass response or base64 data to a blob and create a local object url
  const blob = new window.Blob([data], { type: 'application/pdf' })

  // Set iframe src with pdf document url
  printFrame.setAttribute('src', window.URL.createObjectURL(blob))

  Print.send(params, printFrame)
}

export default Pdf
