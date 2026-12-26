import printJS from './index'

// The build wraps this file in a UMD factory function that declares umdModule and returns its exports
declare const umdModule: object

Object.assign(umdModule, { exports: printJS })
