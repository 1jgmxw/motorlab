import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { Eye, EyeOff, Compass, Play, Pause, RotateCcw, ChevronLeft, ChevronRight, Layers } from 'lucide-react'
import { componentes } from '../data/componentes.js'
import Slider from './Slider.jsx'

// 4 cilindros (1-3-4-2) ou 6 cilindros em linha (RB26/2JZ: 1-5-3-6-2-4).
const R = 0.35
const L = 1.3
const CONFIGS = {
  '4cil': {
    X: [-1.8, -0.6, 0.6, 1.8],
    D: [0, 540, 180, 360],
    DELTA: [0, Math.PI, Math.PI, 0],
    w: 5.2,
    half: 2.82,
    ordem: '1-3-4-2',
    label: '4 cil. DOHC (Evo / Eclipse)',
  },
  '6cil': {
    X: [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5],
    D: [0, 480, 240, 600, 120, 360],
    DELTA: [0, (4 * Math.PI) / 3, (2 * Math.PI) / 3, (2 * Math.PI) / 3, (4 * Math.PI) / 3, 0],
    w: 6.6,
    half: 3.52,
    ordem: '1-5-3-6-2-4',
    label: '6 cil. em linha (Skyline R34 / Supra)',
  },
}
const FASES = [
  ['Admissão', '#4aa3df'],
  ['Compressão', '#d99a2b'],
  ['Combustão', '#E53935'],
  ['Exaustão', '#b8bcc6'],
]
const STRUCT = ['bloco', 'cabecote', 'carter']
const PRESETS = {
  geral: [[6.2, 4.2, 7.3], [0, 1.45, 0]],
  topo: [[0.01, 7.7, 0.9], [0, 1.8, 0]],
  interno: [[0.85, 1.65, 4.1], [0, 1.3, 0]],
  cabecote: [[3.2, 4.9, 3.6], [0, 2.55, 0]],
  correia: [[-5.4, 2.3, 3.2], [-2.5, 1.6, 0]],
  virabrequim: [[4.8, 0.9, 4.2], [0.2, 0.1, 0]],
}

const TOUR = [
  { id: 'tampa', nome: 'Tampa do motor (tampa de válvulas)', cam: 'geral', cover: false, texto: 'Fecha e veda o topo do cabeçote, protegendo comandos e válvulas e evitando vazamento de óleo.' },
  { id: 'comando', nome: 'Comando de válvulas (DOHC)', cam: 'topo', cover: true, texto: 'Com a tampa aberta e vista de cima, você vê os dois eixos de comando girando na metade da rotação do virabrequim.' },
  { id: 'valvulas', nome: 'Válvulas e molas', cam: 'cabecote', cover: true, texto: 'Os cames empurram as válvulas para abrir a passagem de ar ou gases, e as molas garantem o fechamento.' },
  { id: 'vela', nome: 'Vela de ignição e injetor', cam: 'cabecote', cover: true, texto: 'O injetor pulveriza o combustível na admissão e a vela dispara a faísca que inicia a combustão.' },
  { id: 'pistao', nome: 'Pistão, anéis e biela', cam: 'interno', cover: true, texto: 'O pistão recebe a força da queima e a transmite pela biela até o virabrequim.' },
  { id: 'virabrequim', nome: 'Virabrequim e volante', cam: 'virabrequim', cover: true, texto: 'Converte o movimento linear dos 4 pistões em rotação contínua para o câmbio e as rodas.' },
]

const lift = (p, ini) => {
  const a = (((p - ini) % 720) + 720) % 720
  return a <= 180 ? Math.sin((Math.PI * a) / 180) * 0.115 : 0
}

const infoDe = id => {
  if (id === 'tampa') {
    return {
      nome: 'Tampa de válvulas',
      funcao: 'Protege o comando e veda o óleo no topo do motor.',
      dica: 'Clique para abrir ou fechar a tampa',
    }
  }
  const c = componentes.find(x => x.id === id)
  return c
    ? { nome: c.nome, funcao: c.funcao, dica: 'Clique para ver detalhes e relações' }
    : { nome: id, funcao: '', dica: '' }
}

function criarGeometriaCame() {
  const shape = new THREE.Shape()
  const base = 0.085
  const tipY = -0.21
  const tipR = 0.036
  shape.absarc(0, 0, base, 0, Math.PI, false)
  shape.lineTo(-tipR, tipY)
  shape.absarc(0, tipY, tipR, Math.PI, Math.PI * 2, false)
  shape.lineTo(base, 0)
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 })
  geo.center()
  geo.rotateY(Math.PI / 2)
  return geo
}

function criarGeometriaMola(raio = 0.068, voltas = 5, altura = 0.56) {
  const pts = []
  const steps = 64
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const ang = t * voltas * Math.PI * 2
    pts.push(new THREE.Vector3(Math.cos(ang) * raio, t * altura, Math.sin(ang) * raio))
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.011, 7, false)
}

