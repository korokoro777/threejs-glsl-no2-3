import glsl from 'vite-plugin-glsl'
export default {
    base: '/threejs-glsl-no2-3/',
    build: {
      outDir: 'docs',
    },
    plugins: [glsl()]
}
