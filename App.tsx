import React from 'react';
import { Calculator } from './components/Calculator';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-brand-beige text-gray-900 font-sans flex flex-col">
      <main className="flex-grow">
        <Calculator />
      </main>
    </div>
  );
};

export default App;