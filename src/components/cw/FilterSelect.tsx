import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** A labelled dropdown filter. The option with value "any" clears the filter. */
export function FilterSelect({
  label,
  anyLabel,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  anyLabel: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  className?: string;
}) {
  const current = options.find((o) => o.value === value);
  return (
    <Select value={current ? value : "any"} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className={cn("h-10 w-full bg-card", current && "border-primary/50", className)}>
        <SelectValue>{current ? current.label : anyLabel}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="any">{anyLabel}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
