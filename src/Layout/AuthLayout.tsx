import React from "react";
import { motion } from "motion/react";
import { schoolData } from "../config/school.info";
import ThemeToggle from "../util/Theme";

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="w-full h-screen flex justify-between overflow-hidden">
      {/* Left Side - School Branding */}
      <div className=" hidden w-1/2 h-full bg-primary md:flex flex-col items-center justify-center relative">

        {/* School Logo/Icon with bounce effect */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{
            delay: 0.2,
            duration: 0.6,
            type: "spring",
            stiffness: 260,
            damping: 20,
          }}
          className="mb-8"
        >
          <div className="w-24 h-24 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm shadow-lg">
            <span className="text-4xl font-bold text-white">
              {schoolData.shortName}
            </span>
          </div>
        </motion.div>

        {/* Welcome Message with stagger animation */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold text-white text-center px-4">
            Welcome to{" "}
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6, duration: 0.4 }}
              className="text-accent inline-block"
            >
              {schoolData.shortName === "AAA" ? "Aleka Academy" : schoolData.name}
            </motion.span>
          </h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="text-lg text-white/90 mt-4 text-center max-w-md px-8"
        >
          {schoolData.tagline}
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.5 }}
          className="mt-8 flex flex-col items-center gap-2"
        >
          <div className="flex flex-wrap items-center justify-center gap-2 text-white/80 text-sm">
            <motion.span
              initial={{ x: -10, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 1.0 }}
            >
              ✓ Interactive Learning
            </motion.span>
            <span className="w-1 h-1 bg-white/50 rounded-full hidden sm:inline-block"></span>
            <motion.span
              initial={{ x: -10, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 1.1 }}
            >
              ✓ Expert Teachers
            </motion.span>
            <span className="w-1 h-1 bg-white/50 rounded-full hidden sm:inline-block"></span>
            <motion.span
              initial={{ x: -10, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 1.2 }}
            >
              ✓ Progress Tracking
            </motion.span>
          </div>
        </motion.div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4, duration: 0.5 }}
          className="mt-8 flex gap-6"
        >
          {schoolData.stats.slice(0, 3).map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <div key={stat.id} className="text-center">
                <div className="flex items-center justify-center gap-1">
                  <IconComponent className="w-4 h-4 text-white/80" />
                  <p className="text-white font-bold">{stat.number}</p>
                </div>
                <p className="text-xs text-white/70 mt-1">{stat.label}</p>
              </div>
            );
          })}
        </motion.div>

        {/* Motto with subtle pulse animation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 0.5 }}
          className="absolute bottom-8 left-0 right-0 text-center"
        >
          <motion.p
            animate={{
              opacity: [0.6, 1, 0.6],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              repeatDelay: 1,
            }}
            className="text-white/60 text-sm italic px-4"
          >
            "{schoolData.motto}"
          </motion.p>
        </motion.div>
      </div>

      {/* Right Side - Form */}
      <div className="md:w-1/2 w-full h-full flex flex-col items-center justify-center bg-background relative">
        {/* Theme Toggle Positioned Top Right */}
        <div className="absolute top-6 right-6">
          <ThemeToggle />
        </div>
        {children}
      </div>
    </div>
  );
};

export default AuthLayout;