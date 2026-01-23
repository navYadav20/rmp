import * as React from "react";
import { ChevronsUpDown, X, Loader2, Plus } from "lucide-react";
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

export interface Skill {
  id: number;
  name: string;
  category: string;
}

interface SkillsSelectorProps {
  value: string[];
  onChange: (value: string[]) => void; // Function to update the selection
}

export function SkillsSelector({ value = [], onChange }: SkillsSelectorProps) {
  const [open, setOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState("");
  const [options, setOptions] = React.useState<Skill[]>([]);
  const [loading, setLoading] = React.useState(false);

  // Debounce logic to prevent calling API on every keystroke
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (inputValue.trim() === "") {
        setOptions([]);
        return;
      }
      fetchSkills(inputValue);
    }, 300); // Wait 300ms after typing stops

    return () => clearTimeout(timer);
  }, [inputValue]);

  const fetchSkills = async (query: string) => {
    setLoading(true);
    try {
      // Call your new backend API
      const response = await api.get(`/skills/search?q=${query}`);
      setOptions(response.data);
    } catch (error) {
      console.error("Failed to fetch skills", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (skillName: string) => {
    if (value.includes(skillName)) {
      // If already selected, remove it
      onChange(value.filter((s) => s !== skillName));
    } else {
      // If not selected, add it
      onChange([...value, skillName]);
    }
    setInputValue("");
  };

  const handleUnselect = (skillName: string) => {
    onChange(value.filter((s) => s !== skillName));
  };
  // Check if the current input exactly matches an existing option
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
                <span className="text-muted-foreground">Select skills...</span>
              )}
              {value.map((skill) => (
                <Badge key={skill} variant="secondary" className="mr-1 mb-1">
                  {skill}
                  <button
                    className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 cursor-pointer"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleUnselect(skill);
                      }
                    }}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleUnselect(skill);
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
            {/* Disable client-side filtering since we do it server-side */}
            <CommandInput
              placeholder="Search skills..."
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
                  {/* option 1 match DB results */}
                  {options.length > 0 && (
                    <CommandGroup>
                      {options.map((skill) => (
                        <CommandItem
                          key={skill.id}
                          value={skill.name}
                          onSelect={() => handleSelect(skill.name)}
                          className="cursor-pointer hover:bg-accent hover:text-accent-foreground"
                        >
                          {/* <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              value.includes(skill.name)
                                ? "opacity-100"
                                : "opacity-0"
                            )}
                          /> */}
                          <div className="flex flex-col">
                            <span>{skill.name}</span>
                            {/* <span className="text-xs text-muted-foreground">
                              {skill.category}
                            </span> */}
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  )}

                  {/* Option 2 allow creating new skill if not exact match */}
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
                          <Plus className="mr-2 h-4 w-4 text-indigo-600" />
                          {inputValue}
                        </CommandItem>
                      </CommandGroup>
                    </>
                  )}

                  {/* Option 3 Empty state only if no options & empty input */}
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
