"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

export default function PrayerModal() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="default">Daily Prayer Altar</Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-center">
            ✨ Daily Prayer Altar
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="morning" className="mt-4">
          <TabsList className="flex justify-center gap-2">
            <TabsTrigger value="morning">🌅 Morning</TabsTrigger>
            <TabsTrigger value="noon">☀️ Noon</TabsTrigger>
            <TabsTrigger value="night">🌙 Night</TabsTrigger>
          </TabsList>

          <TabsContent value="morning">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <h2 className="font-semibold">Morning Dedication</h2>
              <p className="text-gray-700">
                Lord, I consecrate this day to You. Let every thought, word, and
                action be pleasing in Your sight. Strengthen me for the tasks
                ahead.
              </p>
            </motion.div>
          </TabsContent>

          <TabsContent value="noon">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <h2 className="font-semibold">Noon Prayer</h2>
              <p className="text-gray-700">
                Lord, sustain me in the middle of this day. Grant wisdom,
                patience, and perseverance to walk uprightly in Your will.
              </p>
            </motion.div>
          </TabsContent>

          <TabsContent value="night">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <h2 className="font-semibold">Night Thanksgiving</h2>
              <p className="text-gray-700">
                Father, I thank You for today. Forgive my shortcomings, and let
                my rest be in Your peace. Guard my heart and home tonight.
              </p>
            </motion.div>
          </TabsContent>
        </Tabs>

        <div className="mt-6 flex justify-center">
          <Button onClick={() => setOpen(false)}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
