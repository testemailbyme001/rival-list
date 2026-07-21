"use client";

import { useMemo, useState } from "react";
import { Search, Plus, Trash2, ArrowDownAZ, ArrowUpZA } from "lucide-react";

import { cn } from "@/lib/utils";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createRival, deleteRival } from "@/services/rivals.service";

import { useRouter } from "next/navigation";

type SortDirection = "asc" | "desc" | null;
type Rival = {
  id: string;
  name: string;
  tier: "B" | "B+" | "A" | "A+";
  result: "win" | "lose";
  is_blocked: boolean;
};
interface RivalTableProps {
  rivals: readonly Rival[];
}
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

import { Switch } from "@/components/ui/switch";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  tier: z.enum(["B", "B+", "A", "A+"]),
  result: z.enum(["win", "lose"]),
  is_blocked: z.boolean(),
});

type FormData = z.infer<typeof schema>;

/* ---------------- COMPONENT ---------------- */

export default function RivalTable({ rivals }: Readonly<RivalTableProps>) {
  const [search, setSearch] = useState("");
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const router = useRouter();
  const [open, setOpen] = useState(false);

  let sortIcon = null;

  if (sortDirection === "asc") {
    sortIcon = <ArrowDownAZ size={16} />;
  } else if (sortDirection === "desc") {
    sortIcon = <ArrowUpZA size={16} />;
  }

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      tier: "B",
      result: "win",
      is_blocked: false,
    },
  });

  const { isDirty, isSubmitting } = form.formState;

  const filtered = rivals.filter((r) =>
    `${r.name} ${r.tier}`.toLowerCase().includes(search.toLowerCase()),
  );

  const sortedFiltered = useMemo(() => {
    // default: ไม่ sort
    if (sortDirection === null) {
      return filtered;
    }

    return [...filtered].sort((a, b) => {
      const result = a.name.localeCompare(b.name, undefined, {
        sensitivity: "base",
      });

      return sortDirection === "asc" ? result : -result;
    });
  }, [filtered, sortDirection]);

  const handleSort = () => {
    setSortDirection((current) => {
      if (current === null) return "asc";
      if (current === "asc") return "desc";

      return null;
    });
  };

  return (
    <div className="p-10 px-4 md:px-20 flex flex-col gap-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-semibold">Rival list</h1>

        {/* Modal */}
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus size={16} />
              Add
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-100">
            <DialogHeader>
              <DialogTitle>Add Rival</DialogTitle>
            </DialogHeader>

            <form
              onSubmit={form.handleSubmit(async (data) => {
                try {
                  await createRival({
                    name: data.name,
                    tier: data.tier,
                    result: data.result,
                    is_blocked: data.is_blocked,
                  });

                  toast.success("Rival added!", {
                    duration: 900,
                  });
                  form.reset();
                  setOpen(false); // ปิด Modal
                  setSearch("");
                  router.refresh();
                } catch (error) {
                  console.error(error);
                  toast.error("Failed to add rival");
                }
              })}
              className="flex flex-col gap-4 mt-4"
            >
              {/* Name */}
              <div>
                <Input placeholder="Name" {...form.register("name")} />
                <p className="text-xs text-red-500">
                  {form.formState.errors.name?.message}
                </p>
              </div>

              {/* Tier */}
              <Select
                onValueChange={(val) => form.setValue("tier", val as any)}
                defaultValue={form.getValues("tier")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select tier" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="B">B</SelectItem>
                  <SelectItem value="B+">B+</SelectItem>
                  <SelectItem value="A">A</SelectItem>
                  <SelectItem value="A+">A+</SelectItem>
                </SelectContent>
              </Select>

              {/* W/L */}
              <Select
                onValueChange={(val) => form.setValue("result", val as any)}
                defaultValue={form.getValues("result")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Win or Lose" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="win">Win</SelectItem>
                  <SelectItem value="lose">Lose</SelectItem>
                </SelectContent>
              </Select>

              {/* Status */}
              <div className="flex items-center justify-between">
                <span className="text-sm">Blocked</span>
                <Switch
                  checked={form.watch("is_blocked")}
                  onCheckedChange={(val) => form.setValue("is_blocked", val)}
                />
              </div>

              {/* Submit */}
              <Button type="submit" disabled={!isDirty || isSubmitting}>
                {isSubmitting ? "Saving..." : "Save"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog
          open={!!deleteTarget}
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null);
          }}
        >
          <DialogContent className="sm:max-w-100">
            <DialogHeader>
              <DialogTitle>Delete Rival</DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <p>
                Are you sure you want to delete{" "}
                <span className="font-semibold">{deleteTarget?.name}</span>?
              </p>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                  Cancel
                </Button>

                <Button
                  variant="destructive"
                  onClick={async () => {
                    try {
                      await deleteRival(deleteTarget?.id);

                      toast.success("Rival deleted!");

                      setDeleteTarget(null);

                      router.refresh();
                    } catch (error: unknown) {
                      toast.error(
                        "Delete failed: " +
                          (error instanceof Error
                            ? error.message
                            : String(error)),
                      );
                    }
                  }}
                >
                  Delete
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search
          id="input-search"
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />

        <Input
          id="input-search"
          placeholder="Search rival..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Table */}
      <div className="rounded-xl border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <button
                  type="button"
                  onClick={handleSort}
                  className="flex w-full items-center justify-between"
                >
                  NAME
                  {sortIcon}
                </button>
              </TableHead>
              <TableHead>TIER</TableHead>
              <TableHead>W/L</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead className="text-right">ACTION</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {sortedFiltered.length ? (
              sortedFiltered.map((rival, index) => {
                const rowColor =
                  rival.result === "win"
                    ? "bg-green-50/60 hover:bg-green-50"
                    : "bg-red-50/60 hover:bg-red-50";

                return (
                  <TableRow
                    key={index}
                    className={cn("transition-colors", rowColor)}
                  >
                    <TableCell className="font-medium">{rival.name}</TableCell>

                    <TableCell>
                      <span className="px-2 py-1 rounded-md bg-muted text-xs">
                        {rival.tier}
                      </span>
                    </TableCell>

                    <TableCell>
                      {rival.result === "win" ? (
                        <span className="text-green-600 font-medium">Win</span>
                      ) : (
                        <span className="text-red-500 font-medium">Lose</span>
                      )}
                    </TableCell>

                    <TableCell>
                      {rival.is_blocked ? (
                        <span className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded-md">
                          Blocked
                        </span>
                      ) : (
                        <span className="text-xs px-2 py-1 bg-green-100 text-green-600 rounded-md">
                          Active
                        </span>
                      )}
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {/* <Button
                          variant="ghost"
                          size="icon"
                          className="hover:text-blue-600"
                        >
                          <Pencil size={16} />
                        </Button> */}

                        <Button
                          variant="ghost"
                          size="icon"
                          className="hover:text-red-600"
                          onClick={() => setDeleteTarget(rival)}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-muted-foreground py-6"
                >
                  No results found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
