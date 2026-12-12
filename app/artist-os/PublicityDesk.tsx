"use client";

import { FormEvent, useEffect, useState } from "react";
import type { ArtistBrandRow } from "@/lib/artist-os/types";
import { getCurrentUser, supabaseRest } from "@/lib/persistence/supabase-rest";
import styles from "./publicity-desk.module.css";

interface Target {
  id: string;
  name: string;
  type?: string;
  status?: string;
  source?: string;
  angle?: string;
  outreach_status?: string;
  contact?: string;
  evidence?: string;
  next_action?: string;
}
interface DeskData {
  publicist?: { name?: string; title?: string; mode?: string; assignment?: string; scope?: string[]; rules?: string[] };
  trip?: { name?: string; arrival?: string; departure?: string; location?: string; booking_status?: string };
  targets?: Target[];
  assets?: string[];
  success_metrics?: Record<string, number>;
}
interface DeskRow {
  id: string;
  brand_id: string;
  user_id: string;
  section_key: string;
  title: string;
  settings: DeskData;
}

const stages = ["research","draft","approved","contacted","replied","booked","declined"] as const;
const contactStages = new Set(["contacted","replied","booked"]);

export default function PublicityDesk({ brand }: { brand: ArtistBrandRow | null }): React.JSX.Element {
  const [desk, setDesk] = useState<DeskRow | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [org, setOrg] = useState("");
  const [site, setSite] = useState("");
  const [angle, setAngle] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const brandId = brand?.id ?? "";

  useEffect(() => {
    let live = true;
    setDesk(null); setSelectedId(null); setStatus("");
    if (!brandId) return;
    void supabaseRest<DeskRow[]>("artist_hub_sections", {
      query: "select=*&brand_id=eq." + brandId + "&section_key=eq.publicity&limit=1"
    }).then((items) => {
      if (!live) return;
      setDesk(items[0] ?? null);
      setSelectedId(items[0]?.settings.targets?.[0]?.id ?? null);
    }).catch((error: unknown) => { if (live) setStatus(error instanceof Error ? error.message : "Publicity data could not load."); });
    return () => { live = false; };
  }, [brandId]);

  const targets = desk?.settings.targets ?? [];
  const selected = targets.find((item) => item.id === selectedId) ?? targets[0] ?? null;
  const ready = targets.filter((item) => item.outreach_status === "approved").length;
  const contacted = targets.filter((item) => contactStages.has(item.outreach_status ?? "")).length;
  const booked = targets.filter((item) => item.outreach_status === "booked").length;

  async function saveTargets(nextTargets: Target[], success: string): Promise<void> {
    if (!desk || !brand || busy) return;
    setBusy(true); setStatus("");
    try {
      const nextSettings = { ...desk.settings, targets: nextTargets };
      const result = await supabaseRest<DeskRow[]>("artist_hub_sections", {
        method: "PATCH", query: "id=eq." + desk.id + "&brand_id=eq." + brand.id,
        body: { settings: nextSettings }
      });
      setDesk(result[0] ?? { ...desk, settings: nextSettings });
      setStatus(success);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to save the publicity desk.");
    } finally { setBusy(false); }
  }

  async function startDesk(): Promise<void> {
    if (!brand || busy) return;
    setBusy(true); setStatus("");
    try {
      const user = await getCurrentUser();
      if (!user) throw new Error("Sign in to create a publicity desk.");
      const result = await supabaseRest<DeskRow[]>("artist_hub_sections", {
        method: "POST",
        body: {
          brand_id: brand.id, user_id: user.id, section_key: "publicity",
          title: "MISSY · Publicity Desk", position: 20, is_visible: false,
          settings: {
            publicist: { name: "MISSY", title: "Artist Publicist", assignment: "Internal publicity desk", scope: ["Press research","Approved pitches","Interview outreach","Coverage tracking"], rules: ["No automatic sending or booking claims"] },
            targets: []
          }
        }
      });
      setDesk(result[0] ?? null);
      setStatus("Private publicity desk created; nothing has been sent.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to start publicity desk.");
    } finally { setBusy(false); }
  }

  function addTarget(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!org.trim() || !desk) return;
    if (targets.some((item) => item.name.toLowerCase() === org.trim().toLowerCase() || (site.trim() && item.source === site.trim()))) {
      setStatus("Possible duplicate: this outlet is already in the desk.");
      return;
    }
    const next: Target = {
      id: crypto.randomUUID(), name: org.trim(), source: site.trim(),
      angle: angle.trim(), type: "Press / appearance", status: "research",
      outreach_status: "research", next_action: "Verify outlet and correct editor"
    };
    void saveTargets([...targets,next], "Media target saved as research. No pitch sent.");
    setOrg(""); setSite(""); setAngle(""); setAddOpen(false); setSelectedId(next.id);
  }

  function changeStage(target: Target, nextStage: string, evidence: string): void {
    const proof = evidence.trim();
    if (contactStages.has(nextStage) && !proof) {
      setStatus("Contacted, replied and booked states require a reference, date, or evidence note.");
      return;
    }
    const next = targets.map((item) => item.id === target.id ? {
      ...item, outreach_status: nextStage, evidence: proof || item.evidence,
      next_action: nextStage === "approved" ? "Await owner-approved send" : nextStage === "booked" ? "Confirm logistics and obtain permission to announce" : item.next_action
    } : item);
    void saveTargets(next, "Outreach record updated manually. No outbound email or calendar booking was made.");
  }

  if (!brand) return <p className={styles.empty}>Choose an artist to manage publicity.</p>;

  return (
    <div className={styles.desk}>
      <header className={styles.hero}>
        <div><span className={styles.eyebrow}>OUT THE CITY / ARTIST PUBLICITY</span><h1>MISSY <em>/ Press Desk</em></h1><p>{brand.stylized_name} · Official internal publicity lead. Research, relationships and verifiable results.</p></div>
        <div className={styles.headerActions}>{brand.slug === "madam3" && <><a href="/madam3/press" target="_blank" rel="noreferrer">Public EPK ↗</a><a href="https://app.netlify.com/projects/tm-music-studio/forms" target="_blank" rel="noreferrer">Form inbox ↗</a></>}<button className={styles.action} onClick={() => setAddOpen((value) => !value)}>+ Add outlet</button></div>
      </header>
      {status && <div className={styles.notice} role="status">{status}</div>}
      {!desk ? (
        <div className={styles.empty}><h2>Activate MISSY for {brand.stylized_name}</h2><p>Start an owner-controlled publicity workspace. Nothing will send automatically.</p><button className={styles.action} disabled={busy} onClick={() => void startDesk()}>Create publicity desk</button></div>
      ) : (
        <>
          <section className={styles.brief}>
            <div><span>TARGETS RESEARCHED</span><strong>{targets.length}</strong><small>No contact implied</small></div>
            <div><span>READY FOR REVIEW</span><strong>{ready}</strong><small>Not sent</small></div>
            <div><span>LOGGED CONTACTS</span><strong>{contacted}</strong><small>Evidence required</small></div>
            <div><span>CONFIRMED BOOKINGS</span><strong>{booked}</strong><small>Evidence required</small></div>
          </section>
          {desk.settings.trip && <section className={styles.trip}><span className={styles.eyebrow}>CURRENT PRESS MISSION</span><h2>{desk.settings.trip.name || "Memphis press run"}</h2><p>{desk.settings.trip.location || "Memphis, TN"} · Dec 30, 2026 – Jan 2, 2027</p><small>{desk.settings.trip.booking_status || "No interviews confirmed"}</small></section>}
          {addOpen && <form className={styles.addForm} onSubmit={addTarget}><label>Outlet / contact<input value={org} required onChange={(event) => setOrg(event.target.value)} placeholder="Official outlet name" /></label><label>Verified source URL<input value={site} onChange={(event) => setSite(event.target.value)} type="url" placeholder="https://…" /></label><label>Story angle<input value={angle} onChange={(event) => setAngle(event.target.value)} placeholder="Why this outlet fits" /></label><button className={styles.action} disabled={busy}>Add to research</button></form>}
          <div className={styles.columns}>
            <section className={styles.targets}>
              <div className={styles.sectionTitle}>MEDIA PIPELINE <span>{targets.length}</span></div>
              {targets.map((target) => <button key={target.id} type="button" onClick={() => { setSelectedId(target.id); setStatus(""); }} className={selected?.id === target.id ? styles.targetSelected : styles.target}><strong>{target.name}</strong><span>{target.type || "Press"}</span><small>{target.outreach_status || "research"}</small></button>)}
              {!targets.length && <p className={styles.empty}>No outlets researched yet.</p>}
            </section>
            <section className={styles.details}>
              {selected ? <TargetEditor key={selected.id} target={selected} busy={busy} onChange={changeStage} /> : <p className={styles.empty}>Select a target to review its outreach history.</p>}
              <div className={styles.guardrail}><strong>MISSY's operating rules</strong><p>Verify the outlet and contact, check prior outreach, obtain approval before sending, and log evidence for actual replies and bookings. Drafts are not confirmed press.</p></div>
            </section>
          </div>
          <section className={styles.assets}><h2>Press asset checklist</h2><div>{(desk.settings.assets || ["Approved bio","Press images","Clean music clip","Interview topics","Official streaming link"]).map((item) => <span key={item}>○ {item}</span>)}</div><small>Asset availability must be verified and approved before sending.</small></section>
        </>
      )}
    </div>
  );
}

