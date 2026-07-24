import  { useEffect } from "react";
import { motion } from "motion/react";
import Header from "../components/Header";
import {
  Users,
  Award,
  BookOpen,
  Computer,
  FlaskConical,
  Library,
  Bus,
  Droplets,
  Building2,
  Heart,
  Star,
  Target,
  Eye,
  GraduationCap,
  Calendar,
  CheckCircle,
} from "lucide-react";

export default function AboutUsPage() {
  useEffect(()=>{
    window.scrollTo(0,0)
  })
  const aboutUsData = {
    hero: {
      title: "About Aleka Academy",
      subtitle:
        "A leading co-educational institution committed to academic excellence, discipline, innovation, and character development.",
      image:
        "https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1600&auto=format&fit=crop",
    },

    introduction: {
      heading: "Who We Are",
      content:
        "Aleka Academy is a private co-educational school located in Ankpa, Kogi State, Nigeria. Established in the year 2000, the academy has grown into a respected secondary school known for academic excellence and holistic student development.",
    },

    history: {
      heading: "Our History",
      content:
        "Founded in 2000, Aleka Academy began with a small number of students and dedicated teachers. Over the years, the school expanded significantly, gaining WAEC and NECO accreditation and producing students who have excelled in various professional fields.",
    },

    missionVision: {
      mission:
        "To provide quality education that nurtures academic excellence, leadership, discipline, innovation, and moral integrity.",
      vision:
        "To raise future leaders equipped with the knowledge, confidence, and values needed to excel globally and positively impact society.",
    },

    academics: {
      heading: "Academic Excellence",
      content:
        "The academy blends the Nigerian curriculum with modern educational practices, emphasizing literacy, ICT, leadership, entrepreneurship, and life skills development.",
      features: [
        "WAEC & NECO Accredited",
        "ICT & Computer Education",
        "Science Laboratory",
        "Entrepreneurship Training",
        "Leadership Development",
        "Experienced Teaching Staff",
      ],
    },

    facilities: {
      heading: "Our Facilities",
      items: [
        { name: "Modern Classrooms", icon: Building2 },
        { name: "Computer Laboratory", icon: Computer },
        { name: "Science Laboratory", icon: FlaskConical },
        { name: "School Library", icon: Library },
        { name: "School Bus", icon: Bus },
        { name: "Clean Water Supply", icon: Droplets },
        { name: "Spacious Learning Environment", icon: Building2 },
      ],
    },

    achievements: {
      heading: "Achievements",
      stats: [
        { label: "Founded", value: "2000", icon: Calendar },
        { label: "Students", value: "400+", icon: Users },
        { label: "Teaching Staff", value: "50+", icon: Users },
        { label: "Years of Excellence", value: "20+", icon: Award },
      ],
    },

    values: [
      { name: "Discipline", icon: Target },
      { name: "Excellence", icon: Star },
      { name: "Integrity", icon: Heart },
      { name: "Leadership", icon: GraduationCap },
      { name: "Innovation", icon: BookOpen },
      { name: "Respect", icon: Heart },
    ],

    contact: {
      address: "Ofoke Close, Opulega, Ankpa, Kogi State, Nigeria",
      website: "https://alekaacademy.gsdw.org.ng",
    },
  };

  // Animation variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  const fadeInLeft = {
    hidden: { opacity: 0, x: -50 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.6 } },
  };

  const fadeInRight = {
    hidden: { opacity: 0, x: 50 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.6 } },
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };



  return (
    <div className="min-h-screen bg-background text-text-primary ">
      <Header />

      {/* HERO SECTION */}
      <section className="relative h-125 overflow-hidden">
        <motion.img
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.8 }}
          src={aboutUsData.hero.image}
          alt="School"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-linear-to-r from-primary/80 to-primary/60" />

        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col items-center justify-center px-6 text-center text-white">
          <motion.h1
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-4xl font-bold md:text-6xl"
          >
            {aboutUsData.hero.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-6 max-w-3xl text-base leading-relaxed text-white/90 md:text-lg"
          >
            {aboutUsData.hero.subtitle}
          </motion.p>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid gap-10 md:grid-cols-2 md:items-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInLeft}
          >
            <h2 className="text-3xl font-bold text-text-primary">
              {aboutUsData.introduction.heading}
            </h2>

            <p className="mt-6 leading-8 text-text-secondary">
              {aboutUsData.introduction.content}
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInRight}
            className="overflow-hidden rounded-3xl shadow-2xl"
          >
            <motion.img
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.4 }}
              src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=1200&auto=format&fit=crop"
              alt="Students"
              className="h-full w-full object-cover"
            />
          </motion.div>
        </div>
      </section>

      {/* HISTORY */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeInUp}
        className="bg-surface-secondary py-20"
      >
        <div className="mx-auto max-w-5xl px-6 text-center">
          <h2 className="text-3xl font-bold text-text-primary">
            {aboutUsData.history.heading}
          </h2>

          <p className="mt-6 leading-8 text-text-secondary">
            {aboutUsData.history.content}
          </p>
        </div>
      </motion.section>

      {/* MISSION & VISION */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="grid gap-8 md:grid-cols-2"
        >
          <motion.div
            variants={fadeInLeft}
            whileHover={{ y: -5 }}
            className="rounded-3xl bg-surface p-10 shadow-xl border border-border"
          >
            <Target className="w-12 h-12 text-primary mb-4" />
            <h3 className="text-2xl font-bold text-text-primary">Our Mission</h3>
            <p className="mt-4 leading-8 text-text-secondary">
              {aboutUsData.missionVision.mission}
            </p>
          </motion.div>

          <motion.div
            variants={fadeInRight}
            whileHover={{ y: -5 }}
            className="rounded-3xl bg-primary p-10 text-white shadow-xl"
          >
            <Eye className="w-12 h-12 text-white mb-4" />
            <h3 className="text-2xl font-bold">Our Vision</h3>
            <p className="mt-4 leading-8 text-white/90">
              {aboutUsData.missionVision.vision}
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* ACHIEVEMENTS */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeInUp}
        className="bg-surface-secondary py-20"
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-text-primary">
              {aboutUsData.achievements.heading}
            </h2>
          </div>

          <motion.div
            variants={staggerContainer}
            className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {aboutUsData.achievements.stats.map((stat) => {
              const IconComponent = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  variants={fadeInUp}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="rounded-3xl bg-surface p-8 text-center shadow-md border border-border"
                >
                  <IconComponent className="w-10 h-10 text-primary mx-auto mb-3" />
                  <h3 className="text-3xl font-bold text-primary">
                    {stat.value}
                  </h3>
                  <p className="mt-3 text-text-secondary">{stat.label}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </motion.section>

      {/* ACADEMICS */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid gap-10 md:grid-cols-2 md:items-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInLeft}
            className="overflow-hidden rounded-3xl shadow-2xl"
          >
            <motion.img
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.4 }}
              src="https://images.unsplash.com/photo-1503676382389-4809596d5290?q=80&w=1200&auto=format&fit=crop"
              alt="Academics"
              className="h-full w-full object-cover"
            />
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInRight}
          >
            <h2 className="text-3xl font-bold text-text-primary">
              {aboutUsData.academics.heading}
            </h2>

            <p className="mt-6 leading-8 text-text-secondary">
              {aboutUsData.academics.content}
            </p>

            <motion.div
              variants={staggerContainer}
              className="mt-8 grid gap-4 sm:grid-cols-2"
            >
              {aboutUsData.academics.features.map((feature) => (
                <motion.div
                  key={feature}
                  variants={fadeInUp}
                  whileHover={{ scale: 1.02 }}
                  className="rounded-2xl border border-border bg-surface p-4 shadow-sm flex items-center gap-2"
                >
                  <CheckCircle className="w-5 h-5 text-primary" />
                  <p className="font-medium text-text-primary">{feature}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* FACILITIES */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeInUp}
        className="bg-surface-secondary py-20"
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-text-primary">
              {aboutUsData.facilities.heading}
            </h2>
          </div>

          <motion.div
            variants={staggerContainer}
            className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {aboutUsData.facilities.items.map((item) => {
              const IconComponent = item.icon;
              return (
                <motion.div
                  key={item.name}
                  variants={fadeInUp}
                  whileHover={{ scale: 1.02, y: -5 }}
                  className="rounded-3xl bg-surface p-8 shadow-md border border-border text-center"
                >
                  <IconComponent className="w-12 h-12 text-primary mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-text-primary">
                    {item.name}
                  </h3>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </motion.section>

      {/* VALUES */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          className="text-center"
        >
          <h2 className="text-3xl font-bold text-text-primary">Our Core Values</h2>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="mt-12 flex flex-wrap items-center justify-center gap-4"
        >
          {aboutUsData.values.map((value) => {
            const IconComponent = value.icon;
            return (
              <motion.div
                key={value.name}
                variants={fadeInUp}
                whileHover={{ scale: 1.05 }}
                className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-white shadow-lg flex items-center gap-2"
              >
                <IconComponent className="w-4 h-4" />
                <span>{value.name}</span>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* CONTACT */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeInUp}
        className="bg-primary py-20"
      >
        <div className="mx-auto max-w-5xl px-6 text-center">
          <h2 className="text-3xl font-bold text-white">Contact Us</h2>

          <p className="mt-6 text-lg text-white/90">
            {aboutUsData.contact.address}
          </p>

          <motion.a
            href={aboutUsData.contact.website}
            target="_blank"
            rel="noreferrer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="mt-8 inline-block rounded-2xl bg-white px-8 py-4 font-semibold text-primary shadow-xl transition-all hover:shadow-2xl"
          >
            Visit School Website
          </motion.a>
        </div>
      </motion.section>
    </div>
  );
}