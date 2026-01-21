"use client";

import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";
import { DailyRewardPopup } from "../daily-reward/DailyRewardPopup";
import { useState } from "react";

export function HeaderDailyRewardTrigger() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen(true)}
        className="relative"
      >
        <Calendar className="size-5" />
        <span className="sr-only">Daily Rewards</span>
      </Button>
      <DailyRewardPopup open={open} onOpenChange={setOpen} />
    </>
  );
}
