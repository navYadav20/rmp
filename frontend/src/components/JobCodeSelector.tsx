import * as React from "react";
import { ChevronsUpDown, Loader2, X } from "lucide-react";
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

interface JobCodeSelectorProps {
  value: string[];
  onChange: (value: string[]) => void;
}

interface JobCodeOption {
  job_code: string;
}

export function JobCodeSelector({
  value = [],
  onChange,
}: JobCodeSelectorProps) {
  const [open, setOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState("");
  const [options, setOptions] = React.useState<JobCodeOption[]>([]);
  const [loading, setLoading] = React.useState(false);

  // Debounce API calls
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (inputValue.trim() === "") {
        setOptions([]);
        return;
      }
      fetchJobCodes(inputValue);
    }, 300);
    return () => clearTimeout(timer);
  }, [inputValue]);

  const fetchJobCodes = async (query: string) => {
    setLoading(true);
    try {
      const response = await api.get(`/jobs/search-codes?q=${query}`);
      setOptions(response.data);
    } catch (error) {
      console.error("Failed to fetch job codes", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (code: string) => {
    if (value.includes(code)) {
      onChange(value.filter((item) => item !== code));
    } else {
      onChange([...value, code]);
    }
    setInputValue("");
  };
  const handleUnselect = (code: string) => {
    onChange(value.filter((item) => item !== code));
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
                  Select Job Code...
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
              placeholder="Type ENG-2026..."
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
                <CommandEmpty>No job code found.</CommandEmpty>
              )}
              {!loading && options.length > 0 && (
                <CommandGroup>
                  {options.map((opt) => (
                    <CommandItem
                      key={opt.job_code}
                      value={opt.job_code}
                      onSelect={() => handleSelect(opt.job_code)}
                      className="cursor-pointer hover:bg-accent hover:text-accent-foreground"
                    >
                      {opt.job_code}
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
