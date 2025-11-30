// src/pages/NotFound.jsx
import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="min-h-screen flex flex-col items-center justify-center">
    <h1 className="text-3xl font-bold mb-2">404</h1>
    <p className="mb-4">Page not found.</p>
    <Link
      to="/"
      className="px-4 py-2 rounded bg-blue-600 text-white text-sm hover:bg-blue-700"
    >
      Go home
    </Link>
  </div>
);

export default NotFound;
