import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { CATEGORIES } from "@/lib/marketplace";

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export function useCategories({ includeInactive = false } = {}) {
  const { data } = useQuery({
    queryKey: ["categories"],
    queryFn: () => base44.entities.Category.list(),
    staleTime: 5 * 60 * 1000,
  });

  const records = Array.isArray(data) ? data : [];
  const merged = CATEGORIES.map((category, index) => ({
    ...category,
    active: true,
    order: index,
    recordId: null,
  }));

  records.forEach((record) => {
    const index = merged.findIndex((category) => category.name === record.name);
    if (index >= 0) {
      merged[index] = {
        ...merged[index],
        blurb: record.description || merged[index].blurb,
        icon: record.icon || merged[index].icon,
        subcategories:
          record.subcategories && record.subcategories.length
            ? record.subcategories
            : merged[index].subcategories,
        active: record.active !== false,
        order: record.order ?? merged[index].order,
        recordId: record.id,
      };
    } else {
      merged.push({
        name: record.name,
        slug: record.slug || slugify(record.name),
        icon: record.icon || "briefcase",
        blurb: record.description || "",
        subcategories: record.subcategories || [],
        active: record.active !== false,
        order: record.order ?? 90,
        recordId: record.id,
      });
    }
  });

  return merged
    .filter((category) => includeInactive || category.active)
    .sort((a, b) => a.order - b.order);
}