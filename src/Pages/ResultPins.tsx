import React from 'react';
import MainLayout from '../Layout/MainLayout';
import { useNavigate } from 'react-router-dom';
import { Eye, CreditCard, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

const ResultPins = () => {
  const navigate = useNavigate();

  const cards = [
    {
      id: 'generate',
      title: 'Generate PINs',
      description: 'Create new result access PINs for students to view their term results',
      url: '/admin/result-pins-generate',
      icon: CreditCard,
      color: 'primary',
      bgColor: 'bg-primary/10',
      borderColor: 'border-primary/20',
      hoverBg: 'hover:bg-primary/5',
      buttonText: 'Generate Now'
    },
    {
      id: 'view',
      title: 'View PINs',
      description: 'View and manage existing result access PINs, track usage and status',
      url: '/admin/result-pins-view',
      icon: Eye,
      color: 'secondary',
      bgColor: 'bg-secondary/10',
      borderColor: 'border-secondary/20',
      hoverBg: 'hover:bg-secondary/5',
      buttonText: 'View PINs'
    }
  ];

  return (
    <MainLayout>
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-text-primary">
            Result PIN Management
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Generate and manage result access PINs for students
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cards.map((card, index) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className={`bg-surface rounded-xl border ${card.borderColor} overflow-hidden cursor-pointer transition-all duration-300 ${card.hoverBg} hover:shadow-lg hover:scale-[1.02]`}
              onClick={() => navigate(card.url)}
            >
              {/* Card Header */}
              <div className={`p-5 ${card.bgColor} border-b ${card.borderColor}`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                      <card.icon className={`w-5 h-5 text-${card.color}`} />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-text-primary">
                        {card.title}
                      </h2>
                      <p className="text-text-secondary text-xs mt-0.5">
                        {card.description}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className={`w-4 h-4 text-${card.color} opacity-60`} />
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-5 py-3 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-secondary">
                    Click to {card.buttonText.toLowerCase()}
                  </span>
                  <ArrowRight className={`w-3.5 h-3.5 text-${card.color}`} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Info Section */}
        <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
          <h3 className="text-sm font-semibold text-primary mb-2">
            About Result PINs
          </h3>
          <div className="text-xs text-text-secondary space-y-1">
            <p>• Result PINs are unique codes that allow students to securely access their term results online</p>
            <p>• Each PIN can only be used once and expires after the academic session</p>
            <p>• PINs are generated in batches for specific terms and sessions</p>
            <p>• Track PIN usage and status in the View PINs section</p>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default ResultPins;