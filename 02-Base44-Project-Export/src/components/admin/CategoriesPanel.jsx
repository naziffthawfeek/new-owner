import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useCategories } from "@/hooks/useCategories";
import { useToast } from "@/components/ui/use-toast";
import CategoryIcon from "@/components/common/CategoryIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export default function CategoriesPanel() {
  const categories = useCategories({ includeInactive: true });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["categories"] });

  const toggle = async (category, active) => {
    setBusy(true);
    try {
      if (category.recordId) {
        await base44.entities.Category.update(category.recordId, { active });
      } else {
        await base44.entities.Category.create({
          name: category.name,
          slug: category.slug,
          description: category.blurb,
          icon: category.icon,
          order: category.order,
          active,
          subcategories: category.subcategories,
        });
      }
      refresh();
      toast({ title: active ? "Category enabled" : "Category hidden" });
    } catch (error) {
      console.error(error);
      toast({ title: "Could not update the category", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const add = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      await base44.entities.Category.create({
        name: name.trim(),
        slug: slugify(name),
        description: description.trim(),
        icon: "briefcase",
        order: 90,
        active: true,
        subcategories: [],
      });
      setName("");
      setDescription("");
      refresh();
      toast({ title: "Category added" });
    } catch (error) {
      console.error(error);
      toast({ title: "Could not add the category", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <h2 className="font-display text-[20px] text-navy">Business categories</h2>
      <p className="mt-1.5 text-[12.5px] text-muted-foreground">
        Disabled categories disappear from the listing form and public category pages. Existing listings
        keep their category.
      </p>

      <form onSubmit={add} className="mt-5 rounded-lg border border-border bg-card p-4">
        <p className="text-[12.5px] font-medium text-navy">Add a category</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1.4fr_auto] sm:items-end">
          <div>
            <Label htmlFor="category-name" className="text-[11.5px]">
              Name
            </Label>
            <Input
              id="category-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1.5 text-[13px]"
              placeholder="e.g. Marine and Fisheries"
              maxLength={60}
            />
          </div>
          <div>
            <Label htmlFor="category-description" className="text-[11.5px]">
              Short description
            </Label>
            <Input
              id="category-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="mt-1.5 text-[13px]"
              placeholder="What belongs in this category"
              maxLength={120}
            />
          </div>
          <Button type="submit" disabled={busy} className="gap-1.5">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Add
          </Button>
        </div>
      </form>

      <div className="mt-5 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
        {categories.map((category) => (
          <div key={category.name} className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-sand text-navy/60">
                <CategoryIcon name={category.icon} className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-medium text-navy">{category.name}</p>
                <p className="truncate text-[11px] text-muted-foreground">{category.blurb}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="text-[10.5px] text-muted-foreground">
                {category.active ? "Enabled" : "Hidden"}
              </span>
              <Switch
                checked={category.active}
                disabled={busy}
                onCheckedChange={(checked) => toggle(category, checked)}
                aria-label={`Toggle ${category.name}`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}