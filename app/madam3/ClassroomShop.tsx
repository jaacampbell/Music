"use client";
import Link from "next/link";
import Image from "next/image";
import {useRef,useState} from "react";
import s from "./classroom-shop.module.css";

const products=[
  ["Varsity Letter Tee","Apparel","Black heavyweight cotton with a blush varsity mark."],
  ["After Class Hoodie","Apparel","Dusty pink fleece with an arched burgundy wordmark."],
  ["Campus Cap","Accessories","Blush twill, curved brim and raised M3 embroidery."],
  ["Hall Pass Tote","Accessories","Natural canvas with long handles and a Room 03 print."]
];
function Still({index}:{index:number}){
  return <span role="img" aria-label={products[index][2]} className={s.still}
    style={{backgroundPosition:(index%2?"right":"left")+" "+(index<2?"top":"bottom")}}/>;
}
export default function ClassroomShop({view}:{view:"merch"|"school-store"}){
  const merch=view==="merch";
  const [filter,setFilter]=useState("All");
  const [selected,setSelected]=useState(0);
  const dialog=useRef<HTMLDialogElement>(null);
  const visible=products.map((_,i)=>i).filter(i=>filter==="All"||products[i][1]===filter);
  return <main className={s.page}>
    <nav aria-label="Campus navigation">
      <Link href="/madam3" className={s.logo}>MADAM<i>3</i></Link>
      <Link href="/madam3/school-store" aria-current={!merch?"page":undefined}>Classroom</Link>
      <Link href="/madam3/merch" aria-current={merch?"page":undefined}>Store</Link>
      <Link href="/madam3/press">Press ↗</Link>
    </nav>
    <header className={s.scene}>
      <Image fill priority unoptimized sizes="100vw" src={"/madam3/campaign/"+(merch?"boutique":"classroom")+".webp"}
        alt={merch?"MADAM3 boutique concept with chrome rails of streetwear":"Sunlight on the desks in the Freshman Year classroom concept"}/>
      <div><small>MADAM3 / FRESHMAN YEAR</small>
        <h1>{merch?"School":"After"} <em>{merch?"Store.":"Class."}</em></h1>
        <a href={merch?"#collection":"/madam3/merch"}>{merch?"Explore the collection ↓":"Enter the school store ↗"}</a>
      </div>
    </header>
    <section id="collection" className={s.catalog}>
      <small>COLLECTION PREVIEW · NOT AVAILABLE FOR PURCHASE</small>
      <h2>{merch?"The collection.":"The first four."}</h2>
      <div className={s.filters}>{["All","Apparel","Accessories"].map(f=><button type="button" key={f} aria-pressed={f===filter} onClick={()=>setFilter(f)}>{f}</button>)}</div>
      <div className={s.grid}>{visible.map(i=><article key={i}>
        <button type="button" aria-haspopup="dialog" onClick={()=>{setSelected(i);dialog.current?.showModal()}}>
          <Still index={i}/><strong>{products[i][0]} <span>↗</span></strong>
        </button>
      </article>)}</div>
      <p>These are concept images. Final artwork, materials, sizing, pricing and availability are subject to artist approval.</p>
    </section>
    <dialog ref={dialog} aria-labelledby="piece" className={s.detail}>
      <button type="button" className={s.close} aria-label="Close preview" onClick={()=>dialog.current?.close()}>×</button>
      <Still index={selected}/>
      <div><small>DESIGN PREVIEW</small><h2 id="piece" aria-live="polite">{products[selected][0]}</h2><p>{products[selected][2]}</p>
        <button type="button" onClick={()=>setSelected(visible[(visible.indexOf(selected)+1)%visible.length])}>Next piece →</button>
      </div>
    </dialog>
    <footer><Link href="/madam3">← Back to MADAM3</Link><Link href="/madam3/press">Press & partnerships ↗</Link></footer>
  </main>;
}
