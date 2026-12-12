import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

/**
 * @returns {{
 *   saved: Array<{listing_id:string,listing_title?:string,kind?:string,id:string}>,
 *   savedIds:Set<string>,
 *   isLoading:boolean,
 *   isSaved:(id:string)=>boolean,
 *   toggle:(listing:{id:string,title?:string},kind?:string)=>Promise<{saved:boolean}>,
 *   isToggling:boolean
 * }}
 */
export function useSavedListings() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data: saved = [], isLoading } = useQuery({
    queryKey: ["saved-listings", user?.id],
    queryFn: async () => {
      const page = await base44.entities.SavedListing.filter(
        {},
        { sort: "-created_date", limit: 200 }
      );
      return page?.items || [];
    },
    enabled: isAuthenticated && !!user?.id,
  });

  const savedIds = new Set(saved.map((s) => s.listing_id));

  const toggle = useMutation({
    /** @param {{listing:{id:string,title?:string},kind:string}} variables */
    mutationFn: async (/** @type {{listing:{id:string,title?:string},kind:string}} */ variables) => {
      const { listing, kind } = variables;
      const existing = saved.find(
        (s) => s.listing_id === listing.id && (s.kind || "business") === kind
      );
      if (existing) {
        await base44.entities.SavedListing.delete(existing.id);
        return { saved: false };
      }
      await base44.entities.SavedListing.create({
        listing_id: listing.id,
        listing_title: listing.title,
        user_id: user.id,
        kind,
      });
      return { saved: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved-listings"] });
    },
  });

  return {
    saved,
    savedIds,
    isLoading,
    isSaved: (id) => savedIds.has(id),
    toggle: (listing, kind = "business") => toggle.mutateAsync({ listing, kind }),
    isToggling: toggle.isPending,
  };
}