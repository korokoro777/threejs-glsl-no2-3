import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import vertexShader from './vertex.glsl'
import fragmentShader from './fragment.glsl'
import gsap from 'gsap'

const textureLoader = new THREE.TextureLoader()
const canvas = document.querySelector('canvas.webgl')

const sizes = {
    width: window.innerWidth,
    height: window.innerHeight,
  //レンダリングの解像度をウィンドウのサイズと同期させる 最大値を2に制限
    pixelRatio: Math.min(window.devicePixelRatio, 2)
}
/*
オブジェクトリテラルの内部で、sizes.widthとsizes.heightを参照できないので
resolutionプロパティを追加、この時点でsizes.widthとsizes.heightは既に定義されているため
問題なくこれらの値を使用してTHREE.Vector2オブジェクトを初期化
*/
sizes.resolution = new THREE.Vector2(sizes.width * sizes.pixelRatio, sizes.height * sizes.pixelRatio)


//materialより先に定義
const renderer = new THREE.WebGLRenderer({
    canvas: canvas
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(sizes.pixelRatio)

const scene = new THREE.Scene()
const particlesGeometry = new THREE.BufferGeometry();

const textures = [
    textureLoader.load('4.png'),
    textureLoader.load('3.png'),
    textureLoader.load('1.png'),
    textureLoader.load('2.png'),
]


const createFirework = (count, position, size, texture, radius,color) =>{
    texture.flipY = false
    const positionsArray = new Float32Array(count * 3)
    const sizesArray = new Float32Array(count)
     //異なる速度でアニメーションが進行）を持たせる
    const timeMultipliersArray = new Float32Array(count)
    for(let i = 0; i < count; i++){
        const spherical = new THREE.Spherical(
            //radius,
            radius * (0.75 + Math.random() * 0.25),
            Math.random() * Math.PI,
            Math.random() * Math.PI * 2
        )
        const position = new THREE.Vector3()
        position.setFromSpherical(spherical)

        const i3 = i * 3
        positionsArray[i3    ] = position.x
        positionsArray[i3 + 1] = position.y
        positionsArray[i3 + 2] = position.z
        sizesArray[i] = Math.random()

        timeMultipliersArray[i] = 1 + Math.random()
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positionsArray, 3))
    geometry.setAttribute('aSize', new THREE.Float32BufferAttribute(sizesArray, 1))
    geometry.setAttribute('aTimeMultiplier', new THREE.Float32BufferAttribute(timeMultipliersArray, 1))

    const material = new THREE.ShaderMaterial({
          vertexShader: vertexShader,
          fragmentShader: fragmentShader,
          uniforms:{
              uSize: new THREE.Uniform(size),
            //画面の幅と高さを渡す
              uResolution: new THREE.Uniform(sizes.resolution),
              uTexture: new THREE.Uniform(texture),
              uColor: new THREE.Uniform(color),
              uProgress: new THREE.Uniform(0)
          },
         transparent: true,
         depthWrite: false,
         blending: THREE.AdditiveBlending
      })

    const destroy = () =>{
        scene.remove(firework)
        geometry.dispose()
        material.dispose()
    }
    gsap.to(
      material.uniforms.uProgress,
      { value: 1, duration: 3, ease: 'linear',onComplete: destroy },
    )

    const firework = new THREE.Points(geometry, material)
    firework.position.copy(position)
    scene.add(firework)
}

const createRandomFirework = () =>{
    const count = Math.round(400 + Math.random() * 2000)
    const position = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        Math.random(),
        (Math.random() - 0.5) * 2
    )
    const size = 0.2 + Math.random() * 0.01
    const texture = textures[Math.floor(Math.random() * textures.length)]
    const radius = 0.5 + Math.random()
    const color = new THREE.Color()
    color.setHSL(Math.random(), 1, 0.6)
    createFirework(count, position, size, texture, radius, color)
}

let count = 0;
const intervalId = setInterval(() => {
  createRandomFirework();

  count += 1;
  if (count >= 10) {
    clearInterval(intervalId);
  }
}, 600);
window.addEventListener('click', createRandomFirework)


window.addEventListener('resize', () =>{
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight
   //THREE.Vector2のsetメソッドを使って新しい値で更新します
    sizes.resolution.set(sizes.width * sizes.pixelRatio, sizes.height * sizes.pixelRatio)

    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

const camera = new THREE.PerspectiveCamera(25, sizes.width / sizes.height, 0.1, 100)
camera.position.set(1.5, 0, 6)
scene.add(camera)


// Controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true


const clock = new THREE.Clock()
const tick = () =>{
    const elapsedTime = clock.getElapsedTime()

    controls.update()


    renderer.render(scene, camera)
    window.requestAnimationFrame(tick)
}

tick()
