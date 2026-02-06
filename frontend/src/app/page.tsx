'use client'
import { useState } from 'react';
import Link from 'next/link';
import LoginModal from './components/LoginModal'; 
import { ArrowRight, LogIn, FileText } from 'lucide-react'; // icons

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-8">
        <h1 className="mb-4 text-4xl font-bold text-gray-800">
          Job Application Portal
        </h1>
        <p className="mb-12 text-lg text-gray-600">
          Please select your role to continue.
        </p>

        <div className="grid w-full max-w-4xl grid-cols-1 gap-8 md:grid-cols-2">
          
          {/* Card 1: Apply for a Job */}
          <Link
            href="/apply"
            className="group block transform rounded-lg border border-gray-200 bg-white p-8 shadow-md transition-all duration-300 hover:scale-[1.03] hover:shadow-xl"
          >
            <div className="flex items-center text-blue-600">
              <FileText size={28} className="mr-3" />
              <h2 className="text-2xl font-semibold">Apply for a Job</h2>
            </div>
            <p className="mt-4 text-gray-600">
              Submit your application and resume. Our team will review it and
              get back to you shortly.
            </p>
            <div className="mt-6 flex items-center font-medium text-blue-600">
              Continue as Applicant
              <ArrowRight size={20} className="ml-2 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>

          {/* Card 2: Login as Admin */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="group block transform rounded-lg border border-gray-200 bg-white p-8 text-left shadow-md transition-all duration-300 hover:scale-[1.03] hover:shadow-xl"
          >
            <div className="flex items-center text-gray-700">
              <LogIn size={28} className="mr-3" />
              <h2 className="text-2xl font-semibold">Admin Panel</h2>
            </div>
            <p className="mt-4 text-gray-600">
              Log in to access the admin dashboard, review applications,
              and manage job postings.
            </p>
            <div className="mt-6 flex items-center font-medium text-gray-700">
              Login as Admin
              <ArrowRight size={20} className="ml-2 transition-transform group-hover:translate-x-1" />
            </div>
          </button>
        </div>
      </main>

      <LoginModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </>
  );
}

