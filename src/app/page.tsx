import React from 'react';
import { HeroAndSpecsSection } from '@/components/sections/HeroAndSpecsSection';
import { ManifestoBand } from '@/components/sections/ManifestoBand';
import { BentoShowcase } from '@/components/sections/BentoShowcase';
import { FilterableCatalog } from '@/components/sections/FilterableCatalog';
import { FaqAccordion } from '@/components/sections/FaqAccordion';

export default function HomePage() {
  return (
    <>
      <HeroAndSpecsSection />
      <ManifestoBand />
      <BentoShowcase />
      <FilterableCatalog />
      <FaqAccordion />
    </>
  );
}
