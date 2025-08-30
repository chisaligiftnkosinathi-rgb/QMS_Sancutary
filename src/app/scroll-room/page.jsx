"use client";

import Lampstand from "@/components/Lampstand";
import ShowbreadTable from "@/components/ShowbreadTable";
import AltarOfIncense from "@/components/AltarOfIncense";
import ArkOfCovenant from "@/components/ArkOfCovenant";
import ReConsecrateButton from "@/components/ReConsecrateButton";

export default function ScrollRoomSanctuary() {
  return (
    <div className="flex bg-[#fdfaf6] min-h-screen font-cinzel">
      {/* Spirit Light First */}
      <Lampstand />

      <div className="flex-1 p-8 space-y-8">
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
      </div>
    </div>
  );
}
