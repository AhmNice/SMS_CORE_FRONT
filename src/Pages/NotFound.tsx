import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { Home, ArrowLeft, Search, FileQuestion } from "lucide-react";

const NotFoundPage = () => {
  const navigate = useNavigate();

  // Animation variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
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

  const floatingAnimation = {
    y: [0, -20, 0],
    transition: {
      duration: 3,
      repeat: Infinity,
      repeatType: "loop" as const,
      ease: "easeInOut" as const,
    },
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-8 sm:px-12 md:px-16">
      <div className="max-w-2xl w-full">
        {/* Main Content */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="text-center"
        >
          {/* Animated 404 Number */}
          <motion.div
            variants={fadeInUp}
            className="relative mb-6 sm:mb-8"
          >
            <motion.div
              animate={floatingAnimation}
              className="relative z-10"
            >
              <div className="text-6xl sm:text-7xl md:text-8xl lg:text-[150px] font-bold text-primary/10 select-none">
                404
              </div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <FileQuestion className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 text-primary" />
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Error Message */}
          <motion.h1
            variants={fadeInUp}
            className="text-2xl sm:text-3xl md:text-4xl font-bold text-text-primary mb-3 sm:mb-4"
          >
            Page Not Found
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-sm sm:text-base md:text-lg text-text-secondary mb-6 sm:mb-8 max-w-md mx-auto px-4"
          >
            Oops! The page you're looking for doesn't exist or has been moved.
          </motion.p>

          {/* Search Suggestions */}
          <motion.div
            variants={fadeInUp}
            className="mb-6 sm:mb-8 p-4 sm:p-5 bg-surface-secondary rounded-xl border border-border"
          >
            <p className="text-xs sm:text-sm text-text-secondary mb-3 flex items-center justify-center gap-2">
              <Search className="w-3 h-3 sm:w-4 sm:h-4" />
              You might be looking for:
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {["Home", "About Us", "Programs", "Admissions", "Contact"].map((link) => (
                <motion.button
                  key={link}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    const href = link === "Home" ? "/" : `/#${link.toLowerCase().replace(" ", "")}`;
                    navigate(href);
                  }}
                  className="px-2.5 py-1.5 text-xs sm:text-sm bg-surface border border-border rounded-lg text-text-primary hover:text-primary hover:border-primary transition-colors"
                >
                  {link}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            variants={fadeInUp}
            className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4 sm:px-0"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(-1)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl border border-border bg-surface text-text-primary font-semibold hover:bg-surface-secondary transition-all text-sm sm:text-base"
            >
              <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Go Back
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/")}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all shadow-md text-sm sm:text-base"
            >
              <Home className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Back to Home
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Decorative Elements */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="absolute inset-0 pointer-events-none overflow-hidden -z-10"
        >
          <div className="absolute top-20 left-10 w-48 h-48 sm:w-64 sm:h-64 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-60 h-60 sm:w-80 sm:h-80 bg-accent/5 rounded-full blur-3xl" />
        </motion.div>
      </div>
    </div>
  );
};

export default NotFoundPage;