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

  const [category, setCategory] = useState(initialCategory);
  const [priceRange, setPriceRange] = useState([
    initialMinPrice,
    initialMaxPrice,
  ]);
  const [sort, setSort] = useState(initialSort);
  const [searchQuery, setSearchQuery] = useState(initialQuery);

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

  const clearFilters = () => {
    setCategory("all");
    setPriceRange([0, maxPrice]);
    setSort("newest");
    setSearchQuery("");
    router.push("/courses");
  };

  const activeFiltersCount = [
    category !== "all",
    priceRange[0] > 0 || priceRange[1] < maxPrice,
    sort !== "newest",
    searchQuery !== "",
  ].filter(Boolean).length;

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5" />
              Filters & Sort
            </h2>
            {activeFiltersCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-muted-foreground hover:text-foreground"
              >
                Clear all ({activeFiltersCount})
                <X className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Search Filter */}
            <div className="space-y-2 lg:col-span-4">
              <Label>Search Courses</Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search by title or category..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={category} onValueChange={handleCategoryChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Price Filter */}
            <div className="space-y-4 lg:col-span-2">
              <div className="flex justify-between">
                <Label>Price Range</Label>
                <span className="text-sm text-muted-foreground">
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
                className="py-2"
              />
            </div>

            {/* Sort Filter */}
            <div className="space-y-2">
              <Label>Sort By</Label>
              <Select value={sort} onValueChange={handleSortChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Sort By" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="price-asc">Price: Low to High</SelectItem>
                  <SelectItem value="price-desc">Price: High to Low</SelectItem>
                  <SelectItem value="duration-asc">
                    Duration: Shortest
                  </SelectItem>
                  <SelectItem value="duration-desc">
                    Duration: Longest
                  </SelectItem>
                  <SelectItem value="title-asc">Alphabetical (A-Z)</SelectItem>
                  <SelectItem value="title-desc">Alphabetical (Z-A)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
