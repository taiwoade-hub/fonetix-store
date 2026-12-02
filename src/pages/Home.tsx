import { useMemo } from 'react';
import { StoreLayout } from '../components/StoreLayout';
import { HeroSlider } from '../sections/HeroSlider';
import { TrustStrip } from '../sections/TrustStrip';
import { BrandCarousel } from '../sections/BrandCarousel';
import { ShopByCategory } from '../sections/ShopByCategory';
import { BestSelling } from '../sections/BestSelling';
import { FlashDeals } from '../sections/FlashDeals';
import { PromoBannersSection } from '../sections/PromoBannersSection';
import { CustomCollectionSection } from '../sections/CustomCollectionSection';
import { useData } from '../context/DataContext';

export function Home() {
  const { sections } = useData();

  const visibleSections = useMemo(
    () =>
      [...sections]
        .filter((s) => s.visible)
        .sort((a, b) => a.order - b.order),
    [sections]
  );

  return (
    <StoreLayout showAnnouncement>
      <main>
        {visibleSections.map((section) => {
          switch (section.type) {
            case 'hero':
              return <HeroSlider key={section.id} />;
            case 'trust':
              return <TrustStrip key={section.id} />;
            case 'brands':
              return <BrandCarousel key={section.id} />;
            case 'categories':
              return <ShopByCategory key={section.id} section={section} />;
            case 'promo-banners':
              return <PromoBannersSection key={section.id} />;
            case 'best-selling':
              return <BestSelling key={section.id} section={section} />;
            case 'flash-deals':
              return <FlashDeals key={section.id} section={section} />;
            case 'custom-collection':
              return <CustomCollectionSection key={section.id} section={section} />;
            default:
              return null;
          }
        })}
      </main>
    </StoreLayout>
  );
}
