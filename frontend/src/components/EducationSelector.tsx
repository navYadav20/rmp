// frontend/src/components/EducationSelector.tsx
import * as React from "react";
import { Check, ChevronsUpDown, X, Loader2, Plus } from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "./ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { cn } from "./ui/utils";
import api from "../api";

export interface Education {
  id: number;
  name: string;
  category: string;
}

interface EducationSelectorProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export function EducationSelector({
  value = [],
  onChange,
}: EducationSelectorProps) {
  const [open, setOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState("");
  const [options, setOptions] = React.useState<Education[]>([]);
  const [loading, setLoading] = React.useState(false);

  // Debounce search
  React.useEffect(() => {
    const timer = setTimeout(() => {
      // Fetch default options even if empty to show suggestions
      fetchEducation(inputValue);
    }, 300);

    return () => clearTimeout(timer);
  }, [inputValue]);

  const fetchEducation = async (query: string) => {
    setLoading(true);
    try {
      const response = await api.get(`/education/search?q=${query}`);
      setOptions(response.data);
    } catch (error) {
      console.error("Failed to fetch education", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (eduName: string) => {
    if (value.includes(eduName)) {
      onChange(value.filter((s) => s !== eduName));
    } else {
      onChange([...value, eduName]);
    }
    setInputValue("");
  };

  const handleUnselect = (eduName: string) => {
    onChange(value.filter((s) => s !== eduName));
  };

  // Check for exact match to show/hide "Create" button
  const exactMatch = options.some(
    (opt) => opt.name.toLowerCase() === inputValue.toLowerCase()
  );

  return (
    <div className="flex flex-col gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between h-auto min-h-10 py-2 px-3 text-left font-normal"
          >
            <div className="flex flex-wrap gap-1">
              {value.length === 0 && (
                <span className="text-muted-foreground">
                  Select education...
                </span>
              )}
              {value.map((item) => (
                <Badge key={item} variant="secondary" className="mr-1 mb-1">
                  {item}
                  <button
                    className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 cursor-pointer"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleUnselect(item);
                    }}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleUnselect(item);
                    }}
                    title="Remove"
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                  </button>
                </Badge>
              ))}
            </div>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[var(--radix-popover-trigger-width)] p-0"
          align="start"
        >
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Search (e.g. B.Tech, MBA)"
              value={inputValue}
              onValueChange={setInputValue}
            />
            <CommandList
              className="max-h-[300px] overflow-y-auto"
              style={{ maxHeight: "300px", overflowY: "auto" }}
            >
              {loading && (
                <div className="flex items-center justify-center p-4">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
              )}
              {!loading && (
                <>
                  {options.length > 0 && (
                    <CommandGroup>
                      {options.map((edu) => (
                        <CommandItem
                          key={edu.id}
                          value={edu.name}
                          onSelect={() => handleSelect(edu.name)}
                          className="cursor-pointer hover:bg-accent hover:text-accent-foreground"
                        >
                          <span>{edu.name}</span>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  )}
                  {inputValue.trim() !== "" && !exactMatch && (
                    <>
                      <CommandSeparator />
                      <CommandGroup>
                        <CommandItem
                          value={inputValue}
                          onSelect={() => handleSelect(inputValue)}
                          className="cursor-pointer hover:bg-accent hover:text-accent-foreground"
                          title={`Add ${inputValue}`}
                        >
                          <Plus className="mr-2 h-4 w-4 text-indigo-600" />"
                          {inputValue}"
                        </CommandItem>
                      </CommandGroup>
                    </>
                  )}
                  {options.length === 0 && inputValue.trim() === "" && (
                    <CommandEmpty>Start typing to search...</CommandEmpty>
                  )}
                </>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
