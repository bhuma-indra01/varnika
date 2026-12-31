import React from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Image } from "@/components/ui/image";
import useProducts from "@/hooks/useProducts";
import useReviews from "@/hooks/useReviews";
import ProductInfo from "@/components/store/ProductInfo";
import ProductReviews from "@/components/store/ProductReviews";

export default function ProductDetail() {
  const { id } = useParams();
  const [picked, setPicked] = React.useState("");
  const { products, loading } = useProducts();
  const product = products.find((p) => p.id === id);
  const { reviews, average, count } = useReviews(product?.id);

  if (loading) return <div className="max-w-7xl mx-auto px-5 md:px-10 py-16"><div className="aspect-[4/5] md:w-1/2 bg-muted animate-pulse" /></div>;
  if (!product) return <div className="text-center py-32"><p className="font-display text-2xl font-light">Piece not found</p><Link to="/" className="text-sm underline mt-4 inline-block">Back to shop</Link></div>;

  return (
    <div className="max-w-7xl mx-auto px-5 md:px-10 py-8 md:py-14">
      <Link to="/" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground transition-colors mb-8">
        <ArrowLeft className="w-3.5 h-3.5" /> Collection
      </Link>
      <div className="grid md:grid-cols-2 gap-10 md:gap-16">
        <div>
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
          <Image src={product.images?.includes(picked) ? picked : product.image_url} alt={product.name} className="w-full h-auto" />
        </motion.div>
        {product.code && <p className="mt-2 text-xs text-muted-foreground">Product ID: {product.code}</p>}
        {product.images?.length > 1 && (
          <div className="flex gap-2 mt-3 overflow-x-auto">
            {product.images.map((url, n) => (
              <button key={url} onClick={() => setPicked(url)} aria-label={`Photo ${n + 1}`} className="shrink-0">
                <img src={url} alt="" className="w-16 h-20 object-cover" />
              </button>
            ))}
          </div>
        )}
        </div>
        <ProductInfo product={product} average={average} reviewCount={count} />
      </div>
      <ProductReviews productId={product.id} reviews={reviews} average={average} count={count} />
    </div>
  );
}