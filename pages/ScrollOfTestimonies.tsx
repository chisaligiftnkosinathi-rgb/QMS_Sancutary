// pages/ScrollOfTestimonies.tsx

import Head from "next/head";
import TestimonyDashboard from "@/modules/testimony/TestimonyDashboard";

export default function ScrollOfTestimonies() {
  return (
    <>
      <Head>
        <title>📜 Scroll of Testimonies</title>
        <meta name="description" content="A chamber of witness where steward testimonies echo the glory of Jesus Christ." />
      </Head>

      <main style={{
        fontFamily: 'Cinzel',
        backgroundColor: '#fdfaf6',
        padding: '2rem',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        <h1 style={{
          fontSize: '2rem',
          marginBottom: '1.5rem',
          textAlign: 'center',
          color: '#6b4f3b'
        }}>
          📜 Scroll of Testimonies
        </h1>

        <p style={{
          fontSize: '1rem',
          marginBottom: '2rem',
          maxWidth: '600px',
          textAlign: 'center',
          color: '#444'
        }}>
          This chamber holds the living witness of stewards who walk by faith. Each testimony is a flame on the altar, a decree of obedience, and a scroll of remembrance. May every word glorify Jesus Christ.
        </p>

        <TestimonyDashboard />
      </main>
    </>
  );
}