export default function Motor3D({ sel, hov, relIds = [], onSel, onHov }) {
  const wrapRef = useRef(null)
  const caixa = useRef(null)
  const tipRef = useRef(null)
  const api = useRef(null)
  const S = useRef({ vel: 0.25, phi: 90, explode: 0, efeitos: true, coverOpen: false })
  const cb = useRef({})

  const [vel, setVel] = useState(0.25)
  const [phi, setPhi] = useState(90)
  const [arq, setArq] = useState('4cil')
  const [xray, setXray] = useState(true)
  const [efeitos, setEfeitos] = useState(true)
  const [coverOpen, setCoverOpen] = useState(false)
  const [isolar, setIsolar] = useState(false)
  const [explode, setExplode] = useState(0)
  const [presetAtivo, setPresetAtivo] = useState('geral')
  const [tourIdx, setTourIdx] = useState(null)
  const [maisControles, setMaisControles] = useState(false)
  const [erro, setErro] = useState(false)

  cb.current = {
    onSel: id => {
      if (id === 'tampa') {
        setCoverOpen(o => !o)
        return
      }
      onSel(id)
    },
    onHov,
    setPhi,
  }

  useEffect(() => {
    const el = caixa.current
    if (!el) return
    const cfg = CONFIGS[arq]
    const { X, D, DELTA, w, half } = cfg
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    } catch {
      setErro(true)
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.18
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x0f1319)
    scene.fog = new THREE.FogExp2(0x0f1319, 0.024)

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
    camera.position.set(...PRESETS.geral[0])

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(...PRESETS.geral[1])
    controls.enableDamping = true
    controls.dampingFactor = 0.075
    controls.minDistance = 2.3
    controls.maxDistance = 17

    scene.add(new THREE.HemisphereLight(0xdbe8ff, 0x161a22, 0.9))
    const d1 = new THREE.DirectionalLight(0xffffff, 1.35)
    d1.position.set(5, 9, 6)
    scene.add(d1)
    const d2 = new THREE.DirectionalLight(0x6cc4ff, 0.55)
    d2.position.set(-6, 4, -5)
    scene.add(d2)
    const d3 = new THREE.DirectionalLight(0xffb74d, 0.35)
    d3.position.set(2, -3, 4)
    scene.add(d3)

    const grid = new THREE.GridHelper(16, 16, 0x2a313d, 0x191e27)
    grid.position.y = -1.05
    scene.add(grid)
    const ringBase = new THREE.Mesh(
      new THREE.RingGeometry(3.2, 3.28, 64),
      new THREE.MeshBasicMaterial({ color: 0x2c3442, side: THREE.DoubleSide })
    )
    ringBase.rotation.x = -Math.PI / 2
    ringBase.position.y = -1.045
    scene.add(ringBase)

    const parts = {}
    const add = (id, mesh) => {
      mesh.userData.id = id
      mesh.userData.baseOp = mesh.material.opacity
      mesh.userData.baseTrans = mesh.material.transparent
      mesh.userData.baseDepth = mesh.material.depthWrite
      ;(parts[id] = parts[id] || []).push(mesh)
      return mesh
    }
    const mat = (color, o = {}) =>
      new THREE.MeshStandardMaterial({ color, metalness: 0.62, roughness: 0.34, ...o })
    const cil = (r, h, color, id, seg = 24, o = {}) =>
      add(id, new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat(color, o)))

    // Camadas verticais
    const layerCarter = new THREE.Group()
    const layerCrank = new THREE.Group()
    const layerBlock = new THREE.Group()
    const layerPistons = new THREE.Group()
    const layerHead = new THREE.Group()
    const layerValves = new THREE.Group()
    const layerCams = new THREE.Group()
    const coverGroup = new THREE.Group()
    scene.add(layerCarter, layerCrank, layerBlock, layerPistons, layerHead, layerValves, layerCams, coverGroup)

    const addStructBox = (group, id, w, h, d, y, color, edgeColor = 0x8e99aa) => {
      const m = add(id, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, { transparent: true, opacity: 0.1, depthWrite: false, roughness: 0.5 })))
      m.position.y = y
      group.add(m)
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity: 0.42 }))
      e.raycast = () => {}
      m.add(e)
      return m
    }

    addStructBox(layerBlock, 'bloco', w, 1.48, 1.38, 1.28, 0x525b68)
    addStructBox(layerHead, 'cabecote', w, 1.18, 1.38, 2.61, 0x5a6372)
    addStructBox(layerCarter, 'carter', w, 1.18, 1.38, -0.32, 0x3b424d)

    // Tampa de válvulas interativa (tampa superior do motor)
    const coverShell = add('tampa', new THREE.Mesh(
      new THREE.BoxGeometry(w - 0.05, 0.34, 1.34),
      mat(0x282f3a, { metalness: 0.48, roughness: 0.42, transparent: false, opacity: 1 })
    ))
    coverGroup.add(coverShell)
    const coverRidge = add('tampa', new THREE.Mesh(
      new THREE.BoxGeometry(w - 0.3, 0.12, 0.96),
      mat(0x363f4d, { metalness: 0.55, roughness: 0.35 })
    ))
    coverRidge.position.y = 0.21
    coverGroup.add(coverRidge)
    // Friso vermelho esportivo na tampa
    const coverStripe = add('tampa', new THREE.Mesh(
      new THREE.BoxGeometry(w - 0.5, 0.04, 0.12),
      mat(0xe53935, { roughness: 0.35, metalness: 0.3 })
    ))
    coverStripe.position.set(0, 0.28, 0.28)
    coverGroup.add(coverStripe)
    // Tampa de abastecimento de óleo
    const oilCap = add('tampa', new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.12, 20),
      mat(0xd99a2b, { roughness: 0.35, metalness: 0.45 })
    ))
    oilCap.position.set(w / 2 - 0.55, 0.3, -0.22)
    coverGroup.add(oilCap)
    // 4 bobinas individuais sobre a tampa
    X.forEach(x => {
      const coil = add('tampa', new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.11, 0.28),
        mat(0x1b2029, { roughness: 0.6, metalness: 0.25 })
      ))
      coil.position.set(x, 0.3, 0)
      coverGroup.add(coil)
    })
    coverGroup.position.set(0, 3.45, 0)

    // Óleo no cárter
    const oilPool = add('carter', new THREE.Mesh(
      new THREE.BoxGeometry(w - 0.25, 0.34, 1.2),
      new THREE.MeshStandardMaterial({ color: 0xd99a2b, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.52 })
    ))
    oilPool.position.y = -0.68
    layerCarter.add(oilPool)

    // Coletores de Admissão (+Z azul) e Escape (-Z cobre)
    X.forEach(x => {
      const admRunner = add('cabecote', new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.72, 14),
        mat(0x4aa3df, { transparent: true, opacity: 0.28, depthWrite: false })
      ))
      admRunner.rotation.x = Math.PI / 2.6
      admRunner.position.set(x, 2.24, 0.85)
      layerHead.add(admRunner)

      const escRunner = add('cabecote', new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.13, 0.72, 14),
        mat(0xb86b52, { transparent: true, opacity: 0.28, depthWrite: false })
      ))
      escRunner.rotation.x = -Math.PI / 2.6
      escRunner.position.set(x, 2.24, -0.85)
      layerHead.add(escRunner)
    })

    // Camisas dos 4 cilindros
    X.forEach(x => {
      const liner = add('bloco', new THREE.Mesh(
        new THREE.CylinderGeometry(0.435, 0.435, 1.46, 28, 1, true),
        mat(0x8893a4, { transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })
      ))
      liner.position.set(x, 1.28, 0)
      layerBlock.add(liner)
    })

    // Virabrequim + Volante + Polia
    const crank = new THREE.Group()
    layerCrank.add(crank)
    const shaft = cil(0.135, w + 0.65, 0xaab2be, 'virabrequim', 20)
    shaft.rotation.z = Math.PI / 2
    crank.add(shaft)

    const flywheel = cil(0.68, 0.12, 0x5f6773, 'virabrequim', 36, { metalness: 0.75, roughness: 0.28 })
    flywheel.rotation.z = Math.PI / 2
    flywheel.position.x = half + 0.04
    crank.add(flywheel)
    const flyRing = cil(0.71, 0.06, 0x8e96a3, 'virabrequim', 24)
    flyRing.rotation.z = Math.PI / 2
    flyRing.position.x = half + 0.04
    crank.add(flyRing)

    const crankGear = cil(0.24, 0.14, 0xd99a2b, 'virabrequim', 20, { metalness: 0.7, roughness: 0.3 })
    crankGear.rotation.z = Math.PI / 2
    crankGear.position.x = -half
    crank.add(crankGear)

    const camShafts = [-1, 1].map(sz => {
      const cam = cil(0.062, w + 0.4, 0xd5d9e0, 'comando', 16)
      cam.rotation.z = Math.PI / 2
      cam.position.set(-0.08, 3.16, 0.24 * sz)
      layerCams.add(cam)

      const gear = cil(0.32, 0.11, 0xd99a2b, 'comando', 24)
      gear.rotation.z = Math.PI / 2
      gear.position.set(-half, 3.16, 0.24 * sz)
      layerCams.add(gear)

      const gearHub = cil(0.11, 0.14, 0x2a303a, 'comando', 16)
      gearHub.rotation.z = Math.PI / 2
      gearHub.position.set(-half, 3.16, 0.24 * sz)
      layerCams.add(gearHub)
      return { cam, gear }
    })

    const beltPts = [
      new THREE.Vector3(-half, -0.22, 0),
      new THREE.Vector3(-half, 1.5, 0.34),
      new THREE.Vector3(-half, 3.16, 0.56),
      new THREE.Vector3(-half, 3.48, 0.24),
      new THREE.Vector3(-half, 3.48, -0.24),
      new THREE.Vector3(-half, 3.16, -0.56),
      new THREE.Vector3(-half, 1.5, -0.34),
    ]
    const beltCurve = new THREE.CatmullRomCurve3(beltPts, true)
    const beltMesh = add('comando', new THREE.Mesh(
      new THREE.TubeGeometry(beltCurve, 80, 0.032, 8, true),
      mat(0x282d36, { roughness: 0.75, metalness: 0.2 })
    ))
    layerCams.add(beltMesh)

    const beltMarkers = Array.from({ length: 12 }, (_, idx) => {
      const mk = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.045, 0.045),
        new THREE.MeshStandardMaterial({ color: 0xe53935, emissive: 0x4a1010 })
      )
      layerCams.add(mk)
      return { mk, offset: idx / 12 }
    })

    const camGeo = criarGeometriaCame()
    const springGeo = criarGeometriaMola()

    const cyls = X.map((x, i) => {
      const th = new THREE.Group()
      th.position.x = x
      th.rotation.x = DELTA[i]
      crank.add(th)
      const pin = cil(0.105, 0.38, 0xd8dde5, 'virabrequim', 18)
      pin.rotation.z = Math.PI / 2
      pin.position.y = R
      th.add(pin)
      ;[-0.2, 0.2].forEach(dx => {
        const web = add('virabrequim', new THREE.Mesh(new THREE.BoxGeometry(0.085, R + 0.32, 0.34), mat(0x8e95a1)))
        web.position.set(dx, R / 2, 0)
        th.add(web)
        const cw = add('virabrequim', new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.085, 16, 1, false, 0, Math.PI), mat(0x636b77)))
        cw.rotation.z = Math.PI / 2
        cw.rotation.x = Math.PI
        cw.position.set(dx, -0.15, 0)
        th.add(cw)
      })

      const pistonGroup = new THREE.Group()
      const piston = cil(0.4, 0.38, 0xc7cdd6, 'pistao', 30)
      const crown = cil(0.38, 0.05, 0xdce1e8, 'pistao', 28)
      crown.position.y = 0.2
      const ppin = cil(0.072, 0.64, 0x3b424c, 'pistao', 14)
      ppin.rotation.z = Math.PI / 2
      ppin.position.y = -0.1
      pistonGroup.add(piston, crown, ppin)
      layerPistons.add(pistonGroup)

      const rings = [0.13, 0.06, -0.01].map(dy => {
        const ring = cil(0.413, 0.026, 0xf2f4f7, 'aneis', 30, { metalness: 0.85, roughness: 0.2 })
        layerPistons.add(ring)
        return [ring, dy]
      })

      const rodGroup = new THREE.Group()
      const rod = cil(0.062, L, 0xe2e6ec, 'biela', 12)
      const rodFlange = add('biela', new THREE.Mesh(new THREE.BoxGeometry(0.11, L * 0.82, 0.045), mat(0xc4cad4)))
      const big = cil(0.165, 0.27, 0xe2e6ec, 'biela', 20)
      big.geometry.rotateZ(Math.PI / 2)
      big.position.y = -L / 2
      rodGroup.add(rod, rodFlange, big)
      layerPistons.add(rodGroup)

      const valves = [0.24, -0.24].map(z => {
        const g = new THREE.Group()
        g.position.set(x, 2.02, z)
        const stem = cil(0.028, 0.96, 0xd9dde4, 'valvulas', 12)
        stem.position.y = 0.48
        const head = cil(0.145, 0.032, 0xd9dde4, 'valvulas', 22)
        g.add(stem, head)
        layerValves.add(g)

        const spring = add('valvulas', new THREE.Mesh(springGeo, mat(0x9ca4b2, { metalness: 0.75, roughness: 0.3 })))
        spring.position.set(x, 2.36, z)
        layerValves.add(spring)
        return { g, spring }
      })

      const lobes = [0.24, -0.24].map(z => {
        const g = new THREE.Group()
        g.position.set(x, 3.16, z)
        const lb = add('comando', new THREE.Mesh(camGeo, mat(0xb6bdc8, { metalness: 0.75, roughness: 0.25 })))
        g.add(lb)
        layerCams.add(g)
        return g
      })

      const plugCeramic = cil(0.068, 0.56, 0xf2f4f7, 'vela', 16, { metalness: 0.1, roughness: 0.3 })
      plugCeramic.position.set(x, 3.15, 0)
      const plugBody = cil(0.088, 0.32, 0x8b93a0, 'vela', 6)
      plugBody.position.set(x, 2.75, 0)
      const plugTip = cil(0.042, 0.65, 0x626973, 'vela', 12)
      plugTip.position.set(x, 2.3, 0)
      layerHead.add(plugCeramic, plugBody, plugTip)

      const sparkMat = new THREE.MeshBasicMaterial({ color: 0xb8ecff, transparent: true, opacity: 0 })
      const sparkMesh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), sparkMat)
      sparkMesh.position.set(x, 1.98, 0)
      sparkMesh.raycast = () => {}
      layerHead.add(sparkMesh)

      const sparkLight = new THREE.PointLight(0x88ddff, 0, 2.2)
      sparkLight.position.set(x, 1.95, 0)
      layerHead.add(sparkLight)

      const inj = cil(0.056, 0.58, 0x9aa2ae, 'injetor', 14)
      inj.position.set(x, 2.48, 0.64)
      inj.rotation.x = -0.52
      layerHead.add(inj)

      const sprayMat = new THREE.MeshBasicMaterial({ color: 0xd99a2b, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
      const sprayCone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 16, 1, true), sprayMat)
      sprayCone.position.set(x, 2.16, 0.42)
      sprayCone.rotation.x = 0.48
      sprayCone.raycast = () => {}
      layerHead.add(sprayCone)

      const gasMat = new THREE.MeshBasicMaterial({ color: 0x4aa3df, transparent: true, opacity: 0.2, depthWrite: false })
      const gasMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.385, 0.385, 1, 24), gasMat)
      gasMesh.raycast = () => {}
      layerBlock.add(gasMesh)

      return { pistonGroup, rings, rodGroup, valves, lobes, sparkMesh, sparkMat, sparkLight, sprayCone, sprayMat, gasMesh, gasMat, x }
    })

    const UP = new THREE.Vector3(0, 1, 0)
    const P = new THREE.Vector3()
    const Q = new THREE.Vector3()
    const tmpVec = new THREE.Vector3()

    const update = (phiVal, explodeVal = S.current.explode, showFx = S.current.efeitos) => {
      layerCarter.position.y = -1.15 * explodeVal
      layerCrank.position.y = -0.45 * explodeVal
      layerPistons.position.y = 0.35 * explodeVal
      layerHead.position.y = 1.15 * explodeVal
      layerValves.position.y = 1.65 * explodeVal
      layerCams.position.y = 2.15 * explodeVal

      const crankRad = ((phiVal % 360) * Math.PI) / 180
      crank.rotation.x = crankRad
      camShafts.forEach(cs => { cs.gear.rotation.x = crankRad * 0.5 })

      const beltPhase = (phiVal % 720) / 720
      beltMarkers.forEach(({ mk, offset }) => {
        const u = (beltPhase + offset) % 1
        beltCurve.getPointAt(u, mk.position)
      })

      cyls.forEach((c, i) => {
        const pi = (((phiVal - D[i]) % 720) + 720) % 720
        const t = ((pi % 360) * Math.PI) / 180
        const qy = R * Math.cos(t)
        const qz = R * Math.sin(t)
        const yp = qy + Math.sqrt(L * L - qz * qz)

        c.pistonGroup.position.set(c.x, yp + 0.1, 0)
        c.rings.forEach(([r, dy]) => r.position.set(c.x, yp + 0.1 + dy, 0))

        P.set(c.x, yp, 0)
        Q.set(c.x, qy, qz)
        c.rodGroup.position.copy(P).add(Q).multiplyScalar(0.5)
        tmpVec.copy(P).sub(Q).normalize()
        c.rodGroup.quaternion.setFromUnitVectors(UP, tmpVec)

        const lAdm = lift(pi, 0)
        const lEsc = lift(pi, 540)
        c.valves[0].g.position.y = 2.02 - lAdm
        c.valves[1].g.position.y = 2.02 - lEsc
        c.valves[0].spring.scale.y = Math.max(0.62, 1 - lAdm * 2.2)
        c.valves[1].spring.scale.y = Math.max(0.62, 1 - lEsc * 2.2)

        c.lobes[0].rotation.x = (((pi - 90) / 2) * Math.PI) / 180
        c.lobes[1].rotation.x = (((pi - 630) / 2) * Math.PI) / 180

        const crownTop = yp + 0.32
        const chamberTop = 2.0
        const chamberH = Math.max(0.06, chamberTop - crownTop)
        c.gasMesh.scale.y = chamberH
        c.gasMesh.position.set(c.x, crownTop + chamberH / 2, 0)

        if (!showFx) {
          c.gasMat.opacity = 0
          c.sparkMat.opacity = 0
          c.sparkLight.intensity = 0
          c.sprayMat.opacity = 0
        } else {
          const sprayOn = pi >= 15 && pi <= 155 ? Math.sin(((pi - 15) / 140) * Math.PI) : 0
          c.sprayMat.opacity = sprayOn * 0.45

          const sparkDist = Math.min(Math.abs(pi - 360), Math.abs(pi - 360 + 720))
          const sparkAlpha = sparkDist < 16 ? 1 - sparkDist / 16 : 0
          c.sparkMat.opacity = sparkAlpha * 0.95
          c.sparkMesh.scale.setScalar(0.8 + sparkAlpha * 0.9)
          c.sparkLight.intensity = sparkAlpha * 4.5

          if (pi < 180) {
            c.gasMat.color.setHex(0x4aa3df)
            c.gasMat.opacity = 0.08 + (lAdm / 0.115) * 0.24
          } else if (pi < 360) {
            const prog = (pi - 180) / 180
            c.gasMat.color.setHex(0xd99a2b)
            c.gasMat.opacity = 0.1 + prog * 0.46
          } else if (pi < 540) {
            const prog = (pi - 360) / 180
            if (prog < 0.2) c.gasMat.color.setHex(0xffb74d)
            else c.gasMat.color.setHex(0xe53935)
            c.gasMat.opacity = Math.max(0.08, (1 - prog) * 0.72)
          } else {
            const prog = (pi - 540) / 180
            c.gasMat.color.setHex(0x9ea7b4)
            c.gasMat.opacity = Math.max(0.04, (1 - prog) * 0.28)
          }
        }
      })
    }

    const aplicarVisual = (s, h, rel = [], xrayOn = true, iso = false) => {
      Object.entries(parts).forEach(([id, ms]) =>
        ms.forEach(m => {
          const isStruct = STRUCT.includes(id)
          const isKeep = id === s || rel.includes(id)
          // Opacidade
          if (iso && s && !isKeep && id !== 'tampa') {
            m.material.transparent = true
            m.material.opacity = 0.1
            m.material.depthWrite = false
          } else if (isStruct && m.userData.baseTrans) {
            m.material.transparent = true
            m.material.opacity = xrayOn ? (m.geometry.type === 'BoxGeometry' ? 0.08 : 0.22) : 0.56
            m.material.depthWrite = false
          } else {
            m.material.transparent = m.userData.baseTrans
            m.material.opacity = m.userData.baseOp
            m.material.depthWrite = m.userData.baseDepth
          }

          // Emissivo
          if (id === s) {
            m.material.emissive.setHex(0xe53935)
            m.material.emissiveIntensity = 0.65
          } else if (id === h) {
            m.material.emissive.setHex(id === 'tampa' ? 0x4aa3df : 0x7c8a9e)
            m.material.emissiveIntensity = 0.55
          } else if (rel.includes(id)) {
            m.material.emissive.setHex(0x4aa3df)
            m.material.emissiveIntensity = 0.35
          } else {
            m.material.emissive.setHex(0x000000)
            m.material.emissiveIntensity = 0
          }
        })
      )
    }

    let tween = null
    const irPara = k => {
      tween = { p: new THREE.Vector3(...PRESETS[k][0]), t: new THREE.Vector3(...PRESETS[k][1]) }
    }
    const onControlStart = () => {
      tween = null
    }
    controls.addEventListener('start', onControlStart)

    api.current = { update, aplicarVisual, irPara }

    const ray = new THREE.Raycaster()
    const ptr = new THREE.Vector2()
    const alvoEm = e => {
      const r = renderer.domElement.getBoundingClientRect()
      ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ptr, camera)
      const hits = ray.intersectObjects(scene.children, true).filter(h => h.object.userData.id)
      const h = hits.find(x => !STRUCT.includes(x.object.userData.id)) || hits[0]
      return h ? h.object.userData.id : null
    }

    let down = null
    const pd = e => { down = [e.clientX, e.clientY] }
    const pu = e => {
      if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) {
        const id = alvoEm(e)
        if (id) cb.current.onSel(id)
      }
      down = null
    }
    const pm = e => {
      if (wrapRef.current && tipRef.current) {
        const wr = wrapRef.current.getBoundingClientRect()
        const tx = Math.min(wr.width - 235, Math.max(10, e.clientX - wr.left + 16))
        const ty = Math.min(wr.height - 96, Math.max(10, e.clientY - wr.top + 16))
        tipRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0)`
      }
      if (e.buttons) return
      const id = alvoEm(e)
      renderer.domElement.style.cursor = id ? 'pointer' : 'grab'
      cb.current.onHov(id)
    }
    const pl = () => cb.current.onHov(null)

    const dom = renderer.domElement
    dom.tabIndex = 0
    controls.listenToKeyEvents(dom)
    dom.addEventListener('pointerdown', pd)
    dom.addEventListener('pointerup', pu)
    dom.addEventListener('pointermove', pm)
    dom.addEventListener('pointerleave', pl)

    const ro = new ResizeObserver(() => {
      const w = el.clientWidth
      const h = el.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    })
    ro.observe(el)

    update(S.current.phi, S.current.explode, S.current.efeitos)
    aplicarVisual(null, null, [], true, false)

    let raf
    let last = performance.now()
    let f = 0
    const loop = now => {
      raf = requestAnimationFrame(loop)
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.1))
      last = now
      if (S.current.vel) {
        S.current.phi = (((S.current.phi + dt * 120 * S.current.vel) % 720) + 720) % 720
        update(S.current.phi, S.current.explode, S.current.efeitos)
        if (++f % 2 === 0) cb.current.setPhi(S.current.phi)
      }

      // Animação suave de abrir/fechar a tampa de válvulas
      const targetCoverY = (S.current.coverOpen ? 4.55 : 3.45) + 2.45 * S.current.explode
      const targetCoverZ = S.current.coverOpen ? -1.45 : 0
      const targetCoverRot = S.current.coverOpen ? -0.52 : 0
      coverGroup.position.y += (targetCoverY - coverGroup.position.y) * 0.14
      coverGroup.position.z += (targetCoverZ - coverGroup.position.z) * 0.14
      coverGroup.rotation.x += (targetCoverRot - coverGroup.rotation.x) * 0.14

      if (tween) {
        camera.position.lerp(tween.p, 0.11)
        controls.target.lerp(tween.t, 0.11)
        if (camera.position.distanceTo(tween.p) < 0.015 && controls.target.distanceTo(tween.t) < 0.015) tween = null
      }
      controls.update()
      renderer.render(scene, camera)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      controls.removeEventListener('start', onControlStart)
      dom.removeEventListener('pointerdown', pd)
      dom.removeEventListener('pointerup', pu)
      dom.removeEventListener('pointermove', pm)
      dom.removeEventListener('pointerleave', pl)
      controls.dispose()
      scene.traverse(o => {
        o.geometry?.dispose()
        if (Array.isArray(o.material)) o.material.forEach(m => m.dispose?.())
        else o.material?.dispose?.()
      })
      renderer.dispose()
      dom.remove()
      api.current = null
    }
  }, [arq])

  useEffect(() => { S.current.vel = vel }, [vel])
  useEffect(() => { S.current.coverOpen = coverOpen }, [coverOpen])
  useEffect(() => {
    S.current.efeitos = efeitos
    api.current?.update(S.current.phi, S.current.explode, efeitos)
  }, [efeitos])
  useEffect(() => {
    S.current.explode = explode
    api.current?.update(S.current.phi, explode, S.current.efeitos)
  }, [explode])
  useEffect(() => {
    api.current?.aplicarVisual(sel, hov, relIds, xray, isolar)
  }, [sel, hov, relIds, xray, isolar])

  const irPara = k => {
    setPresetAtivo(k)
    api.current?.irPara(k)
    if ((k === 'topo' || k === 'cabecote') && !coverOpen) setCoverOpen(true)
  }

  const irTour = idx => {
    if (idx === null) {
      setTourIdx(null)
      setIsolar(false)
      return
    }
    const step = TOUR[idx]
    setTourIdx(idx)
    setCoverOpen(step.cover)
    setPresetAtivo(step.cam)
    api.current?.irPara(step.cam)
    if (step.id !== 'tampa') onSel(step.id)
  }

  const setManualPhi = v => {
    const nv = ((v % 720) + 720) % 720
    setVel(0)
    S.current.vel = 0
    S.current.phi = nv
    api.current?.update(nv, S.current.explode, S.current.efeitos)
    setPhi(nv)
  }

  const faseC1 = FASES[Math.floor((phi % 720) / 180) % 4]
  const hovInfo = hov ? infoDe(hov) : null

  if (erro) {
    return (
      <div className="nota">
        Seu navegador não conseguiu iniciar os gráficos 3D (WebGL). Use o Corte do cilindro ou a Vista de cima, que funcionam em qualquer navegador.
      </div>
    )
  }

  const cfgAtual = CONFIGS[arq]

  return (
    <div>
      {/* Seletor 4 cil vs 6 cil em linha */}
      <div className="ctl3d" style={{ marginTop: 0, marginBottom: 8 }}>
        <div className="seg" role="group" aria-label="Arquitetura do motor">
          {Object.entries(CONFIGS).map(([k, v]) => (
            <button key={k} className={arq === k ? 'on' : ''} onClick={() => setArq(k)}>
              {v.label}
            </button>
          ))}
        </div>
        <span className="pill num">Ordem de ignição: {cfgAtual.ordem}</span>
      </div>

      {/* Barra principal limpa e intuitiva */}
      <div className="ctl3d" style={{ marginTop: 0, marginBottom: 10 }}>
        <button
          className={'btn' + (coverOpen ? ' alt' : '')}
          onClick={() => setCoverOpen(o => !o)}
          title="Levanta a tampa superior para mostrar comandos, molas e válvulas"
        >
          <Layers size={16} />
          {coverOpen ? 'Fechar tampa do motor' : 'Abrir tampa do motor'}
        </button>

        <div className="seg" role="group" aria-label="Ângulos de visão 3D">
          {[
            ['geral', 'Geral'],
            ['topo', 'Ver de cima'],
            ['interno', 'Pistões'],
            ['correia', 'Correia'],
            ['virabrequim', 'Virabrequim'],
          ].map(([k, t]) => (
            <button key={k} className={presetAtivo === k ? 'on' : ''} onClick={() => irPara(k)}>
              {t}
            </button>
          ))}
        </div>

        <button
          className={'btn' + (tourIdx !== null ? '' : ' alt')}
          style={{ marginLeft: 'auto' }}
          onClick={() => irTour(tourIdx === null ? 0 : null)}
        >
          <Compass size={16} />
          {tourIdx !== null ? 'Sair do tour' : 'Tour guiado'}
        </button>
      </div>

      {/* Tour guiado passo a passo */}
      {tourIdx !== null && (
        <div className="leitura" style={{ marginBottom: 12, borderLeftColor: 'var(--blue)' }}>
          <div className="cab">
            <span className="pill blue-pill num">Passo {tourIdx + 1} de {TOUR.length}</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="chip" disabled={tourIdx === 0} onClick={() => irTour(tourIdx - 1)}>
                <ChevronLeft size={14} style={{ verticalAlign: 'middle' }} /> Anterior
              </button>
              <button className="chip on" onClick={() => irTour(tourIdx + 1 < TOUR.length ? tourIdx + 1 : 0)}>
                {tourIdx + 1 < TOUR.length ? 'Próxima parte' : 'Recomeçar'} <ChevronRight size={14} style={{ verticalAlign: 'middle' }} />
              </button>
            </div>
          </div>
          <h3 style={{ margin: '8px 0 4px', color: '#fff' }}>{TOUR[tourIdx].nome}</h3>
          <p style={{ margin: 0 }}>{TOUR[tourIdx].texto}</p>
        </div>
      )}

      {/* Viewport 3D com Hover Card flutuante */}
      <div className="vista3d-wrap" ref={wrapRef}>
        <div
          className="vista3d"
          ref={caixa}
          role="img"
          aria-label="Modelo 3D interativo do motor. Passe o mouse sobre as peças para entender cada uma, ou clique na tampa para abri-la."
        />

        {/* Cartão de hover seguindo o ponteiro */}
        <div
          ref={tipRef}
          className="hover3d-card"
          style={{ opacity: hovInfo ? 1 : 0 }}
          aria-hidden={!hovInfo}
        >
          {hovInfo && (
            <>
              <strong>{hovInfo.nome}</strong>
              {hovInfo.funcao && <p>{hovInfo.funcao}</p>}
              <small>{hovInfo.dica}</small>
            </>
          )}
        </div>

        <span className="tag3d dir">
          <i style={{ background: faseC1[1] }} />
          C1: {faseC1[0]} · {Math.round(phi)}°
        </span>
        <span className="tag3d baixo">Passe o mouse nas peças · Clique na tampa para abrir · Arraste para girar</span>
      </div>

      {/* Controles rápidos de reprodução + isolar */}
      <div className="ctl3d" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <button className="chip" onClick={() => setVel(v => (v ? 0 : 0.25))}>
            {vel ? <Pause size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} /> : <Play size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />}
            {vel ? 'Pausar' : 'Rodar'}
          </button>

          <div className="seg" role="group" aria-label="Velocidade">
            {[[0.25, '0,25x'], [0.5, '0,5x'], [1, '1x']].map(([v, t]) => (
              <button key={v} className={'num' + (vel === v ? ' on' : '')} onClick={() => setVel(v)}>{t}</button>
            ))}
          </div>

          <button className={'chip' + (isolar ? ' on' : '')} onClick={() => setIsolar(i => !i)} disabled={!sel}>
            {isolar ? <Eye size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} /> : <EyeOff size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />}
            {isolar ? 'Mostrando tudo' : 'Isolar peça selecionada'}
          </button>
        </div>

        <button className="chip" onClick={() => setMaisControles(m => !m)}>
          {maisControles ? 'Ocultar ajustes finos' : 'Mais ajustes (Raio-X, Explodir, Ângulo)'}
        </button>
      </div>

      {sel && componentes.find(x => x.id === sel) && (
        <div className="touch-sel-bar">
          <b>{componentes.find(x => x.id === sel).nome}:</b> {componentes.find(x => x.id === sel).funcao}
        </div>
      )}

      {maisControles && (
        <div style={{ padding: '12px 14px', background: 'var(--surface)', borderRadius: 10, border: '1px solid var(--line)', marginTop: 8 }}>
          <div className="ctl3d" style={{ marginTop: 0 }}>
            <label className="peq"><input type="checkbox" checked={xray} onChange={e => setXray(e.target.checked)} /> Raio-X (bloco/cabeçote)</label>
            <label className="peq"><input type="checkbox" checked={efeitos} onChange={e => setEfeitos(e.target.checked)} /> Combustão e faísca</label>
            <button className="chip" onClick={() => setManualPhi(phi + 90)}>+90° passo</button>
            <button className="chip" onClick={() => { setExplode(0); setCoverOpen(false); irPara('geral') }}>
              <RotateCcw size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Resetar vista
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '0 18px', marginTop: 6 }}>
            <Slider
              rotulo="Ângulo manual do ciclo"
              valor={Math.round(phi)} min={0} max={720} passo={5} unidade="°"
              onChange={setManualPhi}
            />
            <Slider
              rotulo="Vista explodida (separar camadas)"
              valor={Math.round(explode * 100)} min={0} max={100} passo={5} unidade="%"
              onChange={v => setExplode(v / 100)}
            />
          </div>

          <div className="cyl-hud" style={{ marginBottom: 0, gridTemplateColumns: `repeat(${cfgAtual.X.length === 6 ? 3 : 4}, 1fr)` }}>
            {cfgAtual.X.map((_, idx) => {
              const pi = (((phi - cfgAtual.D[idx]) % 720) + 720) % 720
              const f = FASES[Math.floor(pi / 180) % 4]
              return (
                <div key={idx} className="cyl-card" style={{ borderTopColor: f[1] }}>
                  <div className="cyl-card-top">
                    <span>Cilindro {idx + 1}</span>
                    <small className="num" style={{ color: f[1] }}>{Math.round(pi)}°</small>
                  </div>
                  <span>{f[0]}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