function TargetEditor({ target, busy, onChange }: { target: Target; busy: boolean; onChange: (target: Target, stage: string, evidence: string) => void }): React.JSX.Element {
  const [stage, setStage] = useState(stages.some((item) => item === target.outreach_status) ? target.outreach_status || "research" : "research");
  const [evidence, setEvidence] = useState(target.evidence || "");
  return (
    <div className={styles.targetEditor}>
      <span className={styles.eyebrow}>MEDIA OPPORTUNITY</span>
      <h2>{target.name}</h2>
      {target.source && <a href={target.source} rel="noreferrer" target="_blank">Visit official source ↗</a>}
      <p>{target.angle || "Add an outlet-specific story angle before pitching."}</p>
      <div className={styles.editorRow}><label>Pipeline status<select value={stage} onChange={(event) => setStage(event.target.value)}>{stages.map((item) => <option key={item} value={item}>{item}</option>)}</select></label><label>Evidence / last action<input value={evidence} onChange={(event) => setEvidence(event.target.value)} placeholder="Message ID, date, reply or booking proof" /></label></div>
      <button type="button" className={styles.action} disabled={busy || stage === target.outreach_status} onClick={() => onChange(target,stage,evidence)}>Save status (manual)</button>
      <small>No pitch is sent from this control.</small>
    </div>
  );
}
