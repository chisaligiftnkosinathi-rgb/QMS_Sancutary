"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function LivingScrollPreview() {
  const [revealed, setRevealed] = useState(false);

  return (
    <motion.div
      className="p-4 rounded-xl bg-gradient-to-br from-amber-50 to-white shadow-inner"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.5 }}
    >
      <Card className="border-amber-300/50 bg-white/80 backdrop-blur-md">
        <CardContent className="p-4 space-y-4 text-center">
          {!revealed ? (
            <>
              <h2 className="text-xl font-semibold text-amber-700">
                📜 The Living Scroll
              </h2>
              <p className="text-muted-foreground italic">
                “Come, drink from the well of living words.”  
                (John 4:14)
              </p>
              <Button
                onClick={() => setRevealed(true)}
                className="bg-amber-500 hover:bg-amber-600 text-white"
              >
                Open the Scroll
              </Button>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-4"
            >
              <h3 className="font-semibold text-lg text-amber-800">
                🌿 Reflection Gate
              </h3>
              <p className="text-sm text-gray-600">
                The Spirit invites you to pause, reflect, and write.  
                This is a preview — the first chamber of your journey  
                into the Living Book. Soon, your words will flow into  
                the Echo Stream and the Book of Remembrance.
              </p>
              <Button
                variant="outline"
                onClick={() => setRevealed(false)}
                className="border-amber-500 text-amber-700 hover:bg-amber-50"
              >
                Close Scroll
              </Button>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
