import { A as MeshStandardMaterial, B as Scene, C as Line, D as Mesh, E as LinearFilter, F as PointsMaterial, G as Vector2, H as Sphere, I as Quaternion, K as Vector3, L as RedFormat, M as PerspectiveCamera, N as PlaneGeometry, O as MeshBasicMaterial, P as Points, R as RingGeometry, S as InstancedMesh, T as LineSegments, U as SphereGeometry, V as ShaderMaterial, W as SpotLight, _ as CylinderGeometry, a as ShaderPass, b as Fog, c as AmbientLight, d as BufferGeometry, f as CanvasTexture, g as ConeGeometry, h as Color, i as EffectComposer, j as Object3D, k as MeshPhysicalMaterial, l as BoxGeometry, m as ClampToEdgeWrapping, n as UnrealBloomPass, o as mergeGeometries, p as CircleGeometry, q as WebGLRenderTarget, r as RenderPass, s as WebGLRenderer, t as OutputPass, u as BufferAttribute, v as DataTexture, w as LineBasicMaterial, x as HemisphereLight, y as DirectionalLight, z as SRGBColorSpace } from "../_libs/three.mjs";
import { n as getAudio } from "./routes-DtNU8kkV.mjs";
// node_modules/.nitro/vite/services/ssr/assets/match-engine-BZFtkx5g.js
var HL = 52.5;
var HW = 34;
var R = .11;
var MATCH_LEN = 150;
var CLIPS = [
	{
		id: "idle",
		speed: .15,
		turn: 0,
		stride: .06,
		arm: .06,
		dur: 1.35,
		lean: .02
	},
	{
		id: "walk",
		speed: 1.7,
		turn: 0,
		stride: .38,
		arm: .42,
		dur: .92,
		lean: .06
	},
	{
		id: "jog",
		speed: 3.9,
		turn: 0,
		stride: .66,
		arm: .72,
		dur: .66,
		lean: .12
	},
	{
		id: "sprint",
		speed: 6.8,
		turn: 0,
		stride: .98,
		arm: 1.05,
		dur: .48,
		lean: .2
	},
	{
		id: "turnL",
		speed: 2.1,
		turn: 2.5,
		stride: .42,
		arm: .5,
		dur: .52,
		lean: .1
	},
	{
		id: "turnR",
		speed: 2.1,
		turn: -2.5,
		stride: .42,
		arm: .5,
		dur: .52,
		lean: .1
	}
];
var FORM = [
	{
		role: "GK",
		lane: 0,
		depth: .055
	},
	{
		role: "DEF",
		lane: -.76,
		depth: .24
	},
	{
		role: "DEF",
		lane: -.28,
		depth: .21
	},
	{
		role: "DEF",
		lane: .28,
		depth: .21
	},
	{
		role: "DEF",
		lane: .76,
		depth: .24
	},
	{
		role: "MID",
		lane: -.46,
		depth: .48
	},
	{
		role: "MID",
		lane: 0,
		depth: .43
	},
	{
		role: "MID",
		lane: .48,
		depth: .5
	},
	{
		role: "FWD",
		lane: -.36,
		depth: .73
	},
	{
		role: "FWD",
		lane: .02,
		depth: .79
	},
	{
		role: "FWD",
		lane: .38,
		depth: .73
	}
];
var SKIN = [
	"#f0c7a5",
	"#e0ac7a",
	"#c68642",
	"#8d5524",
	"#5c3a28",
	"#d4a574"
];
var HAIR = [
	"#14110e",
	"#2a1c12",
	"#0e0e0e",
	"#6a431f",
	"#3a312c"
];
function clamp(v, a, b) {
	return Math.max(a, Math.min(b, v));
}
function hash(s) {
	let h = 0x811c9dc5;
	for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
	return h >>> 0;
}
function angDiff(a, b) {
	return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}
var PITCH_VERT = `
varying vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
var PITCH_FRAG = `
uniform sampler2D tRefl;
uniform sampler2D tFluid;
uniform vec2 uRes;
uniform vec3 uCam;
uniform float uWet;
uniform float uAniso;
varying vec3 vWorld;

float sdBox(vec2 p, vec2 b){
  vec2 d = abs(p) - b;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}
