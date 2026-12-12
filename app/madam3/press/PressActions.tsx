"use client";

import { useState } from "react";
import styles from "./press.module.css";

export function PressActions({ shortBio }: { shortBio: string }): React.JSX.Element {
  const [copied, setCopied] = useState(false);
  async function copyBio(): Promise<void> {
    try {
      await navigator.clipboard.writeText(shortBio);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div className={styles.actionGroup}>
      <button type="button" className={styles.primaryButton} onClick={() => window.print()}>Print / save EPK as PDF <span aria-hidden="true">↗</span></button>
      <button type="button" className={styles.secondaryButton} onClick={() => void copyBio()}>{copied ? "Short bio copied ✓" : "Copy short bio"}</button>
    </div>
  );
}