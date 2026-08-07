import React from 'react';
import { ArrowRight, Compass, Heart, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import BackButton from '../components/ui/BackButton';

const About: React.FC = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="pb-16 sm:pb-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2">
        <BackButton to="/" label="Back to Shop" />
      </div>

      {/* Story Banner */}
      <section className="bg-secondary-dark/60 py-12 sm:py-20 px-4 sm:px-6 text-center border-b border-secondary-dark">
        <div className="max-w-2xl mx-auto space-y-3 sm:space-y-4">
          <span className="text-[10px] sm:text-xs uppercase tracking-[0.25em] text-primary font-medium">
            BOUTIQUE FLOWER SHOP & FLORAL STUDIO
          </span>
          <h1 className="text-2xl sm:text-4xl font-serif text-primary-dark">Botanical Artistry & Fresh Cut Flowers</h1>
          <p className="text-xs sm:text-sm text-text-light font-light leading-relaxed max-w-lg mx-auto">
            We believe flowers have a voice of their own. Our mission is to combine natural floral beauty with sophisticated modern arrangements.
          </p>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 mt-10 sm:mt-16 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
        <div className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-soft bg-secondary-dark border border-secondary-dark/80">
          <img
            src="https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=600&q=80"
            alt="Boutique flower shop"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="space-y-5 sm:space-y-6">
          <h2 className="text-xl sm:text-2xl font-serif text-primary-dark">An Authentic Boutique Flower Shop</h2>
          <p className="text-xs sm:text-sm text-text-light font-light leading-relaxed">
            Founded in 2026, Elven Boutique is a specialized flower shop and floral studio located in the city's botanical district. We work directly with local organic flower nurseries to bring you the freshest, healthiest stems, choosing vibrant seasonal blooms and artisan garden varieties over mass-produced factory ones.
          </p>
          <p className="text-xs sm:text-sm text-text-light font-light leading-relaxed">
            Each arrangement is custom crafted by our master florists, ensuring no two bouquets are exactly identical. We wrap our arrangements in biodegradable premium fabrics and deliver them field-fresh to your home or recipient.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 pt-2 sm:pt-4">
            <div className="space-y-1.5 p-3.5 bg-white rounded-xl border border-secondary-dark/60">
              <div className="flex items-center text-primary font-medium text-xs space-x-1.5">
                <Compass className="w-4 h-4 text-accent-dark shrink-0" />
                <span>Locally Sourced</span>
              </div>
              <p className="text-[11px] text-text-light font-light leading-normal">
                Supporting organic flower nurseries within 50 miles.
              </p>
            </div>
            <div className="space-y-1.5 p-3.5 bg-white rounded-xl border border-secondary-dark/60">
              <div className="flex items-center text-primary font-medium text-xs space-x-1.5">
                <Shield className="w-4 h-4 text-accent-dark shrink-0" />
                <span>Zero Plastic</span>
              </div>
              <p className="text-[11px] text-text-light font-light leading-normal">
                100% recyclable, plant-based linen wraps and ties.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-primary text-secondary text-center py-12 sm:py-16 px-4 sm:px-6 mt-14 sm:mt-20 max-w-4xl mx-auto rounded-2xl shadow-premium border border-primary-dark mx-4 sm:mx-auto">
        <div className="space-y-5 sm:space-y-6">
          <h2 className="text-xl sm:text-2xl font-serif text-white">Let Us Design Your Space</h2>
          <p className="text-xs sm:text-sm text-accent-light leading-relaxed max-w-md mx-auto">
            From single bedside buds to large-scale weddings and corporate installations, we curate flora that tells your unique story.
          </p>
          <div className="pt-2">
            <Link to="/" className="btn-primary bg-secondary text-primary hover:bg-white hover:text-primary-dark flex flex-row items-center justify-center max-w-xs mx-auto space-x-2 whitespace-nowrap text-xs sm:text-sm py-3">
              <span>View Collections</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        </div>
      </section>
    </motion.div>
  );
};

export default About;
