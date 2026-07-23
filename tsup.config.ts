import { defineConfig } from 'tsup'

export default defineConfig({
  clean: true,
  bundle: true,
  format: ['esm'],
  banner: {
    js: '#!/usr/bin/env node',
  },
})
