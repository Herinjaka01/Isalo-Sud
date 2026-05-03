import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  value: number;
  onChange?: (n: number) => void;
  size?: number;
  readOnly?: boolean;
}

export const StarRating = ({ value, onChange, size = 20, readOnly }: Props) => {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={readOnly}
          onClick={() => onChange?.(n)}
          className={cn(
            "transition",
            !readOnly && "hover:scale-110 cursor-pointer",
            readOnly && "cursor-default"
          )}
          aria-label={`${n} étoile${n > 1 ? "s" : ""}`}
        >
          <Star
            size={size}
            className={cn(
              n <= value ? "fill-ochre text-ochre" : "fill-none text-muted-foreground"
            )}
          />
        </button>
      ))}
    </div>
  );
};
