import { resolve, dirname } from 'node:path'
import { readFileSync } from 'node:fs'
import typescript from '@rollup/plugin-typescript'
import terser from '@rollup/plugin-terser'
import postcss from 'rollup-plugin-postcss'
import nested from 'postcss-nested'

const { NODE_ENV } = process.env
const input = 'src/index.ts'
const name = 'ThreeStoryControls'
const sourcemap = true

const commonPlugins = () => {
  const plugins = [
    {
      name: 'inline-editor-template',
      resolveId(source, importer) {
        if (source.endsWith('?raw') && importer) return resolve(dirname(importer), source)
      },
      load(id) {
        if (!id.endsWith('?raw')) return null
        const path = id.slice(0, -4)
        this.addWatchFile(path)
        return 'export default ' + JSON.stringify(readFileSync(path, 'utf8'))
      },
    },
    typescript(),
    postcss({
      extensions: ['.css'],
      plugins: [nested()],
    }),
  ]
  if (NODE_ENV === 'production') {
    plugins.push(terser())
  }
  return plugins
}

const umdConfig = {
  input,
  output: {
    file: `dist/three-story-controls${NODE_ENV == 'production' ? '.min' : ''}.js`,
    format: 'umd',
    interop: 'auto',
    name,
    sourcemap,
    globals: {
      three: 'THREE',
      gsap: 'gsap',
    },
  },
  external: ['three', 'gsap'],
  plugins: [...commonPlugins()],
}

const esmConfig = {
  input,
  output: {
    file: `dist/three-story-controls.esm${NODE_ENV == 'production' ? '.min' : ''}.js`,
    format: 'es',
    name,
    sourcemap,
  },
  external: ['three', 'gsap'],
  plugins: [...commonPlugins()],
}

if (NODE_ENV !== 'production') {
  esmConfig.output = [esmConfig.output, { ...esmConfig.output, file: 'dist/three-story-controls.mjs' }]
}

export default [umdConfig, esmConfig]
