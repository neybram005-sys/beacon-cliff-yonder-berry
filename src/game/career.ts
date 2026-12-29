export type Role = "GK" | "DEF" | "MID" | "FWD";

export type Athlete = {
  id: string;
  name: string;
  role: Role;
  ovr: number;
  age: number;
  form: number;
};

export type Club = {
  id: string;
  name: string;
  short: string;
  ground: string;
  kit: string;
  kitAway: string;
  gk: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  points: number;
  squad: Athlete[];
};

export type Career = {
  version: 1;
  season: number;
  round: number;
  budget: number;
  clubs: Club[];
  market: Athlete[];
  news: string[];
  focusId: string;
};

export type Scorer = { team: 0 | 1; name: string; minute: number };

export type FinishResult = {
  homeGoals: number;
  awayGoals: number;
  scorers: Scorer[];
  rating: number;
  captainId: string;
  captainName: string;
  forfeit: boolean;
  homeShots: number;
  awayShots: number;
};

const KEY = "strike27-career-v1";

const FIRST = [
  "Jonah", "Idris", "Mateo", "Kenji", "Leo", "Soren", "Anton", "Rafi", "Nico", "Ellis",
  "Hugo", "Omar", "Felix", "Kai", "Jonas", "Adrian", "Bruno", "Pavel", "Tariq", "Eden",
  "Noel", "Sami", "Ivan", "Cole", "Rhys", "Yusuf", "Luca", "Harun", "Milan", "Theo",
];

const LAST = [
  "Marlow", "Okoye", "Varga", "Sato", "Keller", "Nyberg", "Duval", "Costa", "Ibrahim", "Horvat",
  "Almeida", "Berg", "Novak", "Reeves", "Diallo", "Moreau", "Silva", "Kade", "Petrov", "Lang",
  "Osei", "Hart", "Navarro", "Weiss", "Adeyemi", "Borges", "Quinn", "Abebe", "Lind", "Kowalski",
];

const CLUB_DEFS: Omit<Club, "played" | "won" | "drawn" | "lost" | "gf" | "ga" | "points" | "squad">[] = [
  { id: "nor", name: "Northbridge", short: "NOR", ground: "Harbour Ground", kit: "#128f78", kitAway: "#e7e2d6", gk: "#d6ff3f" },
  { id: "rdh", name: "Redhaven", short: "RDH", ground: "Cinder Park", kit: "#d6453d", kitAway: "#f4efe6", gk: "#1c1c1c" },
  { id: "val", name: "Vale United", short: "VAL", ground: "Quarry Lane", kit: "#e2b340", kitAway: "#1e2430", gk: "#7ec8ff" },
  { id: "irn", name: "Ironport", short: "IRN", ground: "Drydock", kit: "#8aa0b4", kitAway: "#1a1e24", gk: "#ffb020" },
  { id: "sol", name: "Solmere", short: "SOL", ground: "Westlight", kit: "#6ea8fe", kitAway: "#f7f4ee", gk: "#ff5a36" },
  { id: "ash", name: "Ashwick", short: "ASH", ground: "Mill End", kit: "#d7d0c4", kitAway: "#2a241c", gk: "#39d98a" },
  { id: "cre", name: "Creston", short: "CRE", ground: "Ridgeway", kit: "#ff7a45", kitAway: "#14181f", gk: "#f4f1ea" },
  { id: "mar", name: "Marlowe", short: "MAR", ground: "The Orchard", kit: "#8ea36a", kitAway: "#f3f0e8", gk: "#e23d5b" },
  { id: "kin", name: "Kingswell", short: "KIN", ground: "Crown Gate", kit: "#f2f2f0", kitAway: "#20242c", gk: "#128f78" },
  { id: "dun", name: "Dunport", short: "DUN", ground: "Tide Road", kit: "#3ec7c2", kitAway: "#1b1f26", gk: "#ffd166" },
];

