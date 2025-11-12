import React from 'react';
import { motion } from 'framer-motion';
import { Activity, BarChart2, Zap } from 'lucide-react';
import type { Category } from '../types';
import type { CategoryCardProps } from '../types';

const categories = [
  {
    id: 'share-market',
    title: 'Share Market',
    description: 'Get real-time stock updates, market analysis, and investment advice.',
    icon: <BarChart2 size={32} />,
  },
  {
    id: 'fitness',
    title: 'Fitness & Health Care',
    description: 'Get personalized workout plans, nutrition advice, and health tips.',
    icon: <Activity size={32} />,
  },
  {
    id: 'astrology',
    title: 'Astrology',
    description: 'Get daily horoscopes, birth chart analysis, and astrological insights.',
    icon: <Zap size={32} />,
  },
];

const CategoryCard: React.FC<CategoryCardProps> = ({ title, description, icon, onClick }) => (
  <motion.div
    whileHover={{ scale: 1.03 }}
    whileTap={{ scale: 0.98 }}
    className="category-card"
    onClick={onClick}
  >
    <div className="category-icon">{icon}</div>
    <h3>{title}</h3>
    <p>{description}</p>
  </motion.div>
);

interface CategorySelectionProps {
  onSelectCategory: (category: Category) => void;
}

const CategorySelection: React.FC<CategorySelectionProps> = ({ onSelectCategory }) => {
  return (
    <div className="category-selection">
      <h1>Select a Category</h1>
      <div className="categories-grid">
        {categories.map((category) => (
          <CategoryCard
            key={category.id}
            title={category.title}
            description={category.description}
            icon={category.icon}
            onClick={() => onSelectCategory(category.id as Category)}
          />
        ))}
      </div>
    </div>
  );
};

export default CategorySelection;
