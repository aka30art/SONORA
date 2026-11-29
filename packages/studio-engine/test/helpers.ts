import { conflictsWithin } from "@sonora/question-engine";
import { dispatch, newSession, type Command, type Env, type StudioSession } from "../src";

export function testEnv(): Env {
  let n = 0;
  let t = Date.parse("2026-11-29T09:00:00.000Z");
  return { now: () => new Date((t += 1000)).toISOString(), id: (p) => `${p}_${(n++).toString().padStart(4, "0")}` };
}

export function run(session: StudioSession, cmds: Command[], env: Env) {
  let s = session;
  let last;
  for (const c of cmds) { last = dispatch(s, c, env); s = last.session; }
  return { session: s, last: last! };
}

export function start(input: string, env = testEnv(), mode?: "auto" | "blank_canvas" | "reference_led") {
  return dispatch(newSession(), { type: "NEW_BEAT", projectId: "prj_test", input, ...(mode ? { mode } : {}) }, env);
}

/** Answer the open question with the given option labels (or the first n meaningful options), then confirm. */
export function answer(session: StudioSession, env: Env, pick: number | string[] = 1): StudioSession {
  const q = session.state.openQuestion!;
  const meaningful = q.options.filter((o) => o.kind === "option");
  const max = q.selection.kind === "single" ? 1 : q.selection.max;
  const ids = typeof pick === "number"
    ? meaningful.reduce<string[]>((acc, o) => (acc.length < Math.min(pick, max) && conflictsWithin([...acc, o.id]).length === 0 ? [...acc, o.id] : acc), [])
    : pick.map((p) => (q.options.find((o) => o.id === p || o.label === p) ?? (() => { throw new Error(`no option ${p} in ${q.category}`); })()).id);
  let s = dispatch(session, { type: "SELECT", questionId: q.id, optionIds: ids }, env).session;
  s = dispatch(s, { type: "CONFIRM" }, env).session;
  return s;
}
