"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IconPlus, IconTrash } from "@tabler/icons-react";

export interface TimeSlot {
  start: string;
  end: string;
}

export interface Availability {
  [key: string]: TimeSlot[];
}

interface AvailabilitySelectorProps {
  value: Availability;
  onChange: (availability: Availability) => void;
}

const DAYS = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
];

export function AvailabilitySelector({
  value,
  onChange,
}: AvailabilitySelectorProps) {
  const [selectedDays, setSelectedDays] = useState<string[]>(
    Object.keys(value || {})
  );

  const handleDayToggle = (day: string) => {
    const newSelectedDays = selectedDays.includes(day)
      ? selectedDays.filter((d) => d !== day)
      : [...selectedDays, day];

    setSelectedDays(newSelectedDays);

    const newAvailability = { ...value };
    if (!selectedDays.includes(day)) {
      // Add day with default time slot
      newAvailability[day] = [{ start: "09:00", end: "17:00" }];
    } else {
      // Remove day
      delete newAvailability[day];
    }
    onChange(newAvailability);
  };

  const handleAddTimeSlot = (day: string) => {
    const newAvailability = { ...value };
    if (!newAvailability[day]) {
      newAvailability[day] = [];
    }
    newAvailability[day].push({ start: "09:00", end: "17:00" });
    onChange(newAvailability);
  };

  const handleRemoveTimeSlot = (day: string, index: number) => {
    const newAvailability = { ...value };
    newAvailability[day].splice(index, 1);
    if (newAvailability[day].length === 0) {
      delete newAvailability[day];
      setSelectedDays(selectedDays.filter((d) => d !== day));
    }
    onChange(newAvailability);
  };

  const handleTimeChange = (
    day: string,
    index: number,
    field: "start" | "end",
    time: string
  ) => {
    const newAvailability = { ...value };
    newAvailability[day][index][field] = time;
    onChange(newAvailability);
  };

  return (
    <div className="space-y-4">
      <Label>Availability Schedule</Label>
      <p className="text-sm text-muted-foreground">
        Select the days and times you&apos;re available for tutoring
      </p>

      <div className="space-y-4">
        {DAYS.map(({ key, label }) => (
          <div key={key} className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id={key}
                checked={selectedDays.includes(key)}
                onCheckedChange={() => handleDayToggle(key)}
              />
              <Label htmlFor={key} className="font-medium">
                {label}
              </Label>
            </div>

            {selectedDays.includes(key) && value[key] && (
              <div className="ml-6 space-y-2">
                {value[key].map((slot, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      type="time"
                      value={slot.start}
                      onChange={(e) =>
                        handleTimeChange(key, index, "start", e.target.value)
                      }
                      className="w-32"
                    />
                    <span className="text-muted-foreground">to</span>
                    <Input
                      type="time"
                      value={slot.end}
                      onChange={(e) =>
                        handleTimeChange(key, index, "end", e.target.value)
                      }
                      className="w-32"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveTimeSlot(key, index)}
                    >
                      <IconTrash className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddTimeSlot(key)}
                  className="mt-2"
                >
                  <IconPlus className="h-4 w-4 mr-1" />
                  Add Time Slot
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
