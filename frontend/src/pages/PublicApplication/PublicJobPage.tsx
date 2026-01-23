import React from "react";
import { JobSeekerForm } from "../RegisterCandidate/JobSeekerForm";

export const PublicJobPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* company logo  */}
          <div className="flex items-center gap-3">
            <img
              src="https://aximdigitech.com/wp-content/uploads/2025/10/Digitech-1-e1760853971818.png"
              alt="Axim Digitech Logo"
              className="h-10 w-auto"
            />
            <img
              src="https://aximdigitech.com/wp-content/uploads/2025/10/Digitech-1-1.png"
              alt="Axim Digitech"
              className="h-12 w-auto"
            />
          </div>
        </div>
      </header>

      <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <JobSeekerForm />
        </div>
      </main>

      {/* ---  footer --- */}
      {/* <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-500 text-center md:text-left">
              &copy; {new Date().getFullYear()} Axim Digitech. All rights
              reserved.
            </p>
            <div className="flex space-x-6">
              <a href="#" className="text-sm text-gray-400 hover:text-gray-500">
                Privacy Policy
              </a>
              <a href="#" className="text-sm text-gray-400 hover:text-gray-500">
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </footer> */}
    </div>
  );
};
