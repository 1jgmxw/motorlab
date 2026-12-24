import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { Compass, ChevronLeft, ChevronRight, Layers, Car, Wind, Eye, RotateCcw } from 'lucide-react'
import { cofre } from '../data/cofre.js'

const PRESETS = {
  geral: [[3.9, 3.3, 6.8], [0, 0.72, -0.35]],
  topo: [[0.01, 7.6, 0.85], [0, 0.65, 0]],
  frente: [[2.6, 1.9, 5.4], [0, 0.68, 1.35]],
  admissao: [[4.4, 2.9, 3.2], [0.9, 0.9, 0.6]],
  eletrica: [[-4.3, 2.8, 3.4], [-0.8, 0.85, 0.2]],
}

const ESTILOS = [
  ['padrao', 'Padrão (4 cil.)', 0xc62828, 'Cupê 4 cilindros longitudinal com capa acústica removível.'],
  ['evo', 'Evo / Eclipse (4G63T)', 0xe4e9f0, '4 cilindros transversal, tampa vermelha DOHC, turbo frontal e intercooler grande.'],
  ['r34', 'Skyline R34 (RB26)', 0x1658c7, 'Bayside Blue · 6 cilindros em linha, 6 dutos de admissão e biturbo paralelo.'],
  ['rx7', 'Mazda RX-7 (VeilSide 13B)', 0xea5b0c, 'Laranja & Preto VeilSide · Bi-rotor Wankel recuado 50:50 com biturbo sequencial.'],
]

