import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

export default function useUnreadMessages() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!user?.id) {
      setCount(0);
      return;
    }
    let active = true;

    const load = async () => {
      try {
        const [asOwner, asBuyer] = await Promise.all([
          base44.entities.Inquiry.count({ listing_owner_id: user.id, owner_unread: true }),
          base44.entities.Inquiry.count({ buyer_id: user.id, buyer_unread: true }),
        ]);
        if (active) setCount((asOwner || 0) + (asBuyer || 0));
      } catch (error) {
        console.error(error);
      }
    };

    load();
    const unsubscribe = base44.entities.Inquiry.subscribe(() => load());

    return () => {
      active = false;
      unsubscribe();
    };
  }, [user?.id]);

  return count;
}