import type { Metadata } from "next";
import Image from "next/image";
import LockerHall from "./LockerHall";
import PortraitGallery from "./PortraitGallery";
import styles from "./madam3.module.css";
import brandStyles from "./brand.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "MADAM3 | Music, Identity & Press",
  description: "MADAM3 official recording artist page. Listen to Need M3, follow her music, and discover Madame's editorial and performance world.",
  openGraph: { title: "MADAM3 | Music & Identity", description: "Music. Personality. Presence. Discover MADAM3 and Need M3.", type: "website", images: [{ url: "https://tm-music-studio.netlify.app/madam3/photos/portrait-07.webp", width: 1024, height: 1536, alt: "MADAM3 editorial portrait" }] },
  robots: { index: true, follow: true }
};

const APPLE_ARTIST = "https://music.apple.com/us/artist/madam3/1855767348";
const NEED_M3 = "https://music.apple.com/us/album/need-m3-feat-dont-play-with-me-popset-single/1855767570";

interface PublicLink { id: string; label: string; url: string; kind: string; position: number }
async function getPublicLinks(): Promise<PublicLink[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return [];
  const response = await fetch(
    url + "/rest/v1/artist_brands?slug=eq.madam3&is_public=eq.true&select=id&limit=1",
    { headers: { apikey: key }, cache: "no-store" }
  ).catch(() => null);
  if (!response?.ok) return [];
  const brands = await response.json() as Array<{ id: string }>;
  const id = brands[0]?.id;
  if (!id) return [];
  const links = await fetch(
    url + "/rest/v1/artist_links?brand_id=eq." + id + "&is_visible=eq.true&select=id,label,url,kind,position&order=position.asc",
    { headers: { apikey: key }, cache: "no-store" }
  ).catch(() => null);
  if (!links?.ok) return [];
  const rows = await links.json() as PublicLink[];
  return rows.filter((item) => {
    try { return new URL(item.url).protocol === "https:"; }
    catch { return false; }
  });
}

