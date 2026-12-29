import { useEffect, useRef, useState, type ReactNode } from "react";
import { Dumbbell, Flag, ListOrdered, Pause, Play, RotateCcw, ShoppingBag, Users, Volume2, VolumeX } from "lucide-react";
import { getAudio } from "@/game/audio";
import type { HudState, MatchEngine, SideInfo, XISlot } from "@/game/match-engine";
import {
  applyMatch,
  buyPlayer,
  captainOf,
  createCareer,
  loadCareer,
  opponentForRound,
  pickXI,
  positionOf,
  priceOf,
  saveCareer,
  sellPlayer,
  setFocus,
  table,
  trainFocus,
  userClub,
  xiOvr,
  type Athlete,
  type Career,
  type Club,
  type FinishResult,
  type Role,
} from "@/game/career";

type Tab = "home" | "squad" | "market" | "table";

const EMPTY_HUD: HudState = {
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
    anisotropic: true,
  },
  shotHome: 0,
  shotAway: 0,
};

function ordinal(n: number) {
  const v = n % 100;
  const suf = v >= 11 && v <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th");
  return `${n}${suf}`;
}

function commit(next: Career, set: (c: Career) => void) {
  saveCareer(next);
  set(next);
}

function poisson(lambda: number) {
  const L = Math.exp(-Math.max(0.2, lambda));
  let k = 0;
  let p = 1;
  do {
    k += 1;
    p *= Math.random();
  } while (p > L && k < 8);
  return k - 1;
}

function simulate(c: Career): FinishResult {
  const home = userClub(c);
  const { opponent } = opponentForRound(c);
  const us = xiOvr(pickXI(home.squad));
  const them = xiOvr(pickXI(opponent.squad));
  const homeGoals = poisson(1.25 + (us - them) / 22);
  const awayGoals = poisson(1.05 + (them - us) / 22);
  const xi = pickXI(home.squad);
  const cap = captainOf(home.squad);
  const scorers: FinishResult["scorers"] = [];
  for (let i = 0; i < homeGoals; i++) {
    const p = xi[8 + (i % 3)] ?? cap;
    scorers.push({ team: 0, name: p.name, minute: 6 + Math.floor(Math.random() * 80) });
  }
  for (let i = 0; i < awayGoals; i++) {
    const p = pickXI(opponent.squad)[8 + (i % 3)]!;
    scorers.push({ team: 1, name: p.name, minute: 8 + Math.floor(Math.random() * 78) });
  }
  scorers.sort((a, b) => a.minute - b.minute);
  const rating = Math.round(Math.min(9.4, Math.max(5.1, 6.3 + homeGoals * 0.35 - awayGoals * 0.2 + (homeGoals > awayGoals ? 0.4 : 0))) * 10) / 10;
  return {
    homeGoals,
    awayGoals,
    scorers,
    rating,
    captainId: cap.id,
    captainName: cap.name,
    forfeit: false,
    homeShots: homeGoals + 3 + Math.floor(Math.random() * 6),
    awayShots: awayGoals + 2 + Math.floor(Math.random() * 6),
  };
}

