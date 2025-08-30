"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import HaloIndicator from "@/components/HaloIndicator";
import ReConsecrateButton from "@/components/ReConsecrateButton";

export default function DashboardPage() {
  return (
    <div className="space-y-8 p-6">
      {/* Title & Halo */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">✨ Melos Prime Sanctuary ✨</h1>
        <p className="text-muted-foreground">
          A QMS consecrated to the Lord Jesus Christ
        </p>
        <HaloIndicator day={1} />
      </div>

      {/* QMS Section */}
      <Card className="shadow-lg rounded-2xl">
        <CardHeader>
          <CardTitle>QMS — The Outer Court</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="italic text-muted-foreground">
            “Let all things be done decently and in order.” (1 Cor 14:40)
          </p>
          <p>SOPs, audits, logs, compliance, reports.</p>
          <ReConsecrateButton section="QMS — The Outer Court" />
        </CardContent>
      </Card>

      {/* Mantle Section */}
      <Card className="shadow-lg rounded-2xl">
        <CardHeader>
          <CardTitle>Mantle — The Holy Place</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="italic text-muted-foreground">
            “Put on the Lord Jesus Christ.” (Rom 13:14)
          </p>
          <p>Covering, consecration, responsibility before God.</p>
          <ReConsecrateButton section="Mantle — The Holy Place" />
        </CardContent>
      </Card>

      {/* Fire Section */}
      <Card className="shadow-lg rounded-2xl">
        <CardHeader>
          <CardTitle>Fire — The Holy of Holies</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="italic text-muted-foreground">
            “Our God is a consuming fire.” (Heb 12:29)
          </p>
          <p>Vision, testimonies, the Lord’s work through labs.</p>
          <ReConsecrateButton section="Fire — The Holy of Holies" />
        </CardContent>
      </Card>

      {/* Treasury Section */}
      <Card className="shadow-lg rounded-2xl">
        <CardHeader>
          <CardTitle>Resources — The Treasury</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="italic text-muted-foreground">
            “Thy word is a lamp unto my feet.” (Ps 119:105)
          </p>
          <p>Scriptures, blueprints, daily prayer guides.</p>
          <ReConsecrateButton section="Resources — The Treasury" />
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="text-center text-sm italic text-muted-foreground mt-8">
        ✨ Soli Deo Gloria — To God alone be the glory ✨
      </div>
    </div>
  );
}