export default async function Madam3Page(): Promise<React.JSX.Element> {
  const links = await getPublicLinks();
  const featured = links.filter((link) => ![APPLE_ARTIST, NEED_M3].includes(link.url));
  return (
    <main className={styles.page + " " + brandStyles.brand}>
      <nav className={styles.nav} aria-label="MADAM3 navigation">
        <a href="#top" className={styles.logo}><Image src="/madam3/brand/wordmark.svg" alt="MADAM3" width={760} height={200} className={brandStyles.wordmark} unoptimized /></a>
        <div><a href="#music">Music</a><a href="#identity">The Artist</a><a href="#portraits">Portraits</a><a href="/madam3/school-store">School Store</a><a href="/madam3/merch">Merch</a><a href="/madam3/press">Press / EPK</a></div>
        <a className={styles.listenNav} href={APPLE_ARTIST} target="_blank" rel="noreferrer">Listen ↗</a>
      </nav>

      <LockerHall single={NEED_M3} />
      <section className={styles.hero}>
        <div className={styles.heroNoise} aria-hidden="true" />
        <div className={styles.heroSide}>
          <span className={styles.vertical}>INDEPENDENT ARTIST / SOUTHERN ENERGY</span>
          <span className={styles.heroCounter}>001 — MADAM3</span>
        </div>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>THE OFFICIAL MUSIC WORLD</p>
          <h1>MADAM<span>3</span></h1>
          <p className={styles.tagline}>Music with a point of view.<br />Personality that doesn’t disappear.</p>
          <div className={styles.heroActions}>
            <a href={NEED_M3} target="_blank" rel="noreferrer" className={styles.pinkButton}>Listen to Need M3 <span>↗</span></a>
            <a href="#identity" className={styles.textButton}>Meet MADAM3 ↓</a><a href="/madam3/press" className={styles.pressButton}>Press / EPK ↗</a>
          </div>
        </div>
        <div className={styles.heroArtwork}>
          <Image className={styles.heroPhoto} src="/madam3/photos/portrait-07.webp" alt="MADAM3 facing the camera in a cowboy hat, brown fur-style jacket and leather dress" fill sizes="(max-width: 720px) 100vw, 46vw" unoptimized />
          <span className={styles.photoMark}>MADAM3 / EDITORIAL</span>
        </div>
        <div className={styles.heroFoot}><span>MUSIC / STYLE / PERSONALITY</span><span>OUT THE CITY · ARTIST DEVELOPMENT</span></div>
      </section>

      <section className={styles.featured} id="music">
        <div className={styles.sectionLead}><span className={styles.eyebrow}>01 / MUSIC</span><h2>After<br /><em>hours.</em></h2><p>Follow MADAM3 on Apple Music.</p></div>
        <div className={styles.single}>
          <div className={styles.recordImage}><Image src="/madam3/campaign/night.webp" alt="Cherry patent heel and a chrome microphone in the back of a convertible" fill sizes="(max-width:720px) 100vw, 40vw" unoptimized /></div>
          <div className={styles.singleInfo}>
            <span className={styles.releaseLabel}>SINGLE · NOVEMBER 26, 2025</span>
            <h3>Need M3</h3>
            <p className={styles.feat}>feat. Don&apos;t Play With Me &amp; Popset</p>
            <p>A released hip-hop/rap single from MADAM3, with a confident performance-led creative identity.</p>
            <div className={styles.singleActions}>
              <a href={NEED_M3} target="_blank" rel="noreferrer">Listen to the single ↗</a>
              <a href={APPLE_ARTIST} target="_blank" rel="noreferrer">Apple Music artist profile ↗</a>
            </div>
            <small className={styles.recordNote}>For credits and original media assets, visit the EPK or contact the publicity desk.</small>
          </div>
        </div>
        <div className={styles.moreReleases}>
          <p>ALSO ON APPLE MUSIC / 2026</p>
          <a href="https://music.apple.com/us/album/at-the-party-feat-og-purpin-single/1868423163" target="_blank" rel="noreferrer"><strong>At The Party</strong><span>feat. OG Purpin</span><b>↗</b></a>
          <a href="https://music.apple.com/us/album/i-aint-sorry-single/1895327996" target="_blank" rel="noreferrer"><strong>I Ain&apos;t Sorry</strong><span>Single</span><b>↗</b></a>
        </div>
      </section>

      <section className={styles.identity} id="identity">
        <div className={styles.identityTitle}><span className={styles.eyebrow}>02 / IDENTITY</span><h2>THE ARTIST.<br /><i>THE PERSONALITY.</i></h2></div>
        <div className={styles.identityCopy}>
          <h3>MADAM3 is the recording name.<br /><em>Madame is the presence.</em></h3>
          <p>MADAM3 is a recording artist creating a visual and musical identity of her own. Her music-facing presence and Madame&apos;s hosting personality share a clear point of view: bold, expressive, and unapologetically individual.</p>
          <p>Her visual world brings editorial pink and black together with Western styling, rich brown textures and direct-flash portraits. Explore her artist-supplied photo collection below.</p>
          <div className={styles.identityTags}><span>HIP-HOP / RAP</span><span>RECORDING ARTIST</span><span>HOST / ENTERTAINER</span></div>
        </div>
      </section>

      <section className={styles.photoSection} id="portraits">
        <div className={styles.photoSectionHead}><div><span className={styles.eyebrow}>THE VISUAL WORLD / EDITORIAL</span><h2>IN FRAME.<br /><em>IN CHARACTER.</em></h2></div><p>Western silhouettes. Direct flash. Polaroid moments. A selection from MADAM3’s artist photo collection.</p></div>
        <PortraitGallery compact />
        <a href="/madam3/press#portraits" className={styles.photoCollectionLink}>View the complete portrait collection ↗</a>
      </section>

      <section className={styles.campus} id="campus" aria-label="Freshman Year">
        <a href="/madam3/school-store"><Image src="/madam3/campaign/classroom.webp" alt="" fill sizes="(max-width:720px) 100vw,50vw" unoptimized/><span>After class ↗</span></a>
        <a href="/madam3/merch"><Image src="/madam3/campaign/boutique.webp" alt="" fill sizes="(max-width:720px) 100vw,50vw" unoptimized/><span>School store ↗</span></a>
      </section>
      <section className={styles.memphis} id="appearances">
        <span className={styles.eyebrow}>03 / ON THE ROAD</span>
        <div><h2>MEMPHIS.<br /><em>NEW YEAR. NEW MOMENTUM.</em></h2><p>December 31, 2026 – January 1, 2027. A one-overnight creative and publicity visit centered on new connections, music discovery and real moments. Media appearances and performances have not been announced or confirmed.</p></div>
        <span className={styles.memphisDate}>12.31 — 01.01</span>
      </section>

      <section className={styles.press} id="press">
        <div><span className={styles.eyebrow}>04 / PRESS & BOOKING</span><h2>Meet the team<br />behind the movement.</h2></div>
        <div className={styles.pressRight}><div><strong>MISSY</strong><span>PUBLICITY COORDINATION</span></div><p>MISSY coordinates publicity strategy, press inquiries, interview requests, media assets and appearance opportunities through Out the City Artist Development.</p><a href="/madam3/press" className={styles.epkButton}>Open electronic press kit / contact MISSY ↗</a><p className={styles.pressDisclaimer}>Artist development is underway. This page does not announce a signed recording or publishing agreement.</p></div>
      </section>

      <footer className={styles.footer}>
        <div><strong>MADAM<span>3</span></strong><p>Music. Personality. Presence.</p></div>
        <div className={styles.footerLinks}><a href="/madam3/press">PRESS / EPK ↗</a><a href={APPLE_ARTIST} target="_blank" rel="noreferrer">APPLE MUSIC ↗</a><a href={NEED_M3} target="_blank" rel="noreferrer">NEED M3 ↗</a>{featured.map((link) => <a href={link.url} key={link.id} target="_blank" rel="noreferrer">{link.label} ↗</a>)}</div>
        <small>© 2026 MADAM3 · PUBLIC ARTIST PROFILE · ARTIST RIGHTS RESERVED</small>
      </footer>
    </main>
  );
}

