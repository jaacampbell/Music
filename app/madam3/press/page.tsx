import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import PortraitGallery from "../PortraitGallery";
import styles from "./press.module.css";
import PressInquiryForm from "./PressInquiryForm";
import { PressActions } from "./PressActions";

export const metadata: Metadata = {
  title: "MADAM3 | Press & Electronic Press Kit",
  description: "Official MADAM3 electronic press kit: artist biography, verified releases, interview angles and press/appearance inquiries coordinated by MISSY.",
  alternates: { canonical: "/madam3/press" },
  openGraph: { title: "MADAM3 — Electronic Press Kit", description: "Music. Personality. Presence. Press and booking inquiries.", type: "website", images: [{ url: "https://tm-music-studio.netlify.app/madam3/photos/portrait-08.webp", width: 1024, height: 1536, alt: "MADAM3 press portrait" }] },
  robots: { index: true, follow: true }
};

const artistUrl = "https://music.apple.com/us/artist/madam3/1855767348";
const catalog = [
  { title: "Need M3", detail: "feat. Don't Play With Me & Popset", date: "November 26, 2025", featured: true, url: "https://music.apple.com/us/album/need-m3-feat-dont-play-with-me-popset-single/1855767570" },
  { title: "At The Party", detail: "feat. OG Purpin", date: "2026 · Apple Music catalog", featured: false, url: "https://music.apple.com/us/album/at-the-party-feat-og-purpin-single/1868423163" },
  { title: "I Ain't Sorry", detail: "Single", date: "2026 · Apple Music catalog", featured: false, url: "https://music.apple.com/us/album/i-aint-sorry-single/1895327996" }
] as const;
const shortBio = "MADAM3 is the recording identity of Madame, an independent hip-hop/rap artist and entertainment personality whose work connects music, confident styling and on-camera presence. Her Apple Music catalog includes Need M3 (2025), At The Party (2026) and I Ain't Sorry (2026). Publicity is coordinated by MISSY through Out the City artist development.";
const longBio = "MADAM3 is the recording identity of Madame, an independent hip-hop/rap artist and entertainment personality developing a creative world at the intersection of music, fashion, live events and media. Her official Apple Music catalog features the November 26, 2025 single Need M3 (feat. Don't Play With Me & Popset), with At The Party (feat. OG Purpin) and I Ain't Sorry also listed in 2026. Beyond recording, Madame is developing a distinct personality-led hosting presence. The artist's visual language favors bold silhouettes, expressive styling, editorial pink and black, and a direct point of view. Her artist-development and publicity work is coordinated through Out the City, with MISSY serving as the designated publicity lead. A Memphis visit from December 30, 2026 through January 2, 2027 is being prepared for content and media connections; no interviews, performances or appearances are represented as booked.";
const angles = [
  ["01", "Two names. One point of view.", "MADAM3 is the recording name; Madame is the hosting and entertainment personality."],
  ["02", "Independent artist development.", "Building a recognizable sound, presentation and catalog without inventing a label deal."],
  ["03", "Style is part of the story.", "Pink-and-black editorial imagery, personal expression and the shift from stage to screen."],
  ["04", "New Orleans ↔ Memphis.", "A planned New Year's creative visit and the opportunities for local music and media conversations."]
];

const schema = {
  "@context": "https://schema.org",
  "@type": "MusicGroup",
  name: "MADAM3",
  alternateName: "Madam3",
  genre: "Hip-Hop/Rap",
  sameAs: [artistUrl],
  url: "https://tm-music-studio.netlify.app/madam3",
  subjectOf: catalog.map((item) => ({ "@type": "MusicRecording", name: item.title, url: item.url }))
};

