import { LandingFooter } from '@/components/landing-footer';
import { LandingHero } from '@/components/landing-hero';
import { LandingNavbar } from '@/components/landing-navbar';
import { LandingServices } from '@/components/landing-services';
import { LiveTrackingSection } from '@/components/live-tracking-section';
import { ProductShowcase } from '@/components/product-showcase';

export default function Home() {
    return (
        <div className="min-h-screen bg-[#FFF5C7] text-slate-900">
            <LandingNavbar />
            <main>
                <LandingHero />
                <LandingServices />
                <LiveTrackingSection />
                <ProductShowcase />
            </main>
            <LandingFooter />
        </div>
    );
}
