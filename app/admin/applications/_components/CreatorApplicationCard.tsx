"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, X, Clock, Mail, Calendar } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { reviewCreatorApplication } from "@/app/actions/creator-application";
import { useRouter } from "next/navigation";

interface CreatorApplicationCardProps {
  application: {
    id: string;
    userId: string;
    bio: string;
    skills: string[];
    age: number;
    contactInfo: string;
    status: string;
    createdAt: Date;
    user: {
      name: string;
      email: string;
      image: string | null;
    };
  };
}

export function CreatorApplicationCard({
  application,
}: CreatorApplicationCardProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const router = useRouter();

  const handleAction = async (status: "APPROVED" | "REJECTED") => {
    setIsProcessing(true);
    try {
      const result = await reviewCreatorApplication(application.id, status);
      if (result.success) {
        toast.success(`Application ${status.toLowerCase()} successfully`);
        router.refresh();
      } else {
        toast.error(result.error || "Something went wrong");
      }
    } catch {
      toast.error("Failed to process application");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={application.user.image || undefined} />
              <AvatarFallback>{application.user.name[0]}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-base">
                {application.user.name}
              </CardTitle>
              <CardDescription>{application.user.email}</CardDescription>
            </div>
          </div>
          <Badge
            variant="outline"
            className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
          >
            Pending
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        <div>
          <h4 className="text-sm font-medium mb-1">Bio</h4>
          <p className="text-sm text-muted-foreground line-clamp-3">
            {application.bio}
          </p>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-1">Info</h4>
          <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>Age: {application.age}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              <span className="truncate" title={application.contactInfo}>
                {application.contactInfo}
              </span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-1">Skills</h4>
          <div className="flex flex-wrap gap-1">
            {application.skills.map((skill) => (
              <Badge key={skill} variant="secondary" className="text-xs">
                {skill}
              </Badge>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span>
            Applied {new Date(application.createdAt).toLocaleDateString()}
          </span>
        </div>
      </CardContent>
      <CardFooter className="flex gap-4 pt-2">
        <Button
          variant="outline"
          className="flex-1 border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
          onClick={() => handleAction("REJECTED")}
          disabled={isProcessing}
        >
          <X className="w-4 h-4 mr-2" />
          Reject
        </Button>
        <Button
          className="flex-1 bg-green-600 hover:bg-green-700 text-white"
          onClick={() => handleAction("APPROVED")}
          disabled={isProcessing}
        >
          <Check className="w-4 h-4 mr-2" />
          Approve
        </Button>
      </CardFooter>
    </Card>
  );
}
