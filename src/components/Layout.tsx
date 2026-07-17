import { Outlet } from 'react-router';
import Navbar from './Navbar';
import Footer from './Footer';
import Chatbot from './Chatbot';
import { Toaster } from 'react-hot-toast';

export default function Layout() {
  return (
    <div className="flex flex-col min-h-screen bg-white font-sans text-gray-900">
      <Toaster position="top-center" />
      <Navbar />
      <main className="flex-grow w-full">
        <Outlet />
      </main>
      <Footer />
      <Chatbot />
    </div>
  );
}
