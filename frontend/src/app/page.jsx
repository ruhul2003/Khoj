"use client";

import React, { useState, useEffect } from 'react';
import { HeroBanner } from '@/components/HeroBanner';
import { MarketplaceStatsBar } from '@/components/MarketplaceStatsBar';
import { TrustBadges } from '@/components/TrustBadges';
import { PromoGrid } from '@/components/PromoGrid';
import { CategoryShowcase } from '@/components/CategoryShowcase';
import { PopularProducts } from '@/components/PopularProducts';
import { SplitBanners } from '@/components/SplitBanners';
import { TrendingProducts } from '@/components/TrendingProducts';
import { TechBanner } from '@/components/TechBanner';
import { GallerySection } from '@/components/GallerySection';
import { BackToTop } from '@/components/BackToTop';
import { RecentlyViewed } from '@/components/RecentlyViewed';
import { api } from '@/lib/api';

export default function Home() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let cancelled = false;
    const fetchProducts = async () => {
      try {
        const res = await api.get('/products');
        if (!cancelled) {
          setProducts(res.data || []);
        }
      } catch (err) {
        console.error("Failed to load products", err);
      }
    };

    fetchProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="bg-white dark:bg-[#0b0f17] text-slate-900 dark:text-slate-100 min-h-screen font-['Bai_Jamjuree'] selection:bg-amber-500/30 selection:text-amber-900 transition-colors duration-200 pb-16">
      {/* 1. Hero Showcase Slider */}
      <section id="hero" className="scroll-mt-24">
        <HeroBanner />
      </section>

      {/* 1.1 Community & Platform Live Metrics */}
      <section id="marketplace-stats">
        <MarketplaceStatsBar />
      </section>

      {/* 2. Four Trust / Service Badges */}
      <section id="trust" className="scroll-mt-24">
        <TrustBadges />
      </section>

      {/* 3. Three Colored Promo Cards */}
      <section id="promo" className="scroll-mt-24">
        <PromoGrid />
      </section>

      {/* 4. Shop By Categories (7 Pastel Tiles) */}
      <section id="categories" className="scroll-mt-24">
        <CategoryShowcase />
      </section>

      {/* 5. Popular Products (with Flash Countdown Timers) */}
      <section id="popular" className="scroll-mt-24">
        <PopularProducts products={products} />
      </section>

      {/* 6. Two Split Banners */}
      <section id="split-banners" className="scroll-mt-24">
        <SplitBanners />
      </section>

      {/* 7. Trending Products (with Category Filter Pills) */}
      <section id="trending" className="scroll-mt-24">
        <TrendingProducts allProducts={products} />
      </section>

      {/* 8. Full-Width Tech Promo Banner */}
      <section id="tech" className="scroll-mt-24">
        <TechBanner />
      </section>

      {/* 9. From The Gallery (Articles / Blog) */}
      <section id="gallery" className="scroll-mt-24">
        <GallerySection />
      </section>

      {/* 10. Recently Viewed Listings */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <RecentlyViewed />
      </section>

      {/* 11. Floating Back-to-Top Button */}
      <BackToTop />
    </div>
  );
}
