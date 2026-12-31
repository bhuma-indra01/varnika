import { db } from '@/api/db';
import React, { useState } from "react";
import { Loader2 } from "lucide-react";

import StarRating from "@/components/store/StarRating";

export default function ProductReviews({ productId, reviews, average, count }) {
  const [form, setForm] = useState({ author_name: "", rating: 5, title: "", body: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!form.author_name.trim() || !form.body.trim()) {
      setError("Please add your name and a few words about the piece.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await db.entities.Review.create({
        product_id: productId,
        author_name: form.author_name.trim(),
        rating: form.rating,
        title: form.title.trim(),
        body: form.body.trim(),
      });
      setForm({ author_name: "", rating: 5, title: "", body: "" });
    } catch {
      setError("Your review could not be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section id="reviews" className="mt-20 md:mt-28 pt-14 border-t border-border/60">
      <div className="grid md:grid-cols-[280px_1fr] gap-12 md:gap-20">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Reviews</p>
          <h2 className="font-display font-light text-3xl mt-3">
            {count ? average.toFixed(1) : "—"}
            <span className="text-base text-muted-foreground ml-2">
              {count ? `${count} review${count === 1 ? "" : "s"}` : "no reviews yet"}
            </span>
          </h2>
          <div className="mt-3"><StarRating value={average} size="lg" /></div>

          <form onSubmit={submit} className="mt-10 space-y-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Write a review</p>
            <StarRating value={form.rating} onChange={(rating) => setForm({ ...form, rating })} size="lg" />
            <input
              value={form.author_name}
              onChange={(e) => setForm({ ...form, author_name: e.target.value })}
              placeholder="Your name"
              className="w-full h-10 px-3 border border-input bg-transparent text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Headline (optional)"
              className="w-full h-10 px-3 border border-input bg-transparent text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
            <textarea
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              placeholder="What did you think?"
              rows={4}
              className="w-full px-3 py-2 border border-input bg-transparent text-sm resize-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
            <button
              type="submit"
              disabled={saving}
              className="w-full h-11 bg-primary text-primary-foreground text-xs uppercase tracking-[0.2em] hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Submit review
            </button>
          </form>
        </div>

        <div>
          {reviews.length === 0 ? (
            <p className="text-sm text-muted-foreground py-10">Be the first to review this piece.</p>
          ) : (
            reviews.map((review) => (
              <div key={review.id} className="py-6 border-b border-border/60 first:pt-0">
                <div className="flex items-center justify-between gap-4">
                  <StarRating value={review.rating} />
                  <span className="text-xs text-muted-foreground">
                    {new Date(review.created_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </div>
                {review.title && <p className="font-display text-lg mt-3">{review.title}</p>}
                <p className="text-sm text-muted-foreground leading-relaxed mt-2">{review.body}</p>
                <p className="text-[11px] uppercase tracking-[0.2em] mt-3">{review.author_name}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}