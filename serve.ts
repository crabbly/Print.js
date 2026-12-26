import { watch } from 'node:fs'
import { build } from './build'

// Serves the manual test page and rebuilds the library whenever a source file changes
await build()

watch('src', { recursive: true }, async () => {
  try {
    await build()
    console.log('Rebuilt')
  } catch (error) {
    console.error(error)
  }
})

const server = Bun.serve({
  hostname: 'localhost',
  port: 8080,
  routes: {
    '/': Response.redirect('/test/manual/'),
    '/test/manual/*': { dir: './test/manual' },
    '/dist/*': { dir: './dist' }
  }
})

console.log(`Manual test page: ${server.url}test/manual/`)
