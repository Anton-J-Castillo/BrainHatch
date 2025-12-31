"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  IconPlus,
  IconGripVertical,
  IconTrash,
  IconLoader2,
} from "@tabler/icons-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  createGroupRole,
  deleteGroupRole,
  updateRoleOrder,
} from "../../../../actions";

interface Role {
  id: string;
  name: string;
  order: number;
}

interface RolesTabProps {
  groupId: string;
  initialRoles: Role[];
}

export function RolesTab({ groupId, initialRoles }: RolesTabProps) {
  // Sort initially by order
  const [roles, setRoles] = useState<Role[]>(
    [...initialRoles].sort((a, b) => a.order - b.order)
  );
  const [newRoleName, setNewRoleName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleCreateRole = async () => {
    if (!newRoleName.trim()) return toast.error("Role name required");
    setIsCreating(true);
    try {
      const res = await createGroupRole(groupId, newRoleName);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Role created");
        setNewRoleName("");
        if (res.role) {
          setRoles([...roles, res.role]);
        }
      }
    } catch {
      toast.error("Failed to create role");
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteRole = async (roleId: string) => {
    try {
      const res = await deleteGroupRole(groupId, roleId);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Role deleted");
        setRoles(roles.filter((r) => r.id !== roleId));
      }
    } catch {
      toast.error("Failed to delete role");
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setRoles((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        const newItems = arrayMove(items, oldIndex, newIndex);

        // Optimistic update done, now sync with server
        // We send the array of IDs in the new order
        updateRoleOrder(
          groupId,
          newItems.map((r) => r.id)
        ).then((res) => {
          if (res.error) toast.error(res.error);
        });

        return newItems;
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Role Management</CardTitle>
        <CardDescription>
          Create and reorder roles to define hierarchy. Higher roles appear
          first.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex gap-2">
          <Input
            placeholder="New Role Name (e.g. Moderator)"
            value={newRoleName}
            onChange={(e) => setNewRoleName(e.target.value)}
          />
          <Button
            onClick={handleCreateRole}
            disabled={isCreating || !newRoleName.trim()}
          >
            {isCreating ? (
              <IconLoader2 className="animate-spin size-4" />
            ) : (
              <IconPlus className="size-4" />
            )}
            Add Role
          </Button>
        </div>

        <div className="space-y-2">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={roles.map((r) => r.id)}
              strategy={verticalListSortingStrategy}
            >
              {roles.map((role) => (
                <SortableRoleItem
                  key={role.id}
                  role={role}
                  onDelete={() => handleDeleteRole(role.id)}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      </CardContent>
    </Card>
  );
}

function SortableRoleItem({
  role,
  onDelete,
}: {
  role: Role;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: role.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center justify-between p-3 border rounded-lg bg-card hover:bg-muted/50 transition-colors"
    >
      <div className="flex items-center gap-3">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab hover:text-foreground text-muted-foreground p-1 rounded hover:bg-muted"
        >
          <IconGripVertical className="size-4" />
        </button>
        <span className="font-medium">{role.name}</span>
      </div>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="text-destructive hover:bg-destructive/10"
          >
            <IconTrash className="size-4" />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Role</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the role &quot;{role.name}&quot;?
              Members with this role will lose it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={onDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Role
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
