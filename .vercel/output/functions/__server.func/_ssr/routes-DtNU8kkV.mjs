import { r as __toESM } from "../_runtime.mjs";
import { Ut as require_jsx_runtime, Wt as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as ShoppingBag, c as Pause, d as Dumbbell, l as ListOrdered, n as Volume2, o as RotateCcw, r as Users, s as Play, t as VolumeX, u as Flag } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-DtNU8kkV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var __defProp = Object.defineProperty;
var __exportAll = (all, flags) => {
	let target = Object.setPrototypeOf({}, null);
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return flags & 2 ? target : Object.preventExtensions(target);
};
var shared = null;
var MatchAudio = class {
	ctx = null;
	master = null;
	sfx = null;
	crowd = null;
	crowdSrc = null;
	muted = false;
	unlock() {
		if (this.muted) return;
		const AC = window.AudioContext || window.webkitAudioContext;
		if (!AC) return;
		if (!this.ctx) {
			this.ctx = new AC({ latencyHint: "interactive" });
			this.master = this.ctx.createGain();
			this.sfx = this.ctx.createGain();
			this.crowd = this.ctx.createGain();
			this.sfx.gain.value = .8;
			this.crowd.gain.value = 0;
			this.master.gain.value = .9;
			this.sfx.connect(this.master);
			this.crowd.connect(this.master);
			this.master.connect(this.ctx.destination);
			this.startCrowd();
		}
		if (this.ctx.state === "suspended") this.ctx.resume();
	}
	setMuted(v) {
		this.muted = v;
		if (!this.master || !this.ctx) return;
		this.master.gain.setTargetAtTime(v ? 0 : .9, this.ctx.currentTime, .03);
	}
	setCrowd(level) {
		if (!this.crowd || !this.ctx || this.muted) return;
		const g = Math.max(0, Math.min(1, level));
		this.crowd.gain.setTargetAtTime(g * g * .22, this.ctx.currentTime, .08);
	}
	startCrowd() {
		if (!this.ctx || !this.crowd) return;
		const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
		const data = buffer.getChannelData(0);
		let y = 0;
		for (let i = 0; i < data.length; i++) {
			const white = Math.random() * 2 - 1;
			y = y * .96 + white * .04;
			data[i] = y * .8;
		}
		const src = this.ctx.createBufferSource();
		src.buffer = buffer;
		src.loop = true;
		const filter = this.ctx.createBiquadFilter();
		filter.type = "lowpass";
		filter.frequency.value = 680;
		src.connect(filter);
		filter.connect(this.crowd);
		src.start();
		this.crowdSrc = src;
	}
	burst(freq, dur, type, gain, slide = 0) {
		if (!this.ctx || !this.sfx || this.muted) return;
		const t = this.ctx.currentTime;
		const osc = this.ctx.createOscillator();
		const g = this.ctx.createGain();
		osc.type = type;
		osc.frequency.setValueAtTime(freq, t);
		if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
		g.gain.setValueAtTime(1e-4, t);
		g.gain.exponentialRampToValueAtTime(gain, t + .015);
		g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
		osc.connect(g);
		g.connect(this.sfx);
		osc.start(t);
		osc.stop(t + dur + .02);
	}
	noise(dur, gain, freq = 900) {
		if (!this.ctx || !this.sfx || this.muted) return;
		const t = this.ctx.currentTime;
		const length = Math.floor(this.ctx.sampleRate * dur);
		const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
		const data = buffer.getChannelData(0);
		for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
		const src = this.ctx.createBufferSource();
		src.buffer = buffer;
		const filter = this.ctx.createBiquadFilter();
		filter.type = "bandpass";
		filter.frequency.value = freq;
		const g = this.ctx.createGain();
		g.gain.value = gain;
		src.connect(filter);
		filter.connect(g);
		g.connect(this.sfx);
		src.start(t);
	}
	kick() {
		this.noise(.12, .55, 220);
		this.burst(140, .09, "sine", .4, -70);
	}
	whistle() {
		this.burst(1850, .28, "square", .08, 180);
	}
	post() {
		this.burst(620, .18, "triangle", .2, -280);
	}
	goal() {
		this.burst(392, .4, "sawtooth", .07, 40);
		this.burst(523, .45, "triangle", .06, 20);
		this.burst(659, .5, "sine", .05, 10);
		this.noise(.4, .2, 400);
	}
	net() {
		this.noise(.18, .25, 500);
	}
	dispose() {
		try {
			this.crowdSrc?.stop();
		} catch {}
		this.ctx?.close();
		this.ctx = null;
	}
};
function getAudio() {
	if (!shared) shared = new MatchAudio();
	return shared;
}
var KEY = "strike27-career-v1";
var FIRST = [
	"Jonah",
	"Idris",
	"Mateo",
	"Kenji",
	"Leo",
	"Soren",
	"Anton",
	"Rafi",
	"Nico",
	"Ellis",
	"Hugo",
	"Omar",
	"Felix",
	"Kai",
	"Jonas",
	"Adrian",
	"Bruno",
	"Pavel",
	"Tariq",
	"Eden",
	"Noel",
	"Sami",
	"Ivan",
	"Cole",
	"Rhys",
	"Yusuf",
	"Luca",
	"Harun",
	"Milan",
	"Theo"
];
var LAST = [
	"Marlow",
	"Okoye",
	"Varga",
	"Sato",
	"Keller",
	"Nyberg",
	"Duval",
	"Costa",
	"Ibrahim",
	"Horvat",
	"Almeida",
	"Berg",
	"Novak",
	"Reeves",
	"Diallo",
	"Moreau",
	"Silva",
	"Kade",
	"Petrov",
	"Lang",
	"Osei",
	"Hart",
	"Navarro",
	"Weiss",
	"Adeyemi",
	"Borges",
	"Quinn",
	"Abebe",
	"Lind",
	"Kowalski"
];
var CLUB_DEFS = [
	{
		id: "nor",
		name: "Northbridge",
		short: "NOR",
		ground: "Harbour Ground",
		kit: "#128f78",
		kitAway: "#e7e2d6",
		gk: "#d6ff3f"
	},
	{
		id: "rdh",
		name: "Redhaven",
		short: "RDH",
		ground: "Cinder Park",
		kit: "#d6453d",
		kitAway: "#f4efe6",
		gk: "#1c1c1c"
	},
	{
		id: "val",
		name: "Vale United",
		short: "VAL",
		ground: "Quarry Lane",
		kit: "#e2b340",
		kitAway: "#1e2430",
		gk: "#7ec8ff"
	},
	{
		id: "irn",
		name: "Ironport",
		short: "IRN",
		ground: "Drydock",
		kit: "#8aa0b4",
		kitAway: "#1a1e24",
		gk: "#ffb020"
	},
	{
		id: "sol",
		name: "Solmere",
		short: "SOL",
		ground: "Westlight",
		kit: "#6ea8fe",
		kitAway: "#f7f4ee",
		gk: "#ff5a36"
	},
	{
		id: "ash",
		name: "Ashwick",
		short: "ASH",
		ground: "Mill End",
		kit: "#d7d0c4",
		kitAway: "#2a241c",
		gk: "#39d98a"
	},
	{
		id: "cre",
		name: "Creston",
		short: "CRE",
		ground: "Ridgeway",
		kit: "#ff7a45",
		kitAway: "#14181f",
		gk: "#f4f1ea"
	},
	{
		id: "mar",
		name: "Marlowe",
		short: "MAR",
		ground: "The Orchard",
		kit: "#8ea36a",
		kitAway: "#f3f0e8",
		gk: "#e23d5b"
	},
	{
		id: "kin",
		name: "Kingswell",
		short: "KIN",
		ground: "Crown Gate",
		kit: "#f2f2f0",
		kitAway: "#20242c",
		gk: "#128f78"
	},
	{
		id: "dun",
		name: "Dunport",
		short: "DUN",
		ground: "Tide Road",
		kit: "#3ec7c2",
		kitAway: "#1b1f26",
		gk: "#ffd166"
	}
];
var seq = 1;
function uid(prefix) {
	seq += 1;
	return `${prefix}-${seq.toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}
function pickName(used) {
	for (let n = 0; n < 40; n++) {
		const name = `${FIRST[Math.floor(Math.random() * FIRST.length)]} ${LAST[Math.floor(Math.random() * LAST.length)]}`;
		if (!used.has(name)) {
			used.add(name);
			return name;
		}
	}
	const name = `${FIRST[0]} ${uid("n")}`;
	used.add(name);
	return name;
}
function makeAthlete(role, ovr, used) {
	return {
		id: uid("p"),
		name: pickName(used),
		role,
		ovr: Math.max(58, Math.min(92, Math.round(ovr))),
		age: 18 + Math.floor(Math.random() * 15),
		form: Math.round((Math.random() * 2 - .6) * 10) / 10
	};
}
function squadFor(base, used) {
	const roles = [
		[
			"GK",
			2,
			-6
		],
		[
			"DEF",
			6,
			-2
		],
		[
			"MID",
			6,
			0
		],
		[
			"FWD",
			4,
			1
		]
	];
	const out = [];
	for (const [role, count, bias] of roles) for (let i = 0; i < count; i++) {
		const spread = (Math.random() - .45) * 14;
		out.push(makeAthlete(role, base + bias + spread - i * 1.4, used));
	}
	return out;
}
function userClub(c) {
	return c.clubs[0];
}
function opponentForRound(c) {
	const idx = (c.round - 1) % 9 + 1;
	const venue = c.round <= 9 ? "Home" : "Away";
	return {
		opponent: c.clubs[idx],
		venue
	};
}
function table(c) {
	return [...c.clubs].sort((a, b) => b.points - a.points || b.gf - b.ga - (a.gf - a.ga) || b.gf - a.gf);
}
function positionOf(c) {
	return table(c).findIndex((club) => club.id === "nor") + 1;
}
function xiOvr(list) {
	if (!list.length) return 70;
	return list.reduce((s, p) => s + p.ovr, 0) / list.length;
}
function pickXI(squad) {
	const take = (role, n) => squad.filter((p) => p.role === role).slice().sort((a, b) => b.ovr - a.ovr).slice(0, n);
	const fill = (list, role, n) => {
		const out = list.slice();
		while (out.length < n) out.push(out[out.length - 1] ?? makeAthlete(role, 64, /* @__PURE__ */ new Set()));
		return out;
	};
	const gk = fill(take("GK", 1), "GK", 1);
	const def = fill(take("DEF", 4), "DEF", 4);
	const mid = fill(take("MID", 3), "MID", 3);
	const fwd = fill(take("FWD", 3), "FWD", 3);
	const mids = [
		mid[1] ?? mid[0],
		mid[0],
		mid[2] ?? mid[0]
	];
	return [
		gk[0],
		def[0],
		def[1],
		def[2],
		def[3],
		mids[0],
		mids[1],
		mids[2],
		fwd[0],
		fwd[1],
		fwd[2]
	];
}
function captainOf(squad) {
	return pickXI(squad)[6];
}
function poisson$1(lambda) {
	const L = Math.exp(-Math.max(.15, lambda));
	let k = 0;
	let p = 1;
	do {
		k += 1;
		p *= Math.random();
	} while (p > L && k < 9);
	return k - 1;
}
function strength(club) {
	return xiOvr(pickXI(club.squad));
}
function priceOf(p) {
	return Math.round(p.ovr * p.ovr / 95) / 10;
}
function freshMarket(used) {
	return [
		"GK",
		"DEF",
		"MID",
		"FWD",
		"MID",
		"FWD"
	].slice(0, 4).map((role) => makeAthlete(role, 68 + Math.random() * 16, used));
}
function createCareer() {
	const used = /* @__PURE__ */ new Set();
	const clubs = CLUB_DEFS.map((def, i) => ({
		...def,
		played: 0,
		won: 0,
		drawn: 0,
		lost: 0,
		gf: 0,
		ga: 0,
		points: 0,
		squad: squadFor(i === 0 ? 76 : 68 + i % 5, used)
	}));
	const career = {
		version: 1,
		season: 27,
		round: 1,
		budget: 18,
		clubs,
		market: freshMarket(used),
		news: ["Night League 27 is open. Northbridge start under the harbour lights."],
		focusId: ""
	};
	career.focusId = captainOf(clubs[0].squad).id;
	return career;
}
function loadCareer() {
	if (typeof localStorage === "undefined") return null;
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.clubs) || parsed.clubs.length < 10) return null;
		return parsed;
	} catch {
		return null;
	}
}
function saveCareer(c) {
	localStorage.setItem(KEY, JSON.stringify(c));
}
function record(club, gf, ga) {
	club.played += 1;
	club.gf += gf;
	club.ga += ga;
	if (gf > ga) {
		club.won += 1;
		club.points += 3;
	} else if (gf === ga) {
		club.drawn += 1;
		club.points += 1;
	} else club.lost += 1;
}
function pairRest(clubs, userIndex, oppIndex) {
	const rest = clubs.map((club, i) => i).filter((i) => i !== userIndex && i !== oppIndex);
	const rot = (clubs[0].played + oppIndex) % rest.length;
	const rotated = rest.slice(rot).concat(rest.slice(0, rot));
	for (let i = 0; i + 1 < rotated.length; i += 2) {
		const a = clubs[rotated[i]];
		const b = clubs[rotated[i + 1]];
		const sa = strength(a) + 1.5;
		const sb = strength(b);
		const gf = poisson$1(1.15 + (sa - sb) / 28);
		const ga = poisson$1(1.05 + (sb - sa) / 28);
		record(a, gf, ga);
		record(b, ga, gf);
	}
}
function bumpSquad(club, won) {
	for (const p of club.squad) {
		if (Math.random() < .55) p.form = Math.round(Math.max(-2, Math.min(2, p.form + (won ? .3 : -.15) + (Math.random() - .5) * .4)) * 10) / 10;
		if (p.age < 24 && won && Math.random() < .25) p.ovr = Math.min(92, p.ovr + 1);
	}
}
function applyMatch(c, result) {
	const next = structuredClone(c);
	const home = next.clubs[0];
	const { opponent } = opponentForRound(next);
	const opp = next.clubs.find((club) => club.id === opponent.id);
	const venue = next.round <= 9 ? "Home" : "Away";
	record(home, result.homeGoals, result.awayGoals);
	record(opp, result.awayGoals, result.homeGoals);
	pairRest(next.clubs, 0, next.clubs.indexOf(opp));
	const cap = home.squad.find((p) => p.id === result.captainId);
	if (cap) {
		const delta = result.rating >= 7.5 ? .4 : result.rating < 6 ? -.3 : .1;
		cap.form = Math.round(Math.max(-2, Math.min(2, cap.form + delta)) * 10) / 10;
		if (result.rating >= 8 && cap.age < 29) cap.ovr = Math.min(93, cap.ovr + 1);
	}
	bumpSquad(home, result.homeGoals > result.awayGoals);
	const prize = result.forfeit ? .05 : result.homeGoals > result.awayGoals ? .9 : result.homeGoals === result.awayGoals ? .4 : .15;
	next.budget = Math.round((next.budget - .22 + prize + result.homeGoals * .05) * 10) / 10;
	const scoreLine = `${home.short} ${result.homeGoals}–${result.awayGoals} ${opp.short}`;
	const where = venue === "Home" ? home.ground : opp.ground;
	next.news.unshift(result.forfeit ? `Forfeit at ${where}. The league recorded ${scoreLine}.` : `${scoreLine} at ${where}. ${result.captainName} rated ${result.rating.toFixed(1)}.`);
	next.news = next.news.slice(0, 8);
	next.round += 1;
	if (next.round > 18) {
		const champ = table(next)[0];
		next.news.unshift(`${champ.name} lift the Night League ${next.season} title.`);
		next.season += 1;
		next.round = 1;
		for (const club of next.clubs) {
			club.played = club.won = club.drawn = club.lost = club.gf = club.ga = club.points = 0;
			for (const p of club.squad) {
				p.age += 1;
				if (p.age > 33) p.ovr = Math.max(60, p.ovr - 2);
				if (p.age < 22) p.ovr = Math.min(90, p.ovr + 1);
			}
			if (club.squad.some((p) => p.age > 35)) {
				const idx = club.squad.findIndex((p) => p.age > 35);
				const retired = club.squad[idx];
				club.squad[idx] = makeAthlete(retired.role, 64 + Math.random() * 8, new Set(club.squad.map((p) => p.name)));
			}
		}
		next.market = freshMarket(new Set(next.clubs.flatMap((club) => club.squad.map((p) => p.name))));
		next.budget = Math.round((next.budget + 4) * 10) / 10;
	} else if (next.round === 10) next.news.unshift("Second half of the season. Northbridge turn around and travel.");
	return next;
}
function trainFocus(c) {
	const next = structuredClone(c);
	const p = userClub(next).squad.find((a) => a.id === next.focusId) ?? captainOf(userClub(next).squad);
	next.focusId = p.id;
	if (next.budget < .2) {
		next.news.unshift("The board blocked extra training. Budget is too thin.");
		return next;
	}
	next.budget = Math.round((next.budget - .2) * 10) / 10;
	if (Math.random() < .8) {
		p.ovr = Math.min(93, p.ovr + 1);
		p.form = Math.round(Math.min(2, p.form + .2) * 10) / 10;
		next.news.unshift(`${p.name} took the extra session. Overall is now ${p.ovr}.`);
	} else {
		p.form = Math.round(Math.max(-2, p.form - .4) * 10) / 10;
		next.news.unshift(`${p.name} picked up a knock in training. Form dipped.`);
	}
	return next;
}
function buyPlayer(c, id) {
	const next = structuredClone(c);
	const idx = next.market.findIndex((p) => p.id === id);
	if (idx < 0) return c;
	const player = next.market[idx];
	const cost = priceOf(player);
	if (next.budget < cost) return c;
	next.budget = Math.round((next.budget - cost) * 10) / 10;
	userClub(next).squad.push(player);
	next.market.splice(idx, 1);
	const used = new Set(next.clubs.flatMap((club) => club.squad.map((p) => p.name)));
	next.market.push(makeAthlete(player.role, 66 + Math.random() * 16, used));
	next.news.unshift(`Signed ${player.name} (${player.role}, ${player.ovr}) for €${cost.toFixed(1)}m.`);
	return next;
}
function sellPlayer(c, id) {
	const next = structuredClone(c);
	const squad = userClub(next).squad;
	if (squad.length <= 16) return c;
	const idx = squad.findIndex((p) => p.id === id);
	if (idx < 0) return c;
	const player = squad[idx];
	if (squad.filter((p) => p.role === player.role).length <= {
		GK: 1,
		DEF: 4,
		MID: 3,
		FWD: 3
	}[player.role]) return c;
	squad.splice(idx, 1);
	const fee = Math.round(priceOf(player) * .75 * 10) / 10;
	next.budget = Math.round((next.budget + fee) * 10) / 10;
	if (next.focusId === id) next.focusId = captainOf(squad).id;
	next.news.unshift(`Sold ${player.name} for €${fee.toFixed(1)}m.`);
	return next;
}
function setFocus(c, id) {
	const next = structuredClone(c);
	if (userClub(next).squad.some((p) => p.id === id)) next.focusId = id;
	return next;
}
var EMPTY_HUD = {
	minute: 0,
	home: 0,
	away: 0,
	homeShort: "NOR",
	awayShort: "OPP",
	stamina: 100,
	charge: 0,
	mode: "play",
	banner: "KICK OFF",
	cam: "broadcast",
	paused: false,
	poss: "us",
	flags: {
		reflection: true,
		bloom: true,
		grade: true,
		grass: true,
		cloth: true,
		fluid: true,
		shadows: true,
		anisotropic: true
	},
	shotHome: 0,
	shotAway: 0
};
function ordinal(n) {
	const v = n % 100;
	return `${n}${v >= 11 && v <= 13 ? "th" : [
		"th",
		"st",
		"nd",
		"rd"
	][n % 10] ?? "th"}`;
}
function commit(next, set) {
	saveCareer(next);
	set(next);
}
function poisson(lambda) {
	const L = Math.exp(-Math.max(.2, lambda));
	let k = 0;
	let p = 1;
	do {
		k += 1;
		p *= Math.random();
	} while (p > L && k < 8);
	return k - 1;
}
function simulate(c) {
	const home = userClub(c);
	const { opponent } = opponentForRound(c);
	const us = xiOvr(pickXI(home.squad));
	const them = xiOvr(pickXI(opponent.squad));
	const homeGoals = poisson(1.25 + (us - them) / 22);
	const awayGoals = poisson(1.05 + (them - us) / 22);
	const xi = pickXI(home.squad);
	const cap = captainOf(home.squad);
	const scorers = [];
	for (let i = 0; i < homeGoals; i++) {
		const p = xi[8 + i % 3] ?? cap;
		scorers.push({
			team: 0,
			name: p.name,
			minute: 6 + Math.floor(Math.random() * 80)
		});
	}
	for (let i = 0; i < awayGoals; i++) {
		const p = pickXI(opponent.squad)[8 + i % 3];
		scorers.push({
			team: 1,
			name: p.name,
			minute: 8 + Math.floor(Math.random() * 78)
		});
	}
	scorers.sort((a, b) => a.minute - b.minute);
	return {
		homeGoals,
		awayGoals,
		scorers,
		rating: Math.round(Math.min(9.4, Math.max(5.1, 6.3 + homeGoals * .35 - awayGoals * .2 + (homeGoals > awayGoals ? .4 : 0))) * 10) / 10,
		captainId: cap.id,
		captainName: cap.name,
		forfeit: false,
		homeShots: homeGoals + 3 + Math.floor(Math.random() * 6),
		awayShots: awayGoals + 2 + Math.floor(Math.random() * 6)
	};
}
function StrikeApp() {
	const [career, setCareer] = (0, import_react.useState)(null);
	const [tab, setTab] = (0, import_react.useState)("home");
	const [match, setMatch] = (0, import_react.useState)(false);
	const [result, setResult] = (0, import_react.useState)(null);
	const [muted, setMuted] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setCareer(loadCareer() ?? createCareer());
	}, []);
	if (!career) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		id: "app-shell",
		className: "grid min-h-dvh place-items-center bg-bg text-fg",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-4xl font-semibold tracking-wide text-primary",
				children: "STRIKE 27"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-muted",
				children: "Night League is loading the harbour lights."
			})]
		})
	});
	const club = userClub(career);
	const { opponent, venue } = opponentForRound(career);
	const place = positionOf(career);
	if (match) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MatchView, {
		career,
		muted,
		onMute: () => {
			const next = !muted;
			setMuted(next);
			getAudio().setMuted(next);
		},
		onFinish: (r) => {
			setResult(r);
			setMatch(false);
		},
		onAbandon: () => setMatch(false)
	});
	if (result) {
		const won = result.homeGoals > result.awayGoals;
		const drew = result.homeGoals === result.awayGoals;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			id: "app-shell",
			className: "min-h-dvh bg-bg text-fg",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-6 px-5 py-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-sm tracking-widest text-primary",
						children: result.forfeit ? "FORFEIT" : "FULL TIME"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-end justify-between gap-4 border-y border-line py-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamMark, { club }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-display text-6xl leading-none",
								children: [
									result.homeGoals,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-2 text-muted",
										children: "–"
									}),
									result.awayGoals
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamMark, {
								club: opponent,
								align: "end"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-lg",
						children: [
							won ? "Three points stay in the harbour." : drew ? "A point shared under the lights." : "The board will want answers.",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted",
								children: [
									result.captainName,
									" rated ",
									result.rating.toFixed(1),
									"."
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "space-y-1 text-sm text-muted",
						children: [result.scorers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "No goals. A night of chances and posts." }) : null, result.scorers.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							s.minute,
							"' ",
							s.name,
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-fg",
								children: s.team === 0 ? club.short : opponent.short
							})
						] }, `${s.name}-${s.minute}-${i}`))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [
							"Shots ",
							result.homeShots,
							"–",
							result.awayShots
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-12 bg-primary px-5 font-display text-lg text-primary-ink",
						onClick: () => {
							commit(applyMatch(career, result), setCareer);
							setResult(null);
							setTab("home");
						},
						children: "Back to the club"
					})
				]
			})
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		id: "app-shell",
		className: "min-h-dvh bg-bg text-fg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex min-h-dvh max-w-6xl flex-col md:flex-row",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "flex items-end justify-between gap-4 border-b border-line px-5 py-4 md:w-56 md:flex-col md:items-stretch md:justify-between md:border-r md:border-b-0 md:py-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-3xl leading-none text-primary",
							children: "STRIKE 27"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-sm text-muted",
							children: [
								"Season ",
								career.season,
								" · Round ",
								career.round
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm",
							children: [
								club.name,
								" · ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-primary",
									children: ordinal(place)
								})
							]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						className: "hidden flex-col gap-1 md:flex",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavButton, {
								id: "home",
								tab,
								setTab,
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { size: 16 }),
								label: "Fixture"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavButton, {
								id: "squad",
								tab,
								setTab,
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { size: 16 }),
								label: "Squad"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavButton, {
								id: "market",
								tab,
								setTab,
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { size: 16 }),
								label: "Market"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavButton, {
								id: "table",
								tab,
								setTab,
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListOrdered, { size: 16 }),
								label: "Table"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-left text-sm text-muted underline-offset-4 hover:text-fg hover:underline",
						onClick: () => {
							if (window.confirm("Wipe this Night League save and start season 27 again?")) {
								commit(createCareer(), setCareer);
								setTab("home");
							}
						},
						children: "New career"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex-1 px-5 pt-5 pb-24 md:pb-8",
				children: [
					tab === "home" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Home, {
						career,
						club,
						opponent,
						venue,
						onPlay: () => {
							getAudio().unlock();
							getAudio().setMuted(muted);
							setMatch(true);
						},
						onSim: () => setResult(simulate(career))
					}) : null,
					tab === "squad" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Squad, {
						career,
						onFocus: (id) => commit(setFocus(career, id), setCareer),
						onTrain: () => commit(trainFocus(career), setCareer),
						onSell: (id) => {
							const next = sellPlayer(career, id);
							if (next === career) return;
							commit(next, setCareer);
						}
					}) : null,
					tab === "market" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Market, {
						career,
						onBuy: (id) => commit(buyPlayer(career, id), setCareer)
					}) : null,
					tab === "table" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(League, { career }) : null
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
			className: "fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-line bg-bg md:hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabBtn, {
					id: "home",
					tab,
					setTab,
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { size: 18 }),
					label: "Fixture"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabBtn, {
					id: "squad",
					tab,
					setTab,
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { size: 18 }),
					label: "Squad"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabBtn, {
					id: "market",
					tab,
					setTab,
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { size: 18 }),
					label: "Market"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabBtn, {
					id: "table",
					tab,
					setTab,
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListOrdered, { size: 18 }),
					label: "Table"
				})
			]
		})]
	});
}
function NavButton({ id, tab, setTab, icon, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: () => setTab(id),
		className: `flex h-11 items-center gap-2 px-3 text-left text-sm ${tab === id ? "bg-surface-2 text-primary" : "text-muted hover:bg-surface hover:text-fg"}`,
		children: [icon, label]
	});
}
function TabBtn({ id, tab, setTab, icon, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: () => setTab(id),
		className: `flex h-16 flex-col items-center justify-center gap-1 text-xs ${tab === id ? "text-primary" : "text-muted"}`,
		children: [icon, label]
	});
}
function TeamMark({ club, align = "start" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: align === "end" ? "text-right" : "text-left",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mb-2 inline-block h-3 w-8",
				style: { background: club.kit }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-2xl leading-none",
				children: club.short
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: club.name
			})
		]
	});
}
function Home({ career, club, opponent, venue, onPlay, onSim }) {
	const cap = captainOf(club.squad);
	const rows = table(career).slice(0, 5);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6 lg:grid-cols-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "border border-line bg-surface lg:col-span-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-b border-line px-4 py-3 text-sm text-muted",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: venue === "Home" ? club.ground : opponent.ground }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: venue })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 px-4 py-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamMark, { club }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-sm tracking-widest text-muted",
							children: "VS"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamMark, {
							club: opponent,
							align: "end"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-3 border-t border-line text-center text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							k: "Our XI",
							v: xiOvr(pickXI(club.squad)).toFixed(0)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							k: "Budget",
							v: `€${career.budget.toFixed(1)}m`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							k: "Their XI",
							v: xiOvr(pickXI(opponent.squad)).toFixed(0)
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-2 p-4 sm:flex-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onPlay,
						className: "flex h-12 flex-1 items-center justify-center gap-2 bg-primary font-display text-lg text-primary-ink",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { size: 18 }), "Kick off"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onSim,
						className: "h-12 flex-1 border border-line font-display text-lg text-fg hover:bg-surface-2",
						children: "Sim the night"
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-6 lg:col-span-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border border-line",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "border-b border-line px-4 py-3 font-display tracking-wide",
						children: "Captain"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between px-4 py-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-lg",
							children: cap.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted",
							children: [
								cap.role,
								" · age ",
								cap.age,
								" · form ",
								cap.form > 0 ? `+${cap.form.toFixed(1)}` : cap.form.toFixed(1)
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-4xl text-primary",
							children: cap.ovr
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border border-line",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "border-b border-line px-4 py-3 font-display tracking-wide",
						children: "Table"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: rows.map((row, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: `flex items-center justify-between px-4 py-2 text-sm ${row.id === club.id ? "bg-surface-2 text-primary" : ""}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							i + 1,
							" ",
							row.short
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-display",
							children: row.points
						})]
					}, row.id)) })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border border-line",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "border-b border-line px-4 py-3 font-display tracking-wide",
						children: "Wire"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-3 px-4 py-4 text-sm leading-relaxed text-muted",
						children: career.news.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, `${i}-${line}`))
					})]
				})
			]
		})]
	});
}
function Stat({ k, v }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-2 py-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted",
			children: k
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-display text-xl",
			children: v
		})]
	});
}
function RolePill({ role }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "inline-flex h-6 w-10 items-center justify-center bg-surface-2 font-display text-xs text-primary",
		children: role
	});
}
function Squad({ career, onFocus, onTrain, onSell }) {
	const club = userClub(career);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-4 flex flex-wrap items-end justify-between gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-3xl",
			children: "Squad"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-sm text-muted",
			children: [club.squad.length, " registered · train the focus player for €0.2m"]
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: onTrain,
			className: "flex h-11 items-center gap-2 bg-primary px-4 font-display text-primary-ink",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dumbbell, { size: 16 }), "Train focus"]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-6",
		children: [
			"GK",
			"DEF",
			"MID",
			"FWD"
		].map((role) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-2 text-xs tracking-widest text-muted",
			children: role
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "divide-y divide-line border border-line",
			children: club.squad.filter((p) => p.role === role).sort((a, b) => b.ovr - a.ovr).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayerRow, {
				p,
				focus: career.focusId === p.id,
				onFocus: () => onFocus(p.id),
				onSell: () => onSell(p.id)
			}, p.id))
		})] }, role))
	})] });
}
function PlayerRow({ p, focus, onFocus, onSell }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: `flex items-center gap-3 px-3 py-2 ${focus ? "bg-surface-2" : "bg-surface"}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RolePill, { role: p.role }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onFocus,
				className: "min-w-0 flex-1 text-left",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "truncate",
					children: p.name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted",
					children: [
						p.age,
						" yrs · form ",
						p.form > 0 ? `+${p.form.toFixed(1)}` : p.form.toFixed(1),
						focus ? " · focus" : ""
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-2xl text-primary",
				children: p.ovr
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onSell,
				className: "h-10 px-2 text-sm text-muted hover:text-ember",
				children: "Sell"
			})
		]
	});
}
function Market({ career, onBuy }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-3xl",
			children: "Market"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mb-4 text-sm text-muted",
			children: [
				"Budget €",
				career.budget.toFixed(1),
				"m. Fees leave tonight if you pass."
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "grid gap-3 sm:grid-cols-2",
			children: career.market.map((p) => {
				const cost = priceOf(p);
				const afford = career.budget >= cost;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center gap-3 border border-line bg-surface p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RolePill, { role: p.role }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate",
								children: p.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted",
								children: [
									p.age,
									" yrs · €",
									cost.toFixed(1),
									"m"
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-3xl",
							children: p.ovr
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: !afford,
							onClick: () => onBuy(p.id),
							className: "h-11 bg-primary px-3 font-display text-primary-ink disabled:bg-surface-2 disabled:text-muted",
							children: "Sign"
						})
					]
				}, p.id);
			})
		})
	] });
}
function League({ career }) {
	const rows = table(career);
	const us = userClub(career).id;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
			className: "font-display text-3xl",
			children: ["Night League ", career.season]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-4 text-sm text-muted",
			children: "Eighteen rounds. Home first, then the road."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "overflow-x-auto border border-line",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full min-w-[32rem] text-left text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
					className: "text-xs text-muted",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
						className: "border-b border-line",
						children: [
							"#",
							"Club",
							"P",
							"W",
							"D",
							"L",
							"GD",
							"Pts"
						].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-3 py-2 font-medium",
							children: h
						}, h))
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((row, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: row.id === us ? "bg-surface-2 text-primary" : "border-t border-line",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-2",
							children: i + 1
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
							className: "px-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mr-2 inline-block h-2 w-4 align-middle",
								style: { background: row.kit }
							}), row.name]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-2",
							children: row.played
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-2",
							children: row.won
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-2",
							children: row.drawn
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-2",
							children: row.lost
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-2",
							children: row.gf - row.ga
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-2 font-display text-base",
							children: row.points
						})
					]
				}, row.id)) })]
			})
		})
	] });
}
function MatchView({ career, muted, onMute, onFinish, onAbandon }) {
	const host = (0, import_react.useRef)(null);
	const radar = (0, import_react.useRef)(null);
	const engine = (0, import_react.useRef)(null);
	const [hud, setHud] = (0, import_react.useState)(EMPTY_HUD);
	const [failed, setFailed] = (0, import_react.useState)("");
	const careerRef = (0, import_react.useRef)(career);
	careerRef.current = career;
	const finishRef = (0, import_react.useRef)(onFinish);
	finishRef.current = onFinish;
	(0, import_react.useEffect)(() => {
		if (!host.current) return;
		let dead = false;
		let eng = null;
		const snap = careerRef.current;
		const club = userClub(snap);
		const { opponent } = opponentForRound(snap);
		const home = {
			short: club.short,
			name: club.name,
			kit: club.kit,
			gk: club.gk
		};
		const away = {
			short: opponent.short,
			name: opponent.name,
			kit: opponent.kit,
			gk: opponent.gk
		};
		const toXI = (list) => pickXI(list).map((p) => ({
			id: p.id,
			name: p.name,
			role: p.role,
			ovr: p.ovr
		}));
		import("./match-engine-BZFtkx5g.mjs").then(({ MatchEngine: Engine }) => {
			if (dead || !host.current) return;
			try {
				eng = new Engine({
					host: host.current,
					home,
					away,
					homeXI: toXI(club.squad),
					awayXI: toXI(opponent.squad),
					onHud: (h) => {
						if (!dead) setHud(h);
					},
					onFinish: (r) => {
						if (!dead) finishRef.current(r);
					}
				});
			} catch (err) {
				if (!dead) setFailed(err instanceof Error ? err.message : "The pitch failed to start.");
				return;
			}
			eng.setRadar(radar.current);
			engine.current = eng;
		}).catch((err) => {
			if (!dead) setFailed(err instanceof Error ? err.message : "The pitch failed to start.");
		});
		return () => {
			dead = true;
			eng?.dispose();
			engine.current = null;
		};
	}, []);
	const e = () => engine.current;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		id: "app-shell",
		className: "relative h-dvh overflow-hidden bg-bg text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: host,
				className: "absolute inset-0"
			}),
			failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 grid place-items-center bg-bg px-6 text-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-2xl",
						children: "Pitch unavailable"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: failed
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onAbandon,
						className: "mt-4 h-11 bg-primary px-4 font-display text-primary-ink",
						children: "Back to the club"
					})
				] })
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-none absolute inset-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pointer-events-auto absolute top-3 left-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
							ref: radar,
							width: 112,
							height: 156,
							className: "h-28 w-20 border border-line"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pointer-events-auto absolute top-3 left-1/2 flex -translate-x-1/2 items-center gap-3 bg-bg/80 px-3 py-2 backdrop-blur-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-display text-lg",
								children: hud.homeShort
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-display text-3xl leading-none",
								children: [
									hud.home,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-1 text-muted",
										children: "–"
									}),
									hud.away
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-display text-lg",
								children: hud.awayShort
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-sm text-primary",
								children: [Math.floor(hud.minute), "'"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pointer-events-auto absolute top-3 right-3 flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconBtn, {
							label: muted ? "Unmute" : "Mute",
							onClick: onMute,
							children: muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { size: 18 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { size: 18 })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconBtn, {
							label: hud.paused ? "Resume" : "Pause",
							onClick: () => e()?.togglePause(),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { size: 18 })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "absolute top-36 left-3 w-28",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted",
								children: "Stamina"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-1 h-1.5 bg-surface-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full bg-primary",
									style: { width: `${Math.max(0, Math.min(100, hud.stamina))}%` }
								})
							}),
							hud.charge > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 h-1.5 bg-surface-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full bg-ember",
									style: { width: `${hud.charge * 100}%` }
								})
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-xs text-muted",
								children: [
									hud.poss === "us" ? "Ours" : hud.poss === "them" ? "Theirs" : "Loose",
									" · ",
									hud.cam
								]
							})
						]
					}),
					hud.banner ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "absolute top-24 left-1/2 -translate-x-1/2 font-display text-3xl tracking-widest text-primary",
						children: hud.banner
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "kb-only absolute bottom-4 left-1/2 -translate-x-1/2 text-center text-xs text-muted",
						children: "WASD move · Shift sprint · J shoot (hold) · K pass · L through · E tackle · Q switch · C camera · Esc pause"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "touch-pad pointer-events-none absolute inset-x-0 bottom-0 items-end justify-between gap-3 px-3 pb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stick, { onChange: (x, y, on) => {
					e()?.setStick(x, y, on);
				} }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pointer-events-auto grid grid-cols-3 gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hold, {
							label: "Sprint",
							onDown: () => e()?.setSprint(true),
							onUp: () => e()?.setSprint(false)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tap, {
							label: "Pass",
							onTap: () => e()?.pass(false)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tap, {
							label: "Thru",
							onTap: () => e()?.pass(true)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tap, {
							label: "Switch",
							onTap: () => e()?.switchPlayer()
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hold, {
							label: "Shoot",
							onDown: () => e()?.shootDown(),
							onUp: () => e()?.shootUp()
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tap, {
							label: "Tackle",
							onTap: () => e()?.tackle()
						})
					]
				})]
			}),
			hud.paused ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 grid place-items-center bg-bg/80 px-5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm border border-line bg-surface p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-3xl",
							children: "Paused"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-muted",
							children: [
								hud.homeShort,
								" ",
								hud.home,
								"–",
								hud.away,
								" ",
								hud.awayShort,
								" · ",
								Math.floor(hud.minute),
								"'"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 grid grid-cols-2 gap-2",
							children: [
								["bloom", "Bloom"],
								["grass", "Grass"],
								["cloth", "Cloth"],
								["shadows", "Shadows"]
							].map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => e()?.setFlag(key, !hud.flags[key]),
								className: `h-11 border border-line text-sm ${hud.flags[key] ? "bg-primary text-primary-ink" : "text-muted"}`,
								children: label
							}, key))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-col gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => e()?.togglePause(),
									className: "h-12 bg-primary font-display text-lg text-primary-ink",
									children: "Resume"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => e()?.cycleCam(),
									className: "flex h-11 items-center justify-center gap-2 border border-line",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { size: 16 }),
										" Camera · ",
										hud.cam
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => e()?.forfeit(),
									className: "h-11 text-ember",
									children: "Forfeit 0–3"
								})
							]
						})
					]
				})
			}) : null
		]
	});
}
function IconBtn({ label, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-label": label,
		onClick,
		className: "grid h-11 w-11 place-items-center bg-bg/80 text-fg",
		children
	});
}
function Tap({ label, onTap }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onPointerDown: (ev) => {
			ev.preventDefault();
			onTap();
		},
		className: "h-14 w-14 bg-bg/80 font-display text-xs text-fg",
		children: label
	});
}
function Hold({ label, onDown, onUp }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onPointerDown: (ev) => {
			ev.preventDefault();
			onDown();
		},
		onPointerUp: onUp,
		onPointerCancel: onUp,
		onPointerLeave: onUp,
		className: "h-14 w-14 bg-primary font-display text-xs text-primary-ink",
		children: label
	});
}
function Stick({ onChange }) {
	const ref = (0, import_react.useRef)(null);
	const pid = (0, import_react.useRef)(null);
	const [knob, setKnob] = (0, import_react.useState)({
		x: 0,
		y: 0
	});
	function setFrom(ev) {
		const el = ref.current;
		if (!el) return;
		const r = el.getBoundingClientRect();
		const max = r.width * .34;
		let dx = ev.clientX - (r.left + r.width / 2);
		let dy = ev.clientY - (r.top + r.height / 2);
		const m = Math.hypot(dx, dy) || 1;
		if (m > max) {
			dx = dx / m * max;
			dy = dy / m * max;
		}
		setKnob({
			x: dx,
			y: dy
		});
		onChange(dx / max, -dy / max, true);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref,
		className: "pointer-events-auto relative h-36 w-36 touch-none rounded-full border border-line bg-bg/50",
		onPointerDown: (ev) => {
			pid.current = ev.pointerId;
			ev.currentTarget.setPointerCapture(ev.pointerId);
			setFrom(ev);
		},
		onPointerMove: (ev) => {
			if (pid.current !== ev.pointerId) return;
			setFrom(ev);
		},
		onPointerUp: (ev) => {
			if (pid.current !== ev.pointerId) return;
			pid.current = null;
			setKnob({
				x: 0,
				y: 0
			});
			onChange(0, 0, false);
		},
		onPointerCancel: () => {
			pid.current = null;
			setKnob({
				x: 0,
				y: 0
			});
			onChange(0, 0, false);
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "absolute top-1/2 left-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary",
			style: { transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }
		})
	});
}
var routes_exports = /* @__PURE__ */ __exportAll({ component: () => SplitComponent });
var SplitComponent = StrikeApp;
export { getAudio as n, routes_exports as t };
