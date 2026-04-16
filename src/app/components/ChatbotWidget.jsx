"use client";

import React, { useState } from "react";
import { MessageCircle, X } from "lucide-react";

/** Isključeno dok god nije eksplicitno uključeno env-om (ne briši komponentu). */
const CHATBOT_ENABLED =
  import.meta.env.VITE_PUBLIC_CHATBOT_ENABLED === "true" ||
  import.meta.env.NEXT_PUBLIC_CHATBOT_ENABLED === "true";

export default function ChatbotWidget() {
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

  if (!CHATBOT_ENABLED) return null;

  const chatbotId = import.meta.env.NEXT_PUBLIC_CHATBOT_ID || import.meta.env.VITE_PUBLIC_CHATBOT_ID || 'GJDpWED_S5rTtAV6TKvuy';

  return (
    <>
      {/* Chatbase Chatbot - Floating Widget */}
      {isChatbotOpen && (
        <div 
          className={`fixed bottom-6 right-6 z-50 w-[400px] h-[600px] max-w-[calc(100vw-3rem)] max-h-[calc(100vh-3rem)] shadow-2xl rounded-lg overflow-hidden border border-gray-200 transition-all duration-300 ease-out ${
            isChatbotOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-4'
          }`}
        >
          <div className="relative w-full h-full bg-white">
            {/* Close Button */}
            <button
              onClick={() => setIsChatbotOpen(false)}
              className="absolute top-2 right-2 z-10 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-gray-100 transition-colors"
              aria-label="Close chatbot"
            >
              <X size={18} className="text-gray-600" />
            </button>
            <iframe
              src={`https://www.chatbase.co/chatbot-iframe/${chatbotId}`}
              width="100%"
              height="100%"
              frameBorder="0"
              title="Chatbase Chatbot"
              className="w-full h-full"
            />
          </div>
        </div>
      )}
      
      {/* Chatbot Toggle Button */}
      <button
        onClick={() => setIsChatbotOpen(!isChatbotOpen)}
        className={`fixed bottom-6 right-6 z-50 w-16 h-16 bg-[#FF5A5F] rounded-full shadow-lg flex items-center justify-center hover:bg-[#E74C3C] transition-all duration-300 ${
          isChatbotOpen ? 'opacity-0 scale-0 pointer-events-none' : 'opacity-100 scale-100'
        }`}
        aria-label="Open chatbot"
      >
        <MessageCircle size={28} className="text-white" />
      </button>
    </>
  );
}

