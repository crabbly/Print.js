import './css/index.css'
import print from './js/init'

const printJS = print.init

if (typeof window !== 'undefined') {
  window.printJS = printJS
}

export default printJS
