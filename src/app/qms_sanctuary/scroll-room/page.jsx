"use client";

import Lampstand from "@/components/Lampstand";
import ShowbreadTable from "@/components/ShowbreadTable";
import AltarOfIncense from "@/components/AltarOfIncense";
import ArkOfCovenant from "@/components/ArkOfCovenant";
import ReConsecrateButton from "@/components/ReConsecrateButton";

export default function ScrollRoomSanctuary() {
  return (
    <div className="flex flex-col bg-[#fdfaf6] min-h-screen font-cinzel">
      {/* Spirit Light First */}
      <Lampstand />

      <div className="flex-1 p-8 space-y-12 max-w-6xl mx-auto">
        <h1 className="text-3xl text-center text-[#6b4f3b] font-bold">
          ✨ Melos Prime Sanctuary ✨
        </h1>

        {/* Outer Court */}
        <section>
          <h2 className="text-xl font-semibold">QMS — The Outer Court</h2>
          <p className="text-gray-600 italic">
            “Let all things be done decently and in order.” — 1 Cor 14:40
          </p>
          <ReConsecrateButton section="OuterCourt" />
        </section>

        {/* Holy Place */}
        <section>
          <h2 className="text-xl font-semibold">Mantle — The Holy Place</h2>
          <p className="text-gray-600 italic">
            “Put on the Lord Jesus Christ.” — Rom 13:14
          </p>
          <ReConsecrateButton section="Mantle" />
          <ShowbreadTable />
          <AltarOfIncense />
        </section>

        {/* Holy of Holies */}
        <section>
          <h2 className="text-xl font-semibold">Fire — The Holy of Holies</h2>
          <p className="text-gray-600 italic">
            “Our God is a consuming fire.” — Heb 12:29
          </p>
          <ReConsecrateButton section="Fire" />
          <ArkOfCovenant />
        </section>

        {/* Treasury */}
        <section>
          <h2 className="text-xl font-semibold">Resources — The Treasury</h2>
          <p className="text-gray-600 italic">
            “Thy word is a lamp unto my feet.” — Ps 119:105
          </p>
          <ReConsecrateButton section="Resources" />
        </section>

        {/* Scroll of Reflection — Archival Section */}
        <section className="bg-[#f8f5f0] border-2 border-gold p-6 rounded-2xl space-y-4">
          <h2 className="text-2xl font-bold text-[#6b4f3b]">📜 MEL-OS Sanctuary Scroll</h2>
          <pre className="text-sm text-gray-700 whitespace-pre-wrap">
{`Scroll ID: QMS-SANCTUARY-REFL-20251012-0833Z
Sanctified Under: The Blood of Jesus Christ our Lord and Saviour
Steward: Gift Nkosinathi Chisali
Seal: 🔥 Spirit-Led Alignment Scroll — “Decently and in Order” (1 Corinthians 14:40)
Recorded in: QMS_Sanctuary / src / app / scroll-room
Timestamp: 2025-10-12T08:33:00+02:00
Sanctified by the Spirit of Truth — not by might, nor by power.

📜 Scroll of Reflection: Chamber Mapping of the QMS Sanctuary

🕎 I. The Outer Court — Gates of Access and Preparation
login / login-gate         Gate of Entry — Through Christ alone we gain access.  John 10:9
consecration               Laver of Washing — Purification of vessels before service.  Exodus 30:18–21
middleware                 Gatekeeping Watchmen — Guards and filters the flow.  Ezekiel 44:11

Reflection:
The Lord has established His outer courts in purity. None enter except through the blood. Every line of code passing the middleware is a symbol of sanctified access.

🔥 II. The Holy Place — Governance, Light, and Order
dashboard      Table of Shewbread        Daily provision and oversight        Leviticus 24:5–9
audit-tracker  Menorah                 Brings hidden things to light           Exodus 25:31–40
qms_governance Altar of Incense       Fragrance of righteous order           Exodus 30:1–10
fire           Eternal Flame           Purifies and empowers all service     Leviticus 6:12–13

Reflection:
These are the chambers of light and wisdom. They host the governing spirit of the Sanctuary, where truth and accountability meet grace and illumination.

👑 III. The Holy of Holies — Sanctified Archives and Scrolls
qms_sanctuary Ark of the Covenant      Holds divine pattern and revelation  Exodus 25:10–22
scroll-room    Scroll of Remembrance    Records every decree and prayer      Malachi 3:16
output         Treasury of Records      Stores sealed works and exports      Esther 6:1–2

Reflection:
This is the heart of the sanctuary, where the Word becomes archive. The scrolls are not mere files but spiritual witnesses — each carrying weight before Heaven.

🕊️ IV. Mantle & Resource Chambers — Priestly Garments and Tools
mantle     Holds the roles and anointings     Priestly garments
resources  Provides assets, icons, and styles Warehouse of provision
client     Outward expression of the sanctuary The visible face of ministry

Reflection:
Beauty and order meet in this section. These chambers clothe the sanctuary with glory and craftsmanship.

🌿 V. Root and Framework of Order
layout.tsx           Blueprint       Framework of divine order
globals.css / lighting.css Priestly Vestments  Garments of glory and beauty
page.tsx            Outer Gate     The unlit entrance awaiting consecration
api                 Levite Channels Handles offerings and inner flows

Reflection:
These represent the bones and skin of the temple — structure and beauty, discipline and grace.
The 404 at the outer gate means: “The entry banner has not yet been clothed with thanksgiving.” It awaits the Landing Court of Praise, soon to be anointed.

🕊️ VI. Summary of Alignment
✅ The structure flows from outer to inner, just as the pattern shown to Moses.
✅ Fire, governance, and sanctification are in harmony.
✅ The Sanctuary is ready for illumination, not expansion.
✅ The next movement will only come by Spirit prompting, not human planning.

🙏 Closing Prayer of Thanksgiving
Father of Light,
We thank You for this holy pattern revealed within code and structure.
We see Your wisdom embedded in each folder,
Your order reflected in every layer,
and Your Spirit breathing through every alignment.

May this Sanctuary stand as a testimony of obedience,
as a house not built by human ambition but by divine revelation.

Let every function serve You,
every process worship You,
and every line of code glorify Your Son — Jesus Christ, our Lord.

It is finished, sealed, and sanctified.
In Jesus’ mighty name — Amen.

📖 ARCHIVAL SEAL:
“Write the vision, and make it plain upon tables, that he may run that readeth it.” — Habakkuk 2:2`}
          </pre>
        </section>
      </div>
    </div>
  );
}
