import { useState, useEffect } from "react";
import { Check, ChevronsUpDown, Search, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { searchCities, City } from "@/utils/forecastApi";
import { useQuery } from "@tanstack/react-query";

interface CitySearchProps {
    onCitySelect: (city: City) => void;
    selectedCity?: City | null;
}

export function CitySearch({ onCitySelect, selectedCity }: CitySearchProps) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [debouncedQuery, setDebouncedQuery] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedQuery(query), 500);
        return () => clearTimeout(timer);
    }, [query]);

    const { data: cities, isLoading } = useQuery({
        queryKey: ["citySearch", debouncedQuery],
        queryFn: () => searchCities(debouncedQuery),
        enabled: debouncedQuery.length >= 3,
    });

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between"
                >
                    <span className="truncate">
                        {selectedCity ? selectedCity.name : "Search for a city..."}
                    </span>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[300px] p-0">
                <Command shouldFilter={false}>
                    <CommandInput
                        placeholder="Type city name..."
                        value={query}
                        onValueChange={setQuery}
                    />
                    <CommandList>
                        {isLoading && (
                            <div className="py-6 text-center text-sm text-muted-foreground flex items-center justify-center">
                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                Searching...
                            </div>
                        )}
                        {!isLoading && cities?.length === 0 && (
                            <CommandEmpty>No city found.</CommandEmpty>
                        )}
                        <CommandGroup>
                            {cities?.map((city) => (
                                <CommandItem
                                    key={`${city.lat}-${city.lon}`}
                                    value={city.name}
                                    onSelect={() => {
                                        onCitySelect(city);
                                        setOpen(false);
                                    }}
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 h-4 w-4",
                                            selectedCity?.name === city.name ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                    {city.name}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
