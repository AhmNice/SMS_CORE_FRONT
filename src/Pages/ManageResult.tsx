import React from "react";
import { useNavigate } from "react-router-dom";
import MainLayout from "../Layout/MainLayout";
import { FileCheck, FileBarChart, ArrowRight } from "lucide-react";
import { motion } from "motion/react";

const ManageResult = () => {
  const navigate = useNavigate();

  const cards = [
    {
      title: "Manage Submitted Results",
      description: "Review, approve, or reject teacher result submissions",
      url: "/admin/results/manage",
      icon: FileCheck,
      color: "primary",
    },
    {
      title: "Generate Term Result",
      description: "Generate comprehensive results for all students in a term",
      url: "/admin/results/generate",
      icon: FileBarChart,
      color: "primary",
    },
  ];

  return (
    <MainLayout>
      <div className="p-4 md:p-6 space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
            Result Management
          </h1>
          <p className="text-text-secondary mt-1">
            Manage teacher submissions and generate term results
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cards.map((card, index) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              onClick={() => navigate(card.url)}
              className="bg-surface rounded-xl border border-border p-6 cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all duration-300 group"
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className={`w-12 h-12 rounded-xl bg-${card.color}/10 flex items-center justify-center`}
                >
                  <card.icon className={`w-6 h-6 text-${card.color}`} />
                </div>
                <ArrowRight className="w-5 h-5 text-text-secondary opacity-0 group-hover:opacity-100 transition-all" />
              </div>

              <h2 className="text-xl font-bold text-text-primary mb-2">
                {card.title}
              </h2>
              <p className="text-text-secondary text-sm mb-4">
                {card.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </MainLayout>
  );
};

export default ManageResult;
