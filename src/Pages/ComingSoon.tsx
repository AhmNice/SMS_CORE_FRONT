import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, Rocket, Mail } from 'lucide-react';

interface ComingSoonProps {
  title?: string;
  message?: string;
  estimatedDate?: string;
  showNotifyButton?: boolean;
  onNotify?: () => void;
}

const ComingSoon: React.FC<ComingSoonProps> = ({
  title = 'Coming Soon',
  message = "We're working hard to bring you something amazing. Stay tuned!",
  estimatedDate,
  showNotifyButton = false,
  onNotify,
}) => {
  const navigate = useNavigate();

  const handleNotify = () => {
    if (onNotify) {
      onNotify();
    } else {
      // Default behavior: open email or show alert
      alert('We\'ll notify you when this feature launches!');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-surface-secondary via-surface to-surface-secondary flex items-center justify-center p-4">
      <div className="text-center max-w-md w-full animate-fade-in">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="group inline-flex cursor-pointer items-center gap-2 mx-auto mb-10 text-text-secondary hover:text-text-primary transition-all duration-200 hover:scale-105"
          aria-label="Go back"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span className="text-sm font-medium">Go Back</span>
        </button>

        {/* Icon */}
        <div className="relative w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6 animate-pulse-slow">
          <Clock className="w-12 h-12 text-primary" />
          <div className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center animate-spin-slow">
            <Rocket className="w-4 h-4 text-primary" />
          </div>
        </div>

        {/* Content */}
        <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent mb-3">
          {title}
        </h1>

        <p className="text-text-secondary text-sm md:text-base leading-relaxed mb-6 max-w-sm mx-auto">
          {message}
        </p>

        {/* Estimated Date */}
        {estimatedDate && (
          <div className="inline-block px-4 py-2 rounded-full bg-primary/5 border border-primary/10 text-text-secondary text-sm mb-6">
            🚀 Expected: {estimatedDate}
          </div>
        )}

        {/* Notify Button */}
        {showNotifyButton && (
          <button
            onClick={handleNotify}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-hover transition-all duration-200 hover:scale-105 hover:shadow-lg hover:shadow-primary/25"
          >
            <Mail className="w-4 h-4" />
            <span>Notify Me</span>
          </button>
        )}

        {/* Decorative elements */}
        <div className="mt-8 flex justify-center gap-2">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-primary/20"
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ComingSoon;