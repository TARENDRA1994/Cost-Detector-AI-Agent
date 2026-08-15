import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Cloud, LogOut } from 'lucide-react';

export default function Navbar() {
  const { isAuthenticated, logout } = useAuth();

  return (
    <nav className="bg-gray-900 border-b border-gray-800">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-2 text-indigo-400 font-bold text-xl">
          <Cloud className="w-6 h-6" />
          <span>AI Cost Detective</span>
        </Link>
        
        <div>
          {isAuthenticated ? (
            <button 
              onClick={logout}
              className="flex items-center space-x-2 text-gray-300 hover:text-white px-3 py-2 rounded-md transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          ) : (
            <div className="flex space-x-4">
              <Link to="/login" className="text-gray-300 hover:text-white transition-colors px-3 py-2">Login</Link>
              <Link to="/signup" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md transition-colors">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
