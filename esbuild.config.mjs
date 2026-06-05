import * as esbuild from 'esbuild'

const config = {
  entryPoints: ['app/javascript/*.js', 'app/javascript/*.jsx'],
  bundle: true,
  sourcemap: process.env.RAILS_ENV !== 'production',
  minify: process.env.RAILS_ENV === 'production',
  outdir: 'app/assets/builds',
  publicPath: '/assets',
  jsx: 'automatic',
  loader: { '.js': 'jsx', '.jsx': 'jsx' }
}

if (process.argv.includes('--watch')) {
  let context = await esbuild.context({...config, logLevel: 'info'})
  context.watch()
} else {
  esbuild.build(config)
}
