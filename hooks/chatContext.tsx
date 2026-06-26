import React, { createContext, useContext, useState } from "react";

type Message = { sender: "user" | "bot"; text: string };

type ChatContextType = {
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>; 
  clearChat: () => void;
};

const ChatContext = createContext<ChatContextType>({
  messages: [],
  setMessages: () => {}, 
  clearChat: () => {},
});

export const ChatProvider = ({ children }: { children: React.ReactNode }) => {
  const [messages, setMessages] = useState<Message[]>([]);

  const clearChat = () => setMessages([]);

  return (
    <ChatContext.Provider value={{ messages, setMessages, clearChat,}}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);

