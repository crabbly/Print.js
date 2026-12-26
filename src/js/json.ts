import type { PrintModule, PrintParams } from '../types'
import { addFooter, addHeader, capitalizePrint } from './functions'
import Print from './print'

interface Column {
  field: string
  displayName: string
  columnSize: string
}

type Property = string | { field: string; displayName: string; columnSize?: string | number }

const Json: PrintModule = {
  print: (params, printFrame) => {
    // Check if we received proper data
    if (typeof params.printable !== 'object') {
      throw new Error('Invalid javascript data object (JSON).')
    }

    // Validate repeatTableHeader
    if (typeof params.repeatTableHeader !== 'boolean') {
      throw new Error('Invalid value for repeatTableHeader attribute (JSON).')
    }

    // Validate properties
    if (!params.properties || !Array.isArray(params.properties)) {
      throw new Error('Invalid properties array for your JSON data.')
    }

    // We will format the property objects to keep the JSON api compatible with older releases
    const columns = params.properties.map((property: Property, _index, { length }): Column => {
      const { field, displayName, columnSize } =
        typeof property === 'object' ? property : { field: property, displayName: property }
      return { field, displayName, columnSize: columnSize ? `${columnSize};` : `${100 / length}%;` }
    })
    params.properties = columns

    // Create a print container element
    params.printableElement = document.createElement('div')

    // Check if we are adding a print header
    if (params.header) addHeader(params.printableElement, params)

    // Build the printable html data
    params.printableElement.innerHTML += jsonToHTML(params.printable as unknown[], columns, params)

    // Check if we are adding a print footer
    if (params.footer) addFooter(params.printableElement, params)

    // Print the json data
    Print.send(params, printFrame)
  }
}

function jsonToHTML(
  data: unknown[],
  columns: Column[],
  params: Pick<PrintParams, 'repeatTableHeader' | 'gridHeaderStyle' | 'gridStyle'>
): string {
  // Create a html table
  let htmlData = '<table style="border-collapse: collapse; width: 100%;">'

  // Check if the header should be repeated
  if (params.repeatTableHeader) htmlData += '<thead>'

  // Add the table header row
  htmlData += '<tr>'
  for (const { columnSize, displayName } of columns) {
    htmlData += `<th style="width:${columnSize};${params.gridHeaderStyle}">${capitalizePrint(displayName)}</th>`
  }
  htmlData += '</tr>'

  // If the table header is marked as repeated, add the closing tag
  if (params.repeatTableHeader) htmlData += '</thead>'

  // Create the table body
  htmlData += '<tbody>'

  // Add the table data rows
  for (let i = 0; i < data.length; i++) {
    htmlData += '<tr>'

    // Print selected properties only
    for (const { columnSize, field } of columns) {
      // Concatenate instead of using a template, because the two convert objects such as dates differently
      htmlData += `<td style="width:${columnSize}${params.gridStyle}">` + (getField(data[i], field) as string) + '</td>'
    }

    htmlData += '</tr>'
  }

  // Add the table and body closing tags
  htmlData += '</tbody></table>'

  return htmlData
}

// Reads a field of a data row. Dots in the name reach into nested objects.
function getField(row: unknown, field: string): unknown {
  return field.split('.').reduce((value, key) => (value as Record<string, unknown>)[key], row)
}

export default Json
