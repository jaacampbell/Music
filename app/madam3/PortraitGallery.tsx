import Image from "next/image";
import styles from "./portrait-gallery.module.css";

const portraits = [
  { number: "07", caption: "The close-up", alt: "MADAM3 looking directly at the camera, hands holding her hat and jacket hood" },
  { number: "02", caption: "Full-length portrait", alt: "MADAM3 standing in a brown jacket and dress with white cowboy boots" },
  { number: "08", caption: "Western editorial", alt: "MADAM3 wearing a brown cowboy hat with her jacket draped around her arms" },
  { number: "01", caption: "Off-camera gaze", alt: "MADAM3 looking to the side while holding the hood of her brown jacket" },
  { number: "06", caption: "Hat detail", alt: "MADAM3 holding her hat with both hands in a brown jacket and leather dress" },
  { number: "05", caption: "Fashion portrait", alt: "MADAM3 leaning toward the camera in a cowboy hat and brown jacket" },
  { number: "03", caption: "Between frames", alt: "MADAM3 looking down with a hand raised near her face" },
  { number: "04", caption: "Studio pose", alt: "MADAM3 leaning forward with hands near her knees" },
  { number: "10", caption: "Polaroid / II", alt: "MADAM3 looking down and holding her hat in a white-bordered Polaroid-style photograph" },
  { number: "09", caption: "Polaroid / I", alt: "MADAM3 partly covering her face with her jacket in a white-bordered Polaroid-style photograph" },
] as const;

export default function PortraitGallery({ compact = false }: { compact?: boolean }) {
  const shown = compact ? portraits.filter((photo) => ["02", "08", "01", "10"].includes(photo.number)) : portraits;
  return (
    <div className={`${styles.gallery} ${compact ? styles.compact : ""}`} aria-label="MADAM3 artist portraits">
      {shown.map((photo) => {
        const polaroid = photo.number === "09" || photo.number === "10";
        return (
          <figure key={photo.number} className={styles.figure}>
            <div className={`${styles.frame} ${polaroid ? styles.polaroid : ""}`}>
              <Image src={`/madam3/photos/portrait-${photo.number}.webp`} alt={photo.alt} width={polaroid ? 1066 : 1024} height={polaroid ? 1318 : 1536} sizes="(max-width: 600px) 48vw, (max-width: 1000px) 32vw, 24vw" unoptimized loading="lazy" />
            </div>
            <figcaption><span>PORTRAIT / {photo.number}</span><strong>{photo.caption}</strong></figcaption>
          </figure>
        );
      })}
    </div>
  );
}
