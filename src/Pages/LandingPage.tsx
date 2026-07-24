import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { schoolData } from "../config/school.info";
import Slider from "../components/Slider";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";

export default function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Close menu when clicking a link
  const handleLinkClick = () => {
    setIsMenuOpen(false);
  };
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-text-primary">
      {/* Header */}
      <Header />

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary to-primary/80" />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-8 sm:px-12 md:px-16 py-24 md:grid-cols-2 md:items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="text-white"
          >
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-4 inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-1 text-sm"
            >
              {schoolData.hero.tagline}
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight"
            >
              {schoolData.hero.title}
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-6 max-w-xl text-base sm:text-lg text-white/90"
            >
              {schoolData.hero.description}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-8 flex flex-wrap gap-4"
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="rounded-2xl cursor-pointer bg-white px-6 py-3 sm:px-7 sm:py-3.5 font-semibold text-primary transition hover:bg-surface-secondary shadow-lg text-sm sm:text-base"
              >
                {schoolData.hero.primaryButton}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="rounded-2xl border cursor-pointer border-white/30 px-6 py-3 sm:px-7 sm:py-3.5 font-semibold text-white transition hover:bg-white/10 text-sm sm:text-base"
              >
                {schoolData.hero.secondaryButton}
              </motion.button>
            </motion.div>
          </motion.div>

          <Slider />
        </div>
      </section>

      {/* Stats Section */}
      <section id="stats" className="mx-auto grid grid-cols-1 sm:grid-cols-2 max-w-7xl gap-6 px-8 sm:px-12 md:px-16 py-20 md:grid-cols-3">
        {schoolData.stats.map((stat, index) => {
          const IconComponent = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
              className="rounded-3xl bg-surface p-6 sm:p-8 shadow-md border border-border hover:shadow-lg transition-all"
            >
              <div className="flex items-center gap-3 mb-4">
                <IconComponent className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
                <h3 className="text-3xl sm:text-4xl font-bold text-primary">{stat.number}</h3>
              </div>
              <p className="mt-2 text-sm sm:text-base text-text-secondary">{stat.label}</p>
            </motion.div>
          );
        })}
      </section>

      {/* About Section */}
      <section id="about" className="bg-surface-secondary py-20 sm:py-24 scroll-mt-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-8 sm:px-12 md:px-16 md:grid-cols-2 md:items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <img
              src="https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1200&auto=format&fit=crop"
              alt="Classroom"
              className="rounded-3xl object-cover shadow-lg w-full h-[300px] sm:h-[400px]"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <p className="font-semibold uppercase tracking-wide text-accent text-sm">About Us</p>

            <h2 className="mt-3 text-2xl sm:text-3xl md:text-4xl font-bold leading-tight text-text-primary">
              {schoolData.about.title}
            </h2>

            <p className="mt-6 text-base sm:text-lg leading-relaxed text-text-secondary">
              {schoolData.about.description}
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {schoolData.about.features.map((feature) => (
                <motion.div
                  key={feature.title}
                  whileHover={{ scale: 1.02 }}
                  className="rounded-2xl border border-border bg-surface p-4 sm:p-5 hover:shadow-md transition-all"
                >
                  <h4 className="font-semibold text-text-primary">{feature.title}</h4>
                  <p className="mt-2 text-xs sm:text-sm text-text-secondary">{feature.description}</p>
                </motion.div>
              ))}
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/about")}
              className="mt-6 inline-flex items-center gap-2 text-primary font-semibold hover:text-primary-hover transition-colors"
            >
              Learn more
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* Programs Section */}
      <section id="programs" className="py-20 sm:py-24 scroll-mt-20">
        <div className="mx-auto max-w-7xl px-8 sm:px-12 md:px-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <p className="font-semibold uppercase tracking-wide text-accent text-sm">Programs</p>
            <h2 className="mt-3 text-2xl sm:text-3xl md:text-4xl font-bold text-text-primary">Our Academic Programs</h2>
          </motion.div>

          <div className="mt-10 sm:mt-14 grid gap-6 md:grid-cols-3">
            {schoolData.programs.map((program, index) => {
              const IconComponent = program.icon;
              return (
                <motion.div
                  key={program.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -5 }}
                  className="rounded-3xl bg-surface p-6 sm:p-8 shadow-md border border-border hover:shadow-xl transition-all cursor-pointer"
                  onClick={() => navigate(`/programs/${program.slug}`)}
                >
                  <div className="mb-4">
                    <IconComponent className="w-10 h-10 sm:w-12 sm:h-12 text-primary" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-primary">{program.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm text-accent font-semibold">{program.grades}</p>
                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-text-secondary">{program.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Admissions CTA Section */}
      <section id="admissions" className="bg-primary py-20 sm:py-24 scroll-mt-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mx-auto max-w-4xl px-8 sm:px-12 md:px-16 text-center"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold leading-tight text-white">
            {schoolData.cta.title}
          </h2>

          <p className="mt-6 text-base sm:text-lg text-white/90">
            {schoolData.cta.description}
          </p>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/admissions")}
            className="mt-8 cursor-pointer rounded-2xl bg-white px-8 sm:px-10 py-3.5 sm:py-4.5 font-semibold text-primary transition hover:bg-surface-secondary shadow-lg text-sm sm:text-base"
          >
            {schoolData.cta.buttonText}
          </motion.button>
        </motion.div>
      </section>

      {/* Contact Footer Section */}
      <footer id="contact" className="border-t border-border bg-surface py-10 sm:py-12 scroll-mt-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-8 sm:px-12 md:px-16 md:flex-row md:items-center md:justify-between">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <h3 className="text-lg sm:text-xl font-bold text-primary">{schoolData.name}</h3>
            <p className="mt-2 text-xs sm:text-sm text-text-secondary">
              {schoolData.contact.address}
            </p>
            <p className="mt-1 text-xs italic text-text-secondary">{schoolData.motto}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            viewport={{ once: true }}
            className="text-xs sm:text-sm text-text-secondary"
          >
            <p>Email: {schoolData.contact.email}</p>
            <p>Phone: {schoolData.contact.phone}</p>
            <p className="mt-2 text-xs">© {new Date().getFullYear()} {schoolData.name}</p>
          </motion.div>
        </div>
      </footer>
    </div>
  );
}