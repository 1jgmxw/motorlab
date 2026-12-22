import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { Compass, ChevronLeft, ChevronRight, Layers, Car, Wind, Eye, RotateCcw } from 'lucide-react'
import { cofre } from '../data/cofre.js'

// Câmeras do cofre completo (frente do carro voltada para +Z)
const PRESETS = {
  geral: [[0, 4.7, 6.1], [0, 0.75, 0]],
  topo: [[0.01, 7.6, 0.85], [0, 0.65, 0]],
  frente: [[2.9, 2.2, 5.1], [0, 0.75, 1.3]],
  admissao: [[4.4, 2.9, 3.2], [0.9, 0.9, 0.6]],
  eletrica: [[-4.3, 2.8, 3.4], [-0.8, 0.85, 0.2]],
}

const TOUR_COFRE = [
  { id: 'capa', cam: 'geral', capo: true, capa: false, nome: 'Capa do motor (tampa acústica)', texto: 'É a tampa plástica preta com o emblema que você vê ao abrir o capô. Ela reduz ruído e protege chicotes e bobinas.' },
  { id: 'motor', cam: 'topo', capo: true, capa: true, nome: 'Motor descoberto (topo do cabeçote)', texto: 'Ao tirar a capa, ficam visíveis a tampa de válvulas, as 4 bobinas de ignição, o trilho de combustível e os injetores.' },
  { id: 'admissao', cam: 'admissao', capo: true, capa: true, nome: 'Tomada de ar, filtro e coletor', texto: 'O ar frio entra pela grade dianteira, passa pelo filtro na caixa preta, é medido pelo sensor e segue para o turbo.' },
  { id: 'turbo', cam: 'frente', capo: true, capa: true, nome: 'Turbocompressor e intercooler', texto: 'Os gases do escape giram a turbina; o compressor comprime o ar e o intercooler (na frente) o resfria antes dos cilindros.' },
  { id: 'arrefecimento', cam: 'frente', capo: true, capa: false, nome: 'Radiador, ventoinha e mangueiras', texto: 'O líquido circula pelo bloco até o radiador na frente do carro, onde o vento e a ventoinha retiram o calor.' },
  { id: 'distribuicao', cam: 'frente', capo: true, capa: true, nome: 'Correia e polias frontais', texto: 'A correia gira sincronizada com o virabrequim e aciona a bomba d\'água e o alternador.' },
  { id: 'eletrica', cam: 'eletrica', capo: true, capa: true, nome: 'Alternador, bateria e bobinas', texto: 'O alternador recarrega a bateria e alimenta a ECU, injetores e bobinas de ignição.' },
  { id: 'reservatorios', cam: 'eletrica', capo: true, capa: false, nome: 'Reservatórios e vareta de óleo', texto: 'Na lateral esquerda ficam o tanque de expansão do radiador e o fluido; no motor ficam a vareta amarela e a tampa de óleo.' },
]

const EXTRAS = {
  capo: { nome: 'Capô do carro', faz: 'Fecha o compartimento do motor para aerodinâmica e proteção.', dica: 'Clique para abrir ou fechar o capô' },
  capa: { nome: 'Capa acústica do motor', faz: 'Cobre o topo do motor para reduzir ruído e melhorar o acabamento.', dica: 'Clique para tirar ou colocar a capa' },
}

const infoDe = id => {
  if (EXTRAS[id]) return EXTRAS[id]
  const c = cofre.find(x => x.id === id)
  return c ? { nome: c.nome, faz: c.faz, dica: 'Clique para ver funcionamento completo e falhas' } : { nome: id, faz: '', dica: '' }
}

