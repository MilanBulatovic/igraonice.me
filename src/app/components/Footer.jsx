"use client";

import React from "react";
import { useNavigate } from "react-router";

export default function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Support</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <a href="#" className="hover:text-gray-900">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  Safety information
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  Cancellation options
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Community</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <a href="#" className="hover:text-gray-900">
                  Playbnb.org
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  Hosting resources
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  Community forum
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Hosting</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <button
                  onClick={() => navigate("/host")}
                  className="hover:text-gray-900"
                >
                  Host your space
                </button>
              </li>
              <li>
                <a 
                  href="mailto:info@playbnb.com?subject=Zahtjev za prikaz playroom-a na sajtu" 
                  className="hover:text-gray-900 font-medium text-[#FF5A5F]"
                >
                  Kontaktirajte nas za prikaz na sajtu
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  Resource center
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  Community forum
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Playbnb</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <a href="#" className="hover:text-gray-900">
                  Newsroom
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  New features
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  Careers
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-200 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-sm text-gray-600">
              © 2024 Playbnb, Inc. · Privacy · Terms · Sitemap
            </div>
            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              <button className="text-sm text-gray-600 hover:text-gray-900">
                English (US)
              </button>
              <button className="text-sm text-gray-600 hover:text-gray-900">
                $ USD
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

