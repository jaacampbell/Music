"use client";
import {useEffect,useState} from "react";
import Image from "next/image";
import styles from "./locker.module.css";
const rooms=[["Homeroom","Meet the artist","#identity"],["Music Room","Listen to the catalog","#music"],["Freshman Year","The next era","#campus"],["Yearbook","Editorial portraits","#portraits"],["Auditorium","Appearances","#appearances"],["Newspaper","Press and EPK","/madam3/press"],["Principal's Office","Contact MISSY","/madam3/press"],["School Store","Step inside the classroom","/madam3/school-store"],["Merch Counter","Preview the collection","/madam3/merch"]];

export default function LockerHall({single}:{single:string}) {
  const [open,setOpen]=useState(-1);
  useEffect(()=>{
    if(open<0) return;
    const close=(event:KeyboardEvent)=>{
      if(event.key==="Escape"){
        document.getElementById("door-"+open)?.focus();
        setOpen(-1);
      }
    };
    window.addEventListener("keydown",close);
    return ()=>window.removeEventListener("keydown",close);
  },[open]);

  return <section id="top" className={styles.hall} aria-label="Freshman Year locker hallway">
    <header className={styles.cover}>
      <div className={styles.photo}>
        <Image src="/madam3/photos/portrait-01.webp" alt="MADAM3 holding her jacket hood and looking off camera" fill sizes="(max-width: 640px) 150vw, 78vw" priority unoptimized />
      </div>
      <div className={styles.copy}>
        <small>MADAM3 PRESENTS</small>
        <h2>FRESHMAN<br/><em>YEAR.</em></h2>
        <div className={styles.actions}>
          <a href={single} target="_blank" rel="noreferrer">Listen to Need M3 ↗</a>
          <a href="/madam3/press">Press / EPK ↗</a>
        </div>
      </div>
    </header>
    <div className={styles.tools}>
      <p>Choose a locker. Discover her world.</p>
      <div>{[-1,1].map(step=><button key={step} type="button" aria-label={step<0?"Previous lockers":"Next lockers"}
        onClick={()=>{
          const track=document.getElementById("lockers");
          if(track) track.scrollBy({left:step*(track.firstElementChild?.clientWidth||140)});
        }}>{step<0?"←":"→"}</button>)}</div>
    </div>
    <div className={styles.track} id="lockers">
      {rooms.map(([name,desc,url],i)=><div className={styles.unit} key={name}>
        <button type="button" id={"door-"+i} className={styles.door} aria-expanded={open===i}
          aria-controls={"locker-content-"+i} aria-label={(open===i?"Close ":"Open ")+name}
          onClick={event=>{
            event.currentTarget.parentElement?.scrollIntoView({block:"nearest",inline:"nearest"});
            setOpen(open===i?-1:i);
          }}>
          <span className={styles.vents}/><b>0{i+1}</b>
          <span className={styles.name}>{name}</span>
          <span className={styles.handle}/><span className={styles.vents}/>
        </button>
        <div className={styles.inside} id={"locker-content-"+i} hidden={open!==i}>
          <button type="button" aria-label={"Shut "+name} onClick={()=>{
            document.getElementById("door-"+i)?.focus();
            setOpen(-1);
          }}>×</button>
          <strong>{name}</strong><p>{desc}</p>
          {url?<a href={url} aria-label={"Explore "+name}>Explore ↗</a>:<span>Coming soon</span>}
        </div>
      </div>)}
    </div>
  </section>;
}
