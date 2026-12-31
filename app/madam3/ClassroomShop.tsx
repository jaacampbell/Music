import Link from "next/link";
import styles from "./classroom-shop.module.css";
type ShopView = "school-store" | "merch";
const products = [
 {number:"01",name:"Varsity Letter Tee",detail:"Heavyweight cotton · proposed colorways",kind:"tee",mark:"M3 / 03"},
 {number:"02",name:"After Class Hoodie",detail:"Relaxed fleece · proposed colorways",kind:"hoodie",mark:"FRESHMAN YEAR"},
 {number:"03",name:"Campus Cap",detail:"Structured six-panel · proposed colorways",kind:"cap",mark:"M3"},
 {number:"04",name:"Hall Pass Tote",detail:"Everyday canvas · proposed colorways",kind:"tote",mark:"ROOM 03"}
];
export default function ClassroomShop({view}:{view:ShopView}):React.JSX.Element{
 const isMerch=view==="merch";
 return <main className={styles.page}>
  <nav className={styles.nav} aria-label="MADAM3 store navigation">
   <Link className={styles.wordmark} href="/madam3">MADAM<span>3</span></Link>
   <div className={styles.navLinks}><Link href="/madam3">Artist Home</Link><Link href="/madam3/school-store" aria-current={!isMerch?"page":undefined}>School Store</Link><Link href="/madam3/merch" aria-current={isMerch?"page":undefined}>Merch Preview</Link></div>
   <span className={styles.term}>FRESHMAN YEAR <i>·</i> 2026/27</span>
  </nav>
  <section className={styles.classroom} aria-label="MADAM3 Freshman Year editorial classroom">
   <div className={styles.roomLight}/><div className={styles.ceiling}><span/><span/><span/></div>
   <div className={styles.windowWall}><div className={styles.window}><i/><i/><i/><i/></div><div className={styles.window}><i/><i/><i/><i/></div>
    <div className={styles.poster}><small>ROOM 03 / THE CODE</small><strong>BE<br/>YOUR<br/>OWN<br/>STANDARD.</strong><b>MADAM3</b></div>
   </div>
   <div className={styles.board}><div className={styles.boardFrame}><span className={styles.boardLabel}>TODAY’S LESSON <i>— 001</i></span><strong>{isMerch?"THE MERCH EDIT":"SCHOOL IS IN SESSION."}</strong><p>CREATIVITY <i>·</i> CONFIDENCE <i>·</i> CHARACTER</p><span className={styles.chalkLine}/></div></div>
   <div className={styles.classroomFloor}/>
   <div className={styles.desk+" "+styles.deskOne}><span className={styles.deskTop}/><span className={styles.deskLegs}/><span className={styles.notebook}/></div>
   <div className={styles.desk+" "+styles.deskTwo}><span className={styles.deskTop}/><span className={styles.deskLegs}/><span className={styles.pencil}/></div>
   <div className={styles.teacherDesk}><span className={styles.deskTop}/><span className={styles.deskFront}>M3<br/>03</span><span className={styles.apple}/><span className={styles.books}/></div>
   <div className={styles.pennant}>MADAM3 <b>★</b></div>
   <div className={styles.sceneCaption}><span>FRESHMAN YEAR / ROOM 03</span><span>NEW ORLEANS <i>·</i> EST. 2026</span></div>
   <div className={styles.sceneIndex}>THE MADAM3 CAMPUS <b>001—004</b></div>
  </section>
  <section className={styles.intro}><div><span className={styles.kicker}>{isMerch?"THE CAMPUS COLLECTION / PREVIEW":"THE OFFICIAL SCHOOL STORE"}</span><h1>{isMerch?<>REP THE<br/><em>CLASS.</em></>:<>WELCOME TO<br/><em>THE SCHOOL STORE.</em></>}</h1></div>
   <div className={styles.introCopy}><p>{isMerch?"A first look at the proposed MADAM3 Freshman Year collection. Varsity codes, considered details and everyday pieces from the campus universe.":"Consider this your first day. Step into the MADAM3 Freshman Year world: a campus built around confidence, individuality and a little school spirit."}</p><span className={styles.notice}><i/> COLLECTION PREVIEW · NOT AVAILABLE FOR PURCHASE</span></div>
  </section>
  <section className={styles.shopFloor}><div className={styles.shelfHeader}><div><span className={styles.kicker}>THE MERCH WALL / 001—004</span><h2>{isMerch?"THE FIRST FOUR.":"TAKE SOMETHING FROM CLASS."}</h2></div><p>Four early design studies from the MADAM3 campus collection. Final artwork, materials, sizing, pricing and availability remain subject to artist approval.</p></div>
   <div className={styles.productGrid}>{products.map(product=><article className={styles.productCard} key={product.number}>
    <div className={styles.productStage+" "+styles[product.kind as keyof typeof styles]}><span className={styles.productNumber}>NO. {product.number} <i> / M3</i></span><div className={styles.productObject} aria-hidden="true"><span className={styles.productMark}>{product.mark}</span></div><span className={styles.previewStamp}>DESIGN STUDY</span><span className={styles.stageIndex}>FRESHMAN YEAR<br/>COLLECTION 01</span></div>
    <div className={styles.productInfo}><div><span className={styles.productType}>FRESHMAN YEAR / {product.number}</span><h3>{product.name}</h3><p>{product.detail}</p></div><span className={styles.comingSoon}>PREVIEW</span></div>
   </article>)}</div>
   <div className={styles.bottomNote}><div><span className={styles.kicker}>DISMISSED? NOT YET.</span><h2>FIRST DROP<br/><em>IS IN DEVELOPMENT.</em></h2></div><p>These are visual direction studies, not active listings. No checkout, payment or preorder is enabled. Final merchandise will be presented after artist approval and production details are confirmed.</p><Link href="/madam3/press">PRESS & PARTNERSHIP INQUIRIES <span>↗</span></Link></div>
  </section>
  <footer className={styles.footer}><Link className={styles.wordmark} href="/madam3">MADAM<span>3</span></Link><span>FRESHMAN YEAR <i>·</i> SCHOOL STORE</span><Link href="/madam3">BACK TO THE ARTIST ↗</Link></footer>
 </main>;
}

