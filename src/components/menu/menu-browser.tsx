"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { MenuItemCard } from "./menu-item-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  ALLERGENS,
  DIETARY_TAGS,
  MENU_CATEGORIES,
  type DietaryTag,
  type MenuCategory,
} from "@/lib/constants";
import type { MenuItemData, TasteProfile } from "@/lib/types";
import { isDefaultTaste, matchesTaste } from "@/lib/taste";
import { cn } from "@/lib/utils";

type CategoryFilter = "all" | MenuCategory;

export function MenuBrowser({
  items,
  taste,
}: {
  items: MenuItemData[];
  taste?: TasteProfile;
}) {
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [query, setQuery] = useState("");
  const [diets, setDiets] = useState<DietaryTag[]>([]);
  const [excludedAllergen, setExcludedAllergen] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [safeMode, setSafeMode] = useState(
    () => Boolean(taste && !isDefaultTaste(taste)),
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => {
      if (safeMode && taste && !matchesTaste(item, taste)) return false;
      if (category !== "all" && item.category !== category) return false;
      if (needle) {
        const haystack = `${item.name} ${item.jpName} ${item.description}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      if (diets.some((diet) => !item.dietary.includes(diet))) return false;
      if (excludedAllergen && item.allergens.includes(excludedAllergen)) {
        return false;
      }
      return true;
    });
  }, [items, category, query, diets, excludedAllergen, safeMode, taste]);

  const activeFilters =
    (category !== "all" ? 1 : 0) + diets.length + (excludedAllergen ? 1 : 0);

  const reset = () => {
    setCategory("all");
    setQuery("");
    setDiets([]);
    setExcludedAllergen("");
  };

  return (
    <div>
      <div className="rounded-[1.75rem] border border-sumi/10 bg-washi/55 p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-sumi/40"
            />
            <label htmlFor="menu-search" className="sr-only">
              Search the menu
            </label>
            <Input
              id="menu-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search rolls, nigiri, bowls…"
              className="h-11 border-sumi/15 bg-rice pl-10"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-11 border-sumi/15 bg-rice"
              onClick={() => setShowFilters((current) => !current)}
              aria-expanded={showFilters}
              aria-controls="dietary-filters"
            >
              <SlidersHorizontal aria-hidden="true" />
              Filters
              {activeFilters > 0 ? (
                <span className="flex size-5 items-center justify-center rounded-full bg-forest text-[10px] text-rice">
                  {activeFilters}
                </span>
              ) : null}
            </Button>
            {activeFilters > 0 || query ? (
              <Button
                type="button"
                variant="ghost"
                className="h-11 px-3"
                onClick={reset}
              >
                Reset
              </Button>
            ) : null}
            {taste && !isDefaultTaste(taste) ? (
              <button
                type="button"
                aria-pressed={safeMode}
                onClick={() => setSafeMode((current) => !current)}
                className={cn(
                  "inline-flex h-11 items-center rounded-full border px-4 text-sm font-semibold transition",
                  safeMode
                    ? "border-forest bg-forest text-rice"
                    : "border-sumi/15 bg-rice text-sumi/70 hover:border-forest/40",
                )}
              >
                Allergen-safe picks
              </button>
            ) : null}
          </div>
        </div>

        <div
          id="dietary-filters"
          className={cn(
            "mt-3 gap-3 border-t border-sumi/10 pt-3 lg:flex lg:items-center",
            showFilters ? "flex flex-col" : "hidden",
          )}
        >
          <fieldset>
            <legend className="sr-only">Dietary filters</legend>
            <div className="flex flex-wrap items-center gap-1.5">
              {DIETARY_TAGS.filter((tag) => tag.value !== "raw-fish").map((tag) => {
                const active = diets.includes(tag.value);
                return (
                  <button
                    key={tag.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setDiets((current) =>
                        current.includes(tag.value)
                          ? current.filter((value) => value !== tag.value)
                          : [...current, tag.value],
                      )
                    }
                    className={cn(
                      "rounded-full border px-3.5 py-2 text-xs font-semibold transition",
                      active
                        ? "border-forest bg-forest text-rice"
                        : "border-sumi/15 bg-rice/70 text-sumi/65 hover:border-forest/30 hover:text-forest",
                    )}
                  >
                    {tag.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex items-center gap-2 lg:ml-auto">
            <label htmlFor="allergen-filter" className="text-xs font-semibold text-sumi/55">
              Exclude
            </label>
            <Select
              id="allergen-filter"
              value={excludedAllergen}
              onChange={(event) => setExcludedAllergen(event.target.value)}
              className="h-9 w-auto min-w-44 bg-rice text-xs"
            >
              <option value="">Any allergen</option>
              {ALLERGENS.map((allergen) => (
                <option key={allergen} value={allergen}>
                  {allergen}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      <div className="mt-8 flex gap-1.5 overflow-x-auto pb-2 no-scrollbar">
        <CategoryButton
          active={category === "all"}
          onClick={() => setCategory("all")}
          count={items.length}
        >
          Everything
        </CategoryButton>
        {MENU_CATEGORIES.map((entry) => (
          <CategoryButton
            key={entry.value}
            active={category === entry.value}
            onClick={() => setCategory(entry.value)}
            count={items.filter((item) => item.category === entry.value).length}
          >
            {entry.label}
          </CategoryButton>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between gap-4 border-t border-sumi/10 pt-4">
        <p className="text-xs text-sumi/45" aria-live="polite">
          Showing <span className="font-semibold text-sumi">{filtered.length}</span> of{" "}
          {items.length} dishes
        </p>
        {diets.length > 0 ? (
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {diets.map((diet) => (
              <button
                key={diet}
                type="button"
                onClick={() => setDiets((current) => current.filter((item) => item !== diet))}
                className="inline-flex items-center gap-1 rounded-full bg-sage/25 px-2.5 py-1 text-[10px] font-semibold text-forest"
              >
                {DIETARY_TAGS.find((tag) => tag.value === diet)?.label}
                <X className="size-2.5" aria-hidden="true" />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {filtered.length > 0 ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <MenuItemCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center justify-center rounded-[1.75rem] border border-dashed border-sumi/15 bg-washi/40 px-6 py-20 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-rice">
            <Search className="size-5 text-moss" aria-hidden="true" />
          </span>
          <h2 className="mt-5 font-display text-2xl">Nothing on that plate.</h2>
          <p className="mt-2 max-w-sm text-sm leading-6 text-sumi/55">
            Try a different search or clear the filters. If there is something
            you need, message the kitchen and we will tell you honestly.
          </p>
          <div className="mt-6 flex gap-2">
            <Button type="button" onClick={reset}>
              Clear filters
            </Button>
            <Button type="button" variant="outline" asChild>
              <a href="/contact">Ask the kitchen</a>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function CategoryButton({
  active,
  onClick,
  count,
  children,
}: {
  active: boolean;
  onClick: () => void;
  count: number;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition",
        active
          ? "bg-forest text-rice"
          : "bg-sumi/[0.045] text-sumi/60 hover:bg-sumi/[0.08] hover:text-sumi",
      )}
    >
      {children}
      <span
        className={cn(
          "text-[9px] tabular-nums",
          active ? "text-rice/45" : "text-sumi/30",
        )}
      >
        {count}
      </span>
    </button>
  );
}
