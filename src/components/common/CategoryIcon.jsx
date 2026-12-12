import React from "react";
import {
  UtensilsCrossed,
  ShoppingCart,
  Hotel,
  Factory,
  Truck,
  Sprout,
  GraduationCap,
  HeartPulse,
  Scissors,
  HardHat,
  Code2,
  ShoppingBag,
  Briefcase,
  Ship,
  Store,
  Package,
} from "lucide-react";
import { CATEGORIES } from "@/lib/marketplace";

const ICONS = {
  utensils: UtensilsCrossed,
  "shopping-cart": ShoppingCart,
  hotel: Hotel,
  factory: Factory,
  truck: Truck,
  sprout: Sprout,
  "graduation-cap": GraduationCap,
  "heart-pulse": HeartPulse,
  scissors: Scissors,
  "hard-hat": HardHat,
  code: Code2,
  "shopping-bag": ShoppingBag,
  briefcase: Briefcase,
  ship: Ship,
  store: Store,
  package: Package,
};

/** @param {{name?: string, category?: string, className?: string}} props */
export default function CategoryIcon({ name, category, className = "h-5 w-5" }) {
  const key =
    name || CATEGORIES.find((c) => c.name === category)?.icon || "briefcase";
  const Icon = ICONS[key] || Briefcase;
  return <Icon className={className} strokeWidth={1.5} aria-hidden="true" />;
}