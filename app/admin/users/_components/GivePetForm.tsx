"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { givePetToUser, getAllPets } from "@/app/actions/admin-users";
import { toast } from "sonner";
import { Loader2, Gift } from "lucide-react";

interface Pet {
  id: string;
  name: string;
  imageUrl: string;
}

export function GivePetForm() {
  const [userId, setUserId] = useState("");
  const [selectedPetId, setSelectedPetId] = useState("");
  const [pets, setPets] = useState<Pet[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingPets, setIsLoadingPets] = useState(true);

  useEffect(() => {
    async function loadPets() {
      try {
        const result = await getAllPets();
        if (result.pets) {
          setPets(result.pets);
        }
      } catch {
        toast.error("Failed to load pets");
      } finally {
        setIsLoadingPets(false);
      }
    }
    loadPets();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!userId || !selectedPetId) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    try {
      const result = await givePetToUser(userId, selectedPetId);
      if (result.success) {
        toast.success("Pet given successfully!");
        setUserId("");
        setSelectedPetId("");
      } else {
        toast.error(result.error || "Failed to give pet");
      }
    } catch {
      toast.error("Failed to give pet");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="userId">User ID</Label>
        <Input
          id="userId"
          placeholder="Enter user ID..."
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="pet">Select Pet</Label>
        {isLoadingPets ? (
          <div className="flex items-center justify-center p-4">
            <Loader2 className="h-4 w-4 animate-spin" />
          </div>
        ) : (
          <Select value={selectedPetId} onValueChange={setSelectedPetId}>
            <SelectTrigger id="pet">
              <SelectValue placeholder="Choose a pet..." />
            </SelectTrigger>
            <SelectContent>
              {pets.map((pet) => (
                <SelectItem key={pet.id} value={pet.id}>
                  {pet.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={isLoading || isLoadingPets}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin mr-2" />
        ) : (
          <Gift className="h-4 w-4 mr-2" />
        )}
        Give Pet
      </Button>
    </form>
  );
}
