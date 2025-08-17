"use client"

import Lampstand from "@/components/Lampstand"
import ShowbreadTable from "@/components/ShowbreadTable"
import AltarOfIncense from "@/components/AltarOfIncense"
import ArkOfCovenant from "@/components/ArkOfCovenant"
import ReConsecrateButton from "@/components/ReConsecrateButton"
import Menorah from "@/components/Menorah"

export default function Page() {
  return (
    <div className="flex">
      {/* Lampstand — First Light */}
      <Lampstand />

      <div className="flex-1 p-6">
        <h1 className="text-2xl font-bold mb-6 text-center">
          ✨ Melos Prime Sanctuary ✨
        </h1>

        {/* Outer Court */}
        <section className="mb-6">
          <h2 className="text-xl font-semibold">QMS — The Outer Court</h2>
          <p className="text-gray-600">
            “Let all things be done decently and in order.” (1 Cor 14:40)
          </p>
          <ReConsecrateButton section="OuterCourt" />
        </section>

        {/* Holy Place */}
        <section className="mb-6">
          <h2 className="text-xl font-semibold">Mantle — The Holy Place</h2>
          <p className="text-gray-600">
            “Put on the Lord Jesus Christ.” (Rom 13:14)
          </p>
          <ReConsecrateButton section="Mantle" />

          <div className="grid grid-cols-2 gap-6">
            {/* Menorah — Sevenfold Light */}
            <Menorah />

            {/* Showbread Table */}
            <ShowbreadTable />
          </div>

          {/* Altar of Incense stays central */}
          <div className="mt-6">
            <AltarOfIncense />
          </div>
        </section>

        {/* Holy of Holies */}
        <section className="mb-6">
          <h2 className="text-xl font-semibold">Fire — The Holy of Holies</h2>
          <p className="text-gray-600">
            “Our God is a consuming fire.” (Heb 12:29)
          </p>
          <ReConsecrateButton section="Fire" />

          {/* Ark goes here */}
          <ArkOfCovenant />
        </section>

        {/* Treasury */}
        <section>
          <h2 className="text-xl font-semibold">Resources — The Treasury</h2>
          <p className="text-gray-600">
            “Thy word is a lamp unto my feet.” (Ps 119:105)
          </p>
          <ReConsecrateButton section="Resources" />
        </section>
      </div>
    </div>
  )
}
