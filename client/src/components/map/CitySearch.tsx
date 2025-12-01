/**
 * City Search Component
 * Autocomplete search for cities using Nominatim
 */

import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Search, Loader2 } from "lucide-react";
import { searchLocations, type GeocodingResult } from "@/utils/geocoding";

interface CitySearchProps {
    onSelect: (location: GeocodingResult) => void;
    placeholder?: string;
    disabled?: boolean;
}

export default function CitySearch({
    onSelect,
    placeholder = "Search for a city...",
    disabled = false
}: CitySearchProps) {
    const [query, setQuery] = useState("");
    const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Debounced search
    useEffect(() => {
        if (query.length < 2) {
            setSuggestions([]);
            return;
        }

        setIsLoading(true);
        const timer = setTimeout(async () => {
            const results = await searchLocations(query, 5);
            setSuggestions(results);
            setShowSuggestions(true);
            setIsLoading(false);
        }, 300);

        return () => clearTimeout(timer);
    }, [query]);

    // Close suggestions when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = (location: GeocodingResult) => {
        setQuery(location.name);
        setShowSuggestions(false);
        setSuggestions([]);
        onSelect(location);
    };

    return (
        <div ref={wrapperRef} className="relative w-full">
            <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                    placeholder={placeholder}
                    className="pl-9 pr-9"
                    disabled={disabled}
                />
                {isLoading && (
                    <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin text-muted-foreground" />
                )}
            </div>

            {showSuggestions && suggestions.length > 0 && (
                <div className="absolute z-50 w-full mt-1 bg-background border rounded-md shadow-lg max-h-60 overflow-y-auto">
                    {suggestions.map((location, index) => (
                        <div
                            key={index}
                            className="px-3 py-2 hover:bg-accent cursor-pointer transition-colors"
                            onClick={() => handleSelect(location)}
                        >
                            <div className="font-medium text-sm">{location.name}</div>
                            <div className="text-xs text-muted-foreground truncate">
                                {location.displayName}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