export function StrikeApp() {
  const [career, setCareer] = useState<Career | null>(null);
  const [tab, setTab] = useState<Tab>("home");
  const [match, setMatch] = useState(false);
  const [result, setResult] = useState<FinishResult | null>(null);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setCareer(loadCareer() ?? createCareer());
  }, []);

  if (!career) {
    return (
      <main id="app-shell" className="grid min-h-dvh place-items-center bg-bg text-fg">
        <div className="text-center">
          <p className="font-display text-4xl font-semibold tracking-wide text-primary">STRIKE 27</p>
          <p className="mt-2 text-muted">Night League is loading the harbour lights.</p>
        </div>
      </main>
    );
  }

  const club = userClub(career);
  const { opponent, venue } = opponentForRound(career);
  const place = positionOf(career);

  if (match) {
    return (
      <MatchView
        career={career}
        muted={muted}
        onMute={() => {
          const next = !muted;
          setMuted(next);
          getAudio().setMuted(next);
        }}
        onFinish={(r) => {
          setResult(r);
          setMatch(false);
        }}
        onAbandon={() => setMatch(false)}
      />
    );
  }

  if (result) {
    const won = result.homeGoals > result.awayGoals;
    const drew = result.homeGoals === result.awayGoals;
    return (
      <main id="app-shell" className="min-h-dvh bg-bg text-fg">
        <div className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-6 px-5 py-10">
          <p className="font-display text-sm tracking-widest text-primary">{result.forfeit ? "FORFEIT" : "FULL TIME"}</p>
          <div className="flex items-end justify-between gap-4 border-y border-line py-6">
            <TeamMark club={club} />
            <p className="font-display text-6xl leading-none">
              {result.homeGoals}
              <span className="px-2 text-muted">–</span>
              {result.awayGoals}
            </p>
            <TeamMark club={opponent} align="end" />
          </div>
          <p className="text-lg">
            {won ? "Three points stay in the harbour." : drew ? "A point shared under the lights." : "The board will want answers."}{" "}
            <span className="text-muted">{result.captainName} rated {result.rating.toFixed(1)}.</span>
          </p>
          <ul className="space-y-1 text-sm text-muted">
            {result.scorers.length === 0 ? <li>No goals. A night of chances and posts.</li> : null}
            {result.scorers.map((s, i) => (
              <li key={`${s.name}-${s.minute}-${i}`}>
                {s.minute}' {s.name} <span className="text-fg">{s.team === 0 ? club.short : opponent.short}</span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted">
            Shots {result.homeShots}–{result.awayShots}
          </p>
          <button
            type="button"
            className="h-12 bg-primary px-5 font-display text-lg text-primary-ink"
            onClick={() => {
              commit(applyMatch(career, result), setCareer);
              setResult(null);
              setTab("home");
            }}
          >
            Back to the club
          </button>
        </div>
      </main>
    );
  }

  return (
    <main id="app-shell" className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex min-h-dvh max-w-6xl flex-col md:flex-row">
        <aside className="flex items-end justify-between gap-4 border-b border-line px-5 py-4 md:w-56 md:flex-col md:items-stretch md:justify-between md:border-r md:border-b-0 md:py-6">
          <div>
            <p className="font-display text-3xl leading-none text-primary">STRIKE 27</p>
            <p className="mt-2 text-sm text-muted">Season {career.season} · Round {career.round}</p>
            <p className="mt-1 text-sm">
              {club.name} · <span className="text-primary">{ordinal(place)}</span>
            </p>
          </div>
          <nav className="hidden flex-col gap-1 md:flex">
            <NavButton id="home" tab={tab} setTab={setTab} icon={<Flag size={16} />} label="Fixture" />
            <NavButton id="squad" tab={tab} setTab={setTab} icon={<Users size={16} />} label="Squad" />
            <NavButton id="market" tab={tab} setTab={setTab} icon={<ShoppingBag size={16} />} label="Market" />
            <NavButton id="table" tab={tab} setTab={setTab} icon={<ListOrdered size={16} />} label="Table" />
          </nav>
          <button
            type="button"
            className="text-left text-sm text-muted underline-offset-4 hover:text-fg hover:underline"
            onClick={() => {
              if (window.confirm("Wipe this Night League save and start season 27 again?")) {
                commit(createCareer(), setCareer);
                setTab("home");
              }
            }}
          >
            New career
          </button>
        </aside>

        <section className="flex-1 px-5 pt-5 pb-24 md:pb-8">
          {tab === "home" ? (
            <Home
              career={career}
              club={club}
              opponent={opponent}
              venue={venue}
              onPlay={() => {
                getAudio().unlock();
                getAudio().setMuted(muted);
                setMatch(true);
              }}
              onSim={() => setResult(simulate(career))}
            />
          ) : null}
          {tab === "squad" ? (
            <Squad
              career={career}
              onFocus={(id) => commit(setFocus(career, id), setCareer)}
              onTrain={() => commit(trainFocus(career), setCareer)}
              onSell={(id) => {
                const next = sellPlayer(career, id);
                if (next === career) return;
                commit(next, setCareer);
              }}
            />
          ) : null}
          {tab === "market" ? <Market career={career} onBuy={(id) => commit(buyPlayer(career, id), setCareer)} /> : null}
          {tab === "table" ? <League career={career} /> : null}
        </section>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-line bg-bg md:hidden">
        <TabBtn id="home" tab={tab} setTab={setTab} icon={<Flag size={18} />} label="Fixture" />
        <TabBtn id="squad" tab={tab} setTab={setTab} icon={<Users size={18} />} label="Squad" />
        <TabBtn id="market" tab={tab} setTab={setTab} icon={<ShoppingBag size={18} />} label="Market" />
        <TabBtn id="table" tab={tab} setTab={setTab} icon={<ListOrdered size={18} />} label="Table" />
      </nav>
    </main>
  );
}

function NavButton({
  id,
  tab,
  setTab,
  icon,
  label,
}: {
  id: Tab;
  tab: Tab;
  setTab: (t: Tab) => void;
  icon: ReactNode;
  label: string;
}) {
  const on = tab === id;
  return (
    <button
      type="button"
      onClick={() => setTab(id)}
      className={`flex h-11 items-center gap-2 px-3 text-left text-sm ${on ? "bg-surface-2 text-primary" : "text-muted hover:bg-surface hover:text-fg"}`}
    >
      {icon}
      {label}
    </button>
  );
}

function TabBtn({
  id,
  tab,
  setTab,
  icon,
  label,
}: {
  id: Tab;
  tab: Tab;
  setTab: (t: Tab) => void;
  icon: ReactNode;
  label: string;
}) {
  const on = tab === id;
  return (
    <button type="button" onClick={() => setTab(id)} className={`flex h-16 flex-col items-center justify-center gap-1 text-xs ${on ? "text-primary" : "text-muted"}`}>
      {icon}
      {label}
    </button>
  );
}

function TeamMark({ club, align = "start" }: { club: Club; align?: "start" | "end" }) {
  return (
    <div className={align === "end" ? "text-right" : "text-left"}>
      <span className="mb-2 inline-block h-3 w-8" style={{ background: club.kit }} />
      <p className="font-display text-2xl leading-none">{club.short}</p>
      <p className="text-xs text-muted">{club.name}</p>
    </div>
  );
}

function Home({
  career,
  club,
  opponent,
  venue,
  onPlay,
  onSim,
}: {
  career: Career;
  club: Club;
  opponent: Club;
  venue: "Home" | "Away";
  onPlay: () => void;
  onSim: () => void;
}) {
  const cap = captainOf(club.squad);
  const rows = table(career).slice(0, 5);
  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="border border-line bg-surface lg:col-span-3">
        <div className="flex items-center justify-between border-b border-line px-4 py-3 text-sm text-muted">
          <span>{venue === "Home" ? club.ground : opponent.ground}</span>
          <span>{venue}</span>
        </div>
        <div className="flex items-center justify-between gap-3 px-4 py-6">
          <TeamMark club={club} />
          <p className="font-display text-sm tracking-widest text-muted">VS</p>
          <TeamMark club={opponent} align="end" />
        </div>
        <div className="grid grid-cols-3 border-t border-line text-center text-sm">
          <Stat k="Our XI" v={xiOvr(pickXI(club.squad)).toFixed(0)} />
          <Stat k="Budget" v={`€${career.budget.toFixed(1)}m`} />
          <Stat k="Their XI" v={xiOvr(pickXI(opponent.squad)).toFixed(0)} />
        </div>
        <div className="flex flex-col gap-2 p-4 sm:flex-row">
          <button type="button" onClick={onPlay} className="flex h-12 flex-1 items-center justify-center gap-2 bg-primary font-display text-lg text-primary-ink">
            <Play size={18} />
            Kick off
          </button>
          <button type="button" onClick={onSim} className="h-12 flex-1 border border-line font-display text-lg text-fg hover:bg-surface-2">
            Sim the night
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:col-span-2">
        <div className="border border-line">
          <p className="border-b border-line px-4 py-3 font-display tracking-wide">Captain</p>
          <div className="flex items-center justify-between px-4 py-4">
            <div>
              <p className="text-lg">{cap.name}</p>
              <p className="text-sm text-muted">
                {cap.role} · age {cap.age} · form {cap.form > 0 ? `+${cap.form.toFixed(1)}` : cap.form.toFixed(1)}
              </p>
            </div>
            <p className="font-display text-4xl text-primary">{cap.ovr}</p>
          </div>
        </div>
        <div className="border border-line">
          <p className="border-b border-line px-4 py-3 font-display tracking-wide">Table</p>
          <ul>
            {rows.map((row, i) => (
              <li key={row.id} className={`flex items-center justify-between px-4 py-2 text-sm ${row.id === club.id ? "bg-surface-2 text-primary" : ""}`}>
                <span>
                  {i + 1} {row.short}
                </span>
                <span className="font-display">{row.points}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border border-line">
          <p className="border-b border-line px-4 py-3 font-display tracking-wide">Wire</p>
          <ul className="space-y-3 px-4 py-4 text-sm leading-relaxed text-muted">
            {career.news.map((line, i) => (
              <li key={`${i}-${line}`}>{line}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="px-2 py-3">
      <p className="text-xs text-muted">{k}</p>
      <p className="font-display text-xl">{v}</p>
    </div>
  );
}

function RolePill({ role }: { role: Role }) {
  return <span className="inline-flex h-6 w-10 items-center justify-center bg-surface-2 font-display text-xs text-primary">{role}</span>;
}

function Squad({
  career,
  onFocus,
  onTrain,
  onSell,
}: {
  career: Career;
  onFocus: (id: string) => void;
  onTrain: () => void;
  onSell: (id: string) => void;
}) {
  const club = userClub(career);
  const groups: Role[] = ["GK", "DEF", "MID", "FWD"];
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Squad</h1>
          <p className="text-sm text-muted">{club.squad.length} registered · train the focus player for €0.2m</p>
        </div>
        <button type="button" onClick={onTrain} className="flex h-11 items-center gap-2 bg-primary px-4 font-display text-primary-ink">
          <Dumbbell size={16} />
          Train focus
        </button>
      </div>
      <div className="space-y-6">
        {groups.map((role) => (
          <div key={role}>
            <p className="mb-2 text-xs tracking-widest text-muted">{role}</p>
            <ul className="divide-y divide-line border border-line">
              {club.squad
                .filter((p) => p.role === role)
                .sort((a, b) => b.ovr - a.ovr)
                .map((p) => (
                  <PlayerRow key={p.id} p={p} focus={career.focusId === p.id} onFocus={() => onFocus(p.id)} onSell={() => onSell(p.id)} />
                ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function PlayerRow({ p, focus, onFocus, onSell }: { p: Athlete; focus: boolean; onFocus: () => void; onSell: () => void }) {
  return (
    <li className={`flex items-center gap-3 px-3 py-2 ${focus ? "bg-surface-2" : "bg-surface"}`}>
      <RolePill role={p.role} />
      <button type="button" onClick={onFocus} className="min-w-0 flex-1 text-left">
        <p className="truncate">{p.name}</p>
        <p className="text-xs text-muted">
          {p.age} yrs · form {p.form > 0 ? `+${p.form.toFixed(1)}` : p.form.toFixed(1)}
          {focus ? " · focus" : ""}
        </p>
      </button>
      <p className="font-display text-2xl text-primary">{p.ovr}</p>
      <button type="button" onClick={onSell} className="h-10 px-2 text-sm text-muted hover:text-ember">
        Sell
      </button>
    </li>
  );
}

function Market({ career, onBuy }: { career: Career; onBuy: (id: string) => void }) {
  return (
    <div>
      <h1 className="font-display text-3xl">Market</h1>
      <p className="mb-4 text-sm text-muted">Budget €{career.budget.toFixed(1)}m. Fees leave tonight if you pass.</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {career.market.map((p) => {
          const cost = priceOf(p);
          const afford = career.budget >= cost;
          return (
            <li key={p.id} className="flex items-center gap-3 border border-line bg-surface p-4">
              <RolePill role={p.role} />
              <div className="min-w-0 flex-1">
                <p className="truncate">{p.name}</p>
                <p className="text-xs text-muted">
                  {p.age} yrs · €{cost.toFixed(1)}m
                </p>
              </div>
              <p className="font-display text-3xl">{p.ovr}</p>
              <button
                type="button"
                disabled={!afford}
                onClick={() => onBuy(p.id)}
                className="h-11 bg-primary px-3 font-display text-primary-ink disabled:bg-surface-2 disabled:text-muted"
              >
                Sign
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function League({ career }: { career: Career }) {
  const rows = table(career);
  const us = userClub(career).id;
  return (
    <div>
      <h1 className="font-display text-3xl">Night League {career.season}</h1>
      <p className="mb-4 text-sm text-muted">Eighteen rounds. Home first, then the road.</p>
      <div className="overflow-x-auto border border-line">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead className="text-xs text-muted">
            <tr className="border-b border-line">
              {["#", "Club", "P", "W", "D", "L", "GD", "Pts"].map((h) => (
                <th key={h} className="px-3 py-2 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.id} className={row.id === us ? "bg-surface-2 text-primary" : "border-t border-line"}>
                <td className="px-3 py-2">{i + 1}</td>
                <td className="px-3 py-2">
                  <span className="mr-2 inline-block h-2 w-4 align-middle" style={{ background: row.kit }} />
                  {row.name}
                </td>
                <td className="px-3 py-2">{row.played}</td>
                <td className="px-3 py-2">{row.won}</td>
                <td className="px-3 py-2">{row.drawn}</td>
                <td className="px-3 py-2">{row.lost}</td>
                <td className="px-3 py-2">{row.gf - row.ga}</td>
                <td className="px-3 py-2 font-display text-base">{row.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MatchView({
  career,
  muted,
  onMute,
  onFinish,
  onAbandon,
}: {
  career: Career;
  muted: boolean;
  onMute: () => void;
  onFinish: (r: FinishResult) => void;
  onAbandon: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const radar = useRef<HTMLCanvasElement>(null);
  const engine = useRef<MatchEngine | null>(null);
  const [hud, setHud] = useState<HudState>(EMPTY_HUD);
  const [failed, setFailed] = useState("");

  const careerRef = useRef(career);
  careerRef.current = career;
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    let dead = false;
    let eng: MatchEngine | null = null;
    const snap = careerRef.current;
    const club = userClub(snap);
    const { opponent } = opponentForRound(snap);
    const home: SideInfo = { short: club.short, name: club.name, kit: club.kit, gk: club.gk };
    const away: SideInfo = { short: opponent.short, name: opponent.name, kit: opponent.kit, gk: opponent.gk };
    const toXI = (list: Athlete[]): XISlot[] => pickXI(list).map((p) => ({ id: p.id, name: p.name, role: p.role, ovr: p.ovr }));
    void import("@/game/match-engine")
      .then(({ MatchEngine: Engine }) => {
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
            },
          });
        } catch (err) {
          if (!dead) setFailed(err instanceof Error ? err.message : "The pitch failed to start.");
          return;
        }
        eng.setRadar(radar.current);
        engine.current = eng;
      })
      .catch((err: unknown) => {
        if (!dead) setFailed(err instanceof Error ? err.message : "The pitch failed to start.");
      });
    return () => {
      dead = true;
      eng?.dispose();
      engine.current = null;
    };
  }, []);

  const e = () => engine.current;

  return (
    <main id="app-shell" className="relative h-dvh overflow-hidden bg-bg text-fg">
      <div ref={host} className="absolute inset-0" />
      {failed ? (
        <div className="absolute inset-0 grid place-items-center bg-bg px-6 text-center">
          <div>
            <p className="font-display text-2xl">Pitch unavailable</p>
            <p className="mt-2 text-sm text-muted">{failed}</p>
            <button type="button" onClick={onAbandon} className="mt-4 h-11 bg-primary px-4 font-display text-primary-ink">
              Back to the club
            </button>
          </div>
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-0">
        <div className="pointer-events-auto absolute top-3 left-3">
          <canvas ref={radar} width={112} height={156} className="h-28 w-20 border border-line" />
        </div>
        <div className="pointer-events-auto absolute top-3 left-1/2 flex -translate-x-1/2 items-center gap-3 bg-bg/80 px-3 py-2 backdrop-blur-sm">
          <span className="font-display text-lg">{hud.homeShort}</span>
          <span className="font-display text-3xl leading-none">
            {hud.home}
            <span className="px-1 text-muted">–</span>
            {hud.away}
          </span>
          <span className="font-display text-lg">{hud.awayShort}</span>
          <span className="text-sm text-primary">{Math.floor(hud.minute)}'</span>
        </div>
        <div className="pointer-events-auto absolute top-3 right-3 flex gap-2">
          <IconBtn label={muted ? "Unmute" : "Mute"} onClick={onMute}>
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </IconBtn>
          <IconBtn label={hud.paused ? "Resume" : "Pause"} onClick={() => e()?.togglePause()}>
            <Pause size={18} />
          </IconBtn>
        </div>

        <div className="absolute top-36 left-3 w-28">
          <p className="text-xs text-muted">Stamina</p>
          <div className="mt-1 h-1.5 bg-surface-2">
            <div className="h-full bg-primary" style={{ width: `${Math.max(0, Math.min(100, hud.stamina))}%` }} />
          </div>
          {hud.charge > 0 ? (
            <div className="mt-2 h-1.5 bg-surface-2">
              <div className="h-full bg-ember" style={{ width: `${hud.charge * 100}%` }} />
            </div>
          ) : null}
          <p className="mt-2 text-xs text-muted">
            {hud.poss === "us" ? "Ours" : hud.poss === "them" ? "Theirs" : "Loose"} · {hud.cam}
          </p>
        </div>

        {hud.banner ? (
          <p className="absolute top-24 left-1/2 -translate-x-1/2 font-display text-3xl tracking-widest text-primary">{hud.banner}</p>
        ) : null}

        <p className="kb-only absolute bottom-4 left-1/2 -translate-x-1/2 text-center text-xs text-muted">
          WASD move · Shift sprint · J shoot (hold) · K pass · L through · E tackle · Q switch · C camera · Esc pause
        </p>
      </div>

      <div className="touch-pad pointer-events-none absolute inset-x-0 bottom-0 items-end justify-between gap-3 px-3 pb-4">
        <Stick
          onChange={(x, y, on) => {
            e()?.setStick(x, y, on);
          }}
        />
        <div className="pointer-events-auto grid grid-cols-3 gap-2">
          <Hold label="Sprint" onDown={() => e()?.setSprint(true)} onUp={() => e()?.setSprint(false)} />
          <Tap label="Pass" onTap={() => e()?.pass(false)} />
          <Tap label="Thru" onTap={() => e()?.pass(true)} />
          <Tap label="Switch" onTap={() => e()?.switchPlayer()} />
          <Hold label="Shoot" onDown={() => e()?.shootDown()} onUp={() => e()?.shootUp()} />
          <Tap label="Tackle" onTap={() => e()?.tackle()} />
        </div>
      </div>

      {hud.paused ? (
        <div className="absolute inset-0 grid place-items-center bg-bg/80 px-5">
          <div className="w-full max-w-sm border border-line bg-surface p-5">
            <p className="font-display text-3xl">Paused</p>
            <p className="mt-1 text-sm text-muted">
              {hud.homeShort} {hud.home}–{hud.away} {hud.awayShort} · {Math.floor(hud.minute)}'
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {(
                [
                  ["bloom", "Bloom"],
                  ["grass", "Grass"],
                  ["cloth", "Cloth"],
                  ["shadows", "Shadows"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => e()?.setFlag(key, !hud.flags[key])}
                  className={`h-11 border border-line text-sm ${hud.flags[key] ? "bg-primary text-primary-ink" : "text-muted"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <button type="button" onClick={() => e()?.togglePause()} className="h-12 bg-primary font-display text-lg text-primary-ink">
                Resume
              </button>
              <button type="button" onClick={() => e()?.cycleCam()} className="flex h-11 items-center justify-center gap-2 border border-line">
                <RotateCcw size={16} /> Camera · {hud.cam}
              </button>
              <button type="button" onClick={() => e()?.forfeit()} className="h-11 text-ember">
                Forfeit 0–3
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="grid h-11 w-11 place-items-center bg-bg/80 text-fg">
      {children}
    </button>
  );
}

function Tap({ label, onTap }: { label: string; onTap: () => void }) {
  return (
    <button
      type="button"
      onPointerDown={(ev) => {
        ev.preventDefault();
        onTap();
      }}
      className="h-14 w-14 bg-bg/80 font-display text-xs text-fg"
    >
      {label}
    </button>
  );
}

function Hold({ label, onDown, onUp }: { label: string; onDown: () => void; onUp: () => void }) {
  return (
    <button
      type="button"
      onPointerDown={(ev) => {
        ev.preventDefault();
        onDown();
      }}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerLeave={onUp}
      className="h-14 w-14 bg-primary font-display text-xs text-primary-ink"
    >
      {label}
    </button>
  );
}

function Stick({ onChange }: { onChange: (x: number, y: number, on: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const pid = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  function setFrom(ev: React.PointerEvent) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const max = r.width * 0.34;
    let dx = ev.clientX - (r.left + r.width / 2);
    let dy = ev.clientY - (r.top + r.height / 2);
    const m = Math.hypot(dx, dy) || 1;
    if (m > max) {
      dx = (dx / m) * max;
      dy = (dy / m) * max;
    }
    setKnob({ x: dx, y: dy });
    onChange(dx / max, -dy / max, true);
  }

  return (
    <div
      ref={ref}
      className="pointer-events-auto relative h-36 w-36 touch-none rounded-full border border-line bg-bg/50"
      onPointerDown={(ev) => {
        pid.current = ev.pointerId;
        ev.currentTarget.setPointerCapture(ev.pointerId);
        setFrom(ev);
      }}
      onPointerMove={(ev) => {
        if (pid.current !== ev.pointerId) return;
        setFrom(ev);
      }}
      onPointerUp={(ev) => {
        if (pid.current !== ev.pointerId) return;
        pid.current = null;
        setKnob({ x: 0, y: 0 });
        onChange(0, 0, false);
      }}
      onPointerCancel={() => {
        pid.current = null;
        setKnob({ x: 0, y: 0 });
        onChange(0, 0, false);
      }}
    >
      <span
        className="absolute top-1/2 left-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
}