const TOUR_COFRE = [
  { id: 'capa', cam: 'geral', capo: true, capa: false, nome: 'Capa / Proteção superior', texto: 'Protege chicotes e bobinas. Em carros preparados JDM (Evo, R34, RX-7), a tampa de válvulas ou o conjunto rotativo fica exposto.' },
  { id: 'motor', cam: 'topo', capo: true, capa: true, nome: 'Bloco e conjunto principal', texto: 'No Evo/Eclipse o 4 cilindros é transversal; no R34 são 6 cilindros em linha; no RX-7 são 2 rotores triangulares recuados.' },
  { id: 'admissao', cam: 'admissao', capo: true, capa: true, nome: 'Tomada de ar, filtro e coletor', texto: 'O ar entra pela grade, passa pelo filtro, é comprimido pelo(s) turbo(s) e distribuído aos cilindros ou câmaras.' },
  { id: 'turbo', cam: 'frente', capo: true, capa: true, nome: 'Turbocompressor e intercooler', texto: 'O R34 e o RX-7 usam 2 turbos (biturbo); o Evo usa turbo Twin-Scroll ligado ao grande intercooler dianteiro.' },
  { id: 'arrefecimento', cam: 'frente', capo: true, capa: false, nome: 'Radiador, ventoinha e mangueiras', texto: 'O líquido circula pelo bloco até o radiador na frente do carro, onde o vento e a ventoinha retiram o calor.' },
  { id: 'distribuicao', cam: 'frente', capo: true, capa: true, nome: 'Correias e polias', texto: 'Sincronizam comando e virabrequim (ou eixos acessórios no rotativo) e acionam bomba d\'água e alternador.' },
  { id: 'eletrica', cam: 'eletrica', capo: true, capa: true, nome: 'Alternador, bateria e bobinas', texto: 'O alternador recarrega a bateria e alimenta a ECU, injetores e bobinas de ignição.' },
  { id: 'reservatorios', cam: 'eletrica', capo: true, capa: false, nome: 'Reservatórios e vareta de óleo', texto: 'Na lateral ficam o tanque de expansão do radiador e o fluido; no motor ficam a vareta e a tampa de óleo.' },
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
  const [rpmModo, setRpmModo] = useState(1)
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
    scene.background = new THREE.Color(0x141518)
    scene.fog = new THREE.FogExp2(0x141518, 0.02)

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
    camera.position.set(...PRESETS.geral[0])

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(...PRESETS.geral[1])
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.minDistance = 2.6
    controls.maxDistance = 15
    controls.maxPolarAngle = Math.PI / 2 - 0.03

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

    const grid = new THREE.GridHelper(22, 22, 0x262d38, 0x171b22)
    grid.position.y = -0.64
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

    const bodyColor = ESTILOS.find(e => e[0] === estiloJdm)?.[2] || 0xc62828

    // ==================== 1. CARROCERIA COMPLETA DO CARRO (SILHUETA REAL) ====================
    const chassis = new THREE.Group()
    scene.add(chassis)

    const bayFloor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 7.6), mat(0x11151b, { roughness: 0.85, metalness: 0.2 }))
    bayFloor.position.set(0, -0.25, -1.6)
    chassis.add(bayFloor)

    const paintMat = () => mat(bodyColor, { metalness: 0.58, roughness: 0.22 })
    const blackAeroMat = () => mat(0x12151b, { metalness: 0.35, roughness: 0.3 })
    const glassMat = () => mat(0x162230, { metalness: 0.2, roughness: 0.08, transparent: true, opacity: 0.84 })

    // Laterais esculpidas com caixas de roda dianteira e traseira (Shape + Extrude)
    const sideShape = new THREE.Shape()
    sideShape.moveTo(-4.8, 0.02)
    sideShape.lineTo(-4.35, 0.02)
    sideShape.absarc(-3.6, 0.04, 0.78, Math.PI, 0, true)
    sideShape.lineTo(-0.28, 0.02)
    sideShape.absarc(0.55, 0.04, 0.78, Math.PI, 0, true)
    sideShape.lineTo(2.35, 0.02)
    sideShape.quadraticCurveTo(2.58, 0.48, 2.38, 0.88)
    sideShape.quadraticCurveTo(1.5, 1.18, 0.2, 1.24)
    sideShape.lineTo(-1.92, 1.28)
    sideShape.lineTo(-4.65, 1.22)
    sideShape.quadraticCurveTo(-4.95, 0.7, -4.8, 0.02)

    const sideGeo = new THREE.ExtrudeGeometry(sideShape, {
      depth: 0.46,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.06,
      bevelSegments: 3,
    })
    sideGeo.rotateY(-Math.PI / 2)
    ;[-2.35, 2.81].forEach(xPos => {
      const sidePanel = new THREE.Mesh(sideGeo, paintMat())
      sidePanel.position.set(xPos, 0, 0)
      chassis.add(sidePanel)
    })

    // Torres internas dos amortecedores
    ;[-2.25, 2.25].forEach(x => {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.7, 24), paintMat())
      tower.position.set(x, 0.55, -0.6)
      chassis.add(tower)
      const topMount = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 16), mat(0x1b2028))
      topMount.position.set(x, 0.92, -0.6)
      chassis.add(topMount)
    })

    // Parede corta-fogo + churrasqueira
    const firewall = new THREE.Mesh(new THREE.BoxGeometry(5.1, 1.32, 0.24), mat(0x161a22, { roughness: 0.7 }))
    firewall.position.set(0, 0.45, -2.02)
    chassis.add(firewall)
    const cowl = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.2, 0.52), mat(0x1d222c, { roughness: 0.6 }))
    cowl.position.set(0, 1.16, -1.85)
    chassis.add(cowl)

    // Barra anti-torção
    const braces = estiloJdm === 'evo'
      ? [[-2.24, 0.98, -0.6, 2.24, 0.98, -0.6]]
      : [[-2.24, 0.94, -0.6, 0, 1.16, -1.7], [2.24, 0.94, -0.6, 0, 1.16, -1.7]]
    braces.forEach(([x1, y1, z1, x2, y2, z2]) => {
      const curve = new THREE.LineCurve3(new THREE.Vector3(x1, y1, z1), new THREE.Vector3(x2, y2, z2))
      const brace = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.055, 8, false), mat(estiloJdm === 'evo' ? 0xe53935 : 0x2b313c, { metalness: 0.7 }))
      chassis.add(brace)
    })

    // Para-choque dianteiro aerodinâmico (com boca central preta para o intercooler e asas laterais pintadas)
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(5.75, 0.1, 0.82), blackAeroMat())
    splitter.position.set(0, -0.1, 2.25)
    chassis.add(splitter)

    const frontMouth = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.68, 0.28), blackAeroMat())
    frontMouth.position.set(0, 0.3, 2.38)
    chassis.add(frontMouth)

    // Ponteiras laterais pintadas do para-choque (visual exato da foto VeilSide!)
    ;[-1.98, 1.98].forEach(x => {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.78, 0.56), paintMat())
      cheek.position.set(x, 0.36, 2.26)
      chassis.add(cheek)
    })
    const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.18, 0.32), estiloJdm === 'rx7' ? blackAeroMat() : paintMat())
    frontBeam.position.set(0, 0.84, 2.28)
    chassis.add(frontBeam)

    // Faróis esportivos angulados com projetores duplos (estilo RX-7 / R34 / Evo)
    ;[-1.92, 1.92].forEach(x => {
      const hlGroup = new THREE.Group()
      hlGroup.position.set(x, 0.94, 2.18)
      hlGroup.rotation.x = 0.24
      hlGroup.rotation.y = x < 0 ? 0.14 : -0.14
      const lens = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 0.42), mat(0xcfe0f5, { transparent: true, opacity: 0.72, roughness: 0.1 }))
      const housing = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, 0.34), blackAeroMat())
      hlGroup.add(housing, lens)
      ;[-0.24, 0.24].forEach(dx => {
        const proj = new THREE.Mesh(
          new THREE.CylinderGeometry(0.085, 0.085, 0.08, 16),
          mat(0xffffff, { emissive: 0x99ccff, emissiveIntensity: 0.85 })
        )
        proj.rotation.x = Math.PI / 2
        proj.position.set(dx, 0, 0.18)
        hlGroup.add(proj)
      })
      chassis.add(hlGroup)
    })

    // Cabine completa atrás do cofre (Para-brisa, teto, retrovisores, traseira e aerofólio!)
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.07, 1.85), glassMat())
    windshield.position.set(0, 1.72, -2.55)
    windshield.rotation.x = 0.56
    chassis.add(windshield)

    const roofColor = estiloJdm === 'rx7' ? blackAeroMat() : paintMat()
    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.14, 1.95), roofColor)
    roof.position.set(0, 2.22, -3.75)
    chassis.add(roof)

    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 1.7), glassMat())
    rearGlass.position.set(0, 1.78, -4.7)
    rearGlass.rotation.x = -0.52
    chassis.add(rearGlass)

    const rearDeck = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.65, 1.3), estiloJdm === 'rx7' ? blackAeroMat() : paintMat())
    rearDeck.position.set(0, 1.0, -4.9)
    chassis.add(rearDeck)

    // Retrovisores laterais
    ;[-2.75, 2.75].forEach(x => {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.2, 0.28), paintMat())
      mirror.position.set(x, 1.35, -2.1)
      chassis.add(mirror)
    })

    // Aerofólio traseiro JDM
    const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.08, 0.52), blackAeroMat())
    wingBlade.position.set(0, 1.95, -5.25)
    wingBlade.rotation.x = 0.14
    chassis.add(wingBlade)
    ;[-1.6, 1.6].forEach(x => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.25), blackAeroMat())
      strut.position.set(x, 1.58, -5.2)
      chassis.add(strut)
    })

    // 4 Rodas completas (Pneus + Aros + Discos de freio + Pinças)
    const rimMat = mat(estiloJdm === 'r34' ? 0xd99a2b : 0xb8c0cc, { metalness: 0.8, roughness: 0.25 })
    ;[[-2.58, 0.55], [2.58, 0.55], [-2.58, -3.6], [2.58, -3.6]].forEach(([wx, wz]) => {
      const wg = new THREE.Group()
      wg.position.set(wx, 0.04, wz)
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.44, 28), mat(0x13161b, { roughness: 0.85, metalness: 0.1 }))
      tire.rotation.z = Math.PI / 2
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.46, 20), rimMat)
      rim.rotation.z = Math.PI / 2
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.48, 12), mat(0x1b2028))
      hub.rotation.z = Math.PI / 2
      wg.add(tire, rim, hub)
      chassis.add(wg)
    })

    // ==================== 2. CAPÔ ESCULPIDO E ARTICULADO ====================
    const hoodPivot = new THREE.Group()
    hoodPivot.position.set(0, 1.26, -1.9)
    scene.add(hoodPivot)

    const hoodMat = estiloJdm === 'rx7' ? blackAeroMat() : paintMat()
    const hoodPanel = add('capo', new THREE.Mesh(new THREE.BoxGeometry(4.95, 0.09, 4.18), hoodMat))
    hoodPanel.position.set(0, 0.02, 2.08)
    hoodPanel.rotation.x = 0.055
    hoodPivot.add(hoodPanel)

    if (estiloJdm === 'evo') {
      // Entrada de ar clássica do capô do Lancer Evo
      const scoop = add('capo', new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 0.65), blackAeroMat()))
      scoop.position.set(0, 0.04, 2.45)
      hoodPivot.add(scoop)
    } else if (estiloJdm === 'rx7') {
      // Faixas laterais laranja nas bordas do capô VeilSide
      ;[-2.1, 2.1].forEach(x => {
        const edge = add('capo', new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 4.12), paintMat()))
        edge.position.set(x, 0.025, 2.08)
        edge.rotation.x = 0.055
        hoodPivot.add(edge)
      })
    }

    const hoodLiner = add('capo', new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.04, 3.6), mat(0x15181e, { roughness: 0.9, metalness: 0.1 })))
    hoodLiner.position.set(0, -0.04, 2.05)
    hoodLiner.rotation.x = 0.055
    hoodPivot.add(hoodLiner)

    // ==================== 3. ARQUITETURA ESPECÍFICA DO MOTOR E SISTEMAS ====================
    const internalMovers = [] // pistões ou rotores visíveis no Raio-X
    const spinningRotors = [] // rotores dos turbos
    const pulleys = []
    let beltCurve = null
    let beltMarkers = []
    const flows = []
    let coverGroup = null

    const makePulley = (id, x, y, z, r, cor = 0x9aa3b2, rotY = 0) => {
      const g = new THREE.Group()
      g.position.set(x, y, z)
      g.rotation.y = rotY
      const disc = add(id, new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.1, 24), mat(cor, { metalness: 0.75, roughness: 0.25 })))
      disc.rotation.x = Math.PI / 2
      const spoke = add(id, new THREE.Mesh(new THREE.BoxGeometry(r * 1.7, 0.04, 0.12), mat(0xe53935)))
      g.add(disc, spoke)
      scene.add(g)
      pulleys.push({ g, ratio: 0.22 / r })
      return g
    }

    const addTurboUnit = (x, y, z, rotY = 0) => {
      const g = new THREE.Group()
      g.position.set(x, y, z)
      g.rotation.y = rotY
      scene.add(g)
      const comp = cil('turbo', 0.23, 0.19, 0xbec5d0, 24, { metalness: 0.8, roughness: 0.25 })
      comp.rotation.x = Math.PI / 2
      comp.position.z = 0.12
      const turb = cil('turbo', 0.23, 0.19, 0x8f4e38, 24, { metalness: 0.65, roughness: 0.45 })
      turb.rotation.x = Math.PI / 2
      turb.position.z = -0.14
      const rotor = new THREE.Group()
      rotor.position.z = 0.23
      ;[0, 60, 120].forEach(a => {
        const blade = add('turbo', new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.024, 0.03), mat(0x6cc4ff, { metalness: 0.85, roughness: 0.2 })))
        blade.rotation.z = (a * Math.PI) / 180
        rotor.add(blade)
      })
      g.add(comp, turb, rotor)
      spinningRotors.push(rotor)
    }

    const flowGroup = new THREE.Group()
    scene.add(flowGroup)
    const criarFluxo3D = (pts, cor, count, speed) => {
      const curve = new THREE.CatmullRomCurve3(pts)
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.022, 6, false), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.32 }))
      tube.raycast = () => {}
      flowGroup.add(tube)
      const dots = Array.from({ length: count }, (_, i) => {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), new THREE.MeshBasicMaterial({ color: cor }))
        dot.raycast = () => {}
        flowGroup.add(dot)
        return { dot, offset: i / count }
      })
      flows.push({ curve, dots, speed })
    }

    if (estiloJdm === 'evo') {
      // === MITSUBISHI LANCER EVO / ECLIPSE (4G63T TRANSVERSAL) ===
      const block = box('motor', 1.95, 0.84, 1.1, 0x3b424d, { metalness: 0.65, roughness: 0.4 })
      block.position.set(-0.1, 0.42, 0.05)
      const sump = box('motor', 1.85, 0.28, 1.0, 0x22262e)
      sump.position.set(-0.1, -0.1, 0.05)
      const head = box('motor', 1.9, 0.4, 1.06, 0x9aa3b0, { metalness: 0.72, roughness: 0.26 })
      head.position.set(-0.1, 1.04, 0.05)
      // Famosa tampa de válvulas vermelha DOHC 16V transversal
      const vc = box('motor', 1.84, 0.22, 0.96, 0xc62828, { metalness: 0.35, roughness: 0.35 })
      vc.position.set(-0.1, 1.35, 0.05)
      const vcLettering = box('motor', 1.4, 0.04, 0.14, 0xe7eaee)
      vcLettering.position.set(-0.1, 1.47, 0.18)
      scene.add(block, sump, head, vc, vcLettering)

      const X_EVO = [-0.72, -0.31, 0.1, 0.51]
      X_EVO.forEach((x, i) => {
        const coil = box('eletrica', 0.2, 0.12, 0.2, 0x1b2029)
        coil.position.set(x, 1.5, -0.05)
        scene.add(coil)

        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 18), mat(0xe7eaee, { metalness: 0.85, roughness: 0.2 }))
        p.position.set(x, 0.52, 0.05)
        p.visible = false
        p.raycast = () => {}
        scene.add(p)
        internalMovers.push({ mesh: p, mode: 'piston', delta: [0, Math.PI, Math.PI, 0][i] })

        // Coletor de escape na FRENTE (+Z) levando ao turbo Twin-Scroll
        tuboCurva('escape', [new THREE.Vector3(x, 0.96, 0.55), new THREE.Vector3(x * 0.45, 0.72, 0.92), new THREE.Vector3(-0.1, 0.58, 1.05)], 0.058, 0x8a523e)
        // Coletor de admissão ATRÁS (-Z)
        tuboCurva('admissao', [new THREE.Vector3(x, 1.06, -0.45), new THREE.Vector3(x, 1.06, -0.82)], 0.06, 0x9aa3b0)
      })
      const plenum = cil('admissao', 0.16, 1.75, 0x9aa3b0, 18, { metalness: 0.65 })
      plenum.rotation.z = Math.PI / 2
      plenum.position.set(-0.1, 1.06, -0.92)
      scene.add(plenum)

      // Turbo frontal + Grande Intercooler frontal (FMIC)
      addTurboUnit(-0.1, 0.55, 1.15, Math.PI / 2)
      const fmic = box('turbo', 2.9, 0.56, 0.24, 0xb8c2d0, { metalness: 0.85, roughness: 0.22 })
      fmic.position.set(0, 0.22, 1.88)
      scene.add(fmic)
      tuboCurva('turbo', [new THREE.Vector3(0.05, 0.45, 1.25), new THREE.Vector3(1.3, 0.24, 1.65), new THREE.Vector3(1.42, 0.22, 1.86)], 0.078, 0xcfd6e0, { metalness: 0.85 })
      tuboCurva('turbo', [new THREE.Vector3(-1.42, 0.22, 1.86), new THREE.Vector3(-1.48, 0.88, 0.75), new THREE.Vector3(-0.98, 1.06, -0.92)], 0.078, 0xcfd6e0, { metalness: 0.85 })

      // Filtro de ar cônico esportivo (+X)
      const cone = cil('admissao', 0.28, 0.48, 0xe53935, 20)
      cone.rotation.z = Math.PI / 2
      cone.position.set(1.68, 0.84, 0.75)
      scene.add(cone)
      tuboCurva('admissao', [new THREE.Vector3(1.42, 0.84, 0.75), new THREE.Vector3(0.85, 0.78, 1.1), new THREE.Vector3(0.14, 0.56, 1.15)], 0.095, 0xcfd6e0, { metalness: 0.8 })

      // Correia na lateral direita (-X do motor transversal)
      makePulley('distribuicao', -1.16, 0.25, 0.05, 0.2, 0xd99a2b, Math.PI / 2)
      makePulley('distribuicao', -1.16, 1.08, -0.14, 0.18, 0x9aa3b2, Math.PI / 2)
      makePulley('distribuicao', -1.16, 1.08, 0.24, 0.18, 0x9aa3b2, Math.PI / 2)
      makePulley('eletrica', -1.16, 0.62, -0.48, 0.13, 0xf5c366, Math.PI / 2)

      const alternator = cil('eletrica', 0.22, 0.36, 0x8f97a4, 18)
      alternator.rotation.z = Math.PI / 2
      alternator.position.set(-0.92, 0.62, -0.48)
      scene.add(alternator)

      beltCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.16, 1.26, -0.14),
        new THREE.Vector3(-1.16, 1.26, 0.24),
        new THREE.Vector3(-1.16, 0.25, 0.25),
        new THREE.Vector3(-1.16, 0.62, -0.61),
      ], true)
      scene.add(add('distribuicao', new THREE.Mesh(new THREE.TubeGeometry(beltCurve, 64, 0.028, 8, true), mat(0x20242c))))

      criarFluxo3D([new THREE.Vector3(1.75, 0.84, 0.75), new THREE.Vector3(0.14, 0.56, 1.15), new THREE.Vector3(1.4, 0.22, 1.86), new THREE.Vector3(-1.4, 0.22, 1.86), new THREE.Vector3(-0.98, 1.06, -0.92)], 0x6cc4ff, 10, 0.3)
      criarFluxo3D([new THREE.Vector3(-0.1, 0.96, 0.55), new THREE.Vector3(-0.1, 0.55, 1.05), new THREE.Vector3(-0.1, 0.15, -1.6)], 0xff5722, 6, 0.36)
    } else if (estiloJdm === 'r34') {
      // === NISSAN SKYLINE GT-R R34 (RB26DETT — 6 CILINDROS EM LINHA BITURBO) ===
      const block = box('motor', 1.15, 0.86, 2.55, 0x2c323c, { metalness: 0.65, roughness: 0.4 })
      block.position.set(0, 0.42, -0.15)
      const sump = box('motor', 1.08, 0.3, 2.45, 0x1d2128)
      sump.position.set(0, -0.12, -0.15)
      const head = box('motor', 1.12, 0.4, 2.5, 0x9aa3b0, { metalness: 0.72 })
      head.position.set(0, 1.05, -0.15)
      // Tampas duplas clássicas RB26
      const vcL = box('motor', 0.42, 0.22, 2.44, 0x9aa3b0, { metalness: 0.7, roughness: 0.28 })
      vcL.position.set(-0.32, 1.35, -0.15)
      const vcR = box('motor', 0.42, 0.22, 2.44, 0x9aa3b0, { metalness: 0.7, roughness: 0.28 })
      vcR.position.set(0.32, 1.35, -0.15)
      const valley = box('motor', 0.28, 0.14, 2.38, 0x1956b8, { metalness: 0.5, roughness: 0.3 })
      valley.position.set(0, 1.32, -0.15)
      scene.add(block, sump, head, vcL, vcR, valley)

      const Z6 = [-1.18, -0.77, -0.36, 0.05, 0.46, 0.87]
      const D6 = [0, (4 * Math.PI) / 3, (2 * Math.PI) / 3, (2 * Math.PI) / 3, (4 * Math.PI) / 3, 0]
      Z6.forEach((z, i) => {
        const coil = box('eletrica', 0.18, 0.12, 0.18, 0x1b2029)
        coil.position.set(0, 1.44, z)
        scene.add(coil)

        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 18), mat(0xe7eaee, { metalness: 0.85 }))
        p.position.set(0, 0.52, z)
        p.visible = false
        p.raycast = () => {}
        scene.add(p)
        internalMovers.push({ mesh: p, mode: 'piston', delta: D6[i] })

        // 6 dutos individuais de admissão (+X)
        tuboCurva('admissao', [new THREE.Vector3(0.54, 1.08, z), new THREE.Vector3(0.88, 1.18, z), new THREE.Vector3(1.05, 1.05, z)], 0.055, 0xa8b0bd)
        // 6 saídas de escape (-X) para os 2 turbos paralelos
        const tz = i < 3 ? -0.77 : 0.46
        tuboCurva('escape', [new THREE.Vector3(-0.54, 0.96, z), new THREE.Vector3(-0.88, 0.82, z), new THREE.Vector3(-0.98, 0.62, tz)], 0.052, 0x7d4c3c)
      })
      const plenum = cil('admissao', 0.2, 2.35, 0x9aa3b0, 18, { metalness: 0.65 })
      plenum.rotation.x = Math.PI / 2
      plenum.position.set(1.05, 1.05, -0.15)
      scene.add(plenum)

      // BITURBO PARALELO (-X) + Intercooler frontal
      addTurboUnit(-1.05, 0.58, -0.77, -Math.PI / 2)
      addTurboUnit(-1.05, 0.58, 0.46, -Math.PI / 2)
      const fmic = box('turbo', 2.8, 0.52, 0.22, 0xb8c2d0, { metalness: 0.85 })
      fmic.position.set(0, 0.2, 1.88)
      scene.add(fmic)
      tuboCurva('turbo', [new THREE.Vector3(-1.2, 0.48, 0.46), new THREE.Vector3(-1.35, 0.22, 1.35), new THREE.Vector3(-1.35, 0.2, 1.86)], 0.072, 0xcfd6e0, { metalness: 0.85 })
      tuboCurva('turbo', [new THREE.Vector3(1.35, 0.2, 1.86), new THREE.Vector3(1.35, 0.8, 1.35), new THREE.Vector3(1.05, 1.05, 0.98)], 0.078, 0xcfd6e0, { metalness: 0.85 })

      const airbox = box('admissao', 0.72, 0.52, 0.95, 0x1b2028)
      airbox.position.set(1.75, 0.62, 0.85)
      scene.add(airbox)

      makePulley('distribuicao', 0, 0.25, 1.18, 0.22, 0xd99a2b)
      makePulley('distribuicao', -0.26, 1.12, 1.16, 0.19, 0x4aa3df)
      makePulley('distribuicao', 0.26, 1.12, 1.16, 0.19, 0x4aa3df)
      makePulley('eletrica', 0.72, 0.55, 1.17, 0.13, 0xf5c366)
      const alternator = cil('eletrica', 0.22, 0.38, 0x8f97a4, 18)
      alternator.rotation.x = Math.PI / 2
      alternator.position.set(0.72, 0.55, 0.9)
      scene.add(alternator)

      beltCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.26, 1.3, 1.16),
        new THREE.Vector3(0.26, 1.3, 1.16),
        new THREE.Vector3(0.76, 0.55, 1.17),
        new THREE.Vector3(0, 0.04, 1.18),
      ], true)
      scene.add(add('distribuicao', new THREE.Mesh(new THREE.TubeGeometry(beltCurve, 64, 0.028, 8, true), mat(0x20242c))))

      criarFluxo3D([new THREE.Vector3(1.75, 0.85, 0.85), new THREE.Vector3(-1.15, 0.58, 0.46), new THREE.Vector3(-1.35, 0.2, 1.86), new THREE.Vector3(1.35, 0.2, 1.86), new THREE.Vector3(1.05, 1.05, -0.2)], 0x6cc4ff, 11, 0.3)
      criarFluxo3D([new THREE.Vector3(-0.54, 0.96, -0.36), new THREE.Vector3(-1.05, 0.58, -0.77), new THREE.Vector3(-0.9, 0.1, -1.8)], 0xff5722, 6, 0.36)
    } else if (estiloJdm === 'rx7') {
      // === MAZDA RX-7 FD3S (13B-REW BI-ROTOR WANKEL RECUADO) ===
      // Bloco rotativo curto, baixo e bem atrás (distribuição 50:50)
      const keg = cil('motor', 0.46, 0.95, 0x9aa3b0, 28, { metalness: 0.72, roughness: 0.3 })
      keg.rotation.x = Math.PI / 2
      keg.position.set(0, 0.42, -0.55)
      const kegCenter = cil('motor', 0.48, 0.14, 0x2a303a, 28)
      kegCenter.rotation.x = Math.PI / 2
      kegCenter.position.set(0, 0.42, -0.55)
      // Coletor de admissão superior característico do 13B-REW
      const uiM = box('admissao', 0.62, 0.26, 0.92, 0xb8c0cc, { metalness: 0.7, roughness: 0.28 })
      uiM.position.set(0.1, 1.04, -0.55)
      scene.add(keg, kegCenter, uiM)
      ;[-0.78, -0.32].forEach(z => {
        const rotorMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.18, 3), mat(0xe53935, { metalness: 0.6 }))
        rotorMesh.rotation.x = Math.PI / 2
        rotorMesh.position.set(0, 0.42, z)
        rotorMesh.visible = false
        rotorMesh.raycast = () => {}
        scene.add(rotorMesh)
        internalMovers.push({ mesh: rotorMesh, mode: 'rotor' })

        // 2 velas por rotor na lateral esquerda (-X)
        const plug = cil('eletrica', 0.04, 0.18, 0xf2f4f7, 10)
        plug.rotation.z = Math.PI / 2
        plug.position.set(-0.5, 0.42, z)
        scene.add(plug)
      })

      // Biturbo sequencial na lateral (+X)
      addTurboUnit(0.75, 0.48, -0.78, Math.PI / 2)
      addTurboUnit(0.75, 0.48, -0.32, Math.PI / 2)
      tuboCurva('escape', [new THREE.Vector3(0.42, 0.35, -0.55), new THREE.Vector3(0.75, 0.48, -0.55), new THREE.Vector3(0.6, 0.12, -1.65)], 0.065, 0x8a523e)

      // V-Mount Intercooler inclinado na frente (icônico de RX-7!)
      const vmic = box('turbo', 2.2, 0.16, 0.72, 0xb8c2d0, { metalness: 0.85 })
      vmic.position.set(0, 0.72, 1.15)
      vmic.rotation.x = -0.38
      scene.add(vmic)
      tuboCurva('turbo', [new THREE.Vector3(0.85, 0.48, -0.32), new THREE.Vector3(1.1, 0.62, 0.55), new THREE.Vector3(0.95, 0.72, 1.1)], 0.075, 0xcfd6e0, { metalness: 0.85 })
      tuboCurva('turbo', [new THREE.Vector3(-0.95, 0.72, 1.1), new THREE.Vector3(-0.4, 1.0, 0.3), new THREE.Vector3(0.1, 1.04, -0.15)], 0.075, 0xcfd6e0, { metalness: 0.85 })

      const airbox = box('admissao', 0.82, 0.35, 0.52, 0x1b2028)
      airbox.position.set(1.5, 0.65, 1.15)
      scene.add(airbox)

      makePulley('distribuicao', 0, 0.42, 0.02, 0.2, 0xd99a2b)
      makePulley('eletrica', -0.45, 0.85, 0.02, 0.13, 0xf5c366)
      const alternator = cil('eletrica', 0.2, 0.34, 0x8f97a4, 18)
      alternator.rotation.x = Math.PI / 2
      alternator.position.set(-0.45, 0.85, -0.24)
      scene.add(alternator)

      beltCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.45, 0.98, 0.02),
        new THREE.Vector3(0.2, 0.42, 0.02),
        new THREE.Vector3(-0.2, 0.22, 0.02),
      ], true)
      scene.add(add('distribuicao', new THREE.Mesh(new THREE.TubeGeometry(beltCurve, 48, 0.026, 8, true), mat(0x20242c))))

      criarFluxo3D([new THREE.Vector3(1.5, 0.72, 1.15), new THREE.Vector3(0.85, 0.55, -0.32), new THREE.Vector3(0.95, 0.75, 1.1), new THREE.Vector3(-0.95, 0.75, 1.1), new THREE.Vector3(0.1, 1.08, -0.5)], 0x6cc4ff, 10, 0.3)
      criarFluxo3D([new THREE.Vector3(0.42, 0.35, -0.55), new THREE.Vector3(0.75, 0.48, -0.55), new THREE.Vector3(0.6, 0.12, -1.65)], 0xff5722, 6, 0.38)
    } else {
      // === PADRÃO MOTORLAB (4 CILINDROS LONGITUDINAL COM CAPA ACÚSTICA REMOVÍVEL) ===
      const block = box('motor', 1.28, 0.88, 1.95, 0x626b78, { metalness: 0.65, roughness: 0.35 })
      block.position.set(0, 0.42, -0.1)
      const sump = box('motor', 1.18, 0.32, 1.85, 0x262b34, { roughness: 0.55 })
      sump.position.set(0, -0.12, -0.1)
      const head = box('motor', 1.22, 0.42, 1.88, 0x9aa3b0, { metalness: 0.7, roughness: 0.28 })
      head.position.set(0, 1.07, -0.1)
      const vc = box('motor', 1.06, 0.22, 1.76, 0x2a303b, { metalness: 0.45, roughness: 0.4 })
      vc.position.set(0, 1.38, -0.1)
      scene.add(block, sump, head, vc)

      const Z4 = [-0.72, -0.3, 0.12, 0.54]
      const D4 = [0, Math.PI, Math.PI, 0]
      const fuelRail = cil('eletrica', 0.045, 1.62, 0xcfd5de, 14, { metalness: 0.8, roughness: 0.2 })
      fuelRail.rotation.x = Math.PI / 2
      fuelRail.position.set(0.38, 1.48, -0.1)
      scene.add(fuelRail)

      Z4.forEach((z, i) => {
        const coil = box('eletrica', 0.22, 0.14, 0.2, 0xe53935, { roughness: 0.38 })
        coil.position.set(0, 1.54, z)
        scene.add(coil)

        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.24, 20), mat(0xe7eaee, { metalness: 0.85, roughness: 0.2 }))
        p.position.set(0, 0.55, z)
        p.visible = false
        p.raycast = () => {}
        scene.add(p)
        internalMovers.push({ mesh: p, mode: 'piston', delta: D4[i] })

        tuboCurva('admissao', [new THREE.Vector3(0.92, 1.16, z), new THREE.Vector3(0.68, 1.24, z), new THREE.Vector3(0.55, 1.12, z)], 0.068, 0x353c48)
        tuboCurva('escape', [new THREE.Vector3(0.55, 0.98, z), new THREE.Vector3(0.86, 0.86, z), new THREE.Vector3(0.95, 0.68, -0.86)], 0.062, 0x7d4c3c)
      })

      coverGroup = new THREE.Group()
      coverGroup.position.set(0, 1.64, -0.08)
      scene.add(coverGroup)
      coverGroup.add(add('capa', new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.16, 1.98), mat(0x1f242c, { roughness: 0.52 }))))
      const acHump = add('capa', new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.1, 1.72), mat(0x2d333f)))
      acHump.position.set(-0.08, 0.11, 0)
      const acStripe = add('capa', new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 1.56), mat(0xe53935)))
      acStripe.position.set(0.22, 0.17, 0)
      coverGroup.add(acHump, acStripe)

      const airbox = box('admissao', 0.92, 0.68, 1.15, 0x1e222b)
      airbox.position.set(1.75, 0.58, 0.85)
      const plenum = cil('admissao', 0.18, 1.55, 0x2a303a, 18)
      plenum.rotation.x = Math.PI / 2
      plenum.position.set(0.92, 1.16, -0.1)
      scene.add(airbox, plenum)

      addTurboUnit(0.95, 0.62, -0.72, 0)
      const intercooler = box('turbo', 2.4, 0.42, 0.22, 0xa8b2c0, { metalness: 0.8 })
      intercooler.position.set(0, 0.14, 1.86)
      scene.add(intercooler)
      tuboCurva('turbo', [new THREE.Vector3(0.95, 0.42, -0.58), new THREE.Vector3(1.18, 0.18, 0.4), new THREE.Vector3(1.15, 0.14, 1.82)], 0.075, 0x3b4454)
      tuboCurva('turbo', [new THREE.Vector3(-1.15, 0.14, 1.82), new THREE.Vector3(-1.05, 0.55, 1.35), new THREE.Vector3(0.92, 1.12, 0.72)], 0.075, 0x2b323e)

      makePulley('distribuicao', 0, 0.25, 0.96, 0.22, 0xd99a2b)
      makePulley('distribuicao', -0.24, 1.12, 0.94, 0.19)
      makePulley('distribuicao', 0.24, 1.12, 0.94, 0.19)
      makePulley('eletrica', -0.82, 0.62, 0.95, 0.13, 0xf5c366)
      const alternator = cil('eletrica', 0.24, 0.42, 0x8f97a4, 20)
      alternator.rotation.x = Math.PI / 2
      alternator.position.set(-0.82, 0.62, 0.66)
      scene.add(alternator)

      beltCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.24, 1.3, 0.94),
        new THREE.Vector3(0.24, 1.3, 0.94),
        new THREE.Vector3(0.22, 0.25, 0.96),
        new THREE.Vector3(-0.88, 0.52, 0.95),
      ], true)
      scene.add(add('distribuicao', new THREE.Mesh(new THREE.TubeGeometry(beltCurve, 64, 0.028, 8, true), mat(0x20242c))))

      criarFluxo3D([new THREE.Vector3(1.75, 0.85, 0.85), new THREE.Vector3(0.95, 0.62, -0.58), new THREE.Vector3(1.15, 0.14, 1.82), new THREE.Vector3(-1.15, 0.14, 1.82), new THREE.Vector3(0.92, 1.24, 0.3)], 0x6cc4ff, 10, 0.28)
      criarFluxo3D([new THREE.Vector3(0.55, 0.98, 0.12), new THREE.Vector3(0.95, 0.68, -0.86), new THREE.Vector3(0.5, -0.05, -2.05)], 0xff5722, 6, 0.36)
    }

    if (beltCurve) {
      beltMarkers = Array.from({ length: 10 }, (_, idx) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.07), mat(0xd99a2b))
        m.raycast = () => {}
        scene.add(m)
        return { m, offset: idx / 10 }
      })
    }

    // ==================== 4. RADIADOR, BATERIA E RESERVATÓRIOS (COMUNS AO COFRE) ====================
    const radY = estiloJdm === 'rx7' ? 0.52 : 0.78
    const radiator = box('arrefecimento', 2.5, 0.72, 0.18, 0x454e5c, { metalness: 0.65 })
    radiator.position.set(0, radY, 1.7)
    scene.add(radiator)

    const fanHub = new THREE.Group()
    fanHub.position.set(0, radY, 1.54)
    scene.add(fanHub)
    ;[0, 60, 120, 180, 240, 300].forEach(a => {
      const blade = add('arrefecimento', new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.32, 0.02), mat(0x6c7584)))
      blade.position.set(Math.sin((a * Math.PI) / 180) * 0.18, Math.cos((a * Math.PI) / 180) * 0.18, 0)
      blade.rotation.z = -((a * Math.PI) / 180)
      blade.rotation.y = 0.35
      fanHub.add(blade)
    })

    tuboCurva('arrefecimento', [new THREE.Vector3(-0.98, radY + 0.15, 1.65), new THREE.Vector3(-0.7, 0.9, 1.05), new THREE.Vector3(-0.35, 0.9, 0.6)], 0.072, 0x1e222a)
    criarFluxo3D([new THREE.Vector3(-0.35, 0.9, 0.6), new THREE.Vector3(-0.98, radY + 0.15, 1.65), new THREE.Vector3(0.95, radY - 0.15, 1.65), new THREE.Vector3(0.35, 0.55, 0.6)], 0x3f7fb0, 7, 0.22)

    const battery = box('eletrica', 0.78, 0.54, 0.62, 0x1b2028)
    battery.position.set(-1.75, 0.26, -1.42)
    const batPos = box('eletrica', 0.14, 0.08, 0.14, 0xe53935)
    batPos.position.set(-1.5, 0.56, -1.25)
    scene.add(battery, batPos)

    const expTank = add('reservatorios', new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 16), mat(0x28323e, { transparent: true, opacity: 0.62 })))
    expTank.scale.set(1.1, 0.85, 1.3)
    expTank.position.set(-1.68, 0.68, 0.45)
    const expFluid = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), mat(0x3f7fb0, { transparent: true, opacity: 0.75 }))
    expFluid.scale.set(1.05, 0.6, 1.2)
    expFluid.position.set(-1.68, 0.58, 0.45)
    expFluid.raycast = () => {}
    const dipRing = add('reservatorios', new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 10, 20), mat(0xf5c366)))
    dipRing.position.set(-0.62, 1.12, 0.22)
    scene.add(expTank, expFluid, dipRing)

    // ==================== 5. DESTAQUE, RAYCASTING & LOOP ====================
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
            m.material.emissive.setHex(0xe05a2b)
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
      internalMovers.forEach(o => { o.mesh.visible = xrayOn })
    }

    let tween = null
    const irPara = k => { tween = { p: new THREE.Vector3(...PRESETS[k][0]), t: new THREE.Vector3(...PRESETS[k][1]) } }
    const onControlStart = () => { tween = null }
    controls.addEventListener('start', onControlStart)

    api.current = { aplicarVisual, irPara }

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

    aplicarVisual(sel, hov, S.current.xrayMotor, S.current.capoXray)

    let raf
    let last = performance.now()
    let phase = 0

    const loop = now => {
      raf = requestAnimationFrame(loop)
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.1))
      last = now

      const spd = S.current.rpmModo
      if (spd > 0) {
        phase += dt * spd
        fanHub.rotation.z -= dt * 4.5 * spd
        spinningRotors.forEach(r => { r.rotation.z -= dt * 11 * spd })
        pulleys.forEach(p => { p.g.rotation.z -= dt * 5 * spd * p.ratio })
        beltMarkers.forEach(({ m, offset }) => {
          const u = (((phase * 0.4 + offset) % 1) + 1) % 1
          beltCurve.getPointAt(u, m.position)
        })
        if (S.current.xrayMotor) {
          internalMovers.forEach(o => {
            if (o.mode === 'rotor') o.mesh.rotation.y += dt * 3.5 * spd
            else o.mesh.position.y = 0.54 + Math.sin(phase * 10 + o.delta) * 0.15
          })
        }
      }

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

      const targetHoodRot = S.current.capoAberto ? -1.12 : 0
      hoodPivot.rotation.x += (targetHoodRot - hoodPivot.rotation.x) * 0.12

      if (coverGroup) {
        const targetCoverY = S.current.capaRemovida ? 3.25 : 1.64
        const targetCoverZ = S.current.capaRemovida ? -1.25 : -0.08
        const targetCoverScale = S.current.capaRemovida ? 0.01 : 1
        coverGroup.position.y += (targetCoverY - coverGroup.position.y) * 0.14
        coverGroup.position.z += (targetCoverZ - coverGroup.position.z) * 0.14
        const sc = coverGroup.scale.x + (targetCoverScale - coverGroup.scale.x) * 0.16
        coverGroup.scale.setScalar(sc)
        coverGroup.visible = sc > 0.04
      }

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
  }, [estiloJdm])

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
  const estiloAtual = ESTILOS.find(e => e[0] === estiloJdm)

  if (erro) {
    return (
      <div className="nota">
        Seu navegador não conseguiu iniciar os gráficos 3D (WebGL). Use a Vista de cima em 2D, que funciona em qualquer navegador.
      </div>
    )
  }

  return (
    <div>
      {/* Seletor de arquitetura real do cofre */}
      <div className="ctl3d" style={{ marginTop: 0, marginBottom: 8 }}>
        <div className="seg" role="group" aria-label="Modelo real do cofre">
          {ESTILOS.map(([k, t]) => (
            <button key={k} className={estiloJdm === k ? 'on' : ''} onClick={() => setEstiloJdm(k)}>{t}</button>
          ))}
        </div>
      </div>
      <p className="sub peq" style={{ margin: '0 0 10px' }}>{estiloAtual?.[3]}</p>

      <div className="ctl3d" style={{ marginTop: 0, marginBottom: 10 }}>
        <button className={'btn' + (capoAberto ? ' alt' : '')} onClick={() => setCapoAberto(v => !v)}>
          <Car size={16} />
          {capoAberto ? 'Fechar capô' : 'Abrir capô'}
        </button>

        {estiloJdm === 'padrao' && (
          <button className={'btn' + (capaRemovida ? '' : ' alt')} onClick={() => setCapaRemovida(v => !v)}>
            <Layers size={16} />
            {capaRemovida ? 'Recolocar capa do motor' : 'Tirar capa do motor'}
          </button>
        )}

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

      {tourIdx !== null && (
        <div className="leitura" style={{ marginBottom: 12, borderColor: 'var(--blue)' }}>
          <div className="cab">
            <h3 style={{ margin: 0, color: '#fff' }}>{TOUR_COFRE[tourIdx].nome}</h3>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <span className="pill blue-pill num">Passo {tourIdx + 1} de {TOUR_COFRE.length}</span>
              <button className="chip" disabled={tourIdx === 0} onClick={() => irTour(tourIdx - 1)}>
                <ChevronLeft size={14} style={{ verticalAlign: 'middle' }} /> Anterior
              </button>
              <button className="chip on" onClick={() => irTour(tourIdx + 1 < TOUR_COFRE.length ? tourIdx + 1 : 0)}>
                {tourIdx + 1 < TOUR_COFRE.length ? 'Próximo sistema' : 'Recomeçar'} <ChevronRight size={14} style={{ verticalAlign: 'middle' }} />
              </button>
            </div>
          </div>
          <p style={{ margin: '8px 0 0' }}>{TOUR_COFRE[tourIdx].texto}</p>
        </div>
      )}

      <div className="vista3d-wrap" ref={wrapRef}>
        <div
          className="vista3d"
          ref={caixa}
          role="img"
          aria-label="Modelo 3D completo do cofre do motor. Passe o mouse sobre os sistemas, troque a arquitetura do carro e observe tudo funcionando."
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
        <span className="tag3d baixo">Passe o mouse nas peças · Troque o modelo JDM acima · Arraste para girar</span>
      </div>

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
          <button className={'chip' + (capoXray ? ' on' : '')} onClick={() => setCapoXray(x => !x)}>
            Capô Raio-X
          </button>
          <button className={'chip' + (fluxos ? ' on' : '')} onClick={() => setFluxos(f => !f)}>
            <Wind size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            Fluxos
          </button>
          <button className={'chip' + (xrayMotor ? ' on' : '')} onClick={() => setXrayMotor(x => !x)}>
            <Eye size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            {estiloJdm === 'rx7' ? 'Ver rotores dentro' : 'Ver pistões dentro'}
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
        </div>
      )}
    </div>
  )
}
