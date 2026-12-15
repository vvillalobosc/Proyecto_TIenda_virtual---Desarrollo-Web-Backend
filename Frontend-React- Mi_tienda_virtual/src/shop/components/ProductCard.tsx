import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Size } from "@/interfaces/product.interface";
import { Link } from "react-router";

interface ProductCardProps {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  category: string;
  sizes: Size[];
}

export const ProductCard = ({
  id,
  slug,
  name,
  price,
  image,
  category,
  sizes,
}: ProductCardProps) => {
  return (
    <Card className="group border-0 shadow-none product-card-hover">
      <CardContent className="p-0">
        <Link to={`/product/${slug || id}`} aria-label={`Ver ${name}`}>
          <div className="relative aspect-square overflow-hidden bg-muted rounded-lg">
            <img
              src={image}
              alt={name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="image-overlay" />
          </div>
        </Link>

        <div className="pt-6 px-4 pb-4 space-y-3">
          <div className="space-y-1">
            <h3 className="font-medium text-sm tracking-tight">{name}</h3>
            <p className="text-xs text-muted-foreground uppercase">
              {category} - <span className="font-bold">{sizes.join(", ")}</span>
            </p>
          </div>

          <div className="flex items-center justify-between">
            <p className="font-semibold text-lg">Bs. {price}</p>
            <Button asChild size="sm" variant="outline">
              <Link to={`/product/${slug || id}`}>Ver producto</Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