export default function Cofre3D({ sel, hov, onSel, onHov }) {
  const wrapRef = useRef(null)
  const caixa = useRef(null)
  const tipRef = useRef(null)
  const api = useRef(null)

  const S = useRef({ capoAberto: true, capoXray: false, capaRemovida: false, rpmModo: 1, fluxos: true, xrayMotor: false })
  const cb = useRef({})

  const [capoAberto, setCapoAberto] = useState(true)
  const [capoXray, setCapoXray] = useState(false)
  const [capaRemovida, setCapaRemovida] = useState(false)
  const [estiloJdm, setEstiloJdm] = useState('padrao')
  const [rpmModo, setRpmModo] = useState(1) // 0 = desligado, 1 = marcha lenta, 3.2 = acelerando
  const [fluxos, setFluxos] = useState(true)
  const [xrayMotor, setXrayMotor] = useState(false)
  const [presetAtivo, setPresetAtivo] = useState('geral')
  const [tourIdx, setTourIdx] = useState(null)
  const [erro, setErro] = useState(false)

  cb.current = {
    onSel: id => {
      if (id === 'capo') { setCapoAberto(v => !v); return }
      if (id === 'capa') { setCapaRemovida(v => !v); return }
      onSel(id)
    },
    onHov,
  }

  useEffect(() => {
    const el = caixa.current
    if (!el) return
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    } catch {
      setErro(true)
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x0d1117)
    scene.fog = new THREE.FogExp2(0x0d1117, 0.022)

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
    camera.position.set(...PRESETS.geral[0])

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(...PRESETS.geral[1])
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.minDistance = 2.6
    controls.maxDistance = 15
    controls.maxPolarAngle = Math.PI / 2 - 0.03

    // Iluminação de oficina / estúdio
    scene.add(new THREE.HemisphereLight(0xe6efff, 0x181c24, 0.95))
    const key = new THREE.DirectionalLight(0xffffff, 1.4)
    key.position.set(4, 10, 6)
    scene.add(key)
    const fill = new THREE.DirectionalLight(0x6cc4ff, 0.5)
    fill.position.set(-6, 5, -3)
    scene.add(fill)
    const warm = new THREE.DirectionalLight(0xffb74d, 0.35)
    warm.position.set(2, 3, -5)
    scene.add(warm)

    const grid = new THREE.GridHelper(18, 18, 0x262d38, 0x171b22)
    grid.position.y = -0.35
    scene.add(grid)

    const parts = {}
    const add = (id, mesh) => {
      mesh.userData.id = id
      mesh.userData.baseOp = mesh.material.opacity
      mesh.userData.baseTrans = mesh.material.transparent
      ;(parts[id] = parts[id] || []).push(mesh)
      return mesh
    }
    const mat = (color, o = {}) =>
      new THREE.MeshStandardMaterial({ color, metalness: 0.45, roughness: 0.42, ...o })

    const box = (id, w, h, d, color, o = {}) =>
      add(id, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, o)))
    const cil = (id, r, h, color, seg = 20, o = {}) =>
      add(id, new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat(color, o)))
    const tuboCurva = (id, pts, r, color, o = {}) => {
      const curve = new THREE.CatmullRomCurve3(pts)
      const mesh = add(id, new THREE.Mesh(new THREE.TubeGeometry(curve, 36, r, 10, false), mat(color, o)))
      return { mesh, curve }
    }

    // ==================== 1. ESTRUTURA DO COFRE E CARROCERIA (como na foto) ====================
    const chassis = new THREE.Group()
    scene.add(chassis)

    // Assoalho/cofre escuro
    const bayFloor = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.14, 4.4),
      mat(0x14181f, { roughness: 0.85, metalness: 0.2 })
    )
    bayFloor.position.set(0, -0.25, 0)
    chassis.add(bayFloor)

    // Para-lamas laterais + torres de amortecedor vermelhas (visual esportivo da foto)
    const bodyMats = []
    const paintMat = () => { const m = mat(0xc62828, { metalness: 0.52, roughness: 0.26 }); bodyMats.push(m); return m }
    ;[-2.7, 2.7].forEach(x => {
      const fender = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.3, 4.2), paintMat())
      fender.position.set(x, 0.45, 0)
      chassis.add(fender)

      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.72, 24), paintMat())
      tower.position.set(x * 0.83, 0.55, -0.6)
      chassis.add(tower)

      const topMount = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 16), mat(0x1b2028))
      topMount.position.set(x * 0.83, 0.92, -0.6)
      chassis.add(topMount)
    })

    // Parede corta-fogo atrás (-Z) + barras estruturais (strut brace)
    const firewall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.35, 0.24), mat(0x181c24, { roughness: 0.7 }))
    firewall.position.set(0, 0.45, -2.05)
    chassis.add(firewall)

    const cowl = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.22, 0.55), mat(0x20252f, { roughness: 0.65 }))
    cowl.position.set(0, 1.15, -1.85)
    chassis.add(cowl)

    // Barra anti-torção em V ligada às torres
    ;[[-2.24, 0.94, -0.6, 0, 1.16, -1.7], [2.24, 0.94, -0.6, 0, 1.16, -1.7]].forEach(([x1, y1, z1, x2, y2, z2]) => {
      const curve = new THREE.LineCurve3(new THREE.Vector3(x1, y1, z1), new THREE.Vector3(x2, y2, z2))
      const brace = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.055, 8, false), mat(0x2b313c, { metalness: 0.7 }))
      chassis.add(brace)
    })

    // Travessa frontal + para-choque + faróis estilizados
    const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 0.36), mat(0x222731, { metalness: 0.6 }))
    frontBeam.position.set(0, 1.02, 2.02)
    chassis.add(frontBeam)
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.55, 0.32), paintMat())
    frontBumper.position.set(0, 0.22, 2.22)
    chassis.add(frontBumper)
    ;[-2.25, 2.25].forEach(x => {
      const hl = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 0.28, 0.25),
        mat(0xdce8ff, { emissive: 0x3b587a, emissiveIntensity: 0.45, roughness: 0.15 })
      )
      hl.position.set(x, 0.72, 2.15)
      chassis.add(hl)
    })

    // ==================== 2. CAPÔ ARTICULADO COM AMORTECEDORES ====================
    const hoodPivot = new THREE.Group()
    hoodPivot.position.set(0, 1.24, -1.92)
    scene.add(hoodPivot)

    const hoodPanel = add('capo', new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 0.08, 4.15),
      mat(0xc62828, { metalness: 0.55, roughness: 0.22 })
    ))
    bodyMats.push(hoodPanel.material)
    hoodPanel.position.set(0, 0.04, 2.08)
    hoodPivot.add(hoodPanel)

    const hoodLiner = add('capo', new THREE.Mesh(
      new THREE.BoxGeometry(4.9, 0.04, 3.6),
      mat(0x181b21, { roughness: 0.9, metalness: 0.1 })
    ))
    hoodLiner.position.set(0, -0.01, 2.05)
    hoodPivot.add(hoodLiner)

    // ==================== 3. MOTOR CENTRAL (4 CILINDROS + TAMPA + BOBINAS + PISTÕES X-RAY) ====================
    const blockOuter = box('motor', 1.28, 0.88, 1.95, 0x626b78, { metalness: 0.65, roughness: 0.35 })
    blockOuter.position.set(0, 0.42, -0.1)
    scene.add(blockOuter)

    const sump = box('motor', 1.18, 0.32, 1.85, 0x262b34, { roughness: 0.55 })
    sump.position.set(0, -0.12, -0.1)
    scene.add(sump)

    const headMesh = box('motor', 1.22, 0.42, 1.88, 0x9aa3b0, { metalness: 0.7, roughness: 0.28 })
    headMesh.position.set(0, 1.07, -0.1)
    scene.add(headMesh)

    const valveCover = box('motor', 1.06, 0.22, 1.76, 0x2a303b, { metalness: 0.45, roughness: 0.4 })
    valveCover.position.set(0, 1.38, -0.1)
    scene.add(valveCover)

    // 4 Bobinas individuais + Trilho de combustível + Injetores (visíveis ao tirar a capa!)
    const Z_CYLS = [-0.72, -0.3, 0.12, 0.54]
    const fuelRail = cil('eletrica', 0.045, 1.62, 0xcfd5de, 14, { metalness: 0.8, roughness: 0.2 })
    fuelRail.rotation.x = Math.PI / 2
    fuelRail.position.set(0.38, 1.48, -0.1)
    scene.add(fuelRail)

    Z_CYLS.forEach(z => {
      const coil = box('eletrica', 0.22, 0.14, 0.2, 0xe53935, { roughness: 0.38 })
      coil.position.set(0, 1.54, z)
      scene.add(coil)

      const inj = cil('motor', 0.032, 0.2, 0x252a33, 12)
      inj.position.set(0.32, 1.38, z)
      inj.rotation.z = 0.45
      scene.add(inj)
    })

    // Pistões internos visíveis no modo Raio-X do motor
    const internalPistons = Z_CYLS.map(z => {
      const p = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19, 0.19, 0.24, 20),
        mat(0xe7eaee, { metalness: 0.85, roughness: 0.2 })
      )
      p.position.set(0, 0.55, z)
      p.visible = false
      p.raycast = () => {}
      scene.add(p)
      return p
    })

    // ==================== 4. CAPA ACÚSTICA DO MOTOR ("TAMPA DO MOTOR") ====================
    const coverGroup = new THREE.Group()
    coverGroup.position.set(0, 1.64, -0.08)
    scene.add(coverGroup)

    const acCover = add('capa', new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.16, 1.98),
      mat(0x1f242c, { roughness: 0.52, metalness: 0.28 })
    ))
    coverGroup.add(acCover)
    const acHump = add('capa', new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.1, 1.72),
      mat(0x2d333f, { roughness: 0.42, metalness: 0.35 })
    ))
    acHump.position.set(-0.08, 0.11, 0)
    coverGroup.add(acHump)
    const acStripe = add('capa', new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.03, 1.56),
      mat(0xe53935, { roughness: 0.3 })
    ))
    acStripe.position.set(0.22, 0.17, 0)
    coverGroup.add(acStripe)
    const acBadge = add('capa', new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.035, 24),
      mat(0x4aa3df, { metalness: 0.5, roughness: 0.25 })
    ))
    acBadge.position.set(-0.08, 0.17, 0.45)
    coverGroup.add(acBadge)

    // ==================== 5. ADMISSÃO (lado direito +X, como na foto) ====================
    // Snorkel frontal + Caixa do filtro + Duto + Coletor
    const snorkel = box('admissao', 0.85, 0.18, 0.38, 0x222730, { roughness: 0.65 })
    snorkel.position.set(0.95, 0.82, 1.72)
    scene.add(snorkel)

    const airbox = box('admissao', 0.92, 0.68, 1.15, 0x1e222b, { roughness: 0.68 })
    airbox.position.set(1.75, 0.58, 0.85)
    scene.add(airbox)
    // Aletas na tampa do filtro de ar
    ;[-0.35, -0.15, 0.05, 0.25].forEach(dz => {
      const rib = box('admissao', 0.84, 0.04, 0.06, 0x333a47)
      rib.position.set(1.75, 0.93, 0.85 + dz)
      scene.add(rib)
    })

    // Duto da caixa de filtro -> entrada do compressor do turbo
    tuboCurva('admissao', [
      new THREE.Vector3(1.45, 0.72, 0.3),
      new THREE.Vector3(1.15, 0.85, -0.15),
      new THREE.Vector3(0.95, 0.72, -0.45),
    ], 0.11, 0x2b313c, { roughness: 0.55 })

    // Coletor de admissão (plenum + 4 dutos sobre o cabeçote no lado +X)
    const plenum = cil('admissao', 0.18, 1.55, 0x2a303a, 18, { roughness: 0.45 })
    plenum.rotation.x = Math.PI / 2
    plenum.position.set(0.92, 1.16, -0.1)
    scene.add(plenum)
    Z_CYLS.forEach(z => {
      tuboCurva('admissao', [
        new THREE.Vector3(0.92, 1.16, z),
        new THREE.Vector3(0.68, 1.24, z),
        new THREE.Vector3(0.55, 1.12, z),
      ], 0.068, 0x353c48)
    })

    // ==================== 6. TURBOCOMPRESSOR + INTERCOOLER ====================
    // Caracol frio (compressor) + caracol quente (turbina) na lateral +X/-Z
    const turboComp = cil('turbo', 0.24, 0.2, 0xbec5d0, 24, { metalness: 0.8, roughness: 0.25 })
    turboComp.rotation.x = Math.PI / 2
    turboComp.position.set(0.95, 0.62, -0.58)
    scene.add(turboComp)

    const turboTurb = cil('turbo', 0.24, 0.2, 0x8f4e38, 24, { metalness: 0.65, roughness: 0.45 })
    turboTurb.rotation.x = Math.PI / 2
    turboTurb.position.set(0.95, 0.62, -0.86)
    scene.add(turboTurb)

    // Rotor visível girando na entrada do turbo
    const turboRotor = new THREE.Group()
    turboRotor.position.set(0.95, 0.62, -0.47)
    scene.add(turboRotor)
    ;[0, 60, 120].forEach(a => {
      const blade = add('turbo', new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.025, 0.03),
        mat(0x6cc4ff, { metalness: 0.85, roughness: 0.2 })
      ))
      blade.rotation.z = (a * Math.PI) / 180
      turboRotor.add(blade)
    })

    // Intercooler dianteiro (embaixo do radiador)
    const intercooler = box('turbo', 2.4, 0.42, 0.22, 0xa8b2c0, { metalness: 0.8, roughness: 0.28 })
    intercooler.position.set(0, 0.14, 1.86)
    scene.add(intercooler)

    // Tubo pressurizado: Turbo -> Intercooler -> Admissão
    tuboCurva('turbo', [
      new THREE.Vector3(0.95, 0.42, -0.58),
      new THREE.Vector3(1.18, 0.18, 0.4),
      new THREE.Vector3(1.15, 0.14, 1.82),
    ], 0.075, 0x3b4454, { metalness: 0.6 })
    tuboCurva('turbo', [
      new THREE.Vector3(-1.15, 0.14, 1.82),
      new THREE.Vector3(-1.05, 0.55, 1.35),
      new THREE.Vector3(0.92, 1.12, 0.72),
    ], 0.075, 0x2b323e, { metalness: 0.5 })

    // ==================== 7. ESCAPAMENTO + CATALISADOR ====================
    const exhLogs = Z_CYLS.map(z =>
      tuboCurva('escape', [
        new THREE.Vector3(0.55, 0.98, z),
        new THREE.Vector3(0.86, 0.86, z),
        new THREE.Vector3(0.95, 0.68, -0.86),
      ], 0.062, 0x7d4c3c, { metalness: 0.6, roughness: 0.45 }).mesh
    )
    const catalyst = cil('escape', 0.19, 0.56, 0x7d8490, 20, { metalness: 0.75, roughness: 0.35 })
    catalyst.rotation.x = Math.PI / 4
    catalyst.position.set(0.95, 0.34, -1.25)
    scene.add(catalyst)
    tuboCurva('escape', [
      new THREE.Vector3(0.95, 0.12, -1.5),
      new THREE.Vector3(0.5, -0.05, -2.05),
    ], 0.075, 0x626a77)

    // ==================== 8. ARREFECIMENTO (Radiador + Ventoinha + Mangueiras) ====================
    const radiator = box('arrefecimento', 2.55, 0.78, 0.18, 0x454e5c, { metalness: 0.65, roughness: 0.38 })
    radiator.position.set(0, 0.78, 1.72)
    scene.add(radiator)

    const fanShroud = cil('arrefecimento', 0.4, 0.08, 0x1a1e26, 28)
    fanShroud.rotation.x = Math.PI / 2
    fanShroud.position.set(0, 0.78, 1.56)
    scene.add(fanShroud)

    const fanHub = new THREE.Group()
    fanHub.position.set(0, 0.78, 1.54)
    scene.add(fanHub)
    ;[0, 60, 120, 180, 240, 300].forEach(a => {
      const blade = add('arrefecimento', new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.34, 0.02),
        mat(0x6c7584)
      ))
      blade.position.set(Math.sin((a * Math.PI) / 180) * 0.19, Math.cos((a * Math.PI) / 180) * 0.19, 0)
      blade.rotation.z = -((a * Math.PI) / 180)
      blade.rotation.y = 0.35
      fanHub.add(blade)
    })

    // Mangueiras superior e inferior ligando radiador ao motor
    tuboCurva('arrefecimento', [
      new THREE.Vector3(-0.98, 0.98, 1.65),
      new THREE.Vector3(-0.85, 0.95, 1.15),
      new THREE.Vector3(-0.42, 0.98, 0.8),
    ], 0.075, 0x1e222a, { roughness: 0.7 })
    tuboCurva('arrefecimento', [
      new THREE.Vector3(0.95, 0.52, 1.65),
      new THREE.Vector3(0.75, 0.45, 1.15),
      new THREE.Vector3(0.45, 0.48, 0.75),
    ], 0.075, 0x1e222a, { roughness: 0.7 })

    // ==================== 9. CORREIAS, POLIAS E ALTERNADOR (frente do motor +Z) ====================
    const pulleys = []
    const makePulley = (id, x, y, z, r, cor = 0x9aa3b2) => {
      const g = new THREE.Group()
      g.position.set(x, y, z)
      const disc = add(id, new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.1, 24), mat(cor, { metalness: 0.75, roughness: 0.25 })))
      disc.rotation.x = Math.PI / 2
      const spoke = add(id, new THREE.Mesh(new THREE.BoxGeometry(r * 1.7, 0.04, 0.12), mat(0xe53935)))
      g.add(disc, spoke)
      scene.add(g)
      pulleys.push({ g, ratio: 0.22 / r })
      return g
    }

    makePulley('distribuicao', 0, 0.25, 0.96, 0.22, 0xd99a2b) // Polia do virabrequim
    makePulley('distribuicao', -0.24, 1.12, 0.94, 0.19) // Comando 1
    makePulley('distribuicao', 0.24, 1.12, 0.94, 0.19) // Comando 2
    makePulley('arrefecimento', 0, 0.68, 0.96, 0.14, 0x4aa3df) // Bomba d'água
    makePulley('eletrica', -0.82, 0.62, 0.95, 0.13, 0xf5c366) // Polia do alternador

    // Correia conectando todas as polias
    const beltPts = [
      new THREE.Vector3(-0.24, 1.3, 0.94),
      new THREE.Vector3(0.24, 1.3, 0.94),
      new THREE.Vector3(0.22, 0.25, 0.96),
      new THREE.Vector3(-0.04, 0.04, 0.96),
      new THREE.Vector3(-0.88, 0.52, 0.95),
      new THREE.Vector3(-0.82, 0.75, 0.95),
    ]
    const beltCurve = new THREE.CatmullRomCurve3(beltPts, true)
    const beltMesh = add('distribuicao', new THREE.Mesh(
      new THREE.TubeGeometry(beltCurve, 72, 0.028, 8, true),
      mat(0x20242c, { roughness: 0.85 })
    ))
    scene.add(beltMesh)

    const beltMarkers = Array.from({ length: 10 }, (_, idx) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.07), mat(0xd99a2b))
      m.raycast = () => {}
      scene.add(m)
      return { m, offset: idx / 10 }
    })

    // ==================== 10. ELÉTRICA (Alternador + Bateria + Cabos) ====================
    const alternator = cil('eletrica', 0.24, 0.42, 0x8f97a4, 20, { metalness: 0.72, roughness: 0.3 })
    alternator.rotation.x = Math.PI / 2
    alternator.position.set(-0.82, 0.62, 0.66)
    scene.add(alternator)

    const battery = box('eletrica', 0.78, 0.54, 0.62, 0x1b2028, { roughness: 0.6 })
    battery.position.set(-1.75, 0.26, -1.42)
    scene.add(battery)
    const batPos = box('eletrica', 0.14, 0.08, 0.14, 0xe53935)
    batPos.position.set(-1.5, 0.56, -1.25)
    scene.add(batPos)
    const batNeg = box('eletrica', 0.14, 0.08, 0.14, 0x9aa3b2)
    batNeg.position.set(-1.98, 0.56, -1.25)
    scene.add(batNeg)

    tuboCurva('eletrica', [
      new THREE.Vector3(-1.5, 0.56, -1.25),
      new THREE.Vector3(-1.35, 0.65, -0.35),
      new THREE.Vector3(-0.82, 0.72, 0.55),
    ], 0.025, 0xe53935)

    // ==================== 11. RESERVATÓRIOS E VARETA DE ÓLEO (lado esquerdo -X, como na foto) ====================
    const expTank = add('reservatorios', new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 20, 16),
      mat(0x28323e, { transparent: true, opacity: 0.62, roughness: 0.25 })
    ))
    expTank.scale.set(1.1, 0.85, 1.35)
    expTank.position.set(-1.68, 0.68, 0.45)
    scene.add(expTank)

    const expFluid = new THREE.Mesh(
      new THREE.SphereGeometry(0.29, 16, 12),
      mat(0x3f7fb0, { transparent: true, opacity: 0.75 })
    )
    expFluid.scale.set(1.05, 0.6, 1.25)
    expFluid.position.set(-1.68, 0.58, 0.45)
    expFluid.raycast = () => {}
    scene.add(expFluid)

    const expCap = cil('reservatorios', 0.11, 0.08, 0x1b2028, 16)
    expCap.position.set(-1.68, 0.99, 0.45)
    scene.add(expCap)

    // Segundo reservatório (fluido direção/freio com tampa verde)
    const fluidTank = cil('reservatorios', 0.2, 0.42, 0x20252e, 18)
    fluidTank.position.set(-1.82, 0.5, 1.28)
    scene.add(fluidTank)
    const fluidCap = cil('reservatorios', 0.1, 0.07, 0x4caf50, 16)
    fluidCap.position.set(-1.82, 0.74, 1.28)
    scene.add(fluidCap)

    // Vareta amarela de óleo + Tampa de óleo no motor
    const oilFillerCap = cil('reservatorios', 0.12, 0.08, 0xd99a2b, 18)
    oilFillerCap.position.set(-0.32, 1.52, 0.58)
    scene.add(oilFillerCap)

    const dipRing = add('reservatorios', new THREE.Mesh(
      new THREE.TorusGeometry(0.07, 0.022, 10, 20),
      mat(0xf5c366, { roughness: 0.35 })
    ))
    dipRing.position.set(-0.62, 1.18, 0.32)
    scene.add(dipRing)

    // ==================== 12. FLUXOS 3D ANIMADOS (AR, ÁGUA, ESCAPE, ELÉTRICA) ====================
    const flowGroup = new THREE.Group()
    scene.add(flowGroup)

    const criarFluxo3D = (pts, cor, count, speed) => {
      const curve = new THREE.CatmullRomCurve3(pts)
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 48, 0.022, 6, false),
        new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.32 })
      )
      tube.raycast = () => {}
      flowGroup.add(tube)
      const dots = Array.from({ length: count }, (_, i) => {
        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(0.052, 10, 10),
          new THREE.MeshBasicMaterial({ color: cor })
        )
        dot.raycast = () => {}
        flowGroup.add(dot)
        return { dot, offset: i / count }
      })
      return { curve, dots, speed }
    }

    const flows = [
      // Ar frio: grade -> filtro -> turbo -> intercooler -> admissão
      criarFluxo3D([
        new THREE.Vector3(0.65, 0.85, 2.05),
        new THREE.Vector3(1.75, 0.85, 1.15),
        new THREE.Vector3(1.45, 0.85, 0.3),
        new THREE.Vector3(0.95, 0.62, -0.45),
        new THREE.Vector3(1.15, 0.16, 1.82),
        new THREE.Vector3(-1.15, 0.16, 1.82),
        new THREE.Vector3(0.92, 1.24, 0.3),
        new THREE.Vector3(0.55, 1.24, -0.2),
      ], 0x6cc4ff, 10, 0.28),
      // Água arrefecimento: radiador <-> motor <-> reservatório
      criarFluxo3D([
        new THREE.Vector3(-0.42, 1.0, 0.8),
        new THREE.Vector3(-0.98, 0.98, 1.68),
        new THREE.Vector3(0.95, 0.52, 1.68),
        new THREE.Vector3(0.45, 0.5, 0.75),
        new THREE.Vector3(-0.2, 0.8, 0.2),
      ], 0x3f7fb0, 7, 0.22),
      // Escape quente: cabeçote -> turbina -> catalisador -> saída
      criarFluxo3D([
        new THREE.Vector3(0.55, 0.98, 0.12),
        new THREE.Vector3(0.95, 0.68, -0.86),
        new THREE.Vector3(0.95, 0.34, -1.25),
        new THREE.Vector3(0.5, -0.05, -2.05),
      ], 0xff5722, 6, 0.36),
      // Elétrica: alternador -> bateria -> bobinas
      criarFluxo3D([
        new THREE.Vector3(-0.82, 0.72, 0.55),
        new THREE.Vector3(-1.5, 0.58, -1.25),
        new THREE.Vector3(-0.4, 1.56, -0.5),
        new THREE.Vector3(0, 1.58, 0.54),
      ], 0xf5c366, 5, 0.3),
    ]

    // ==================== 13. DESTAQUE, RAYCASTING & ANIMAÇÃO ====================
    const aplicarVisual = (s, h, xrayOn, hoodXray = S.current.capoXray) => {
      Object.entries(parts).forEach(([id, ms]) =>
        ms.forEach(m => {
          if (id === 'capo' && hoodXray) {
            m.material.transparent = true
            m.material.opacity = 0.18
            m.material.depthWrite = false
          } else if (id === 'motor' && xrayOn) {
            m.material.transparent = true
            m.material.opacity = 0.24
            m.material.depthWrite = true
          } else {
            m.material.transparent = m.userData.baseTrans
            m.material.opacity = m.userData.baseOp
            m.material.depthWrite = true
          }
          if (id === s) {
            m.material.emissive.setHex(0xe53935)
            m.material.emissiveIntensity = 0.55
          } else if (id === h) {
            m.material.emissive.setHex(0x4aa3df)
            m.material.emissiveIntensity = 0.5
          } else {
            m.material.emissive.setHex(0x000000)
            m.material.emissiveIntensity = 0
          }
        })
      )
      internalPistons.forEach(p => { p.visible = xrayOn })
    }

    let tween = null
    const irPara = k => {
      tween = { p: new THREE.Vector3(...PRESETS[k][0]), t: new THREE.Vector3(...PRESETS[k][1]) }
    }
    const onControlStart = () => { tween = null }
    controls.addEventListener('start', onControlStart)

    const aplicarEstilo = est => {
      const cfg =
        est === 'evo'
          ? { body: 0xd5dbe3, cover: 0xc62828, stripe: 0x11151c, badge: 0xe53935 }
          : est === 'r34'
          ? { body: 0x1956b8, cover: 0xb0b8c4, stripe: 0x4aa3df, badge: 0x4aa3df }
          : { body: 0xc62828, cover: 0x2a303b, stripe: 0xe53935, badge: 0x4aa3df }
      bodyMats.forEach(m => m.color.setHex(cfg.body))
      valveCover.material.color.setHex(cfg.cover)
      acStripe.material.color.setHex(cfg.stripe)
      acBadge.material.color.setHex(cfg.badge)
    }

    api.current = { aplicarVisual, irPara, aplicarEstilo }

    const ray = new THREE.Raycaster()
    const ptr = new THREE.Vector2()
    const alvoEm = e => {
      const r = renderer.domElement.getBoundingClientRect()
      ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ptr, camera)
      const hits = ray.intersectObjects(scene.children, true).filter(h => h.object.userData.id && h.object.visible && !(S.current.capoXray && h.object.userData.id === 'capo'))
      return hits[0] ? hits[0].object.userData.id : null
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
        const tx = Math.min(wr.width - 240, Math.max(10, e.clientX - wr.left + 16))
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

    aplicarVisual(sel, hov, false)

    let raf
    let last = performance.now()
    let phase = 0
    const CRANK_DELTAS = [0, Math.PI, Math.PI, 0]

    const loop = now => {
      raf = requestAnimationFrame(loop)
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.1))
      last = now

      const spd = S.current.rpmModo
      if (spd > 0) {
        phase += dt * spd
        fanHub.rotation.z -= dt * 4.5 * spd
        turboRotor.rotation.z -= dt * 11 * spd
        pulleys.forEach(p => { p.g.rotation.z -= dt * 5 * spd * p.ratio })
        beltMarkers.forEach(({ m, offset }) => {
          const u = (((phase * 0.4 + offset) % 1) + 1) % 1
          beltCurve.getPointAt(u, m.position)
        })
        if (S.current.xrayMotor) {
          internalPistons.forEach((p, idx) => {
            p.position.y = 0.56 + Math.sin(phase * 10 + CRANK_DELTAS[idx]) * 0.16
          })
        }
      }

      // Fluxos 3D visíveis e animados
      flowGroup.visible = S.current.fluxos
      if (S.current.fluxos) {
        const flowMult = spd > 0 ? spd : 0.35
        flows.forEach(fl => {
          fl.dots.forEach(d => {
            d.offset = (((d.offset + dt * fl.speed * flowMult) % 1) + 1) % 1
            fl.curve.getPointAt(d.offset, d.dot.position)
          })
        })
      }

      // Abertura suave do capô
      const targetHoodRot = S.current.capoAberto ? -1.12 : 0
      hoodPivot.rotation.x += (targetHoodRot - hoodPivot.rotation.x) * 0.12

      // Remoção suave da capa do motor (levanta e afasta/desaparece)
      const targetCoverY = S.current.capaRemovida ? 3.25 : 1.64
      const targetCoverZ = S.current.capaRemovida ? -1.25 : -0.08
      const targetCoverScale = S.current.capaRemovida ? 0.01 : 1
      coverGroup.position.y += (targetCoverY - coverGroup.position.y) * 0.14
      coverGroup.position.z += (targetCoverZ - coverGroup.position.z) * 0.14
      const sc = coverGroup.scale.x + (targetCoverScale - coverGroup.scale.x) * 0.16
      coverGroup.scale.setScalar(sc)
      coverGroup.visible = sc > 0.04

      if (tween) {
        camera.position.lerp(tween.p, 0.11)
        controls.target.lerp(tween.t, 0.11)
        if (camera.position.distanceTo(tween.p) < 0.02 && controls.target.distanceTo(tween.t) < 0.02) tween = null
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
  }, [])

  useEffect(() => { S.current.capoAberto = capoAberto }, [capoAberto])
  useEffect(() => {
    S.current.capoXray = capoXray
    api.current?.aplicarVisual(sel, hov, xrayMotor, capoXray)
  }, [capoXray])
  useEffect(() => { S.current.capaRemovida = capaRemovida }, [capaRemovida])
  useEffect(() => { S.current.rpmModo = rpmModo }, [rpmModo])
  useEffect(() => { S.current.fluxos = fluxos }, [fluxos])
  useEffect(() => {
    S.current.xrayMotor = xrayMotor
    api.current?.aplicarVisual(sel, hov, xrayMotor, capoXray)
  }, [xrayMotor])
  useEffect(() => { api.current?.aplicarVisual(sel, hov, xrayMotor, capoXray) }, [sel, hov])
  useEffect(() => {
    api.current?.aplicarEstilo(estiloJdm)
    if (estiloJdm !== 'padrao') setCapaRemovida(true)
  }, [estiloJdm])

  const irPara = k => {
    setPresetAtivo(k)
    api.current?.irPara(k)
    if (!capoAberto) setCapoAberto(true)
  }

  const irTour = idx => {
    if (idx === null) { setTourIdx(null); return }
    const st = TOUR_COFRE[idx]
    setTourIdx(idx)
    setCapoAberto(st.capo)
    setCapaRemovida(st.capa)
    setPresetAtivo(st.cam)
    api.current?.irPara(st.cam)
    if (st.id !== 'capa') onSel(st.id)
  }

  const hovInfo = hov ? infoDe(hov) : null

  if (erro) {
    return (
      <div className="nota">
        Seu navegador não conseguiu iniciar os gráficos 3D (WebGL). Use a Vista de cima em 2D, que funciona em qualquer navegador.
      </div>
    )
  }

  return (
    <div>
      {/* Barra principal intuitiva */}
      <div className="ctl3d" style={{ marginTop: 0, marginBottom: 10 }}>
        <button className={'btn' + (capoAberto ? ' alt' : '')} onClick={() => setCapoAberto(v => !v)}>
          <Car size={16} />
          {capoAberto ? 'Fechar capô' : 'Abrir capô'}
        </button>

        <button className={'btn' + (capaRemovida ? '' : ' alt')} onClick={() => setCapaRemovida(v => !v)}>
          <Layers size={16} />
          {capaRemovida ? 'Recolocar capa do motor' : 'Tirar capa do motor'}
        </button>

        <div className="seg" role="group" aria-label="Ângulos do cofre">
          {[
            ['geral', 'Geral'],
            ['topo', 'Ver de cima'],
            ['frente', 'Radiador e Turbo'],
            ['admissao', 'Admissão'],
            ['eletrica', 'Elétrica e Correia'],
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

      {/* Tour guiado pelo cofre */}
      {tourIdx !== null && (
        <div className="leitura" style={{ marginBottom: 12, borderLeftColor: 'var(--blue)' }}>
          <div className="cab">
            <span className="pill blue-pill num">Passo {tourIdx + 1} de {TOUR_COFRE.length}</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="chip" disabled={tourIdx === 0} onClick={() => irTour(tourIdx - 1)}>
                <ChevronLeft size={14} style={{ verticalAlign: 'middle' }} /> Anterior
              </button>
              <button className="chip on" onClick={() => irTour(tourIdx + 1 < TOUR_COFRE.length ? tourIdx + 1 : 0)}>
                {tourIdx + 1 < TOUR_COFRE.length ? 'Próximo sistema' : 'Recomeçar'} <ChevronRight size={14} style={{ verticalAlign: 'middle' }} />
              </button>
            </div>
          </div>
          <h3 style={{ margin: '8px 0 4px', color: '#fff' }}>{TOUR_COFRE[tourIdx].nome}</h3>
          <p style={{ margin: 0 }}>{TOUR_COFRE[tourIdx].texto}</p>
        </div>
      )}

      {/* Cena 3D */}
      <div className="vista3d-wrap" ref={wrapRef}>
        <div
          className="vista3d"
          ref={caixa}
          role="img"
          aria-label="Modelo 3D completo do cofre do motor. Passe o mouse sobre os sistemas, clique na capa para removê-la e observe tudo funcionando."
        />

        <div ref={tipRef} className="hover3d-card" style={{ opacity: hovInfo ? 1 : 0 }} aria-hidden={!hovInfo}>
          {hovInfo && (
            <>
              <strong>{hovInfo.nome}</strong>
              <p>{hovInfo.faz}</p>
              <small>{hovInfo.dica}</small>
            </>
          )}
        </div>

        <span className="tag3d dir">
          <i style={{ background: rpmModo === 0 ? '#92969E' : rpmModo > 2 ? '#E53935' : '#4caf50' }} />
          {rpmModo === 0 ? 'Motor desligado' : rpmModo > 2 ? 'Acelerando (~3.500 RPM)' : 'Marcha lenta (~850 RPM)'}
        </span>
        <span className="tag3d baixo">Passe o mouse nas peças · Clique na capa do motor para tirar · Arraste para girar</span>
      </div>

      {/* Controles de funcionamento */}
      <div className="ctl3d" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span className="sub peq">Funcionamento:</span>
          <div className="seg" role="group" aria-label="Estado do motor">
            {[[0, 'Desligado'], [1, 'Marcha lenta'], [3.2, 'Acelerando']].map(([v, t]) => (
              <button key={v} className={rpmModo === v ? 'on' : ''} onClick={() => setRpmModo(v)}>{t}</button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <div className="seg" role="group" aria-label="Estilo do cofre">
            {[['padrao', 'Padrão'], ['evo', 'Evo / Eclipse'], ['r34', 'Skyline R34']].map(([k, t]) => (
              <button key={k} className={estiloJdm === k ? 'on' : ''} onClick={() => setEstiloJdm(k)}>{t}</button>
            ))}
          </div>
          <button className={'chip' + (capoXray ? ' on' : '')} onClick={() => setCapoXray(x => !x)}>
            Capô Raio-X
          </button>
          <button className={'chip' + (fluxos ? ' on' : '')} onClick={() => setFluxos(f => !f)}>
            <Wind size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            Fluxos
          </button>
          <button className={'chip' + (xrayMotor ? ' on' : '')} onClick={() => setXrayMotor(x => !x)}>
            <Eye size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            Ver pistões dentro
          </button>
          <button className="chip" onClick={() => { setCapoAberto(true); setCapoXray(false); setCapaRemovida(false); irPara('geral') }}>
            <RotateCcw size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Resetar
          </button>
        </div>
      </div>

      {sel && cofre.find(x => x.id === sel) && (
        <div className="touch-sel-bar">
          <b>{cofre.find(x => x.id === sel).nome}:</b> {cofre.find(x => x.id === sel).faz}
        </div>
      )}

      {fluxos && (
        <div className="leg" style={{ marginTop: 6 }}>
          <span><i style={{ background: '#6cc4ff' }} />Ar frio e turbo</span>
          <span><i style={{ background: '#3f7fb0' }} />Líquido de arrefecimento</span>
          <span><i style={{ background: '#ff5722' }} />Gases quentes de escape</span>
          <span><i style={{ background: '#f5c366' }} />Energia elétrica / Ignição</span>
        </div>
      )}
    </div>
  )
}