export default function Madam3PressPage(): React.JSX.Element {
  return (
    <main className={styles.site}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <header className={styles.navigation}>
        <Link href="/madam3" className={styles.wordmark} aria-label="MADAM3 homepage">MADAM<span>3</span></Link>
        <nav aria-label="Press page navigation">
          <a href="#bio">Bio</a><a href="#music">Music</a><a href="#assets">Assets</a><a href="#interviews">Interviews</a><a href="#inquiries">Inquiries</a>
        </nav>
        <Link href="/madam3" className={styles.back}>← Artist site</Link>
      </header>

      <section className={styles.hero} id="top">
        <div className={styles.heroNo}>PRESS FILE <span>001 / 2026</span></div>
        <div className={styles.heroText}>
          <p className={styles.kicker}>Official electronic press kit / artist materials</p>
          <h1>MADAM<span>3</span></h1>
          <p className={styles.headline}>THE ARTIST.<br /><em>THE PRESENCE.</em></p>
          <p className={styles.heroDescription}>A distinct voice in independent hip-hop/rap, building a public identity across music, hosting and editorial culture.</p>
          <PressActions shortBio={shortBio} />
        </div>
        <div className={styles.heroGraphic}><Image className={styles.heroPortrait} src="/madam3/photos/portrait-08.webp" alt="MADAM3 in a Western-inspired editorial portrait, wearing a cowboy hat and brown leather dress" fill sizes="(max-width: 720px) 100vw, 40vw" priority unoptimized /><small>PUBLICITY / MISSY</small></div>
        <div className={styles.heroBottom}><span>MUSIC · IDENTITY · PERSONALITY</span><span>PUBLICITY DESK / OUT THE CITY</span></div>
      </section>

      <div className={styles.quickFacts} aria-label="Artist quick facts">
        <div><span>RECORDING NAME</span><strong>MADAM3</strong></div>
        <div><span>PUBLIC PERSONA</span><strong>Madame</strong></div>
        <div><span>GENRE</span><strong>Hip-Hop / Rap</strong></div>
        <div><span>PUBLICITY</span><strong>MISSY</strong></div>
      </div>

      <section className={styles.bio} id="bio">
        <div className={styles.sectionIntro}><span className={styles.sectionNumber}>01 / THE STORY</span><h2>MORE THAN<br /><i>A NAME.</i></h2><p>Press copy for an introduction. Details are limited to confirmed catalog information and the artist direction established for this campaign.</p></div>
        <div className={styles.bioText}>
          <span className={styles.fieldLabel}>THE SHORT BIO</span>
          <p className={styles.shortBio}>{shortBio}</p>
          <span className={styles.fieldLabel}>EXTENDED BIO / FOR EDITORS</span>
          <p>{longBio}</p>
          <div className={styles.bioNote}><strong>Representation note</strong><p>MADAM3 is being developed through Out the City artist management. This EPK does not claim a signed Out the City Records agreement, copyright transfer, publishing split, or unverified media coverage.</p></div>
        </div>
      </section>

      <section className={styles.music} id="music">
        <div className={styles.musicHeading}><span className={styles.sectionNumber}>02 / RELEASED MUSIC</span><h2>LISTEN<br /><i>FIRST.</i></h2><p>Official Apple Music destinations. Full writer, producer, label and distribution credits are requested separately.</p></div>
        <div className={styles.musicContent}>
          <div className={styles.featuredMusic}>
            <div className={styles.coverIllustration} aria-label="Typographic release illustration, not official cover art"><span>MADAM3 / 2025</span><strong>NEED<br /><em>M3</em></strong><small>LISTEN ON APPLE MUSIC ↗</small></div>
            <div><span className={styles.fieldLabel}>FEATURED SINGLE</span><h3>Need M3</h3><p>feat. Don't Play With Me &amp; Popset</p><span>NOV 26, 2025 · HIP-HOP/RAP</span><a href={catalog[0].url} target="_blank" rel="noreferrer">Open single on Apple Music ↗</a></div>
          </div>
          <div className={styles.catalog} aria-label="MADAM3 Apple Music catalog">
            {catalog.slice(1).map((item) => <a href={item.url} target="_blank" rel="noreferrer" key={item.url}><div><span>{item.date}</span><h3>{item.title}</h3><p>{item.detail}</p></div><b>↗</b></a>)}
          </div>
          <a href={artistUrl} className={styles.appleLink} target="_blank" rel="noreferrer">View the official MADAM3 artist catalog on Apple Music <span>↗</span></a>
          <div className={styles.musicEmbed}><iframe title="Need M3 official Apple Music embed" loading="lazy" allow="autoplay *; encrypted-media *;" height="175" src="https://embed.music.apple.com/us/album/need-m3-feat-dont-play-with-me-popset-single/1855767570" /></div>
        </div>
      </section>

      <section className={styles.assets} id="assets">
        <div className={styles.assetsTitle}><span className={styles.sectionNumber}>03 / MEDIA RESOURCES</span><h2>THE<br /><i>PRESS DESK.</i></h2><p>Explore MADAM3’s artist-supplied editorial portraits. Contact MISSY for publication-ready originals, photographer credit and usage permission.</p></div>
        <div className={styles.assetGrid}>
          <article className={styles.assetHero}><div className={styles.assetPortrait}><Image src="/madam3/photos/portrait-02.webp" alt="Full-length MADAM3 portrait in brown leather and white Western boots" fill sizes="(max-width: 720px) 100vw, 40vw" unoptimized /></div><div><span>PHOTOGRAPHY / ARTIST-SUPPLIED</span><h3>Editorial portraits</h3><p>Ten artist-supplied photographs, including full-length portraits, close-ups and Polaroid frames. Preview the collection below and request publication-ready files and photographer credit through MISSY.</p><a href="#portraits">Explore the photographs ↓</a><a href="#inquiries">Request press images ↗</a></div></article>
          <article><span>ARTWORK</span><h3>Official single artwork</h3><p>Cover artwork can be viewed on Apple Music. Original downloadable files are pending rights and source approval.</p><a href={catalog[0].url} target="_blank" rel="noreferrer">View official release ↗</a></article>
          <article><span>ONE-SHEET</span><h3>Shareable electronic press kit</h3><p>Download the updated two-page electronic press kit with artist photography, music links and publicity contact information.</p><a href="/madam3/MADAM3-EPK.pdf" download>Download PDF EPK ↓</a><a href="#top">Open EPK controls ↑</a></article>
          <article><span>EDITORIAL COPY</span><h3>Verified bio & media angles</h3><p>Copy the approved working introduction above and request artist confirmation before publication or syndication.</p><a href="#bio">Review biography ↗</a></article>
        </div>
      </section>

      <section className={styles.photoCollection} id="portraits">
        <div className={styles.photoCollectionHead}><div><span className={styles.sectionNumber}>EDITORIAL / ARTIST PHOTOGRAPHS</span><h2>THE<br /><i>COLLECTION.</i></h2></div><p>Ten portraits provided for the artist’s website and EPK. Photography credit and publication/reuse permissions are available on request through MISSY.</p></div>
        <PortraitGallery />
        <a className={styles.galleryRequest} href="#inquiries">Request media assets and photo credit ↗</a>
      </section>

      <section className={styles.interviews} id="interviews">
        <div className={styles.interviewsHead}><span className={styles.sectionNumber}>04 / ON THE RECORD</span><h2>THE<br /><i>CONVERSATIONS.</i></h2><p>Suggested angles for meaningful interviews and editorial introductions—not claims about completed coverage.</p></div>
        <div className={styles.angleGrid}>{angles.map(([number,title,description]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></article>)}</div>
      </section>

      <section className={styles.memphis}>
        <div className={styles.sectionNumber}>05 / FORTHCOMING CONTENT VISIT</div>
        <div><h2>MEMPHIS.<br /><em>NEW YEAR.</em></h2><p>Dec 30, 2026 – Jan 2, 2027. An upcoming creative and publicity visit offers potential windows for conversations, community introductions, and location-led storytelling. Contact MISSY to discuss availability; no on-air interviews, concerts, or official event participation are confirmed.</p></div>
        <span>12.30 — 01.02</span>
      </section>

      <section className={styles.inquiries} id="inquiries">
        <div className={styles.inquiryLead}><span className={styles.sectionNumber}>06 / PRESS CONTACT</span><h2>GET IN<br /><i>TOUCH.</i></h2><p>Interview requests, podcasts, radio programming, event appearances and approved media assets.</p>
          <div className={styles.missy}><span>DESIGNATED PUBLICITY LEAD</span><strong>MISSY</strong><small>Out the City · Artist Development</small><p>Requests are logged for management review. No interview or booking is confirmed by submitting a form.</p></div>
        </div>
        <PressInquiryForm />
      </section>

      <footer className={styles.footer}><Link className={styles.wordmark} href="/madam3">MADAM<span>3</span></Link><div><Link href="/madam3">Artist website</Link><a href={artistUrl} target="_blank" rel="noreferrer">Apple Music ↗</a><a href="#top">Back to top ↑</a></div><p>© 2026 MADAM3. Music and all original artist materials remain with their respective rights holders. Press copy subject to artist approval.</p></footer>
    </main>
  );
}
