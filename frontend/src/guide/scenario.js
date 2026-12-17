import api from "../api";

const TEAM_STEPS = [
  { persona: "service_desk", team: "service_desk", label: "IT Service Desk reviews the advisory", comment: "Wording is clear. No concerns from the Service Desk." },
  { persona: "infosec", team: "infosec", label: "Information Security reviews", comment: "No security impact." },
  { persona: "comms", team: "comms", label: "Communications reviews (student-facing)", comment: "Approved for students. Tone is good." },
];
export const SCENARIO_TOTAL = TEAM_STEPS.length + 3;

const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(t);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true }
    );
  });

/*
 * Plays a whole advisory lifecycle with pauses so people can watch the page update.
 * Uses the same public API as the UI (plus POST /demo/scenario to create the sample advisory).
 */
export async function playScenario({ navigate, setPersona, authorEmail, signal, onStep }) {
  setPersona("author");
  onStep(1, "The author submits a student-facing advisory...");
  const { data } = await api.post("/demo/scenario", { author_email: authorEmail }, { signal });
  navigate(`/advisories/${data.id}`);
  await sleep(3000, signal);

  let n = 2;
  for (const t of TEAM_STEPS) {
    setPersona(t.persona);
    onStep(n++, t.label);
    await sleep(1800, signal);
    const body = new FormData();
    body.append("team", t.team);
    body.append("comment", t.comment);
    await api.post(`/advisories/${data.id}/review`, body, { signal, headers: { "Content-Type": "multipart/form-data" } });
    await sleep(2500, signal);
  }

  setPersona("author");
  onStep(n++, "All teams are done - the author does the final check and approves");
  await sleep(2200, signal);
  await api.post(`/advisories/${data.id}/approve`, { actor: authorEmail, comment: "Approved - send to the distribution lists." }, { signal });
  await sleep(2500, signal);

  setPersona("students");
  navigate("/inbox");
  onStep(n, "Approved - the notice arrives in the students' mailing list");
  await sleep(3500, signal);
}
