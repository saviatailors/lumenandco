import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";

export type MediaItem = {
  id: string;
  kind: "reel" | "creative" | "brand";
  src: string;
  title: string;
  subtitle: string;
  poster: string;
  sort_order: number;
};

export type BrandItem = {
  id: string;
  name: string;
  logo?: string;
  category?: string;
  sort_order: number;
};

/** The brands added on the CRM's Website page. Empty until there are some. */
export function useSiteBrands(): BrandItem[] {
  const [brands, setBrands] = useState<BrandItem[]>([]);

  useEffect(() => {
    let alive = true;
    void supabase
      .from("site_media")
      .select("id,src,title,subtitle,sort_order")
      .eq("kind", "brand")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .then(({ data }) => {
        if (!alive || !data) return;
        setBrands(
          data.map((d) => ({
            id: d.id,
            name: d.title,
            logo: resolveMediaSrc(d.src) || undefined,
            category: d.subtitle || undefined,
            sort_order: d.sort_order,
          })),
        );
      });
    return () => {
      alive = false;
    };
  }, []);

  return brands;
}

export const DEFAULT_POSTER =
  "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400&h=700&fit=crop";

export const VIDEO_BUCKET = "site-videos";
export const STORAGE_PREFIX = `${VIDEO_BUCKET}:`;

/** Turns a stored library reference into a playable link (plain links pass through). */
export function resolveMediaSrc(src: string) {
  if (!src.startsWith(STORAGE_PREFIX)) return src;
  const path = src.slice(STORAGE_PREFIX.length);
  return supabase.storage.from(VIDEO_BUCKET).getPublicUrl(path).data.publicUrl;
}

/**
 * Reads the reels + creatives that are managed on the CRM's Website page.
 * Falls back to the passed-in defaults until the list arrives (or if it is empty).
 */
export function useSiteMedia(
  kind: "reel" | "creative",
  fallback: { src: string; title?: string; subtitle?: string; poster?: string }[],
) {
  const [items, setItems] = useState<MediaItem[] | null>(null);

  useEffect(() => {
    let alive = true;
    void supabase
      .from("site_media")
      .select("id,kind,src,title,subtitle,poster,sort_order")
      .eq("kind", kind)
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .then(({ data }) => {
        if (!alive || !data?.length) return;
        setItems((data as MediaItem[]).map((i) => ({ ...i, src: resolveMediaSrc(i.src) })));
      });
    return () => {
      alive = false;
    };
  }, [kind]);

  if (items) return items;
  return fallback.map((f, i) => ({
    id: `fallback-${i}`,
    kind,
    src: f.src,
    title: f.title ?? "",
    subtitle: f.subtitle ?? "",
    poster: f.poster ?? "",
    sort_order: i,
  })) as MediaItem[];
}
