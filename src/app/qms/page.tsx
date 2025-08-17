import HaloIndicator from "@/components/HaloIndicator"

export default function QMSPage() {
  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-bold">QMS — Sanctuary Alignment</h1>
      
      <HaloIndicator label="Sanctuary Status" />

      <p className="text-gray-600">
        This QMS module is connected to the central altar. All processes flow 
        from consecration — if the altar burns, the work is blessed.
      </p>
    </div>
  )
}
