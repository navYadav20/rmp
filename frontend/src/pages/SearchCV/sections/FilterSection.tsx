// frontend/src/pages/SearchCV/sections/FilterSection.tsx
import React from "react";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../components/ui/popover";
import { Calendar as CalendarComponent } from "../../../components/ui/calendar";
import { Calendar, Filter, Loader2, Search } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../../../components/ui/card";
import { Filters } from "../types";
import { SkillsSelector } from "../../../components/SkillsSelector";
import { ApplicationNoSelector } from "../../../components/ApplicationNoSelector";
import { JobCodeSelector } from "../../../components/JobCodeSelector";

interface Props {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  handleSearch: () => Promise<void>;
  handleReset: () => void;
  isSearching: boolean;
}

export const FilterSection: React.FC<Props> = ({
  filters,
  setFilters,
  handleSearch,
  handleReset,
  isSearching,
}) => {
  const update = (patch: Partial<Filters>) =>
    setFilters((prev) => ({ ...prev, ...patch }));

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5" />
          <CardTitle>Search Filters</CardTitle>
        </div>
        <CardDescription>
          Use filters to find the perfect candidates for your requirements
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="skill">Skill</Label>
            <SkillsSelector
              value={filters.skill ? filters.skill.split(",") : []}
              onChange={(selectedSkills) =>
                update({ skill: selectedSkills.join(",") })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              placeholder="e.g., New York, CA..."
              value={filters.location}
              onChange={(e) => update({ location: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="experience">Experience</Label>
            <Select
              value={filters.experience}
              onValueChange={(value: string) =>
                update({ experience: value === "all" ? "" : value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select experience" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="fresher">Fresher</SelectItem>
                <SelectItem value="0-1">0-1</SelectItem>
                <SelectItem value="1-3">1-3</SelectItem>
                <SelectItem value="3-5">3-5</SelectItem>
                <SelectItem value="5-7">5-7</SelectItem>
                <SelectItem value="7-10">7-10</SelectItem>
                <SelectItem value="10+">10+</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="noticePeriod">Notice Period</Label>
            <Select
              value={filters.noticePeriod}
              onValueChange={(value: string) =>
                update({ noticePeriod: value === "all" ? "" : value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select notice period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="0">Immediate</SelectItem>
                <SelectItem value="15">15 Days</SelectItem>
                <SelectItem value="30">30 Days</SelectItem>
                <SelectItem value="60">60 Days</SelectItem>
                <SelectItem value="90">90 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="minCTC">Min Current CTC</Label>
            <Input
              id="minCTC"
              placeholder="e.g., 50000"
              type="number"
              value={filters.minCTC}
              onChange={(e) => update({ minCTC: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxCTC">Max Expected CTC</Label>
            <Input
              id="maxCTC"
              placeholder="e.g., 150000"
              type="number"
              value={filters.maxCTC}
              onChange={(e) => update({ maxCTC: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contractRole">Ready for Contract</Label>
            <Select
              value={filters.contractRole}
              onValueChange={(value: string) =>
                update({ contractRole: value === "all" ? "" : value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select option" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="application_no">Application No.</Label>
            <ApplicationNoSelector
              value={
                filters.application_no ? filters.application_no.split(",") : []
              }
              onChange={(selectedApps) =>
                update({ application_no: selectedApps.join(",") })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="job_code">Job Code</Label>
            <JobCodeSelector
              value={filters.job_code ? filters.job_code.split(",") : []}
              onChange={(vals) => update({ job_code: vals.join(",") })}
            />
          </div>

          <div className="space-y-2">
            <Label>CV Upload Date From</Label>
            <Popover>
              <PopoverTrigger asChild>
                <div>
                  <Button variant="outline" className="w-full justify-start">
                    <Calendar className="mr-2 h-4 w-4" />
                    {filters.uploadDateFrom
                      ? new Date(filters.uploadDateFrom).toLocaleDateString()
                      : "Pick a date"}
                  </Button>
                </div>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <CalendarComponent
                  mode="single"
                  selected={filters.uploadDateFrom}
                  onSelect={(date: Date | undefined) =>
                    update({ uploadDateFrom: date || undefined })
                  }
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label>CV Upload Date To</Label>
            <Popover>
              <PopoverTrigger asChild>
                <div>
                  <Button variant="outline" className="w-full justify-start">
                    <Calendar className="mr-2 h-4 w-4" />
                    {filters.uploadDateTo
                      ? new Date(filters.uploadDateTo).toLocaleDateString()
                      : "Pick a date"}
                  </Button>
                </div>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <CalendarComponent
                  mode="single"
                  selected={filters.uploadDateTo}
                  onSelect={(date: Date | undefined) =>
                    update({ uploadDateTo: date || undefined })
                  }
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <Button
            onClick={handleSearch}
            className="flex-1"
            disabled={isSearching}
          >
            {isSearching ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Search className="w-4 h-4 mr-2" />
            )}
            {isSearching ? "Searching..." : "Search Candidates"}
          </Button>
          <Button
            onClick={handleReset}
            variant="outline"
            disabled={isSearching}
          >
            Reset Filters
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
