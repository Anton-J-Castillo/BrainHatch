"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { X, SlidersHorizontal, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface CourseFiltersProps {
  categories: string[];
  maxPrice: number;
}

export function CourseFilters({ categories, maxPrice }: CourseFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Initial State from URL
  const initialCategory = searchParams.get("category") || "all";
  const initialMinPrice = Number(searchParams.get("minPrice")) || 0;
  const initialMaxPrice = Number(searchParams.get("maxPrice")) || maxPrice;
  const initialSort = searchParams.get("sort") || "newest";
  const initialQuery = searchParams.get("query") || "";
  const initialTypes = searchParams.get("types")
    ? searchParams.get("types")!.split(",")
    : [];

  const [category, setCategory] = useState(initialCategory);
  const [priceRange, setPriceRange] = useState([
    initialMinPrice,
    initialMaxPrice,
  ]);
  const [sort, setSort] = useState(initialSort);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(initialTypes);

  // Debounce helper
  const updateParams = useCallback(
    (newParams: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(newParams).forEach(([key, value]) => {
        if (value === null) {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });
      router.push(`?${params.toString()}`);
    },
    [router, searchParams]
  );

  // Debounce Search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery !== initialQuery) {
        updateParams({ query: searchQuery || null });
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, updateParams, initialQuery]);

  // Handle Category Change
  const handleCategoryChange = (val: string) => {
    setCategory(val);
    updateParams({ category: val === "all" ? null : val });
  };

  // Handle Sort Change
  const handleSortChange = (val: string) => {
    setSort(val);
    updateParams({ sort: val });
  };

  // Handle Price Change (Debounced effect could be here, or onCommit)
  const handlePriceCommit = (val: number[]) => {
    setPriceRange(val);
    updateParams({
      minPrice: val[0] === 0 ? null : val[0].toString(),
      maxPrice: val[1] === maxPrice ? null : val[1].toString(),
    });
  };

  // Handle Type Change
  const handleTypeChange = (type: string, checked: boolean) => {
    let newTypes = [...selectedTypes];
    if (checked) {
      newTypes.push(type);
    } else {
      newTypes = newTypes.filter((t) => t !== type);
    }
    setSelectedTypes(newTypes);
    updateParams({ types: newTypes.length > 0 ? newTypes.join(",") : null });
  };

  const clearFilters = () => {
    setCategory("all");
    setPriceRange([0, maxPrice]);
    setSort("newest");
    setSearchQuery("");
    setSelectedTypes([]);
    router.push("/courses");
  };

  const activeFiltersCount = [
    category !== "all",
    priceRange[0] > 0 || priceRange[1] < maxPrice,
    sort !== "newest",
    searchQuery !== "",
    selectedTypes.length > 0,
  ].filter(Boolean).length;

  return (
    <Card className="mb-8 overflow-hidden border-none bg-muted/30 shadow-none">
      <CardContent className="p-4 sm:p-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-primary" />
              Filter Courses
            </h2>
            {activeFiltersCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="h-8 text-xs text-muted-foreground hover:text-foreground hover:bg-background/50"
              >
                Clear all ({activeFiltersCount})
                <X className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
            {/* Search Filter - Larger span */}
            <div className="space-y-1.5 lg:col-span-5">
              <Label className="text-xs font-medium text-muted-foreground">
                Search
              </Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Titles or categories..."
                  className="pl-8 h-9 text-sm bg-background/50 border-muted-foreground/20 focus-visible:ring-primary/20 transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="space-y-1.5 lg:col-span-2">
              <Label className="text-xs font-medium text-muted-foreground">
                Category
              </Label>
              <Select value={category} onValueChange={handleCategoryChange}>
                <SelectTrigger className="h-9 text-sm bg-background/50 border-muted-foreground/20">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Sort Filter */}
            <div className="space-y-1.5 lg:col-span-2">
              <Label className="text-xs font-medium text-muted-foreground">
                Sort By
              </Label>
              <Select value={sort} onValueChange={handleSortChange}>
                <SelectTrigger className="h-9 text-sm bg-background/50 border-muted-foreground/20">
                  <SelectValue placeholder="Sort" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price-asc">Price ↑</SelectItem>
                  <SelectItem value="price-desc">Price ↓</SelectItem>
                  <SelectItem value="duration-asc">Shortest</SelectItem>
                  <SelectItem value="duration-desc">Longest</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Price Filter - Integrated or compact */}
            <div className="space-y-3 lg:col-span-3">
              <div className="flex justify-between items-center">
                <Label className="text-xs font-medium text-muted-foreground">
                  Price
                </Label>
                <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                  ${priceRange[0]} - ${priceRange[1]}
                </span>
              </div>
              <Slider
                min={0}
                max={maxPrice}
                step={1}
                value={priceRange}
                onValueChange={setPriceRange}
                onValueCommit={handlePriceCommit}
                className="py-1"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-2 border-t border-muted-foreground/10">
            <Label className="text-xs font-medium text-muted-foreground self-center">
              Source:
            </Label>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="type-original"
                  className="h-3.5 w-3.5 rounded border-muted-foreground/30 text-primary focus:ring-primary/20 bg-background/50"
                  checked={selectedTypes.includes("ORIGINAL")}
                  onChange={(e) =>
                    handleTypeChange("ORIGINAL", e.target.checked)
                  }
                />
                <Label
                  htmlFor="type-original"
                  className="text-xs font-normal cursor-pointer text-foreground/80"
                >
                  Original
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="type-user-made"
                  className="h-3.5 w-3.5 rounded border-muted-foreground/30 text-primary focus:ring-primary/20 bg-background/50"
                  checked={selectedTypes.includes("USER_MADE")}
                  onChange={(e) =>
                    handleTypeChange("USER_MADE", e.target.checked)
                  }
                />
                <Label
                  htmlFor="type-user-made"
                  className="text-xs font-normal cursor-pointer text-foreground/80"
                >
                  Community
                </Label>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