float boxEdge(vec2 p, float signZ, float depth, float halfW){
  vec2 c = vec2(0.0, signZ * (52.5 - depth * 0.5));
  vec2 lp = p - c;
  float sd = abs(sdBox(lp, vec2(halfW, depth * 0.5)));
  if (signZ * lp.y > depth * 0.5 - 0.3 && abs(lp.x) < halfW - 0.25) sd = 8.0;
  return sd;
}
void main(){
  vec2 p = vWorld.xz;
  float stripe = smoothstep(0.2, 0.8, 0.5 + 0.5 * sin(p.y * 1.15));
  vec3 grass = mix(vec3(0.045, 0.30, 0.11), vec3(0.09, 0.48, 0.17), stripe);
  float n = fract(sin(dot(floor(p * 2.4), vec2(12.9898, 78.233))) * 43758.5453);
  grass *= 0.88 + n * 0.2;
  vec2 uv = vec2((p.x + 34.0) / 68.0, (p.y + 52.5) / 105.0);
  float h = texture2D(tFluid, uv).r * 2.0 - 1.0;
  float hx = texture2D(tFluid, uv + vec2(0.014, 0.0)).r - texture2D(tFluid, uv - vec2(0.014, 0.0)).r;
  float hz = texture2D(tFluid, uv + vec2(0.0, 0.02)).r - texture2D(tFluid, uv - vec2(0.0, 0.02)).r;
  vec3 N = normalize(vec3(-hx * 7.0, 1.0, -hz * 7.0));
  vec3 V = normalize(uCam - vWorld);
  vec3 L = normalize(vec3(-0.32, 0.88, 0.22));
  float ndl = clamp(dot(N, L), 0.0, 1.0);
  vec3 H = normalize(L + V);
  vec3 T = normalize(vec3(1.0, 0.0, 0.05 * sin(p.y)));
  float td = clamp(dot(T, H), -1.0, 1.0);
  float spec = pow(clamp(sqrt(max(1.0 - td * td, 0.0)), 0.0, 1.0), 36.0);
  vec3 col = grass * (0.72 + 0.55 * ndl);
  col += spec * vec3(0.78, 0.92, 0.62) * (0.18 + 0.55 * stripe) * uAniso;
  col *= 1.0 - clamp(-h, 0.0, 1.0) * 0.28;
  vec3 refl = texture2D(tRefl, gl_FragCoord.xy / uRes).rgb;
  float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.6);
  float wet = uWet * fres * (0.62 + abs(h) * 1.4);
  col = mix(col, refl, clamp(wet, 0.0, 0.48));
  float d = 8.0;
  d = min(d, abs(abs(p.x) - 34.0));
  d = min(d, abs(abs(p.y) - 52.5));
  d = min(d, abs(p.y));
  d = min(d, abs(length(p) - 9.15));
  d = min(d, length(p));
  d = min(d, length(p - vec2(0.0, 41.5)));
  d = min(d, length(p - vec2(0.0, -41.5)));
  d = min(d, boxEdge(p, 1.0, 16.5, 20.16));
  d = min(d, boxEdge(p, -1.0, 16.5, 20.16));
  d = min(d, boxEdge(p, 1.0, 5.5, 9.16));
  d = min(d, boxEdge(p, -1.0, 5.5, 9.16));
  vec2 corner = abs(p) - vec2(34.0, 52.5);
  d = min(d, abs(length(corner) - 1.0));
  float line = 1.0 - smoothstep(0.09, 0.16, d);
  if (abs(p.x) > 34.15 || abs(p.y) > 52.65) line = 0.0;
  col = mix(col, vec3(0.92, 0.96, 0.9), line);
  if (abs(p.x) > 36.5 || abs(p.y) > 55.0) col = vec3(0.02, 0.035, 0.025);
  gl_FragColor = vec4(col, 1.0);
}`;
var GRADE_SHADER = {
	uniforms: {
		tDiffuse: { value: null },
		uOn: { value: 1 }
	},
	vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
	fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uOn;
    varying vec2 vUv;
    void main(){
      vec4 src = texture2D(tDiffuse, vUv);
      vec3 c = src.rgb;
      c = mix(c, c * c * (3.0 - 2.0 * c), 0.16);
      vec3 lift = vec3(0.008, 0.012, 0.02);
      vec3 gamma = vec3(0.95, 0.98, 1.03);
      vec3 gain = vec3(1.05, 1.02, 0.98);
      c = gain * pow(max(c + lift, 0.0), vec3(1.0) / gamma);
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c += mix(vec3(0.0, 0.045, 0.05), vec3(0.07, 0.025, 0.0), smoothstep(0.12, 0.78, l)) * 0.45;
      float vig = smoothstep(1.15, 0.28, length(vUv - 0.5) * 1.35);
      c *= mix(0.78, 1.0, vig);
      float ll = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(ll), c, 1.1);
      gl_FragColor = vec4(mix(src.rgb, c, uOn), src.a);
    }`
};
var MatchEngine = class {
	alive = true;
	raf = 0;
	low;
	renderer;
	scene = new Scene();
	camera = new PerspectiveCamera(46, 1, .1, 320);
	composer;
	bloom;
	grade;
	reflTarget;
	reflCam = new PerspectiveCamera(46, 1, .1, 320);
	pitchMat;
	uTime = { value: 0 };
	uRes = new Vector2(1, 1);
	grass;
	parts = [];
	shadows;
	ballMesh;
	ballSpin = new Quaternion();
	marker;
	ring;
	trail;
	trailArr;
	spray;
	sprayArr;
	drops = [];
	cloths = [];
	dummy = new Object3D();
	up = new Vector3(0, 1, 0);
	dir = new Vector3();
	camPos = new Vector3(0, 16, 22);
	camLook = new Vector3(0, .5, 0);
	desired = new Vector3();
	lookT = new Vector3();
	keys = /* @__PURE__ */ new Set();
	forced = null;
	steerOverride = null;
	stick = {
		x: 0,
		y: 0,
		on: false
	};
	ix = 0;
	iy = 0;
	btnSprint = false;
	keyShootWas = false;
	keyPassWas = false;
	keyThruWas = false;
	keyTackWas = false;
	keySwWas = false;
	keyCamWas = false;
	keyEscWas = false;
	charging = false;
	charge = 0;
	players = [];
	control = 6;
	ball = {
		x: 0,
		y: .2,
		z: 0,
		vx: 0,
		vy: 0,
		vz: 0,
		ox: 0,
		oy: 0,
		oz: 0,
		grace: 0
	};
	possTeam = 0;
	possSlot = 6;
	lastTeam = 0;
	lastSlot = 6;
	assistIdx = -1;
	assistT = -10;
	pendingSwitch = -1;
	callT = 0;
	half = 1;
	elapsed = 0;
	mode = "play";
	modeT = 0;
	banner = "KICK OFF";
	bannerT = 1.6;
	homeScore = 0;
	awayScore = 0;
	shotHome = 0;
	shotAway = 0;
	scorers = [];
	userGoals = 0;
	userAssists = 0;
	userPasses = 0;
	userTackles = 0;
	forfeited = false;
	finished = false;
	resultPending = null;
	paused = false;
	cam = "broadcast";
	shake = 0;
	time = 0;
	acc = 0;
	lastTs = 0;
	hudAcc = 0;
	stepCount = 0;
	playAge = 0;
	fw = 72;
	fh = 48;
	h;
	hp;
	hn;
	fluidBytes;
	fluidTex;
	reflEvery = 0;
	recSlots;
	recI = 0;
	recN = 0;
	replayT = 0;
	trailPts = [];
	boardCtx = null;
	boardTex = null;
	radar = null;
	flags = {
		reflection: true,
		bloom: true,
		grade: true,
		grass: true,
		cloth: true,
		fluid: true,
		shadows: true,
		anisotropic: true
	};
	onHud;
	onFinish;
	home;
	away;
	captainId;
	captainName;
	onKeyDown;
	onKeyUp;
	onBlur;
	onResize;
	constructor(opts) {
		this.onHud = opts.onHud;
		this.onFinish = opts.onFinish;
		this.home = opts.home;
		this.away = opts.away;
		this.captainId = opts.homeXI[6]?.id ?? "cap";
		this.captainName = opts.homeXI[6]?.name ?? "Captain";
		this.low = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 820;
		for (let team = 0; team < 2; team++) {
			const xi = team === 0 ? opts.homeXI : opts.awayXI;
			for (let slot = 0; slot < 11; slot++) {
				const src = xi[slot] ?? {
					id: `f${team}${slot}`,
					name: "Player",
					role: FORM[slot].role,
					ovr: 70
				};
				const hsh = hash(src.name);
				this.players.push({
					index: this.players.length,
					team,
					slot,
					role: src.role,
					name: src.name,
					id: src.id,
					ovr: src.ovr,
					x: 0,
					z: 0,
					vx: 0,
					vz: 0,
					yaw: 0,
					yawRate: 0,
					speed: 0,
					stamina: 100,
					clip: "idle",
					phase: hsh % 100 / 100,
					blend: 1,
					stride: .1,
					arm: .1,
					lean: .04,
					kickT: -1,
					kickFoot: 0,
					diveT: -1,
					diveDir: 1,
					tackleT: -1,
					grace: 0,
					hold: 0,
					aimx: 0,
					aimz: 0,
					lockL: false,
					lockR: false,
					llx: 0,
					llz: 0,
					lrx: 0,
					lrz: 0,
					warpX: 0,
					warpY: .2,
					warpZ: 0,
					skin: SKIN[hsh % SKIN.length],
					hair: HAIR[(hsh >> 4) % HAIR.length]
				});
			}
		}
		this.renderer = new WebGLRenderer({
			antialias: !this.low,
			alpha: false,
			powerPreference: "high-performance",
			preserveDrawingBuffer: true
		});
		this.renderer.outputColorSpace = SRGBColorSpace;
		this.renderer.toneMapping = 4;
		this.renderer.toneMappingExposure = 1.05;
		this.renderer.setClearColor(461584, 1);
		this.renderer.domElement.style.width = "100%";
		this.renderer.domElement.style.height = "100%";
		this.renderer.domElement.style.display = "block";
		this.renderer.domElement.style.touchAction = "none";
		opts.host.appendChild(this.renderer.domElement);
		this.scene.background = new Color(461584);
		this.scene.fog = new Fog(461584, 55, 190);
		this.scene.add(new HemisphereLight(0xc9d7ef, 1056788, .95));
		this.scene.add(new AmbientLight(9347256, .38));
		const moon = new DirectionalLight(0xfff4e0, 2.15);
		moon.position.set(-28, 42, 18);
		this.scene.add(moon);
		const spotA = new SpotLight(0xfff6e5, 46, 150, .62, .55, 1);
		spotA.position.set(-38, 32, 30);
		spotA.target.position.set(0, 0, 8);
		this.scene.add(spotA, spotA.target);
		const spotB = new SpotLight(0xfff6e5, 46, 150, .62, .55, 1);
		spotB.position.set(38, 32, -30);
		spotB.target.position.set(0, 0, -8);
		this.scene.add(spotB, spotB.target);
		this.h = new Float32Array(this.fw * this.fh);
		this.hp = new Float32Array(this.fw * this.fh);
		this.hn = new Float32Array(this.fw * this.fh);
		this.fluidBytes = new Uint8Array(this.fw * this.fh);
		this.fluidTex = new DataTexture(this.fluidBytes, this.fw, this.fh, RedFormat);
		this.fluidTex.colorSpace = "";
		this.fluidTex.wrapS = this.fluidTex.wrapT = ClampToEdgeWrapping;
		this.fluidTex.magFilter = LinearFilter;
		this.fluidTex.minFilter = LinearFilter;
		this.fluidTex.needsUpdate = true;
		const rw = this.low ? 384 : 640;
		const rh = this.low ? 216 : 360;
		this.reflTarget = new WebGLRenderTarget(rw, rh, { samples: 0 });
		this.reflTarget.texture.colorSpace = "";
		this.pitchMat = new ShaderMaterial({
			uniforms: {
				tRefl: { value: this.reflTarget.texture },
				tFluid: { value: this.fluidTex },
				uRes: { value: this.uRes },
				uCam: { value: new Vector3() },
				uWet: { value: 1 },
				uAniso: { value: 1 }
			},
			vertexShader: PITCH_VERT,
			fragmentShader: PITCH_FRAG
		});
		const pitch = new Mesh(new PlaneGeometry(84, 120), this.pitchMat);
		pitch.rotation.x = -Math.PI / 2;
		pitch.position.y = .02;
		this.scene.add(pitch);
		const apron = new Mesh(new PlaneGeometry(220, 220), new MeshStandardMaterial({
			color: 1054224,
			roughness: 1
		}));
		apron.rotation.x = -Math.PI / 2;
		apron.position.y = 0;
		this.scene.add(apron);
		this.grass = this.makeGrass();
		this.scene.add(this.grass);
		this.makePlayers(opts.home.kit, opts.away.kit, opts.home.gk, opts.away.gk);
		this.shadows = this.makeShadows();
		this.scene.add(this.shadows);
		this.makeStadium(opts.home.short, opts.away.short);
		this.makeGoals();
		this.ballMesh = this.makeBall();
		this.scene.add(this.ballMesh);
		this.marker = new Mesh(new ConeGeometry(.16, .28, 5), new MeshBasicMaterial({ color: 0xd6ff3f }));
		this.scene.add(this.marker);
		this.ring = new Mesh(new RingGeometry(.46, .58, 24), new MeshBasicMaterial({
			color: 0xd6ff3f,
			side: 2,
			transparent: true,
			opacity: .9
		}));
		this.ring.rotation.x = -Math.PI / 2;
		this.scene.add(this.ring);
		this.trailArr = /* @__PURE__ */ new Float32Array(48);
		const trailGeo = new BufferGeometry();
		trailGeo.setAttribute("position", new BufferAttribute(this.trailArr, 3));
		this.trail = new Line(trailGeo, new LineBasicMaterial({
			color: 0xd6ff3f,
			transparent: true,
			opacity: .85
		}));
		this.scene.add(this.trail);
		this.sprayArr = /* @__PURE__ */ new Float32Array(270);
		const sprayGeo = new BufferGeometry();
		sprayGeo.setAttribute("position", new BufferAttribute(this.sprayArr, 3));
		this.spray = new Points(sprayGeo, new PointsMaterial({
			color: 0xdff8ea,
			size: .08,
			transparent: true,
			opacity: .75,
			depthWrite: false
		}));
		this.scene.add(this.spray);
		for (let i = 0; i < 90; i++) this.drops.push({
			x: 0,
			y: -5,
			z: 0,
			vx: 0,
			vy: 0,
			vz: 0,
			life: 0
		});
		this.recSlots = Array.from({ length: 180 }, () => /* @__PURE__ */ new Float32Array(69));
		this.composer = new EffectComposer(this.renderer);
		this.composer.addPass(new RenderPass(this.scene, this.camera));
		this.bloom = new UnrealBloomPass(new Vector2(800, 450), .42, .48, .84);
		this.composer.addPass(this.bloom);
		this.grade = new ShaderPass(GRADE_SHADER);
		this.composer.addPass(this.grade);
		this.composer.addPass(new OutputPass());
		this.onKeyDown = (e) => {
			this.keys.add(e.code);
			if ([
				"ArrowUp",
				"ArrowDown",
				"ArrowLeft",
				"ArrowRight",
				"Space"
			].includes(e.code)) e.preventDefault();
			getAudio().unlock();
		};
		this.onKeyUp = (e) => this.keys.delete(e.code);
		this.onBlur = () => this.keys.clear();
		this.onResize = () => this.resize(opts.host);
		window.addEventListener("keydown", this.onKeyDown);
		window.addEventListener("keyup", this.onKeyUp);
		window.addEventListener("blur", this.onBlur);
		window.addEventListener("resize", this.onResize);
		this.resize(opts.host);
		window.__controlsTest = {
			getYaw: () => this.players[this.control]?.yaw ?? 0,
			getSpeed: () => this.players[this.control]?.speed ?? 0,
			setKeys: (codes) => {
				this.forced = new Set(codes);
			},
			setSteer: (v) => {
				this.steerOverride = v;
			}
		};
		this.kickoff(0);
		this.emitHud(true);
		this.lastTs = performance.now();
		this.raf = requestAnimationFrame(this.frame);
	}
	setRadar(c) {
		this.radar = c;
	}
	setStick(x, y, on) {
		this.stick.x = x;
		this.stick.y = y;
		this.stick.on = on;
	}
	setSprint(v) {
		this.btnSprint = v;
	}
	shootDown() {
		this.charging = true;
		this.charge = Math.max(this.charge, .06);
	}
	shootUp() {
		if (!this.charging) return;
		this.charging = false;
		this.releaseShoot();
	}
	pass(through) {
		if (this.paused || this.mode !== "play") return;
		const p = this.players[this.control];
		if (this.possTeam === 0 && this.possSlot === p.slot) this.userPass(p, through);
		else if (this.possTeam === 0) this.callT = 1.5;
		else this.switchPlayer();
	}
	tackle() {
		if (this.paused || this.mode !== "play") return;
		const p = this.players[this.control];
		if (this.possTeam === 0 && this.possSlot === p.slot) return;
		p.tackleT = 0;
		if (this.possTeam === 1) {
			const c = this.player(1, this.possSlot);
			const d = Math.hypot(c.x - p.x, c.z - p.z);
			const fx = -Math.sin(p.yaw);
			const fz = -Math.cos(p.yaw);
			const facing = fx * (c.x - p.x) + fz * (c.z - p.z);
			if (d < 1.75 && facing > 0) {
				if (Math.random() < .58 + (p.ovr - c.ovr) / 220) {
					this.possTeam = -1;
					this.ball.vx = fx * 7 + (Math.random() - .5) * 2;
					this.ball.vz = fz * 7;
					this.ball.vy = .6;
					this.ball.grace = .25;
					c.grace = .35;
					this.userTackles += 1;
					this.shake = Math.min(.6, this.shake + .25);
					getAudio().kick();
				}
			}
		}
	}
	switchPlayer() {
		if (this.paused) return;
		let best = this.control;
		let bestD = 1e9;
		for (const p of this.players) {
			if (p.team !== 0 || p.role === "GK" || p.index === this.control) continue;
			const d = Math.hypot(p.x - this.ball.x, p.z - this.ball.z);
			if (d < bestD) {
				bestD = d;
				best = p.index;
			}
		}
		this.control = best;
		this.pendingSwitch = -1;
	}
	cycleCam() {
		this.cam = this.cam === "broadcast" ? "follow" : this.cam === "follow" ? "tactical" : "broadcast";
		this.emitHud(true);
	}
	setPaused(v) {
		this.paused = v;
		this.emitHud(true);
	}
	togglePause() {
		this.setPaused(!this.paused);
	}
	setFlag(k, v) {
		this.flags[k] = v;
		this.emitHud(true);
	}
	skipCinematic() {
		if (this.mode === "replay") this.kickoff(this.homeScore > this.awayScore ? 1 : 0);
		if (this.mode === "half" && this.modeT > .4) this.beginSecondHalf();
	}
	forfeit() {
		this.homeScore = 0;
		this.awayScore = 3;
		this.forfeited = true;
		this.finish();
	}
	dispose() {
		this.alive = false;
		cancelAnimationFrame(this.raf);
		window.removeEventListener("keydown", this.onKeyDown);
		window.removeEventListener("keyup", this.onKeyUp);
		window.removeEventListener("blur", this.onBlur);
		window.removeEventListener("resize", this.onResize);
		if (window.__controlsTest?.getYaw) delete window.__controlsTest;
		this.renderer.domElement.remove();
		this.composer.dispose();
		this.reflTarget.dispose();
		this.fluidTex.dispose();
		this.renderer.dispose();
		getAudio().setCrowd(.02);
	}
	frame = (ts) => {
		if (!this.alive) return;
		const dt = Math.min(.05, (ts - this.lastTs) / 1e3 || .016);
		this.lastTs = ts;
		this.time += dt;
		this.uTime.value = this.time;
		this.sampleEdges();
		if (!this.paused && this.mode !== "full") {
			this.acc += dt;
			let guard = 0;
			while (this.acc >= 1 / 60 && guard++ < 4) {
				this.sim(1 / 60);
				this.acc -= 1 / 60;
			}
		}
		this.pose();
		this.updateCamera(dt);
		this.renderScene();
		this.drawRadar();
		this.hudAcc += dt;
		if (this.hudAcc > .12) {
			this.hudAcc = 0;
			this.emitHud(false);
		}
		this.raf = requestAnimationFrame(this.frame);
	};
	resize(host) {
		const w = Math.max(2, host.clientWidth || window.innerWidth);
		const h = Math.max(2, host.clientHeight || window.innerHeight);
		const dpr = Math.min(window.devicePixelRatio || 1, this.low ? 1.3 : 1.65);
		this.renderer.setPixelRatio(dpr);
		this.renderer.setSize(w, h, false);
		this.composer.setPixelRatio(dpr);
		this.composer.setSize(w, h);
		this.camera.aspect = w / h;
		this.camera.updateProjectionMatrix();
		this.uRes.set(this.renderer.domElement.width, this.renderer.domElement.height);
	}
	att(team) {
		const homeNeg = this.half === 1;
		return team === 0 ? homeNeg ? -1 : 1 : homeNeg ? 1 : -1;
	}
	player(team, slot) {
		return this.players[team * 11 + slot];
	}
	held(code) {
		return this.forced ? this.forced.has(code) : this.keys.has(code);
	}
	sampleEdges() {
		let ix = 0;
		let iy = 0;
		if (this.held("KeyA") || this.held("ArrowLeft")) ix -= 1;
		if (this.held("KeyD") || this.held("ArrowRight")) ix += 1;
		if (this.held("KeyW") || this.held("ArrowUp")) iy += 1;
		if (this.held("KeyS") || this.held("ArrowDown")) iy -= 1;
		if (this.steerOverride !== null) ix = -this.steerOverride;
		if (this.stick.on && !this.forced) {
			ix = this.stick.x;
			iy = this.stick.y;
		}
		const m = Math.hypot(ix, iy);
		if (m > 1) {
			ix /= m;
			iy /= m;
		}
		this.ix = ix;
		this.iy = iy;
		const shoot = this.held("KeyJ");
		if (shoot && !this.keyShootWas) this.shootDown();
		if (!shoot && this.keyShootWas) this.shootUp();
		this.keyShootWas = shoot;
		const pass = this.held("KeyK");
		if (pass && !this.keyPassWas) this.pass(false);
		this.keyPassWas = pass;
		const thru = this.held("KeyL");
		if (thru && !this.keyThruWas) this.pass(true);
		this.keyThruWas = thru;
		const tack = this.held("KeyE") || this.held("Space");
		if (tack && !this.keyTackWas) this.tackle();
		this.keyTackWas = tack;
		const sw = this.held("KeyQ");
		if (sw && !this.keySwWas) this.switchPlayer();
		this.keySwWas = sw;
		const cam = this.held("KeyC");
		if (cam && !this.keyCamWas) this.cycleCam();
		this.keyCamWas = cam;
		const esc = this.held("Escape");
		if (esc && !this.keyEscWas) this.togglePause();
		this.keyEscWas = esc;
	}
	sim(dt) {
		this.modeT += dt;
		if (this.bannerT > 0) this.bannerT -= dt;
		if (this.mode === "half") {
			if (this.modeT > 2.8) this.beginSecondHalf();
			return;
		}
		if (this.mode === "replay") {
			this.replayT += dt;
			this.applyReplay();
			if (this.replayT > 3.15) {
				const kick = this.scorers.length ? this.scorers[this.scorers.length - 1].team === 0 ? 1 : 0 : 0;
				this.kickoff(kick);
			}
			return;
		}
		if (this.mode === "goal") {
			this.dampBall(dt);
			this.stepCloth(dt);
			if (this.modeT > 1.55) {
				this.mode = "replay";
				this.replayT = 0;
				this.banner = "REPLAY";
				this.bannerT = 3;
			}
			return;
		}
		if (this.mode !== "play") return;
		this.elapsed += dt;
		this.playAge += dt;
		this.callT = Math.max(0, this.callT - dt);
		const minute = this.elapsed / MATCH_LEN * 90;
		if (this.half === 1 && minute >= 45) {
			this.mode = "half";
			this.modeT = 0;
			this.banner = "HALF TIME";
			this.bannerT = 2.8;
			getAudio().whistle();
			this.emitHud(true);
			return;
		}
		if (this.half === 2 && this.elapsed >= MATCH_LEN) {
			if (!(this.possTeam < 0 && Math.hypot(this.ball.vx, this.ball.vz) > 14 && Math.abs(this.ball.z) < HL) || this.elapsed > 153.5) {
				this.finish();
				return;
			}
		}
		if (this.charging) this.charge = Math.min(1, this.charge + dt / .5);
		if (this.flags.fluid) this.stepFluid(dt);
		if (this.flags.cloth) this.stepCloth(dt);
		this.stepDrops(dt);
		for (const p of this.players) {
			p.grace = Math.max(0, p.grace - dt);
			if (p.kickT >= 0) {
				p.kickT += dt;
				if (p.kickT > .48) p.kickT = -1;
			}
			if (p.diveT >= 0) {
				p.diveT += dt;
				if (p.diveT > .7) p.diveT = -1;
			}
			if (p.tackleT >= 0) {
				p.tackleT += dt;
				if (p.tackleT > .42) p.tackleT = -1;
			}
			this.decide(p, dt);
			this.integrate(p, dt);
			this.matchMotion(p, dt);
		}
		this.separate(dt);
		if (this.possTeam >= 0) this.stickBall(dt);
		else {
			this.integrateBall(dt);
			this.collidePitch();
			this.tryControl();
		}
		this.rules();
		this.stepCount++;
		if (this.stepCount % 2 === 0) this.record();
		const excitement = .22 + Math.abs(this.ball.z) / HL * .25 + Math.min(.3, Math.hypot(this.ball.vx, this.ball.vz) / 80);
		getAudio().setCrowd(excitement);
	}
	decide(p, dt) {
		if (p.index === this.control && p.team === 0 && this.mode === "play") {
			this.driveUser(p);
			return;
		}
		if (p.role === "GK") {
			this.driveGk(p, dt);
			return;
		}
		if (this.possTeam === p.team && this.possSlot === p.slot) {
			p.hold += dt;
			this.carrierAI(p);
			return;
		}
		p.hold = 0;
		const pressing = this.isPresser(p);
		if (this.possTeam !== p.team && pressing) {
			p.aimx = this.ball.x;
			p.aimz = this.ball.z;
			const d = Math.hypot(p.aimx - p.x, p.aimz - p.z);
			this.steerTo(p, d < 16 ? this.sprintSpeed(p) : this.jogSpeed(p));
			return;
		}
		const f = this.formation(p.team, p.slot);
		if (this.possTeam === p.team) {
			const a = this.att(p.team);
			p.aimx = f.x + clamp(this.ball.x * .15, -6, 6);
			p.aimz = f.z + a * (p.role === "FWD" ? 4 : 1.5);
		} else {
			p.aimx = f.x;
			p.aimz = f.z - this.att(p.team) * 3;
		}
		this.steerTo(p, this.jogSpeed(p) * .92);
	}
	driveUser(p) {
		const a = this.att(0);
		const rx = -a;
		const fz = a;
		if (Math.hypot(this.ix, this.iy) > .08) {
			let dx = rx * this.ix;
			let dz = fz * this.iy;
			const l = Math.hypot(dx, dz) || 1;
			dx /= l;
			dz /= l;
			const sprint = (this.btnSprint || this.held("ShiftLeft") || this.held("ShiftRight")) && p.stamina > 6;
			const maxS = (sprint ? this.sprintSpeed(p) : this.jogSpeed(p)) * (p.stamina < 22 ? .78 : 1);
			this.seek(p, dx * maxS, dz * maxS, sprint);
		} else {
			this.seek(p, 0, 0, false);
			const face = Math.atan2(0, -a);
			this.turnToward(p, this.possSlot === p.slot && this.possTeam === 0 ? face : this.yawTo(this.ball.x - p.x, this.ball.z - p.z));
		}
	}
	driveGk(p, dt) {
		if (this.possTeam === p.team && this.possSlot === p.slot) {
			p.hold += dt;
			if (p.hold > .85 && p.team === 1) this.punt(p);
			else if (p.hold > 1.15 && p.team === 0) this.punt(p);
			else this.seek(p, 0, 0, false);
			return;
		}
		p.hold = 0;
		const ownZ = -this.att(p.team) * HL;
		const pred = this.predict(ownZ);
		const tx = pred ? clamp(pred.x, -3.15, 3.15) : clamp(this.ball.x * .2, -2.1, 2.1);
		const tz = ownZ - this.att(p.team) * 1.05;
		p.aimx = tx;
		p.aimz = tz;
		const urg = pred && pred.on ? clamp(1.5 - pred.t, .4, 1.7) : .55;
		this.steerTo(p, this.jogSpeed(p) * urg);
		if (pred && pred.on && pred.t < .5 && Math.hypot(this.ball.vx, this.ball.vy, this.ball.vz) > 10 && p.diveT < 0) {
			p.diveT = .001;
			p.diveDir = Math.sign(pred.x - p.x) || 1;
			p.x += p.diveDir * 1.6 * dt * 8;
		}
		if (p.diveT >= 0 && p.diveT < .45) p.x += p.diveDir * 4.2 * dt;
	}
	carrierAI(p) {
		const a = this.att(p.team);
		const goalZ = a * HL;
		const dist = Math.hypot(p.x, goalZ - p.z);
		const opp = this.nearestOpp(p);
		const oppD = opp ? Math.hypot(opp.x - p.x, opp.z - p.z) : 99;
		if (this.playAge < .35) {
			p.aimx = p.x;
			p.aimz = p.z + a * 3;
			this.steerTo(p, this.jogSpeed(p));
			return;
		}
		if (dist < 22 && Math.abs(p.x) < 17 && oppD > 1.8 && Math.random() < (dist < 14 ? .55 : .28)) {
			const err = (1 - p.ovr / 100) * 3.4;
			this.takeShot(p, (Math.random() - .5) * err, .55 + Math.random() * .4, (Math.random() - .5) * (.4 + (100 - p.ovr) / 80));
			return;
		}
		if (oppD < 3.5 || this.callT > 0 && p.team === 0) {
			if (this.tryPass(p)) return;
		}
		let ax = -p.x * .05;
		let az = a;
		if (opp && oppD < 8) ax += Math.sign(p.x - opp.x || 1) * .85;
		const l = Math.hypot(ax, az) || 1;
		p.aimx = p.x + ax / l * 5;
		p.aimz = p.z + az / l * 5;
		this.steerTo(p, oppD > 5 ? this.sprintSpeed(p) : this.jogSpeed(p));
	}
	isPresser(p) {
		let rank = 0;
		const d0 = Math.hypot(p.x - this.ball.x, p.z - this.ball.z);
		for (const o of this.players) {
			if (o.team !== p.team || o.role === "GK" || o.index === p.index) continue;
			if (Math.hypot(o.x - this.ball.x, o.z - this.ball.z) < d0 - .01) rank++;
		}
		return rank < 2;
	}
	nearestOpp(p) {
		let best = null;
		let bestD = 1e9;
		for (const o of this.players) {
			if (o.team === p.team) continue;
			const d = Math.hypot(o.x - p.x, o.z - p.z);
			if (d < bestD) {
				bestD = d;
				best = o;
			}
		}
		return best;
	}
	formation(team, slot) {
		const f = FORM[slot];
		const a = this.att(team);
		const own = -a * HL;
		let z = own + (a * HL - own) * f.depth;
		let x = f.lane * 28;
		x += clamp(this.ball.x * .32, -12, 12);
		z = clamp(z, -50.5, 50.5);
		x = clamp(x, -32.5, 32.5);
		return {
			x,
			z
		};
	}
	jogSpeed(p) {
		return 4.35 * (.84 + p.ovr / 240);
	}
	sprintSpeed(p) {
		return 6.85 * (.86 + p.ovr / 260);
	}
	steerTo(p, speed) {
		let dx = p.aimx - p.x;
		let dz = p.aimz - p.z;
		const d = Math.hypot(dx, dz);
		if (d < .45) this.seek(p, 0, 0, false);
		else {
			dx /= d;
			dz /= d;
			this.seek(p, dx * speed, dz * speed, speed > 5.4);
		}
	}
	seek(p, tvx, tvz, sprint) {
		const accel = 22;
		const dt = 1 / 60;
		p.vx += clamp(tvx - p.vx, -22 * dt, accel * dt);
		p.vz += clamp(tvz - p.vz, -22 * dt, accel * dt);
		if (sprint) p.stamina = Math.max(0, p.stamina - 16 * dt);
		else p.stamina = Math.min(100, p.stamina + 7 * dt);
		if (Math.hypot(tvx, tvz) > .4) this.turnToward(p, this.yawTo(tvx, tvz));
	}
	yawTo(vx, vz) {
		return Math.atan2(-vx, -vz);
	}
	turnToward(p, target) {
		const dt = 1 / 60;
		const applied = clamp(angDiff(target, p.yaw), -.18333333333333332, 11 * dt);
		p.yawRate = applied / dt;
		p.yaw += applied;
	}
	integrate(p, dt) {
		if (p.kickT >= 0 && p.kickT < .22 && this.possTeam < 0) {
			const dx = p.warpX - p.x;
			const dz = p.warpZ - p.z;
			const d = Math.hypot(dx, dz);
			if (d > .08 && d < 2.4) {
				p.x += dx / d * Math.min(d, 2.4 * dt);
				p.z += dz / d * Math.min(d, 2.4 * dt);
			}
		}
		p.x += p.vx * dt;
		p.z += p.vz * dt;
		p.x = clamp(p.x, -35.5, 35.5);
		p.z = clamp(p.z, -53.7, 53.7);
		if (p.role === "GK") {
			const ownZ = -this.att(p.team) * HL;
			const a = this.att(p.team);
			const inner = ownZ + a * 7.5;
			const line = ownZ + a * .7;
			p.z = clamp(p.z, Math.min(inner, line), Math.max(inner, line));
			p.x = clamp(p.x, -7.5, 7.5);
		}
		p.speed = Math.hypot(p.vx, p.vz);
	}
	matchMotion(p, dt) {
		let best = CLIPS[0];
		let bestC = 1e9;
		for (const c of CLIPS) {
			let cost = Math.abs(c.speed - p.speed) * .62 + Math.abs(c.turn - p.yawRate) * .38;
			if (c.id === p.clip) cost -= .32;
			if (cost < bestC) {
				bestC = cost;
				best = c;
			}
		}
		if (best.id !== p.clip) {
			p.clip = best.id;
			p.blend = 0;
		}
		p.blend = Math.min(1, p.blend + dt / .16);
		p.phase = (p.phase + dt / best.dur) % 1;
		const k = Math.min(1, dt * 8);
		p.stride += (best.stride - p.stride) * k;
		p.arm += (best.arm - p.arm) * k;
		p.lean += (best.lean - p.lean) * k;
	}
	separate(_dt) {
		for (let i = 0; i < this.players.length; i++) for (let j = i + 1; j < this.players.length; j++) {
			const a = this.players[i];
			const b = this.players[j];
			let dx = b.x - a.x;
			let dz = b.z - a.z;
			const d = Math.hypot(dx, dz);
			const min = .78;
			if (d > .001 && d < min) {
				dx /= d;
				dz /= d;
				const push = (min - d) * .5;
				if (a.role !== "GK") {
					a.x -= dx * push;
					a.z -= dz * push;
				}
				if (b.role !== "GK") {
					b.x += dx * push;
					b.z += dz * push;
				}
			}
		}
	}
	stickBall(_dt) {
		const p = this.player(this.possTeam, this.possSlot);
		const fx = -Math.sin(p.yaw);
		const fz = -Math.cos(p.yaw);
		const side = Math.sin(p.phase * Math.PI * 2);
		this.ball.x = p.x + fx * .62 + Math.cos(p.yaw) * side * .12;
		this.ball.z = p.z + fz * .62 - Math.sin(p.yaw) * side * .12;
		this.ball.y = .18 + Math.max(0, side) * .05;
		this.ball.vx = p.vx;
		this.ball.vz = p.vz;
		this.ball.vy = 0;
		this.ball.ox = fz * 8;
		this.ball.oy = 2;
		this.ball.oz = -fx * 8;
		this.ball.x = clamp(this.ball.x, -33.7, 33.7);
		this.ball.z = clamp(this.ball.z, -52.2, 52.2);
	}
	integrateBall(dt) {
		const { ball } = this;
		const k = .0048;
		const ax = (ball.oy * ball.vz - ball.oz * ball.vy) * k;
		const ay = (ball.oz * ball.vx - ball.ox * ball.vz) * k - 9.81;
		const az = (ball.ox * ball.vy - ball.oy * ball.vx) * k;
		ball.vx += ax * dt;
		ball.vy += ay * dt;
		ball.vz += az * dt;
		const sp = Math.hypot(ball.vx, ball.vy, ball.vz);
		const drag = Math.max(0, 1 - (.04 + sp * .0035) * dt);
		ball.vx *= drag;
		ball.vy *= drag;
		ball.vz *= drag;
		ball.ox *= 1 - .35 * dt;
		ball.oy *= 1 - .35 * dt;
		ball.oz *= 1 - .35 * dt;
		ball.x += ball.vx * dt;
		ball.y += ball.vy * dt;
		ball.z += ball.vz * dt;
		ball.grace = Math.max(0, ball.grace - dt);
		if (ball.y < R) {
			const impact = Math.max(0, -ball.vy);
			ball.y = R;
			ball.vy = impact * (impact > 2.2 ? .55 : .28);
			ball.vx *= .99;
			ball.vz *= .99;
			if (impact > 1.6 && this.flags.fluid) this.splash(ball.x, ball.z, Math.min(1, impact / 12));
			if (impact > 2.2) this.spawnSpray(ball.x, ball.y, ball.z, impact);
		}
		const w = Math.hypot(ball.ox, ball.oy, ball.oz);
		if (w > .05) {
			this.dir.set(ball.ox / w, ball.oy / w, ball.oz / w);
			const q = new Quaternion().setFromAxisAngle(this.dir, w * dt);
			this.ballSpin.premultiply(q);
		}
	}
	dampBall(dt) {
		this.ball.vx *= 1 - dt * 1.5;
		this.ball.vy -= 9.81 * dt;
		this.ball.vz *= 1 - dt * 1.2;
		this.ball.x += this.ball.vx * dt;
		this.ball.y += this.ball.vy * dt;
		this.ball.z += this.ball.vz * dt;
		if (this.ball.y < R) {
			this.ball.y = R;
			this.ball.vy *= -.2;
		}
		this.ball.x = clamp(this.ball.x, -4.2, 4.2);
	}
	collidePitch() {
		const b = this.ball;
		const posts = [
			[-3.66, HL],
			[3.66, HL],
			[-3.66, -52.5],
			[3.66, -52.5]
		];
		for (const [cx, cz] of posts) {
			const dx = b.x - cx;
			const dz = b.z - cz;
			const d = Math.hypot(dx, dz);
			const min = .22999999999999998;
			if (d < min && d > 1e-4 && b.y < 2.5) {
				const nx = dx / d;
				const nz = dz / d;
				b.x += nx * (min - d);
				b.z += nz * (min - d);
				const vn = b.vx * nx + b.vz * nz;
				if (vn < 0) {
					b.vx -= 1.7 * vn * nx;
					b.vz -= 1.7 * vn * nz;
					getAudio().post();
					this.shake = Math.min(.7, this.shake + .3);
				}
			}
		}
		for (const gz of [HL, -52.5]) if (Math.abs(b.z - gz) < .22 && b.y > 2.25 && b.y < 2.7 && Math.abs(b.x) < 3.8) {
			b.y = b.vy > 0 ? 2.3 : 2.56;
			b.vy *= -.55;
			getAudio().post();
		}
	}
	tryControl() {
		if (this.ball.grace > 0 || this.ball.y > 1.55) return;
		let best = null;
		let bestD = 1e9;
		for (const p of this.players) {
			if (p.grace > 0) continue;
			const d = Math.hypot(p.x - this.ball.x, p.z - this.ball.z);
			if (d < (p.role === "GK" ? p.diveT >= 0 ? 1.65 : 1.2 : p.index === this.control ? 1.05 : .88) && d < bestD) {
				if (p.role === "GK") {
					const ownZ = -this.att(p.team) * HL;
					if (Math.abs(p.z - ownZ) > 12 && p.diveT < 0) continue;
				}
				best = p;
				bestD = d;
			}
		}
		if (!best) return;
		const sp = Math.hypot(this.ball.vx, this.ball.vy, this.ball.vz);
		if (best.role === "GK" && sp > 15 && Math.abs(this.ball.x) > 1.4) {
			this.ball.vz = this.att(best.team) * 9;
			this.ball.vx += (Math.random() - .5) * 5;
			this.ball.vy = 3.2;
			this.ball.grace = .45;
			best.grace = .2;
			getAudio().kick();
			return;
		}
		if (sp > 13 && best.role !== "GK") {
			const toX = best.x - this.ball.x;
			const toZ = best.z - this.ball.z;
			if (this.ball.vx * toX + this.ball.vz * toZ > 0) return;
		}
		this.possTeam = best.team;
		this.possSlot = best.slot;
		this.lastTeam = best.team;
		this.lastSlot = best.slot;
		if (this.pendingSwitch === best.index) this.control = best.index;
		if (best.team === 0 && this.possTeam === 0 && this.assistIdx >= 0) {}
	}
	rules() {
		const b = this.ball;
		if (this.possTeam >= 0) {
			if (Math.abs(b.z) > 52.45 && Math.abs(b.x) < 3.66 && b.y < 2.44) this.score();
			return;
		}
		if (Math.abs(b.z) > HL && Math.abs(b.x) < 3.66 && b.y < 2.44) {
			this.score();
			return;
		}
		if (Math.abs(b.z) > 52.65 && Math.abs(b.x) >= 3.66 && Math.abs(b.x) < 36) {
			this.goalLineOut();
			return;
		}
		if (Math.abs(b.x) > 34.15) this.throwIn();
		if (Math.abs(b.z) > 54.3 && Math.abs(b.x) < 3.66) b.vz *= .8;
	}
	score() {
		const scoring = this.ball.z > 0 === this.att(0) > 0 ? 0 : 1;
		if (scoring === 0) this.homeScore += 1;
		else this.awayScore += 1;
		const scorer = this.players[(this.lastTeam < 0 ? scoring : this.lastTeam) * 11 + Math.max(0, this.lastSlot)];
		const minute = Math.max(1, Math.round(this.elapsed / MATCH_LEN * 90));
		this.scorers.push({
			team: scoring,
			name: scorer.name,
			minute
		});
		if (scoring === 0 && scorer.index === this.control) this.userGoals += 1;
		if (this.assistIdx >= 0 && this.elapsed - this.assistT < 7) {
			const a = this.players[this.assistIdx];
			if (a && a.team === scoring && a.index !== scorer.index && a.index === this.control) this.userAssists += 1;
		}
		this.possTeam = -1;
		this.banner = `GOAL  ${scorer.name}`;
		this.bannerT = 2.4;
		this.mode = "goal";
		this.modeT = 0;
		this.shake = 1;
		getAudio().goal();
		getAudio().net();
		getAudio().setCrowd(1);
		this.redrawBoard();
		this.emitHud(true);
	}
	goalLineOut() {
		const endPos = this.ball.z > 0;
		const attacking = endPos === this.att(0) > 0 ? 0 : 1;
		if (this.lastTeam === attacking) {
			const def = attacking === 0 ? 1 : 0;
			this.placeGoalKick(def);
			this.banner = "GOAL KICK";
		} else {
			this.placeCorner(attacking, Math.sign(this.ball.x) || 1, endPos ? 1 : -1);
			this.banner = "CORNER";
		}
		this.bannerT = 1.1;
		this.playAge = 0;
	}
	throwIn() {
		const side = Math.sign(this.ball.x) || 1;
		const team = this.lastTeam === 0 ? 1 : 0;
		const z = clamp(this.ball.z, -50.5, 50.5);
		const x = side * 33.7;
		let best = this.player(team, 6);
		let bestD = 1e9;
		for (const p of this.players) {
			if (p.team !== team || p.role === "GK") continue;
			const d = Math.hypot(p.x - x, p.z - z);
			if (d < bestD) {
				bestD = d;
				best = p;
			}
		}
		best.x = x - side * .4;
		best.z = z;
		best.vx = 0;
		best.vz = 0;
		best.yaw = this.yawTo(-side, 0);
		this.ball.x = x;
		this.ball.y = .2;
		this.ball.z = z;
		this.ball.vx = this.ball.vy = this.ball.vz = 0;
		this.possTeam = team;
		this.possSlot = best.slot;
		this.banner = "THROW IN";
		this.bannerT = 1;
		this.playAge = 0;
	}
	placeGoalKick(team) {
		const a = this.att(team);
		const own = -a * HL;
		const gk = this.player(team, 0);
		gk.x = 0;
		gk.z = own - a * 5.2;
		gk.vx = 0;
		gk.vz = 0;
		gk.yaw = this.yawTo(0, a);
		this.ball.x = 0;
		this.ball.y = .2;
		this.ball.z = own - a * 4.6;
		this.ball.vx = this.ball.vy = this.ball.vz = 0;
		this.possTeam = team;
		this.possSlot = 0;
		this.scatter(false);
	}
	placeCorner(team, side, endSign) {
		const x = side * 33.4;
		const z = endSign * 51.9;
		const taker = this.player(team, 9);
		taker.x = x - side * .5;
		taker.z = z - endSign * .4;
		taker.vx = 0;
		taker.vz = 0;
		taker.yaw = this.yawTo(-taker.x, -taker.z);
		this.ball.x = x;
		this.ball.y = .2;
		this.ball.z = z;
		this.ball.vx = this.ball.vy = this.ball.vz = 0;
		this.possTeam = team;
		this.possSlot = taker.slot;
	}
	releaseShoot() {
		if (this.paused || this.mode !== "play") {
			this.charge = 0;
			return;
		}
		const p = this.players[this.control];
		const power = this.charge < .14 ? .48 : this.charge;
		this.charge = 0;
		if (this.possTeam === 0 && this.possSlot === p.slot) {
			this.takeShot(p, this.ix * 3.15, power, this.ix * (.45 + power * .55));
			return;
		}
		const d = Math.hypot(p.x - this.ball.x, p.z - this.ball.z);
		if (this.possTeam < 0 && d < 1.5 && this.ball.y < 1.4) {
			const a = this.att(0);
			this.launchTimed(p, clamp(this.ball.x + this.ix * 6, -12, 12), .8, this.ball.z + a * 18, .7, this.ix * .4, false);
			return;
		}
		this.tackle();
	}
	takeShot(p, placeX, power, curl) {
		const a = this.att(p.team);
		const tx = clamp(placeX, -3.35, 3.35);
		const tz = a * 52.7;
		const time = clamp(Math.hypot(tx - this.ball.x, tz - this.ball.z) / (17 + power * 11), .34, 1.3);
		const ty = .5 + (1 - power) * .85;
		this.launchTimed(p, tx, ty, tz, time, curl, true);
	}
	userPass(p, through) {
		const mate = this.bestMate(p, through);
		if (!mate) {
			const a = this.att(0);
			this.launchTimed(p, p.x + -a * this.ix * 6, .45, p.z + a * 12, .55, 0, false);
			return;
		}
		const lead = through ? 5.2 : .2;
		const fx = -Math.sin(mate.yaw);
		const fz = -Math.cos(mate.yaw);
		const tx = mate.x + fx * lead;
		const tz = mate.z + fz * lead;
		const time = clamp(Math.hypot(tx - this.ball.x, tz - this.ball.z) / (through ? 15.5 : 19), .24, 1.2);
		this.launchTimed(p, tx, through ? 1.05 : .42, tz, time, this.ix * .22, false);
		this.pendingSwitch = mate.index;
		this.assistIdx = p.index;
		this.assistT = this.elapsed;
	}
	tryPass(p) {
		const preferUser = this.callT > 0 && p.team === 0;
		const mate = this.bestMate(p, false, preferUser);
		if (!mate) return false;
		const tx = mate.x;
		const tz = mate.z;
		const dist = Math.hypot(tx - this.ball.x, tz - this.ball.z);
		if (dist < 4) return false;
		const time = clamp(dist / 17, .28, 1.15);
		this.launchTimed(p, tx, .5, tz, time, 0, false);
		this.assistIdx = p.index;
		this.assistT = this.elapsed;
		return true;
	}
	bestMate(p, through, preferUser = false) {
		const a = this.att(p.team);
		let dirx = -Math.sin(p.yaw);
		let dirz = -Math.cos(p.yaw);
		if (p.index === this.control && Math.hypot(this.ix, this.iy) > .28) {
			dirx = -a * this.ix;
			dirz = a * this.iy;
			const l = Math.hypot(dirx, dirz) || 1;
			dirx /= l;
			dirz /= l;
		}
		let best = null;
		let bestS = -1e9;
		for (const m of this.players) {
			if (m.team !== p.team || m.index === p.index || m.role === "GK") continue;
			const dx = m.x - p.x;
			const dz = m.z - p.z;
			const dist = Math.hypot(dx, dz);
			if (dist < 3.2 || dist > 40) continue;
			let score = (dx / dist * dirx + dz / dist * dirz) * 1.6 - dist * .035 + (dz * a > 0 ? .45 : -.15);
			if (through && dz * a > 0) score += .35;
			if (preferUser && m.index === this.control) score += 1.4;
			if (score > bestS) {
				bestS = score;
				best = m;
			}
		}
		return bestS > .15 ? best : best;
	}
	punt(p) {
		const a = this.att(p.team);
		this.launchTimed(p, (Math.random() - .5) * 10, 1.6, p.z + a * 36, 1.15, (Math.random() - .5) * .3, false);
	}
	launchTimed(p, tx, ty, tz, time, curl, shot) {
		if (!(this.possTeam === p.team && this.possSlot === p.slot)) return;
		const t = Math.max(.18, time);
		let vx = (tx - this.ball.x) / t;
		let vz = (tz - this.ball.z) / t;
		let vy = (ty - this.ball.y + 4.905 * t * t) / t;
		const sp = Math.hypot(vx, vy, vz);
		const max = 38;
		if (sp > max) {
			const s = max / sp;
			vx *= s;
			vy *= s;
			vz *= s;
		}
		p.warpX = this.ball.x;
		p.warpY = this.ball.y;
		p.warpZ = this.ball.z;
		this.ball.vx = vx + p.vx * .08;
		this.ball.vy = vy;
		this.ball.vz = vz + p.vz * .08;
		const h = Math.hypot(vx, vz) || 1;
		this.ball.ox = vz / h * curl * 32;
		this.ball.oy = curl * 40;
		this.ball.oz = -(vx / h) * curl * 32;
		this.possTeam = -1;
		this.ball.grace = .2;
		p.grace = .3;
		p.kickT = 0;
		p.kickFoot = Math.sin(p.phase * Math.PI * 2) >= 0 ? 1 : 0;
		p.hold = 0;
		this.lastTeam = p.team;
		this.lastSlot = p.slot;
		if (p.index === this.control) this.userPasses += shot ? 0 : 1;
		if (shot) {
			if (p.team === 0) this.shotHome += 1;
			else this.shotAway += 1;
		}
		getAudio().kick();
		this.shake = Math.min(.45, this.shake + (shot ? .18 : .05));
	}
	predict(goalZ) {
		let x = this.ball.x;
		let y = this.ball.y;
		let z = this.ball.z;
		let vx = this.ball.vx;
		let vy = this.ball.vy;
		let vz = this.ball.vz;
		const ox = this.ball.ox;
		const oy = this.ball.oy;
		const oz = this.ball.oz;
		if (Math.abs(goalZ - z) < .8) return {
			x,
			y,
			t: .05,
			on: Math.abs(x) < 3.7 && y < 2.5
		};
		if ((goalZ - z) * vz <= 0 && Math.abs(vz) < 1) return null;
		const dt = 1 / 30;
		const k = .0048;
		for (let i = 1; i <= 42; i++) {
			const ax = (oy * vz - oz * vy) * k;
			const ay = (oz * vx - ox * vz) * k - 9.81;
			const az = (ox * vy - oy * vx) * k;
			vx += ax * dt;
			vy += ay * dt;
			vz += az * dt;
			const drag = Math.max(0, 1 - (.04 + Math.hypot(vx, vy, vz) * .0035) * dt);
			vx *= drag;
			vy *= drag;
			vz *= drag;
			const pz = z;
			x += vx * dt;
			y += vy * dt;
			z += vz * dt;
			if (y < R) {
				y = R;
				vy = Math.abs(vy) * .45;
			}
			if ((goalZ - pz) * (goalZ - z) <= 0) return {
				x,
				y,
				t: i * dt,
				on: Math.abs(x) < 3.7 && y < 2.5 && y > 0
			};
		}
		return null;
	}
	kickoff(team) {
		this.mode = "play";
		this.modeT = 0;
		this.playAge = 0;
		this.possTeam = -1;
		this.scatter(true);
		const taker = this.player(team, team === 0 ? 6 : 9);
		const a = this.att(team);
		taker.x = 0;
		taker.z = -a * .15;
		taker.vx = 0;
		taker.vz = 0;
		taker.yaw = Math.atan2(0, -a);
		if (team === 0) this.control = taker.index;
		this.ball.x = 0;
		this.ball.y = .2;
		this.ball.z = 0;
		this.ball.vx = this.ball.vy = this.ball.vz = 0;
		this.ball.ox = this.ball.oy = this.ball.oz = 0;
		this.ball.grace = 0;
		this.possTeam = team;
		this.possSlot = taker.slot;
		this.lastTeam = team;
		this.lastSlot = taker.slot;
		this.banner = team === 0 ? "KICK OFF" : "OPPOSITION KICK OFF";
		this.bannerT = 1.4;
		getAudio().whistle();
		this.emitHud(true);
	}
	beginSecondHalf() {
		this.half = 2;
		this.kickoff(1);
		this.banner = "SECOND HALF";
	}
	scatter(full) {
		for (const p of this.players) {
			const f = this.formation(p.team, p.slot);
			if (full || p.role === "GK") {
				p.x = f.x;
				p.z = f.z;
			}
			p.vx = 0;
			p.vz = 0;
			p.yaw = Math.atan2(0, -this.att(p.team));
			p.yawRate = 0;
		}
	}
	finish() {
		if (this.finished) return;
		this.finished = true;
		this.mode = "full";
		this.banner = "FULL TIME";
		this.bannerT = 3;
		getAudio().whistle();
		const rating = clamp(6.2 + this.homeScore * .12 + (this.homeScore > this.awayScore ? .45 : this.homeScore === this.awayScore ? .1 : -.15) + this.userGoals * 1.15 + this.userAssists * .75 + Math.min(1.1, this.userPasses * .04) + this.userTackles * .14, 4.6, 9.7);
		this.resultPending = {
			homeGoals: this.homeScore,
			awayGoals: this.awayScore,
			scorers: this.scorers.map((s) => ({ ...s })),
			rating: Math.round(rating * 10) / 10,
			captainId: this.captainId,
			captainName: this.captainName,
			forfeit: this.forfeited,
			homeShots: this.shotHome,
			awayShots: this.shotAway
		};
		this.emitHud(true);
		queueMicrotask(() => {
			if (this.resultPending) this.onFinish(this.resultPending);
		});
	}
	record() {
		const s = this.recSlots[this.recI];
		s[0] = this.ball.x;
		s[1] = this.ball.y;
		s[2] = this.ball.z;
		for (let i = 0; i < 22; i++) {
			const p = this.players[i];
			s[3 + i * 3] = p.x;
			s[4 + i * 3] = p.z;
			s[5 + i * 3] = p.yaw;
		}
		this.recI = (this.recI + 1) % this.recSlots.length;
		this.recN = Math.min(this.recSlots.length, this.recN + 1);
	}
	sampleAt(iFromOldest) {
		const idx = ((this.recI - this.recN + this.recSlots.length) % this.recSlots.length + iFromOldest) % this.recSlots.length;
		return this.recSlots[idx];
	}
	applyReplay() {
		if (this.recN < 2) return;
		const start = Math.max(0, this.recN - 95);
		const span = this.recN - start;
		const f = start + clamp(this.replayT / 3.05, 0, .999) * (span - 1);
		const i0 = Math.floor(f);
		const i1 = Math.min(span - 1, i0 + 1);
		const t = f - i0;
		const a = this.sampleAt(i0);
		const b = this.sampleAt(i1);
		this.ball.x = a[0] * (1 - t) + b[0] * t;
		this.ball.y = a[1] * (1 - t) + b[1] * t;
		this.ball.z = a[2] * (1 - t) + b[2] * t;
		for (let i = 0; i < 22; i++) {
			const p = this.players[i];
			p.x = a[3 + i * 3] * (1 - t) + b[3 + i * 3] * t;
			p.z = a[4 + i * 3] * (1 - t) + b[4 + i * 3] * t;
			const y0 = a[5 + i * 3];
			p.yaw = y0 + angDiff(b[5 + i * 3], y0) * t;
			p.speed = 3;
		}
	}
	stepFluid(dt) {
		const W = this.fw;
		const H = this.fh;
		const c = .16;
		const damp = .992;
		for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
			const i = y * W + x;
			const lap = this.h[i - 1] + this.h[i + 1] + this.h[i - W] + this.h[i + W] - 4 * this.h[i];
			let n = (2 * this.h[i] - this.hp[i] + c * lap) * damp;
			if (n > 1) n = 1;
			if (n < -1) n = -1;
			this.hn[i] = n;
		}
		for (let i = 0; i < this.h.length; i++) {
			this.hp[i] = this.h[i];
			this.h[i] = this.hn[i];
		}
		if ((this.stepCount & 1) === 0) {
			for (let i = 0; i < this.h.length; i++) this.fluidBytes[i] = clamp(Math.round((this.h[i] * .5 + .5) * 255), 0, 255);
			this.fluidTex.needsUpdate = true;
		}
	}
	splash(x, z, amp) {
		const W = this.fw;
		const H = this.fh;
		const cx = (x + HW) / 68 * (W - 1);
		const cy = (z + HL) / (HL * 2) * (H - 1);
		const r = 3;
		for (let y = -3; y <= r; y++) for (let x0 = -3; x0 <= r; x0++) {
			const ix = Math.round(cx + x0);
			const iy = Math.round(cy + y);
			if (ix <= 0 || iy <= 0 || ix >= W - 1 || iy >= H - 1) continue;
			const w = Math.exp(-(x0 * x0 + y * y) / 3.2);
			this.h[iy * W + ix] += amp * .55 * w;
		}
	}
	spawnSpray(x, y, z, impact) {
		let n = 0;
		for (const d of this.drops) {
			if (d.life > 0) continue;
			const a = Math.random() * Math.PI * 2;
			const s = 1.2 + Math.random() * impact * .35;
			d.x = x;
			d.y = y + .05;
			d.z = z;
			d.vx = Math.cos(a) * s;
			d.vz = Math.sin(a) * s;
			d.vy = 1.4 + Math.random() * 2.2;
			d.life = .35 + Math.random() * .25;
			if (++n > 10) break;
		}
	}
	stepDrops(dt) {
		let w = 0;
		for (const d of this.drops) {
			if (d.life <= 0) {
				this.sprayArr[w++] = 0;
				this.sprayArr[w++] = -8;
				this.sprayArr[w++] = 0;
				continue;
			}
			d.life -= dt;
			d.vy -= 9.81 * dt;
			d.x += d.vx * dt;
			d.y += d.vy * dt;
			d.z += d.vz * dt;
			if (d.y < .05) d.life = 0;
			this.sprayArr[w++] = d.x;
			this.sprayArr[w++] = d.y;
			this.sprayArr[w++] = d.z;
		}
		this.spray.geometry.attributes.position.needsUpdate = true;
	}
	stepCloth(dt) {
		const wind = .22 * dt;
		for (const cloth of this.cloths) {
			for (const n of cloth.nodes) {
				if (n.pin) continue;
				const vx = (n.x - n.px) * .992;
				const vy = (n.y - n.py) * .992;
				const vz = (n.z - n.pz) * .992;
				n.px = n.x;
				n.py = n.y;
				n.pz = n.z;
				n.x += vx + Math.sin(this.time * 1.7 + n.y * 2) * wind;
				n.y += vy - 6.8 * dt * dt;
				n.z += vz + Math.cos(this.time * 1.3 + n.x) * wind * .65;
				const dx = n.x - this.ball.x;
				const dy = n.y - this.ball.y;
				const dz = n.z - this.ball.z;
				const d2 = dx * dx + dy * dy + dz * dz;
				if (d2 < .42 && d2 > 1e-6) {
					const d = Math.sqrt(d2);
					const push = (.42 - d) * .85;
					n.x += dx / d * push;
					n.y += dy / d * push;
					n.z += dz / d * push;
				}
			}
			for (let it = 0; it < 3; it++) for (const [ia, ib, rest] of cloth.links) {
				const a = cloth.nodes[ia];
				const b = cloth.nodes[ib];
				let dx = b.x - a.x;
				let dy = b.y - a.y;
				let dz = b.z - a.z;
				const d = Math.hypot(dx, dy, dz) || 1e-4;
				const diff = (d - rest) / d;
				const ix = dx * diff * .5;
				const iy = dy * diff * .5;
				const iz = dz * diff * .5;
				if (!a.pin) {
					a.x += ix;
					a.y += iy;
					a.z += iz;
				}
				if (!b.pin) {
					b.x -= ix;
					b.y -= iy;
					b.z -= iz;
				}
			}
			const arr = cloth.arr;
			let k = 0;
			for (const [ia, ib] of cloth.links) {
				const a = cloth.nodes[ia];
				const b = cloth.nodes[ib];
				arr[k++] = a.x;
				arr[k++] = a.y;
				arr[k++] = a.z;
				arr[k++] = b.x;
				arr[k++] = b.y;
				arr[k++] = b.z;
			}
			cloth.line.geometry.attributes.position.needsUpdate = true;
			cloth.line.visible = this.flags.cloth;
		}
	}
	makeCloth(cols, rows, origin, pin) {
		const nodes = [];
		for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
			const [x, y, z] = origin(i, j);
			nodes.push({
				x,
				y,
				z,
				px: x,
				py: y,
				pz: z,
				pin: pin(i, j)
			});
		}
		const links = [];
		const id = (i, j) => j * cols + i;
		for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
			if (i + 1 < cols) {
				const a = nodes[id(i, j)];
				const b = nodes[id(i + 1, j)];
				links.push([
					id(i, j),
					id(i + 1, j),
					Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
				]);
			}
			if (j + 1 < rows) {
				const a = nodes[id(i, j)];
				const b = nodes[id(i, j + 1)];
				links.push([
					id(i, j),
					id(i, j + 1),
					Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
				]);
			}
		}
		const arr = new Float32Array(links.length * 2 * 3);
		const geo = new BufferGeometry();
		geo.setAttribute("position", new BufferAttribute(arr, 3));
		const line = new LineSegments(geo, new LineBasicMaterial({
			color: 0xe7e7ea,
			transparent: true,
			opacity: .72
		}));
		this.scene.add(line);
		this.cloths.push({
			nodes,
			links,
			arr,
			line
		});
	}
	pose() {
		const L1 = .44;
		const L2 = .42;
		for (const p of this.players) {
			const i = p.index;
			const fx = -Math.sin(p.yaw);
			const fz = -Math.cos(p.yaw);
			const rx = Math.cos(p.yaw);
			const rz = -Math.sin(p.yaw);
			let bob = Math.abs(Math.sin(p.phase * Math.PI * 2)) * p.stride * .05;
			let extraX = 0;
			let extraY = 0;
			let roll = clamp(-p.yawRate * .05, -.35, .35);
			let pitch = p.lean + p.speed * .02;
			if (p.diveT >= 0) {
				const u = clamp(p.diveT / .7, 0, 1);
				extraY -= Math.sin(Math.min(1, u) * Math.PI) * .55;
				extraX += p.diveDir * u * .35;
				roll += p.diveDir * 1.15 * Math.sin(u * Math.PI);
				pitch += .4;
				bob = 0;
			}
			if (p.tackleT >= 0) {
				const u = clamp(p.tackleT / .42, 0, 1);
				pitch += Math.sin(u * Math.PI) * .7;
				bob = 0;
			}
			const hipY = .9 + bob + extraY;
			const px = p.x + rx * extraX;
			const pz = p.z + rz * extraX;
			this.putYaw(0, i, px, hipY, pz, pitch * .3, p.yaw, roll * .4, 1, 1, 1);
			this.putYaw(1, i, px + fx * pitch * .05, hipY + .36 + extraY * .2, pz + fz * pitch * .05, pitch, p.yaw, roll, 1, 1, 1);
			const headY = hipY + .68;
			const look = this.yawTo(this.ball.x - px, this.ball.z - pz);
			const headYaw = p.yaw + clamp(angDiff(look, p.yaw), -.7, .7);
			this.putYaw(2, i, px, headY, pz, 0, headYaw, 0, 1, 1, 1);
			this.putYaw(3, i, px, headY + .07, pz, 0, headYaw, 0, 1, .62, 1);
			const feet = [];
			for (const side of [-1, 1]) {
				const s = Math.sin(p.phase * Math.PI * 2 + (side < 0 ? Math.PI : 0));
				const lift = Math.max(0, s) * (.06 + p.stride * .22);
				const swing = s * (.1 + p.stride * .36);
				const hipx = px + rx * side * .11;
				const hipz = pz + rz * side * .11;
				let tx = hipx + fx * swing;
				let ty = .05 + lift;
				let tz = hipz + fz * swing;
				const locking = side < 0 ? p.lockL : p.lockR;
				const rawY = ty;
				if (p.kickT >= 0 && (p.kickFoot === 0 && side < 0 || p.kickFoot === 1 && side > 0)) {
					const u = clamp(p.kickT / .45, 0, 1);
					const strike = Math.sin(Math.min(1, u / .55) * Math.PI);
					tx = tx * (1 - strike) + p.warpX * strike;
					tz = tz * (1 - strike) + p.warpZ * strike;
					ty = ty * (1 - strike) + Math.max(.12, p.warpY) * strike;
					if (side < 0) p.lockL = false;
					else p.lockR = false;
				} else if (!locking && rawY <= .075) {
					if (side < 0) {
						p.lockL = true;
						p.llx = tx;
						p.llz = tz;
					} else {
						p.lockR = true;
						p.lrx = tx;
						p.lrz = tz;
					}
				} else if (locking && rawY > .14) {
					if (side < 0) p.lockL = false;
					else p.lockR = false;
				}
				const locked = side < 0 ? p.lockL : p.lockR;
				if (locked && !(p.kickT >= 0 && (p.kickFoot === 0 && side < 0 || p.kickFoot === 1 && side > 0))) {
					const lx = side < 0 ? p.llx : p.lrx;
					const lz = side < 0 ? p.llz : p.lrz;
					if (Math.hypot(lx - hipx, lz - hipz) < .86) {
						tx = lx;
						tz = lz;
						ty = .045;
					} else if (side < 0) p.lockL = false;
					else p.lockR = false;
				}
				const poleX = fx;
				const poleZ = fz;
				const knee = this.ik(hipx, hipY, hipz, tx, ty, tz, poleX, .15, poleZ, L1, L2);
				const partT = side < 0 ? 8 : 9;
				const partS = side < 0 ? 10 : 11;
				const partF = side < 0 ? 12 : 13;
				this.putLimb(partT, i, hipx, hipY, hipz, knee.x, knee.y, knee.z, 1);
				this.putLimb(partS, i, knee.x, knee.y, knee.z, tx, ty + .04, tz, .8);
				this.putYaw(partF, i, tx, .045, tz, .25, p.yaw, 0, 1, 1, 1);
				feet.push([
					tx,
					ty,
					tz,
					locked,
					side < 0 ? 0 : 1
				]);
			}
			const sway = Math.sin(p.phase * Math.PI * 2);
			for (const side of [-1, 1]) {
				const swing = (side < 0 ? sway : -sway) * (.22 + p.arm * .55);
				const shx = px + rx * side * .22;
				const shy = hipY + .5;
				const shz = pz + rz * side * .22;
				let dx = fx * swing + rx * side * .18;
				let dy = -.85;
				let dz = fz * swing + rz * side * .18;
				if (p.role === "GK" && (p.diveT >= 0 || Math.hypot(this.ball.x - px, this.ball.z - pz) < 6)) {
					dx = this.ball.x - shx;
					dy = this.ball.y - shy;
					dz = this.ball.z - shz;
				}
				const len = Math.hypot(dx, dy, dz) || 1;
				dx /= len;
				dy /= len;
				dz /= len;
				const ex = shx + dx * .28;
				const ey = shy + dy * .28;
				const ez = shz + dz * .28;
				const bend = side * .08;
				const hx = ex + dx * .24 + rx * bend;
				const hy = ey + dy * .24 - .06;
				const hz = ez + dz * .24 + rz * bend;
				const ua = side < 0 ? 4 : 5;
				const fa = side < 0 ? 6 : 7;
				this.putLimb(ua, i, shx, shy, shz, ex, ey, ez, 1);
				this.putLimb(fa, i, ex, ey, ez, hx, hy, hz, .82);
			}
			const ss = clamp(1.15 - Math.max(0, bob) * 1.4, .15, 1.15);
			this.dummy.position.set(px, .03, pz);
			this.dummy.rotation.set(-Math.PI / 2, 0, 0);
			this.dummy.scale.set(ss, ss, 1);
			this.dummy.updateMatrix();
			this.shadows.setMatrixAt(i, this.dummy.matrix);
		}
		const user = this.players[this.control];
		this.marker.position.set(user.x, 2.15 + Math.sin(this.time * 4) * .06, user.z);
		this.ring.position.set(user.x, .04, user.z);
		this.ballMesh.position.set(this.ball.x, this.ball.y, this.ball.z);
		this.ballMesh.quaternion.copy(this.ballSpin);
		const bss = clamp(1.05 - Math.max(0, this.ball.y - R) * .55, .08, 1.05);
		this.dummy.position.set(this.ball.x, .035, this.ball.z);
		this.dummy.rotation.set(-Math.PI / 2, 0, 0);
		this.dummy.scale.set(bss * .55, bss * .55, 1);
		this.dummy.updateMatrix();
		this.shadows.setMatrixAt(22, this.dummy.matrix);
		for (const part of this.parts) part.instanceMatrix.needsUpdate = true;
		this.shadows.instanceMatrix.needsUpdate = true;
		this.shadows.visible = this.flags.shadows;
		if (Math.hypot(this.ball.vx, this.ball.vy, this.ball.vz) > 9 && this.possTeam < 0) {
			this.trailPts.push(new Vector3(this.ball.x, this.ball.y, this.ball.z));
			if (this.trailPts.length > 14) this.trailPts.shift();
		} else if (this.trailPts.length) this.trailPts.shift();
		for (let t = 0; t < 16; t++) {
			const v = this.trailPts[Math.min(this.trailPts.length - 1, t)] ?? this.trailPts[0] ?? this.ballMesh.position;
			this.trailArr[t * 3] = v.x;
			this.trailArr[t * 3 + 1] = v.y;
			this.trailArr[t * 3 + 2] = v.z;
		}
		this.trail.geometry.attributes.position.needsUpdate = true;
		this.trail.visible = this.trailPts.length > 1;
	}
	ik(hx, hy, hz, tx, ty, tz, px, py, pz, l1, l2) {
		let dx = tx - hx;
		let dy = ty - hy;
		let dz = tz - hz;
		let dist = Math.hypot(dx, dy, dz);
		const max = l1 + l2 - .001;
		if (dist > max) {
			const s = max / dist;
			dx *= s;
			dy *= s;
			dz *= s;
			dist = max;
		}
		if (dist < .05) dist = .05;
		const h = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
		const bend = Math.sqrt(Math.max(l1 * l1 - h * h, 1e-4));
		const nx = dx / dist;
		const ny = dy / dist;
		const nz = dz / dist;
		let qx = px;
		let qy = py;
		let qz = pz;
		const pd = qx * nx + qy * ny + qz * nz;
		qx -= nx * pd;
		qy -= ny * pd;
		qz -= nz * pd;
		let pl = Math.hypot(qx, qy, qz);
		if (pl < 1e-4) {
			qx = 1;
			qy = 0;
			qz = 0;
			pl = 1;
		}
		qx /= pl;
		qy /= pl;
		qz /= pl;
		return {
			x: hx + nx * h + qx * bend,
			y: hy + ny * h + qy * bend,
			z: hz + nz * h + qz * bend
		};
	}
	putYaw(part, i, x, y, z, pitch, yaw, roll, sx, sy, sz) {
		this.dummy.position.set(x, y, z);
		this.dummy.rotation.order = "YXZ";
		this.dummy.rotation.set(pitch, yaw, roll);
		this.dummy.scale.set(sx, sy, sz);
		this.dummy.updateMatrix();
		this.parts[part].setMatrixAt(i, this.dummy.matrix);
	}
	putLimb(part, i, x1, y1, z1, x2, y2, z2, thick) {
		const dx = x2 - x1;
		const dy = y2 - y1;
		const dz = z2 - z1;
		const len = Math.hypot(dx, dy, dz) || .001;
		this.dir.set(dx / len, dy / len, dz / len);
		this.dummy.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
		this.dummy.quaternion.setFromUnitVectors(this.up, this.dir);
		this.dummy.scale.set(thick, len, thick);
		this.dummy.updateMatrix();
		this.parts[part].setMatrixAt(i, this.dummy.matrix);
	}
	updateCamera(dt) {
		const user = this.players[this.control];
		const a = this.att(0);
		const focusX = this.cam === "follow" ? user.x : this.ball.x;
		const focusZ = this.cam === "follow" ? user.z : this.ball.z;
		const speed = Math.hypot(this.ball.vx, this.ball.vz);
		if (this.mode === "replay") {
			this.desired.set(clamp(this.ball.x * .15, -8, 8) + 16, 8.5, this.ball.z + 4);
			this.lookT.set(this.ball.x, this.ball.y, this.ball.z);
		} else if (this.cam === "tactical") {
			this.desired.set(focusX * .25, 46, focusZ - a * 6);
			this.lookT.set(focusX * .4, 0, focusZ + a * 4);
		} else if (this.cam === "follow") {
			this.desired.set(user.x - a * .2, 6.4, user.z - a * 9.2);
			this.lookT.set(user.x, 1.1, user.z + a * 5);
		} else {
			const dist = 16 + Math.min(8, speed * .18);
			const height = 12.5 + dist * .18;
			this.desired.set(focusX * .45, height, focusZ - a * dist);
			this.lookT.set(focusX * .55, .4, focusZ + a * 7);
		}
		const k = 1 - Math.exp(-3.2 * dt);
		this.camPos.lerp(this.desired, k);
		this.camLook.lerp(this.lookT, k);
		this.shake *= Math.exp(-2.4 * dt);
		const sx = Math.sin(this.time * 33) * this.shake * .35;
		const sy = Math.cos(this.time * 27) * this.shake * .22;
		this.camera.position.set(this.camPos.x + sx, this.camPos.y + sy, this.camPos.z);
		this.camera.lookAt(this.camLook.x, this.camLook.y, this.camLook.z);
		this.pitchMat.uniforms.uCam.value.copy(this.camera.position);
	}
	renderScene() {
		this.grass.visible = this.flags.grass;
		this.bloom.strength = this.flags.bloom ? this.low ? .28 : .42 : 0;
		this.grade.uniforms.uOn.value = this.flags.grade ? 1 : 0;
		this.pitchMat.uniforms.uAniso.value = this.flags.anisotropic ? 1 : 0;
		this.pitchMat.uniforms.uWet.value = this.flags.reflection ? 1 : 0;
		if (this.flags.reflection && this.reflEvery++ % (this.low ? 2 : 1) === 0) {
			const planeY = .02;
			this.reflCam.fov = this.camera.fov;
			this.reflCam.aspect = this.camera.aspect;
			this.reflCam.position.set(this.camera.position.x, 2 * planeY - this.camera.position.y, this.camera.position.z);
			this.reflCam.up.set(0, -1, 0);
			this.reflCam.lookAt(this.camLook.x, 2 * planeY - this.camLook.y, this.camLook.z);
			this.reflCam.updateProjectionMatrix();
			const pitch = this.pitchMat;
			const parent = this.scene.children.find((c) => c.material === pitch);
			if (parent) parent.visible = false;
			this.grass.visible = false;
			this.shadows.visible = false;
			this.spray.visible = false;
			this.renderer.setRenderTarget(this.reflTarget);
			this.renderer.clear();
			this.renderer.render(this.scene, this.reflCam);
			this.renderer.setRenderTarget(null);
			if (parent) parent.visible = true;
			this.grass.visible = this.flags.grass;
			this.shadows.visible = this.flags.shadows;
			this.spray.visible = true;
		}
		this.composer.render();
	}
	drawRadar() {
		const c = this.radar;
		if (!c) return;
		const g = c.getContext("2d");
		if (!g) return;
		const w = c.width;
		const h = c.height;
		g.clearRect(0, 0, w, h);
		g.fillStyle = "rgba(8,12,10,0.72)";
		g.fillRect(0, 0, w, h);
		const m = 8;
		g.strokeStyle = "rgba(244,241,234,0.8)";
		g.lineWidth = 1.5;
		g.strokeRect(m, m, w - 16, h - 16);
		g.beginPath();
		g.moveTo(m, h / 2);
		g.lineTo(w - m, h / 2);
		g.stroke();
		const X = (x) => m + (x + HW) / 68 * (w - 16);
		const Y = (z) => m + (z + HL) / (HL * 2) * (h - 16);
		for (const p of this.players) {
			g.fillStyle = p.team === 0 ? "#128f78" : "#ff5a36";
			if (p.index === this.control) g.fillStyle = "#d6ff3f";
			g.fillRect(X(p.x) - 2.2, Y(p.z) - 2.2, 4.4, 4.4);
		}
		g.fillStyle = "#f4f1ea";
		g.beginPath();
		g.arc(X(this.ball.x), Y(this.ball.z), 2.4, 0, Math.PI * 2);
		g.fill();
	}
	emitHud(force) {
		const minute = clamp(this.elapsed / MATCH_LEN * 90, 0, 99);
		const poss = this.possTeam < 0 ? "loose" : this.possTeam === 0 ? "us" : "them";
		this.onHud({
			minute,
			home: this.homeScore,
			away: this.awayScore,
			homeShort: this.home.short,
			awayShort: this.away.short,
			stamina: this.players[this.control]?.stamina ?? 100,
			charge: this.charging ? this.charge : 0,
			mode: this.mode,
			banner: this.bannerT > 0 ? this.banner : "",
			cam: this.cam,
			paused: this.paused,
			poss,
			flags: { ...this.flags },
			shotHome: this.shotHome,
			shotAway: this.shotAway
		});
	}
	makeGrass() {
		const a = new PlaneGeometry(.08, .42, 1, 3);
		a.translate(0, .21, 0);
		const b = a.clone();
		b.rotateY(Math.PI / 2);
		const geo = mergeGeometries([a, b]) ?? a;
		const count = this.low ? 2800 : 6200;
		const mat = new MeshStandardMaterial({
			color: 1871678,
			roughness: .82,
			side: 2
		});
		mat.onBeforeCompile = (shader) => {
			if (shader.vertexShader.includes("uBladeTime")) return;
			shader.uniforms.uBladeTime = this.uTime;
			shader.vertexShader = `uniform float uBladeTime;\n${shader.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float tip = transformed.y;
          float px = instanceMatrix[3].x;
          float pz = instanceMatrix[3].z;
          transformed.x += sin(uBladeTime * 1.7 + px * 0.37 + pz * 0.21) * tip * 0.28;
          transformed.z += cos(uBladeTime * 1.25 + px * 0.2) * tip * 0.1;
        #endif`)}`;
		};
		const mesh = new InstancedMesh(geo, mat, count);
		const col = new Color();
		for (let i = 0; i < count; i++) {
			const x = (Math.random() * 2 - 1) * 33.6;
			const z = (Math.random() * 2 - 1) * 52.1;
			const s = .55 + Math.random() * 1.15;
			this.dummy.position.set(x, 0, z);
			this.dummy.rotation.set(0, Math.random() * Math.PI, 0);
			this.dummy.scale.set(s, .65 + Math.random() * .9, s);
			this.dummy.updateMatrix();
			mesh.setMatrixAt(i, this.dummy.matrix);
			col.setHSL(.3 + Math.random() * .08, .55, .18 + Math.random() * .12);
			mesh.setColorAt(i, col);
		}
		mesh.instanceMatrix.needsUpdate = true;
		if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
		mesh.boundingSphere = new Sphere(new Vector3(), 130);
		return mesh;
	}
	makeShadows() {
		const geo = new CircleGeometry(.48, 14);
		const mat = new MeshBasicMaterial({
			color: 266248,
			transparent: true,
			opacity: .42,
			depthWrite: false
		});
		const mesh = new InstancedMesh(geo, mat, 23);
		mesh.boundingSphere = new Sphere(new Vector3(), 130);
		return mesh;
	}
	makePlayers(homeKit, awayKit, homeGk, awayGk) {
		const cloth = new MeshPhysicalMaterial({
			color: 0xffffff,
			roughness: .55,
			metalness: .02,
			anisotropy: .72
		});
		const skin = new MeshStandardMaterial({
			color: 0xffffff,
			roughness: .62
		});
		const specs = [
			{
				geo: new BoxGeometry(.32, .16, .2),
				mat: cloth
			},
			{
				geo: new BoxGeometry(.4, .46, .22),
				mat: cloth
			},
			{
				geo: new SphereGeometry(.12, 12, 10),
				mat: skin
			},
			{
				geo: new SphereGeometry(.125, 10, 8),
				mat: skin
			},
			{
				geo: new CylinderGeometry(.055, .05, 1, 6),
				mat: cloth
			},
			{
				geo: new CylinderGeometry(.055, .05, 1, 6),
				mat: cloth
			},
			{
				geo: new CylinderGeometry(.045, .04, 1, 6),
				mat: skin
			},
			{
				geo: new CylinderGeometry(.045, .04, 1, 6),
				mat: skin
			},
			{
				geo: new CylinderGeometry(.075, .06, 1, 6),
				mat: cloth
			},
			{
				geo: new CylinderGeometry(.075, .06, 1, 6),
				mat: cloth
			},
			{
				geo: new CylinderGeometry(.055, .045, 1, 6),
				mat: cloth
			},
			{
				geo: new CylinderGeometry(.055, .045, 1, 6),
				mat: cloth
			},
			{
				geo: new BoxGeometry(.11, .06, .22),
				mat: new MeshStandardMaterial({
					color: 0xffffff,
					roughness: .45
				})
			},
			{
				geo: new BoxGeometry(.11, .06, .22),
				mat: new MeshStandardMaterial({
					color: 0xffffff,
					roughness: .45
				})
			}
		];
		const c = new Color();
		for (const spec of specs) {
			const mesh = new InstancedMesh(spec.geo, spec.mat, 22);
			mesh.boundingSphere = new Sphere(new Vector3(), 140);
			this.parts.push(mesh);
			this.scene.add(mesh);
		}
		const paint = (part, fn) => {
			for (const p of this.players) {
				c.set(fn(p));
				this.parts[part].setColorAt(p.index, c);
			}
			const attr = this.parts[part].instanceColor;
			if (attr) attr.needsUpdate = true;
		};
		const kit = (p) => p.role === "GK" ? p.team === 0 ? homeGk : awayGk : p.team === 0 ? homeKit : awayKit;
		const shorts = (p) => p.team === 0 ? "#10211d" : "#1c2128";
		paint(0, shorts);
		paint(1, kit);
		paint(2, (p) => p.skin);
		paint(3, (p) => p.hair);
		paint(4, kit);
		paint(5, kit);
		paint(6, (p) => p.skin);
		paint(7, (p) => p.skin);
		paint(8, shorts);
		paint(9, shorts);
		paint(10, kit);
		paint(11, kit);
		paint(12, () => "#161616");
		paint(13, () => "#161616");
	}
	makeBall() {
		const canvas = document.createElement("canvas");
		canvas.width = 256;
		canvas.height = 128;
		const g = canvas.getContext("2d");
		g.fillStyle = "#f4f1ea";
		g.fillRect(0, 0, 256, 128);
		g.fillStyle = "#17191c";
		for (const [x, y] of [
			[48, 36],
			[128, 28],
			[200, 48],
			[78, 86],
			[168, 90],
			[230, 96],
			[20, 100]
		]) {
			g.beginPath();
			for (let k = 0; k < 5; k++) {
				const a = -Math.PI / 2 + k * Math.PI * 2 / 5;
				const px = x + Math.cos(a) * 16;
				const py = y + Math.sin(a) * 14;
				if (k === 0) g.moveTo(px, py);
				else g.lineTo(px, py);
			}
			g.closePath();
			g.fill();
		}
		const tex = new CanvasTexture(canvas);
		tex.colorSpace = SRGBColorSpace;
		const geo = new SphereGeometry(R, 18, 14);
		try {
			geo.computeTangents();
		} catch {}
		const mat = new MeshPhysicalMaterial({
			map: tex,
			roughness: .38,
			metalness: .04,
			clearcoat: .55,
			clearcoatRoughness: .28,
			anisotropy: .4
		});
		return new Mesh(geo, mat);
	}
	makeStadium(home, away) {
		const standMat = new MeshStandardMaterial({
			color: 1712427,
			roughness: .9
		});
		const add = (w, h, d, x, y, z) => {
			const m = new Mesh(new BoxGeometry(w, h, d), standMat);
			m.position.set(x, y, z);
			this.scene.add(m);
		};
		add(78, 7, 10, 0, 3.2, 64.5);
		add(78, 7, 10, 0, 3.2, -64.5);
		add(10, 6, 100, 48, 2.8, 0);
		add(10, 6, 100, -48, 2.8, 0);
		const lampMat = new MeshStandardMaterial({
			color: 0xfff4d4,
			emissive: 0xfff1c8,
			emissiveIntensity: 5
		});
		const poleMat = new MeshStandardMaterial({
			color: 0x9aa3ad,
			metalness: .6,
			roughness: .35
		});
		for (const [x, z] of [
			[-42, 48],
			[42, 48],
			[-42, -48],
			[42, -48]
		]) {
			const pole = new Mesh(new CylinderGeometry(.18, .24, 18, 6), poleMat);
			pole.position.set(x, 9, z);
			this.scene.add(pole);
			for (let i = 0; i < 3; i++) {
				const bulb = new Mesh(new SphereGeometry(.34, 8, 6), lampMat);
				bulb.position.set(x + (i - 1) * .7, 18.2, z);
				this.scene.add(bulb);
			}
		}
		this.makeBoards(home, away);
		const board = document.createElement("canvas");
		board.width = 512;
		board.height = 128;
		this.boardCtx = board.getContext("2d");
		this.boardTex = new CanvasTexture(board);
		this.boardTex.colorSpace = SRGBColorSpace;
		const screen = new Mesh(new PlaneGeometry(14, 3.4), new MeshStandardMaterial({
			map: this.boardTex,
			emissive: 0xffffff,
			emissiveMap: this.boardTex,
			emissiveIntensity: 1.35,
			roughness: .4
		}));
		screen.position.set(0, 6.2, -59.4);
		this.scene.add(screen);
		this.redrawBoard();
		for (const [x, z] of [
			[34.4, 52.7],
			[-34.4, 52.7],
			[34.4, -52.7],
			[-34.4, -52.7]
		]) {
			const pole = new Mesh(new CylinderGeometry(.04, .04, 2.4, 5), poleMat);
			pole.position.set(x, 1.2, z);
			this.scene.add(pole);
			this.makeCloth(4, 6, (i, j) => [
				x + i * .16,
				2.3 - j * .18,
				z + .05
			], (_i, j) => j === 0);
		}
	}
	makeBoards(home, away) {
		[
			`${home}`,
			"NIGHT LEAGUE",
			"MAGNUS",
			`${away}`,
			"HARBOUR",
			"STRIKE 27"
		].forEach((label, i) => {
			const canvas = document.createElement("canvas");
			canvas.width = 256;
			canvas.height = 64;
			const g = canvas.getContext("2d");
			g.fillStyle = i % 2 === 0 ? "#10150c" : "#d6ff3f";
			g.fillRect(0, 0, 256, 64);
			g.fillStyle = i % 2 === 0 ? "#d6ff3f" : "#14180a";
			g.font = "700 28px Oswald, sans-serif";
			g.textAlign = "center";
			g.textBaseline = "middle";
			g.fillText(label, 128, 34);
			const tex = new CanvasTexture(canvas);
			tex.colorSpace = SRGBColorSpace;
			const mesh = new Mesh(new PlaneGeometry(8.2, 1.5), new MeshStandardMaterial({
				map: tex,
				roughness: .6,
				emissive: 2236945,
				emissiveIntensity: .3
			}));
			const along = -28 + i % 3 * 18;
			if (i < 3) mesh.position.set(along, .8, 53.8);
			else {
				mesh.position.set(along, .8, -53.8);
				mesh.rotation.y = Math.PI;
			}
			this.scene.add(mesh);
		});
	}
	redrawBoard() {
		const g = this.boardCtx;
		if (!g || !this.boardTex) return;
		g.fillStyle = "#07110c";
		g.fillRect(0, 0, 512, 128);
		g.fillStyle = "#d6ff3f";
		g.font = "700 54px Oswald, sans-serif";
		g.textAlign = "center";
		g.textBaseline = "middle";
		g.fillText(`${this.home.short}   ${this.homeScore}  -  ${this.awayScore}   ${this.away.short}`, 256, 68);
		this.boardTex.needsUpdate = true;
	}
	makeGoals() {
		const postMat = new MeshStandardMaterial({
			color: 0xf3f4f6,
			metalness: .65,
			roughness: .28
		});
		for (const sign of [1, -1]) {
			const z = sign * HL;
			for (const x of [-3.66, 3.66]) {
				const post = new Mesh(new CylinderGeometry(.06, .06, 2.44, 8), postMat);
				post.position.set(x, 1.22, z);
				this.scene.add(post);
			}
			const bar = new Mesh(new CylinderGeometry(.055, .055, 7.44, 8), postMat);
			bar.rotation.z = Math.PI / 2;
			bar.position.set(0, 2.44, z);
			this.scene.add(bar);
			this.makeCloth(14, 9, (i, j) => [
				-3.66 + 7.32 * i / 13,
				2.44 * (1 - j / 8),
				z + sign * .28
			], (i, j) => j === 0 || i === 0 || i === 13 || j === 8);
		}
	}
};
export { MatchEngine };
