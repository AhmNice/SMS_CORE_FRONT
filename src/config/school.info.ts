import {
  Backpack,
  BookOpen,
  GraduationCap,
  Users,
  Award,
  BarChart,
} from "lucide-react";

export const schoolData = {
  // Basic Information
  name: "Aleka Academy Ankpa",
  shortName: "AAA",
  motto: "Brightening your child's future",
  tagline: "Empowering Minds, Building Futures",
  founded: 2010,
  email: "info@alekaacademyankpa.com",
  phone: "+234 800 000 0000",
  alternativePhone: "+234 801 234 5678",
  address: {
    street: "Ofoke Close",
    city: "Ankpa",
    state: "Kogi State",
    country: "Nigeria",
    postalCode: "270102",
    fullAddress: "Ofoke Close, Ankpa, Kogi State, Nigeria",
  },

  // Social Media Links
  social: {
    facebook: "https://facebook.com/alekaacademyankpa",
    twitter: "https://twitter.com/alekaacademyankpa",
    instagram: "https://instagram.com/alekaacademyankpa",
    linkedin: "https://linkedin.com/school/alekaacademyankpa",
    youtube: "https://youtube.com/@alekaacademyankpa",
  },

  // School Colors
  colors: {
    primary: "#480404",
    secondary: "#9f3a3a",
    accent: "#e08b8b",
    light: "#fff8f8",
    dark: "#120707",
  },

  // Navigation Links
  navigation: [
    { name: "Home", href: "/", icon: "🏠" },
    { name: "About", href: "/#about", icon: "📖" },
    { name: "Programs", href: "/#programs", icon: "📚" },
    { name: "Admissions", href: "/#admissions", icon: "📝" },
    { name: "Contact", href: "/#contact", icon: "📞" },
  ],

  // Stats
  stats: [
    { id: 1, number: "1,200+", label: "Students Enrolled", icon: Users },
    { id: 2, number: "50+", label: "Qualified Teachers", icon: Award },
    { id: 3, number: "98%", label: "Exam Success Rate", icon: BarChart },
  ],

  // Programs
  programs: [
    {
      id: 1,
      title: "Primary School",
      slug: "primary",
      grades: "class 1-6",
      description:
        "Building strong foundations through creative and engaging learning experiences.",
      icon: Backpack,
      features: [
        "Interactive learning",
        "Basic numeracy",
        "Creative arts",
        "Physical education",
      ],
    },
    {
      id: 2,
      title: "Junior Secondary",
      slug: "junior-secondary",
      grades: "JSS 1-3",
      description:
        "Helping students discover skills, confidence, and academic direction.",
      icon: BookOpen,
      features: [
        "Core subjects",
        "Career exploration",
        "Leadership training",
        "Computer studies",
      ],
    },
    {
      id: 3,
      title: "Senior Secondary",
      slug: "senior-secondary",
      grades: "SSS 1-3",
      description:
        "Preparing students for WAEC, NECO, JAMB, and future careers.",
      icon: GraduationCap,
      features: [
        "Exam preparation",
        "Career guidance",
        "University support",
        "Internships",
      ],
    },
  ],

  // Hero Section
  hero: {
    tagline: "Excellence • Discipline • Innovation",
    title: "Empowering Students For A Better Future",
    description:
      "Aleka Academy Ankpa provides quality education, modern learning experiences, and a supportive environment that helps students grow academically and morally.",
    primaryButton: "Enroll Today",
    secondaryButton: "Learn More",
  },

  // About Section
  about: {
    title: "A School Focused On Academic & Personal Growth",
    description:
      "We believe every child deserves a strong foundation for success. Our curriculum combines academic excellence, leadership training, and modern technology to prepare students for the future.",
    features: [
      {
        title: "Modern Classrooms",
        description:
          "Smart learning spaces designed for interactive education.",
      },
      {
        title: "Experienced Teachers",
        description: "Dedicated educators guiding students toward excellence.",
      },
    ],
  },

  // CTA Section
  cta: {
    title: "Admissions Are Currently Open",
    description:
      "Join a school committed to excellence, discipline, and innovation.",
    buttonText: "Start Application",
  },

  // Contact Info
  contact: {
    email: "info@alekaacademyankpa.com",
    phone: "+234 800 000 0000",
    alternativePhone: "+234 801 234 5678",
    address: "Ofoke Close, Ankpa, Kogi State, Nigeria",
  },

  // Footer
  footer: {
    about: "Providing quality education and shaping future leaders since 2010.",
    quickLinks: ["About", "Programs", "Admissions", "Contact"],
    openingHours: "Monday - Friday: 8:00 AM - 4:00 PM",
  },
};

export default schoolData;
