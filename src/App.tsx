import { Routes, Route, useNavigate } from 'react-router-dom';
import CategorySelection from './components/CategorySelection';
import ChatScreen from './components/ChatScreen';
import type { Category } from './types';
import './App.css';

const App = () => {
  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/chat/:category" element={<ChatPage />} />
      </Routes>
    </div>
  );
};

const HomePage = () => {
  const navigate = useNavigate();

  const handleSelectCategory = (category: Category) => {
    navigate(`/chat/${category}`);
  };

  return (
    <div className="home-page">
      <h1>AI Assistant</h1>
      <p className="subtitle">Select a category to start chatting</p>
      <CategorySelection onSelectCategory={handleSelectCategory} />
    </div>
  );
};

const ChatPage = () => {
  const navigate = useNavigate();
  const category = window.location.pathname.split('/').pop() as Category;

  const handleBack = () => {
    navigate('/');
  };

  // Validate category
  const validCategories: Category[] = ['share-market', 'fitness', 'astrology'];
  if (!validCategories.includes(category)) {
    return (
      <div className="error-page">
        <h2>Invalid Category</h2>
        <p>The selected category does not exist.</p>
        <button onClick={handleBack} className="back-button">
          Go Back
        </button>
      </div>
    );
  }

  return <ChatScreen category={category} onBack={handleBack} />;
};

export default App;
