import { useState, useEffect, useRef } from "react";

const stations = [
  { name: "Outer Court", message: "Outer Court: Order and discipline established (1 Cor 14:40)", audio: "/sounds/outer-court.mp3", button: "Re-Consecrate" },
  { name: "Mantle / Holy Place", message: "Mantle: Mantle of Christ worn (Rom 13:14)", audio: "/sounds/mantle.mp3", button: "Re-Consecrate" },
  { name: "Table of Showbread", message: "Table of Showbread: Bread of Presence renewed (Exodus 25:30)", audio: "/sounds/table-showbread.mp3", button: "Renew Bread" },
  { name: "Altar of Incense", message: "Altar of Incense: Prayer rises as sweet aroma (Ps 141:2)", audio: "/sounds/altar-incense.mp3", button: "Offer Incense" },
  { name: "Holy of Holies", message: "Holy of Holies: Our God is a consuming fire (Heb 12:29)", audio: "/sounds/holy-of-holies.mp3", button: "Re-Consecrate" },
  { name: "Ark of the Covenant", message: "Ark of the Covenant: Where God communes above mercy seat (Exodus 25:22)", audio: "/sounds/ark-of-covenant.mp3", button: "Re-Consecrate" },
  { name: "Treasury / Resources", message: "Treasury: Word of God as lamp, divine tools for vessels (Ps 119:105)", audio: "/sounds/treasury.mp3", button: "Re-Consecrate" },
  { name: "Hidden Manna", message: "Hidden Manna: Heavenly provision stored in secret (Exodus 16:32)", audio: "/sounds/hidden-manna.mp3", button: "Reveal & Consecrate" },
  { name: "Aaron’s Rod", message: "Aaron’s Rod: Authority and resurrection power (Num 17:8)", audio: "/sounds/aarons-rod.mp3", button: "Consecrate Rod" },
];

export default function Home() {
  const [active, setActive] = useState<string | null>(null);
  const [ledger, setLedger] = useState<{ station: string; time: string }[]>([]);
  const [message, setMessage] = useState<string>("");
  const messageRef = useRef<HTMLDivElement>(null);

  // Load from localStorage
  useEffect(() => {
    const savedLedger = JSON.parse(localStorage.getItem("sanctuaryLedger") || "[]");
    setLedger(savedLedger);

    const savedActive = localStorage.getItem("activeStation");
    if (savedActive) setActive(savedActive);
  }, []);

  const handleClick = (station: typeof stations[0]) => {
    setActive(station.message);
    const timestamp = new Date().toLocaleString();
    setMessage(`${station.message} — consecrated at ${timestamp}`);

    // Scroll message into view
    setTimeout(() => {
      messageRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);

    // Play audio with gentle fade
    if (station.audio) {
      const audio = new Audio(station.audio);
      audio.volume = 0;
      audio.play();
      const fadeInterval = setInterval(() => {
        if (audio.volume < 1) audio.volume = Math.min(audio.volume + 0.05, 1);
        else clearInterval(fadeInterval);
      }, 50);
    }

    // Update ledger
    const newEntry = { station: station.message, time: timestamp };
    const updatedLedger = [...ledger, newEntry];
    setLedger(updatedLedger);
    localStorage.setItem("sanctuaryLedger", JSON.stringify(updatedLedger));
    localStorage.setItem("activeStation", station.message);
  };

  return (
    <div className="container mt-4">
      <h1 className="text-3xl mb-4">✨ QMS Sanctuary — Spirit-led Blueprint ✨</h1>

      <button
        className="mb-4 px-4 py-2 rounded-[var(--radius)] bg-[var(--color-primary)] text-[var(--color-background)] hover:bg-[var(--color-gold)]"
        onClick={() => document.body.classList.toggle("dark")}
      >
        Toggle Darkness
      </button>

      <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {stations.map((station) => (
          <div
            key={station.name}
            className={`card rounded-[var(--radius)] shadow-md bg-[var(--color-background)] border border-[var(--color-foreground)] cursor-pointer ${active === station.message ? "active" : ""}`}
            onClick={() => handleClick(station)}
          >
            <h2 className="text-lg md:text-xl font-bold mb-2 text-[var(--color-primary)]">{station.name}</h2>
            <p className="mb-4">{station.message}</p>
            <button className="px-3 py-2 md:px-4 md:py-3 hover:bg-[var(--color-gold)] rounded-[var(--radius)]">{station.button}</button>
          </div>
        ))}
      </div>

      {/* Spirit-led Message Display */}
      {message && (
        <div ref={messageRef} className="mt-6 p-4 rounded-[var(--radius)] border text-[var(--color-primary)]">
          {message}
        </div>
      )}

      {/* Sanctuary Ledger */}
      <div className="mt-6 p-4 rounded-[var(--radius)] border">
        <h3 className="text-xl font-bold mb-2 text-[var(--color-primary)]">Sanctuary Ledger</h3>
        <ul className="list-disc pl-6">
          {ledger.map((entry, idx) => (
            <li key={idx}>
              {entry.station} — consecrated at {entry.time}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
