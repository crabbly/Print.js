import { afterEach, beforeEach, describe, expect, it, type Mock, mock, spyOn } from 'bun:test'
import Json from '../../src/js/json'
import type { PrintModule, PrintParams } from '../../src/js/params'
import Print from '../../src/js/print'
import { createFrame, createParams } from './helpers'

describe('Json', () => {
  let send: Mock<PrintModule['print']>

  const jsonParams = (overrides?: Partial<PrintParams>) =>
    createParams({
      type: 'json',
      printable: [
        { name: 'Ann', address: { city: 'Oslo' } },
        { name: 'Bob', address: { city: 'Rome' } }
      ],
      properties: ['name'],
      ...overrides
    })

  const texts = (params: PrintParams, selector: string) =>
    Array.from(params.printableElement!.querySelectorAll(selector)).map((cell) => cell.textContent)

  beforeEach(() => {
    send = spyOn(Print, 'send').mockImplementation(() => {})
  })

  afterEach(() => {
    mock.restore()
  })

  it('has a method named print', () => {
    expect(typeof Json.print).toBe('function')
  })

  it('validates its parameters', () => {
    const print = (overrides: Partial<PrintParams>) => () => Json.print(jsonParams(overrides), createFrame())
    expect(print({ printable: 'text' })).toThrow('Invalid javascript data object (JSON).')
    expect(print({ repeatTableHeader: 'yes' as never })).toThrow(
      'Invalid value for repeatTableHeader attribute (JSON).'
    )
    expect(print({ properties: null })).toThrow('Invalid properties array for your JSON data.')
    expect(print({ properties: 'name' })).toThrow('Invalid properties array for your JSON data.')
    expect(send).not.toHaveBeenCalled()
  })

  it('prints a table from property names', () => {
    const params = jsonParams()
    const frame = createFrame()
    Json.print(params, frame)
    expect(texts(params, 'thead th')).toEqual(['Name'])
    expect(texts(params, 'tbody td')).toEqual(['Ann', 'Bob'])
    expect(send).toHaveBeenCalledWith(params, frame)
  })

  it('supports nested fields and display names', () => {
    const params = jsonParams({
      properties: [
        { field: 'name', displayName: 'first name' },
        { field: 'address.city', displayName: 'city' }
      ]
    })
    Json.print(params, createFrame())
    expect(texts(params, 'th')).toEqual(['First name', 'City'])
    expect(texts(params, 'td')).toEqual(['Ann', 'Oslo', 'Bob', 'Rome'])
  })

  it('prints the primitive value of objects', () => {
    const params = jsonParams({ printable: [{ name: { valueOf: () => 42, toString: () => 'text' } }] })
    Json.print(params, createFrame())
    expect(texts(params, 'td')).toEqual(['42'])
  })

  it('splits the width evenly unless a column size is given', () => {
    const params = jsonParams({ properties: ['name', { field: 'name', displayName: 'n', columnSize: '10%' }] })
    Json.print(params, createFrame())
    expect((params.properties as { columnSize: string }[]).map((property) => property.columnSize)).toEqual([
      '50%;',
      '10%;'
    ])
  })

  it('does not repeat the table header when turned off', () => {
    const params = jsonParams({ repeatTableHeader: false })
    Json.print(params, createFrame())
    expect(params.printableElement!.querySelector('thead')).toBeNull()
    expect(texts(params, 'th')).toEqual(['Name'])
  })

  it('adds the header first and the footer last', () => {
    const params = jsonParams({ header: 'Top', footer: 'Bottom' })
    Json.print(params, createFrame())
    const { children } = params.printableElement!
    expect(Array.from(children).map((child) => child.tagName)).toEqual(['DIV', 'TABLE', 'DIV'])
    expect(children[0]!.textContent).toBe('Top')
    expect(children[2]!.textContent).toBe('Bottom')
  })
})
