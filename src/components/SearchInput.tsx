import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Search, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

type NestedKeyOf<T> = {
  [K in keyof T]: T[K] extends object
    ? K | `${K & string}.${NestedKeyOf<T[K]>}`
    : K;
}[keyof T];

function getNestedValue<T>(obj: T, path: string): any {
  if (!path) return obj;

  if (path.includes(".")) {
    const keys = path.split(".");
    let result: any = obj;
    for (const key of keys) {
      if (result === null || result === undefined) return undefined;
      result = result[key];
    }
    return result;
  }

  return obj[path as keyof T];
}

interface SearchInputProps<T> {
  data: T[];
  onFilteredData: (filteredData: T[]) => void;
  searchFields: (keyof T | NestedKeyOf<T> | string)[];
  placeholder?: string;
  debounceDelay?: number;
  className?: string;
  showClearButton?: boolean;
  minChars?: number;
  caseSensitive?: boolean;
}

function SearchInput<T extends Record<string, any>>({
  data,
  onFilteredData,
  searchFields,
  placeholder = "Search...",
  debounceDelay = 300,
  className = "",
  showClearButton = true,
  minChars = 1,
  caseSensitive = false,
}: SearchInputProps<T>) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [filteredCount, setFilteredCount] = useState<number>(data.length);

  // Get value from object using path
  const getFieldValue = useCallback(
    (item: T, field: string): string => {
      try {
        const value = getNestedValue(item, field);

        if (value === null || value === undefined) return "";

        let stringValue = String(value);
        if (!caseSensitive) {
          stringValue = stringValue.toLowerCase();
        }

        return stringValue;
      } catch (error) {
        console.warn(`Error accessing field ${field}:`, error);
        return "";
      }
    },
    [caseSensitive],
  );

  // Check if item matches search term
  const matchesSearch = useCallback(
    (item: T, term: string): boolean => {
      // If term is empty or null, always return true (include all items)
      if (!term || term.trim() === "") {
        return true;
      }

      const searchLower = caseSensitive ? term : term.toLowerCase();

      return searchFields.some((field) => {
        const fieldValue = getFieldValue(item, String(field));
        return fieldValue.includes(searchLower);
      });
    },
    [searchFields, getFieldValue, caseSensitive],
  );

  // Filter data based on search term
  const filterData = useCallback(
    (term: string) => {
      // CRITICAL: Return original data if search term is empty or below minChars
      if (!term || term.trim() === "" || term.length < minChars) {
        onFilteredData(data); // Return original unfiltered data
        setFilteredCount(data.length);
        return;
      }

      // Only filter if we have a valid search term
      const filtered = data.filter((item) => matchesSearch(item, term));
      onFilteredData(filtered);
      setFilteredCount(filtered.length);
    },
    [data, matchesSearch, onFilteredData, minChars],
  );

  // Debounced search
  useEffect(() => {
    // Handle empty search immediately without debounce
    if (!searchTerm || searchTerm.trim() === "") {
      filterData("");
      setIsSearching(false);
      return;
    }

    // Handle below minChars
    if (searchTerm.length < minChars) {
      setFilteredCount(0);
      setIsSearching(false);
      // Don't filter yet, keep original data
      onFilteredData(data);
      return;
    }

    // Debounce actual search
    setIsSearching(true);
    const timer = setTimeout(() => {
      filterData(searchTerm);
      setIsSearching(false);
    }, debounceDelay);

    return () => clearTimeout(timer);
  }, [searchTerm, debounceDelay, filterData, minChars, data, onFilteredData]);

  // Handle data changes from parent
  useEffect(() => {
    if (
      !searchTerm ||
      searchTerm.trim() === "" ||
      searchTerm.length < minChars
    ) {
      onFilteredData(data);
      setFilteredCount(data.length);
    } else {
      const filtered = data.filter((item) => matchesSearch(item, searchTerm));
      onFilteredData(filtered);
      setFilteredCount(filtered.length);
    }
  }, [data, searchTerm, minChars, matchesSearch, onFilteredData]);

  const handleClear = useCallback(() => {
    setSearchTerm("");
    onFilteredData(data); // Explicitly return original data
    setFilteredCount(data.length);
    setIsSearching(false);
  }, [data, onFilteredData]);

  const showClear = useMemo(
    () => showClearButton && searchTerm && !isSearching,
    [showClearButton, searchTerm, isSearching],
  );

  const showMinCharsHint = useMemo(
    () => searchTerm && searchTerm.length < minChars && searchTerm.length > 0,
    [searchTerm, minChars],
  );

  const showStats = useMemo(
    () => searchTerm && searchTerm.length >= minChars,
    [searchTerm, minChars],
  );

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary transition-all"
          aria-label={placeholder}
        />

        {isSearching && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        <AnimatePresence>
          {showClear && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={handleClear}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 p-0.5 rounded-full hover:bg-surface-secondary transition-colors"
              aria-label="Clear search"
            >
              <X className="w-4 h-4 text-text-secondary hover:text-text-primary" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showStats && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="mt-1 text-xs text-text-secondary"
          >
            Found {filteredCount} result(s) for "{searchTerm}"
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showMinCharsHint && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="mt-1 text-xs text-amber-500"
          >
            Type at least {minChars} character(s) to search
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default SearchInput;
