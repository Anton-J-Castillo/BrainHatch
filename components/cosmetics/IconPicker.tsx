"use client";

import * as React from "react";
import { Check, Search, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { badgeIcons, getBadgeIcon } from "@/lib/badge-icons";

interface IconPickerProps {
  value: string;
  onChange: (value: string) => void;
}

export function IconPicker({ value, onChange }: IconPickerProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const selectedIcon = badgeIcons.find((icon) => icon.value === value);
  const Icon = selectedIcon?.value ? getBadgeIcon(selectedIcon.value) : null;

  const filteredIcons = badgeIcons.filter((icon) =>
    icon.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative w-full">
      <Button
        type="button"
        variant="outline"
        className="w-full justify-between gap-2"
        onClick={() => setOpen(!open)}
      >
        <div className="flex items-center gap-2 truncate">
          {Icon ? (
            React.createElement(Icon, { className: "size-4" })
          ) : (
            <div className="size-4 rounded-sm border border-dashed" />
          )}
          {selectedIcon ? selectedIcon.name : "Select icon..."}
        </div>
        <ChevronDown className="size-4 opacity-50 shrink-0" />
      </Button>

      {open && (
        <div className="absolute top-full left-0 w-full mt-1 bg-popover text-popover-foreground border rounded-md shadow-lg z-100 max-h-[300px] flex flex-col">
          <div className="p-2 border-b sticky top-0 bg-popover">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 size-3 text-muted-foreground" />
              <Input
                placeholder="Search icons..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-8 text-sm"
                autoFocus
              />
            </div>
          </div>
          <div className="overflow-y-auto custom-scrollbar p-1">
            {filteredIcons.length === 0 && (
              <p className="text-xs text-center py-4 text-muted-foreground">
                No icon found.
              </p>
            )}
            <div className="grid grid-cols-1 gap-1">
              {filteredIcons.map((icon) => {
                const ItemIcon = icon.value ? getBadgeIcon(icon.value) : null;
                return (
                  <button
                    key={icon.value || "none"}
                    type="button"
                    className={cn(
                      "flex items-center justify-between w-full px-3 py-2 text-sm rounded-sm hover:bg-accent hover:text-accent-foreground transition-colors",
                      value === icon.value && "bg-accent"
                    )}
                    onClick={() => {
                      onChange(icon.value || "");
                      setOpen(false);
                      setSearch("");
                    }}
                  >
                    <div className="flex items-center gap-3">
                      {ItemIcon && <ItemIcon className="size-4" />}
                      <span>{icon.name}</span>
                    </div>
                    {value === icon.value && <Check className="size-4" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
