"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getCurrentUser, supabaseRest } from "@/lib/persistence/supabase-rest";
import type { ArtistBrandRow } from "@/lib/artist-os/types";
import styles from "./release-engine.module.css";

type ReleaseStatus = "draft" | "planned" | "tentative" | "locked" | "scheduled" | "upcoming" | "released" | "delayed" | "cancelled";
type ReleaseType = "single" | "ep" | "album" | "mixtape";
type ReleaseMetadata = Record<string, unknown>;
interface ReleasePlan {
  id: string;
  brand_id: string;
  user_id: string;
  music_project_id: string | null;
  title: string;
  release_type: string;
  release_date: string | null;
  release_window: string;
  status: ReleaseStatus;
  notes: string;
  priority: number;
  metadata: ReleaseMetadata;
  updated_at: string;
}

const gates = [
  { key: "master", label: "Final master & version provenance", owner: "Production" },
  { key: "splits", label: "Songwriting splits signed", owner: "Rights" },
  { key: "producer_agreements", label: "Producer agreements and credits", owner: "Rights" },
  { key: "samples", label: "Sample / feature clearances checked", owner: "Rights" },
  { key: "metadata", label: "Track / artist metadata verified", owner: "Catalog" },
  { key: "isrc", label: "ISRC assigned and checked", owner: "Distribution" },
  { key: "upc", label: "UPC / product identifier", owner: "Distribution" },
  { key: "artwork", label: "Artwork approved and licensed", owner: "Creative" },
  { key: "publishing", label: "Publishing / collection registrations", owner: "Publishing" },
  { key: "clean_version", label: "Radio / clean edit confirmed or N/A", owner: "Production" },
  { key: "distribution", label: "Distributor delivery confirmed", owner: "Distribution" },
  { key: "press_assets", label: "EPK, photos and press assets", owner: "MISSY" }
] as const;

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function field(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asChecklist(metadata: ReleaseMetadata): Record<string, boolean> {
  const raw = record(metadata.checklist);
  return Object.fromEntries(gates.map((gate) => [gate.key, raw[gate.key] === true]));
}

export default function ReleaseEngine({ brand }: { brand: ArtistBrandRow | null }): React.JSX.Element {
  const [rows, setRows] = useState<ReleasePlan[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState<"overview" | "rights" | "distribution" | "publicity" | "results">("overview");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<ReleaseType>("single");
  const [newDate, setNewDate] = useState("");
  const [newWindow, setNewWindow] = useState("");
  const [newOpen, setNewOpen] = useState(false);

  const brandId = brand?.id ?? "";
  useEffect(() => {
    let live = true;
    if (!brandId) return;
    void supabaseRest<ReleasePlan[]>("artist_release_schedule", {
      query: "select=*&brand_id=eq." + brandId + "&order=priority.asc,created_at.desc"
    }).then((items) => {
      if (!live) return;
      setRows(items);
      setSelectedId(items[0]?.id ?? null);
      setNotice("");
    }).catch((error: unknown) => { if (live) setNotice(error instanceof Error ? error.message : "Unable to load release schedule."); });
    return () => { live = false; };
  }, [brandId]);

  const selected = useMemo(() => rows.find((item) => item.id === selectedId) ?? rows[0] ?? null, [rows, selectedId]);
  const checklist: Record<string, boolean> = selected ? asChecklist(selected.metadata) : {};
  const complete = Object.values(checklist).filter(Boolean).length;
  const total = gates.length;
  const rights = record(selected?.metadata.rights);
  const distribution = record(selected?.metadata.distribution);

  async function reload(selectId?: string): Promise<void> {
    if (!brandId) return;
    const items = await supabaseRest<ReleasePlan[]>("artist_release_schedule", {
      query: "select=*&brand_id=eq." + brandId + "&order=priority.asc,created_at.desc"
    });
    setRows(items);
    if (selectId) setSelectedId(selectId);
  }

  async function createRelease(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!brand || !newTitle.trim() || busy) return;
    setBusy(true);
    setNotice("");
    try {
      const user = await getCurrentUser();
      if (!user) throw new Error("Sign in to create a release.");
      const created = await supabaseRest<ReleasePlan[]>("artist_release_schedule", {
        method: "POST",
        body: {
          brand_id: brand.id, user_id: user.id, title: newTitle.trim(),
          release_type: newType, release_date: newDate || null,
          release_window: newWindow.trim() || "Date TBD", status: "draft",
          priority: rows.length + 1,
          notes: "New release brief — no distribution or ownership rights asserted.",
          metadata: { checklist: {}, rights: {}, distribution: {}, verification: "working_not_approved" }
        }
      });
      setNewTitle(""); setNewDate(""); setNewWindow(""); setNewOpen(false);
      await reload(created[0]?.id);
      setNotice("Release workspace created. Nothing was delivered or published.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not create release.");
    } finally { setBusy(false); }
  }


  async function connectSongProject(): Promise<void> {
    if (!selected || !brand || busy || selected.music_project_id) return;
    setBusy(true);
    setNotice("");
    try {
      const user = await getCurrentUser();
      if (!user) throw new Error("Sign in to link the song project.");
      const marker = "ARTIST-RELEASE-ID:" + selected.id;
      const existing = await supabaseRest<Array<{ id: string }>>("music_projects", {
        query: "select=id&brief=ilike.*" + marker + "*&limit=1"
      });
      let projectId = existing[0]?.id;
      if (!projectId) {
        const created = await supabaseRest<Array<{ id: string }>>("music_projects", {
          method: "POST",
          body: {
            user_id: user.id, title: selected.title, status: "draft",
            readiness: 0, active_section: "release",
            brief: "Private song production workspace for " + brand.stylized_name + ". " + marker + ". Rights, audio and production versions pending verification."
          }
        });
        projectId = created[0]?.id;
      }
      if (!projectId) throw new Error("Unable to create the canonical song workspace.");
      const releases = await supabaseRest<Array<{ id: string }>>("music_releases", {
        query: "select=id&project_id=eq." + projectId + "&limit=1"
      });
      if (!releases.length) {
        await supabaseRest("music_releases", {
          method: "POST",
          body: {
            project_id: projectId, user_id: user.id,
            release_title: selected.title, artist_name: brand.stylized_name,
            release_date: selected.release_date,
            metadata: { artist_brand_id: brand.id, artist_release_schedule_id: selected.id, release_type: selected.release_type, intake_stage: "working_not_approved" }
          }
        });
      }
      await supabaseRest("artist_release_schedule", {
        method: "PATCH", query: "id=eq." + selected.id + "&brand_id=eq." + brand.id,
        body: { music_project_id: projectId }
      });
      await reload(selected.id);
      setNotice("Connected to the canonical Music OS song project. Open the Dashboard to add source audio, versions, masters and agreements.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not connect the song project.");
    } finally { setBusy(false); }
  }

  async function patchRelease(values: Partial<ReleasePlan>, success: string): Promise<void> {
    if (!selected || busy) return;
    setBusy(true);
    setNotice("");
    try {
      await supabaseRest<ReleasePlan[]>("artist_release_schedule", {
        method: "PATCH", query: "id=eq." + selected.id + "&brand_id=eq." + brandId,
        body: values
      });
      await reload(selected.id);
      if (brand) {
        await supabaseRest("artist_activity", {
          method: "POST",
          body: { brand_id: brand.id, user_id: selected.user_id, entity_type: "release", entity_id: selected.id,
            action: "updated", summary: success, metadata: { updated_fields: Object.keys(values), source: "artist_release_engine" } }
        }).catch(() => undefined);
      }
      setNotice(success);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save release.");
    } finally { setBusy(false); }
  }

  function updateStage(next: ReleaseStatus): void {
    if (!selected || selected.status === next) return;
    if (next === "scheduled" || next === "locked") {
      const critical = ["master", "splits", "producer_agreements", "samples", "metadata", "artwork"];
      const missing = critical.filter((key) => checklist[key] !== true);
      if (!selected.release_date || missing.length) {
        setNotice("Cannot mark scheduled / locked: add a date and verify master, splits, producer terms, samples, metadata and artwork first.");
        return;
      }
    }
    if (next === "released" && selected.status !== "released" && (!field(distribution.store_url) || !field(distribution.delivery_reference) || checklist.distribution !== true)) {
      setNotice("To mark an actual release, first record its verified store link, distributor receipt and confirmed delivery checklist item.");
      return;
    }
    void patchRelease({ status: next }, "Internal release stage updated; no distributor action was taken.");
  }

  function toggleGate(key: string): void {
    if (!selected) return;
    const next = { ...record(selected.metadata.checklist), [key]: !checklist[key] };
    void patchRelease({ metadata: { ...selected.metadata, checklist: next } }, "Checklist saved. Checkmarks are manual assertions, not third-party verification.");
  }

  function updateDetails(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!selected) return;
    const form = new FormData(event.currentTarget);
    void patchRelease({
      title: String(form.get("title") ?? "").trim() || selected.title,
      release_type: String(form.get("release_type") ?? selected.release_type),
      release_date: String(form.get("release_date") ?? "") || null,
      release_window: String(form.get("release_window") ?? ""),
      notes: String(form.get("notes") ?? "")
    }, "Release brief saved.");
  }

  function updateMetadata(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!selected) return;
    const form = new FormData(event.currentTarget);
    const rightsFields = ["songwriters", "publisher", "master_owner", "producer", "clearances"];
    const distFields = ["isrc", "upc", "distributor", "store_url", "delivery_reference"];
    const nextRights = { ...rights };
    const nextDistribution = { ...distribution };
    for (const key of rightsFields) nextRights[key] = String(form.get(key) ?? "").trim();
    for (const key of distFields) nextDistribution[key] = String(form.get(key) ?? "").trim();
    void patchRelease({
      metadata: { ...selected.metadata, rights: nextRights, distribution: nextDistribution }
    }, "Details saved as working metadata. No rights transfers, registrations or uploads were executed.");
  }

  if (!brand) return <section className={styles.empty}><p>Choose an artist to open Release Engine.</p></section>;

  return (
    <div className={styles.engine}>
      <header className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>OUT THE CITY / RELEASE OPERATIONS</span>
          <h1>{brand.stylized_name} <em>Release Engine.</em></h1>
          <p>Music, ownership, delivery, publicity and content in one artist-specific release pipeline.</p>
        </div>
        <button type="button" className={styles.primary} onClick={() => setNewOpen((value) => !value)}>+ New release</button>
      </header>

      {notice && <div role="status" className={styles.notice}>{notice}</div>}
      {newOpen && (
        <form className={styles.newForm} onSubmit={(event) => void createRelease(event)}>
          <label>Release title<input value={newTitle} onChange={(event) => setNewTitle(event.target.value)} required placeholder="Working title" /></label>
          <label>Format<select value={newType} onChange={(event) => setNewType(event.target.value as ReleaseType)}><option value="single">Single</option><option value="ep">EP</option><option value="album">Album</option><option value="mixtape">Mixtape</option></select></label>
          <label>Proposed date<input type="date" value={newDate} onChange={(event) => setNewDate(event.target.value)} /></label>
          <label>Release window<input value={newWindow} onChange={(event) => setNewWindow(event.target.value)} placeholder="Date TBD" /></label>
          <button type="submit" disabled={busy || !newTitle.trim()} className={styles.primary}>Create workspace</button>
        </form>
      )}

      <div className={styles.columns}>
        <aside className={styles.releaseList} aria-label="Artist releases">
          <div className={styles.listHeader}>CATALOG & UPCOMING <span>{rows.length}</span></div>
          {rows.map((item) => (
            <button key={item.id} type="button" onClick={() => { setSelectedId(item.id); setTab("overview"); setNotice(""); }} className={item.id === selected?.id ? styles.selectedRelease : styles.releaseCard}>
              <small>{item.release_type.toUpperCase()} · {item.status.toUpperCase()}</small>
              <strong>{item.title}</strong>
              <span>{item.release_date || item.release_window || "Date TBD"}</span>
            </button>
          ))}
          {!rows.length && <p className={styles.muted}>No releases yet. Add a release to start its private production and rights checklist.</p>}
          <div className={styles.listFooter}>Historical releases are not assumed cleared for new commercial or sync use.</div>
        </aside>

        <div className={styles.editor}>
          {!selected ? (
            <div className={styles.empty}><span>♫</span><h2>Every release gets a workspace.</h2><p>Start with a song or EP. Release Engine will keep rights, delivery and publicity work connected to that specific project.</p></div>
          ) : (
            <>
              <div className={styles.releaseTop}>
                <div><span className={styles.eyebrow}>ARTIST / {brand.stylized_name}</span><h2>{selected.title}</h2><p>{selected.release_type.toUpperCase()} · {selected.release_date || "Release date TBD"}</p></div>
                <span className={styles.statusPill}>{selected.status}</span>
              </div>
              <div className={styles.songHandoff}>{selected.music_project_id ? <Link href={"/dashboard?projectId=" + encodeURIComponent(selected.music_project_id)}>Open canonical Song Dashboard ↗</Link> : <button type="button" disabled={busy} onClick={() => void connectSongProject()}>+ Create linked Music OS song workspace</button>}<small>Connects this artist’s release to music versions, private audio files, agreements and producer credits.</small></div>
              <div className={styles.progress}>
                <div><b>Release documentation</b><span>{complete}/{total} items</span></div>
                <div className={styles.track}><span style={{ width: ((complete / total) * 100) + "%" }} /></div>
                <small>A completeness measure only; not a legal clearance or distribution approval.</small>
              </div>
              <div className={styles.tabs} role="tablist">
                {(["overview","rights","distribution","publicity","results"] as const).map((name) => <button key={name} type="button" role="tab" aria-selected={tab === name} className={tab === name ? styles.activeTab : ""} onClick={() => setTab(name)}>{name === "publicity" ? "MISSY + rollout" : name}</button>)}
              </div>
              {tab === "overview" && (
                <>
                  <div className={styles.stageRow}>
                    {(["draft","planned","tentative","locked","scheduled","released","delayed","cancelled"] as const).map((status) =>
                      <button key={status} type="button" onClick={() => updateStage(status)} disabled={busy || selected.status === status} className={selected.status === status ? styles.activeStage : ""}>{status}</button>
                    )}
                  </div>
                  <form className={styles.form} key={selected.id + "-overview"} onSubmit={updateDetails}>
                    <div className={styles.two}><label>Release title<input name="title" defaultValue={selected.title} required /></label><label>Format<select name="release_type" defaultValue={selected.release_type}><option>single</option><option>ep</option><option>album</option><option>mixtape</option></select></label></div>
                    <div className={styles.two}><label>Release date<input name="release_date" type="date" defaultValue={selected.release_date || ""} /></label><label>Release window<input name="release_window" defaultValue={selected.release_window} placeholder="TBD" /></label></div>
                    <label>Production and rollout notes<textarea name="notes" rows={3} defaultValue={selected.notes} /></label>
                    <button className={styles.primary} disabled={busy}>Save release brief</button>
                  </form>
                </>
              )}
              {tab === "rights" && (
                <>
                  <p className={styles.description}>Check each step only after the document, agreement or verified proof is actually available. Management is not an automatic transfer of copyright or publishing.</p>
                  <div className={styles.checklist}>
                    {gates.map((gate) => <button type="button" key={gate.key} disabled={busy} className={checklist[gate.key] ? styles.checked : styles.unchecked} onClick={() => toggleGate(gate.key)}><span className={styles.checkBox}>{checklist[gate.key] ? "✓" : ""}</span><strong>{gate.label}</strong><small>{gate.owner}</small></button>)}
                  </div>
                  {selected.music_project_id && <Link className={styles.inlineLink} href={"/dashboard?projectId=" + encodeURIComponent(selected.music_project_id)}>Open canonical song project ↗</Link>}
                </>
              )}
              {tab === "distribution" && (
                <form className={styles.form} key={selected.id + "-distribution"} onSubmit={updateMetadata}>
                  <p className={styles.description}>Enter only verified data. Unknown fields stay blank. This form saves internal release metadata, not a distributor submission.</p>
                  <div className={styles.two}>
                    <label>Songwriters / credits<input name="songwriters" defaultValue={field(rights.songwriters)} placeholder="Unverified" /></label>
                    <label>Producer / production credit<input name="producer" defaultValue={field(rights.producer)} placeholder="Unverified" /></label>
                    <label>Master owner<input name="master_owner" defaultValue={field(rights.master_owner)} placeholder="Unverified" /></label>
                    <label>Publishing / administrator<input name="publisher" defaultValue={field(rights.publisher)} placeholder="Unverified" /></label>
                    <label>Clearances / sample notes<input name="clearances" defaultValue={field(rights.clearances)} placeholder="Unverified" /></label>
                    <label>ISRC<input name="isrc" defaultValue={field(distribution.isrc)} placeholder="Not yet entered" /></label>
                    <label>UPC<input name="upc" defaultValue={field(distribution.upc)} placeholder="Not yet entered" /></label>
                    <label>Distributor<input name="distributor" defaultValue={field(distribution.distributor)} placeholder="Not yet entered" /></label>
                    <label>Official store link<input name="store_url" type="url" defaultValue={field(distribution.store_url)} placeholder="https://…" /></label>
                    <label>Delivery confirmation / receipt<input name="delivery_reference" defaultValue={field(distribution.delivery_reference)} placeholder="Not delivered" /></label>
                  </div>
                  <button className={styles.primary} disabled={busy}>Save metadata</button>
                </form>
              )}
              {tab === "results" && (
                <div className={styles.rollout}>
                  <article><span>LISTENER GROWTH</span><h3>Audience & analytics</h3><p>Measure actual platform followers, song discoveries, play counts and click-throughs. No estimated streams or fictitious metrics.</p><a href="/artist-os?artist=madam3&section=analytics">Open Artist OS analytics ↗</a></article>
                  <article><span>CAMPAIGN OUTPUT</span><h3>Content & engagement</h3><p>Review the posting calendar, approve recuts, and track publication with links to verified live media only.</p><a href="/artist-os?artist=madam3&section=content">Open content pipeline ↗</a></article>
                  <article><span>PRESS & BOOKING</span><h3>MISSY results</h3><p>Track confirmed interviews, earned coverage, partner introductions and real booking inquiries with source evidence.</p><a href="/artist-os?artist=madam3&section=publicity">Open MISSY results ↗</a></article>
                </div>
              )}
              {tab === "publicity" && (
                <div className={styles.rollout}>
                  <article><span>PUBLICIST</span><h3>MISSY</h3><p>Media list, angle development, approved interviews, press kits, bookings and follow-ups. No unsent outreach is counted as coverage.</p><a href="/artist-os?artist=madam3&section=publicity">Open MISSY’s publicity desk ↗</a></article>
                  <article><span>CAMPAIGN</span><h3>Memphis · Dec 30 – Jan 2</h3><p>Existing catalog promotion, personality-led media, authentic on-location content, and measured follow-up. Appearances require confirmation.</p><a href="/artist-os?artist=madam3&section=campaigns">Open artist campaigns ↗</a></article>
                  <article><span>PUBLIC</span><h3>{brand.stylized_name} official page</h3><p>Music identity, the verified release, an artist biography and approved public links.</p><a href="/madam3">Open artist page ↗</a></article>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
