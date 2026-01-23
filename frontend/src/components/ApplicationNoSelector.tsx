import * as React from "react";
import { ChevronsUpDown, Loader2, X, Check } from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { cn } from "./ui/utils";
import api from "../api";

interface ApplicationNoSelectorProps {
  value: string[];
  onChange: (value: string[]) => void;
}

interface AppNoOption {
  application_no: string;
}

export function ApplicationNoSelector({
  value = [],
  onChange,
}: ApplicationNoSelectorProps) {
  const [open, setOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState("");
  const [options, setOptions] = React.useState<AppNoOption[]>([]);
  const [loading, setLoading] = React.useState(false);

  // Debounce API calls
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (inputValue.trim() === "") {
        setOptions([]);
        return;
      }
      fetchAppNos(inputValue);
    }, 300);

    return () => clearTimeout(timer);
  }, [inputValue]);

  const fetchAppNos = async (query: string) => {
    setLoading(true);
    try {
      const response = await api.get(`/applications/search-ids?q=${query}`);
      setOptions(response.data);
    } catch (error) {
      console.error("Failed to fetch application numbers", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (appNo: string) => {
    if (value.includes(appNo)) {
      onChange(value.filter((item) => item !== appNo));
    } else {
      onChange([...value, appNo]);
    }
    setInputValue("");
  };

  const handleUnselect = (appNo: string) => {
    onChange(value.filter((item) => item !== appNo));
  };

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
                  Select Application No...
                </span>
              )}
              {value.map((item) => (
                <Badge key={item} variant="secondary" className="mr-1 mb-1">
                  {item}
                  <div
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
                  </div>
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
              placeholder="Type APP-2026..."
              value={inputValue}
              onValueChange={setInputValue}
            />
            <CommandList>
              {loading && (
                <div className="flex items-center justify-center p-4">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
              )}

              {!loading && options.length === 0 && inputValue && (
                <CommandEmpty>No application number found.</CommandEmpty>
              )}

              {!loading && options.length > 0 && (
                <CommandGroup>
                  {options.map((opt) => (
                    <CommandItem
                      key={opt.application_no}
                      value={opt.application_no}
                      onSelect={() => handleSelect(opt.application_no)}
                      className="cursor-pointer hover:bg-accent hover:text-accent-foreground"
                    >
                      {opt.application_no}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {options.length === 0 && inputValue.trim() === "" && (
                <CommandEmpty>Start typing to search...</CommandEmpty>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