let seq = 1;
function uid(prefix: string) {
  seq += 1;
  return `${prefix}-${seq.toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

function pickName(used: Set<string>) {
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

function makeAthlete(role: Role, ovr: number, used: Set<string>): Athlete {
  return {
    id: uid("p"),
    name: pickName(used),
    role,
    ovr: Math.max(58, Math.min(92, Math.round(ovr))),
    age: 18 + Math.floor(Math.random() * 15),
    form: Math.round((Math.random() * 2 - 0.6) * 10) / 10,
  };
}

function squadFor(base: number, used: Set<string>): Athlete[] {
  const roles: [Role, number, number][] = [
    ["GK", 2, -6],
    ["DEF", 6, -2],
    ["MID", 6, 0],
    ["FWD", 4, 1],
  ];
  const out: Athlete[] = [];
  for (const [role, count, bias] of roles) {
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.45) * 14;
      out.push(makeAthlete(role, base + bias + spread - i * 1.4, used));
    }
  }
  return out;
}

export function userClub(c: Career) {
  return c.clubs[0]!;
}

export function opponentForRound(c: Career): { opponent: Club; venue: "Home" | "Away" } {
  const idx = ((c.round - 1) % 9) + 1;
  const venue = c.round <= 9 ? "Home" : "Away";
  return { opponent: c.clubs[idx]!, venue };
}

export function table(c: Career): Club[] {
  return [...c.clubs].sort((a, b) => b.points - a.points || b.gf - b.ga - (a.gf - a.ga) || b.gf - a.gf);
}

export function positionOf(c: Career) {
  return table(c).findIndex((club) => club.id === "nor") + 1;
}

export function xiOvr(list: Athlete[]) {
  if (!list.length) return 70;
  return list.reduce((s, p) => s + p.ovr, 0) / list.length;
}

export function pickXI(squad: Athlete[]): Athlete[] {
  const take = (role: Role, n: number) =>
    squad
      .filter((p) => p.role === role)
      .slice()
      .sort((a, b) => b.ovr - a.ovr)
      .slice(0, n);
  const fill = (list: Athlete[], role: Role, n: number) => {
    const out = list.slice();
    while (out.length < n) {
      out.push(out[out.length - 1] ?? makeAthlete(role, 64, new Set()));
    }
    return out;
  };
  const gk = fill(take("GK", 1), "GK", 1);
  const def = fill(take("DEF", 4), "DEF", 4);
  const mid = fill(take("MID", 3), "MID", 3);
  const fwd = fill(take("FWD", 3), "FWD", 3);
  const mids = [mid[1] ?? mid[0]!, mid[0]!, mid[2] ?? mid[0]!];
  return [gk[0]!, def[0]!, def[1]!, def[2]!, def[3]!, mids[0]!, mids[1]!, mids[2]!, fwd[0]!, fwd[1]!, fwd[2]!];
}

export function captainOf(squad: Athlete[]) {
  return pickXI(squad)[6]!;
}

function poisson(lambda: number) {
  const L = Math.exp(-Math.max(0.15, lambda));
  let k = 0;
  let p = 1;
  do {
    k += 1;
    p *= Math.random();
  } while (p > L && k < 9);
  return k - 1;
}

function strength(club: Club) {
  return xiOvr(pickXI(club.squad));
}

export function priceOf(p: Athlete) {
  return Math.round((p.ovr * p.ovr) / 95) / 10;
}

function freshMarket(used: Set<string>): Athlete[] {
  const roles: Role[] = ["GK", "DEF", "MID", "FWD", "MID", "FWD"];
  return roles.slice(0, 4).map((role) => makeAthlete(role, 68 + Math.random() * 16, used));
}

export function createCareer(): Career {
  const used = new Set<string>();
  const clubs: Club[] = CLUB_DEFS.map((def, i) => ({
    ...def,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    gf: 0,
    ga: 0,
    points: 0,
    squad: squadFor(i === 0 ? 76 : 68 + (i % 5), used),
  }));
  const career: Career = {
    version: 1,
    season: 27,
    round: 1,
    budget: 18,
    clubs,
    market: freshMarket(used),
    news: ["Night League 27 is open. Northbridge start under the harbour lights."],
    focusId: "",
  };
  career.focusId = captainOf(clubs[0]!.squad).id;
  return career;
}

export function loadCareer(): Career | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Career;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.clubs) || parsed.clubs.length < 10) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCareer(c: Career) {
  localStorage.setItem(KEY, JSON.stringify(c));
}

function record(club: Club, gf: number, ga: number) {
  club.played += 1;
  club.gf += gf;
  club.ga += ga;
  if (gf > ga) {
    club.won += 1;
    club.points += 3;
  } else if (gf === ga) {
    club.drawn += 1;
    club.points += 1;
  } else {
    club.lost += 1;
  }
}

function pairRest(clubs: Club[], userIndex: number, oppIndex: number) {
  const rest = clubs.map((club, i) => i).filter((i) => i !== userIndex && i !== oppIndex);
  const rot = (clubs[0]!.played + oppIndex) % rest.length;
  const rotated = rest.slice(rot).concat(rest.slice(0, rot));
  for (let i = 0; i + 1 < rotated.length; i += 2) {
    const a = clubs[rotated[i]!]!;
    const b = clubs[rotated[i + 1]!]!;
    const sa = strength(a) + 1.5;
    const sb = strength(b);
    const gf = poisson(1.15 + (sa - sb) / 28);
    const ga = poisson(1.05 + (sb - sa) / 28);
    record(a, gf, ga);
    record(b, ga, gf);
  }
}

function bumpSquad(club: Club, won: boolean) {
  for (const p of club.squad) {
    if (Math.random() < 0.55) {
      p.form = Math.round(Math.max(-2, Math.min(2, p.form + (won ? 0.3 : -0.15) + (Math.random() - 0.5) * 0.4)) * 10) / 10;
    }
    if (p.age < 24 && won && Math.random() < 0.25) p.ovr = Math.min(92, p.ovr + 1);
  }
}

export function applyMatch(c: Career, result: FinishResult): Career {
  const next: Career = structuredClone(c);
  const home = next.clubs[0]!;
  const { opponent } = opponentForRound(next);
  const opp = next.clubs.find((club) => club.id === opponent.id)!;
  const venue = next.round <= 9 ? "Home" : "Away";
  record(home, result.homeGoals, result.awayGoals);
  record(opp, result.awayGoals, result.homeGoals);
  pairRest(next.clubs, 0, next.clubs.indexOf(opp));

  const cap = home.squad.find((p) => p.id === result.captainId);
  if (cap) {
    const delta = result.rating >= 7.5 ? 0.4 : result.rating < 6 ? -0.3 : 0.1;
    cap.form = Math.round(Math.max(-2, Math.min(2, cap.form + delta)) * 10) / 10;
    if (result.rating >= 8 && cap.age < 29) cap.ovr = Math.min(93, cap.ovr + 1);
  }
  bumpSquad(home, result.homeGoals > result.awayGoals);

  const prize = result.forfeit ? 0.05 : result.homeGoals > result.awayGoals ? 0.9 : result.homeGoals === result.awayGoals ? 0.4 : 0.15;
  next.budget = Math.round((next.budget - 0.22 + prize + result.homeGoals * 0.05) * 10) / 10;

  const scoreLine = `${home.short} ${result.homeGoals}–${result.awayGoals} ${opp.short}`;
  const where = venue === "Home" ? home.ground : opp.ground;
  next.news.unshift(
    result.forfeit
      ? `Forfeit at ${where}. The league recorded ${scoreLine}.`
      : `${scoreLine} at ${where}. ${result.captainName} rated ${result.rating.toFixed(1)}.`,
  );
  next.news = next.news.slice(0, 8);

  next.round += 1;
  if (next.round > 18) {
    const champ = table(next)[0]!;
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
        const retired = club.squad[idx]!;
        club.squad[idx] = makeAthlete(retired.role, 64 + Math.random() * 8, new Set(club.squad.map((p) => p.name)));
      }
    }
    next.market = freshMarket(new Set(next.clubs.flatMap((club) => club.squad.map((p) => p.name))));
    next.budget = Math.round((next.budget + 4) * 10) / 10;
  } else if (next.round === 10) {
    next.news.unshift("Second half of the season. Northbridge turn around and travel.");
  }
  return next;
}

export function trainFocus(c: Career): Career {
  const next = structuredClone(c);
  const p = userClub(next).squad.find((a) => a.id === next.focusId) ?? captainOf(userClub(next).squad);
  next.focusId = p.id;
  if (next.budget < 0.2) {
    next.news.unshift("The board blocked extra training. Budget is too thin.");
    return next;
  }
  next.budget = Math.round((next.budget - 0.2) * 10) / 10;
  if (Math.random() < 0.8) {
    p.ovr = Math.min(93, p.ovr + 1);
    p.form = Math.round(Math.min(2, p.form + 0.2) * 10) / 10;
    next.news.unshift(`${p.name} took the extra session. Overall is now ${p.ovr}.`);
  } else {
    p.form = Math.round(Math.max(-2, p.form - 0.4) * 10) / 10;
    next.news.unshift(`${p.name} picked up a knock in training. Form dipped.`);
  }
  return next;
}

export function buyPlayer(c: Career, id: string): Career {
  const next = structuredClone(c);
  const idx = next.market.findIndex((p) => p.id === id);
  if (idx < 0) return c;
  const player = next.market[idx]!;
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

export function sellPlayer(c: Career, id: string): Career {
  const next = structuredClone(c);
  const squad = userClub(next).squad;
  if (squad.length <= 16) return c;
  const idx = squad.findIndex((p) => p.id === id);
  if (idx < 0) return c;
  const player = squad[idx]!;
  const roleCount = squad.filter((p) => p.role === player.role).length;
  const min: Record<Role, number> = { GK: 1, DEF: 4, MID: 3, FWD: 3 };
  if (roleCount <= min[player.role]) return c;
  squad.splice(idx, 1);
  const fee = Math.round(priceOf(player) * 0.75 * 10) / 10;
  next.budget = Math.round((next.budget + fee) * 10) / 10;
  if (next.focusId === id) next.focusId = captainOf(squad).id;
  next.news.unshift(`Sold ${player.name} for €${fee.toFixed(1)}m.`);
  return next;
}

export function setFocus(c: Career, id: string): Career {
  const next = structuredClone(c);
  if (userClub(next).squad.some((p) => p.id === id)) next.focusId = id;
  return next;
}
