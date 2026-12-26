import Init from './js/init'
import type * as types from './types'

const printJS = Init.init

// Types that callers reach as printJS.Configuration and printJS.PrintTypes
declare namespace printJS {
  type Configuration = types.Configuration
  type PrintTypes = types.PrintTypes
}

if (typeof window !== 'undefined') {
  Object.assign(window, { printJS })
}

export default printJS
