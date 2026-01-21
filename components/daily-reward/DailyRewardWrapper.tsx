"use client";

import { DailyRewardPopup } from "@/components/daily-reward/DailyRewardPopup";
import { useState } from "react";

export function DailyRewardWrapper() {
  const [open, setOpen] = useState(false);

  return (
    <DailyRewardPopup open={open} onOpenChange={setOpen} autoShowOnMount />
  );
}
