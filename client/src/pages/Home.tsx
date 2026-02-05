import { useState, useRef, useEffect } from "react";
import { Header } from "@/components/Header";
import { ChatInput } from "@/components/ChatInput";
import { MedicineCard } from "@/components/MedicineCard";
import { useAnalyzeMedicine } from "@/hooks/use-analyze";
import type { AnalysisResponse } from "@shared/schema";
import { Bot, User, AlertCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

type Message = {
  id: string;
  role: "user" | "ai";
  content?: string;
  imageUrl?: string;
  data?: AnalysisResponse;
  isError?: boolean;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "ai",
      content: "Hello! I'm your AI medicine assistant. Upload a photo of a medicine or type its name, and I'll explain what it is in simple terms."
    }
  ]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  
  const analyzeMutation = useAnalyzeMedicine();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (text: string, image?: File) => {
    // Create optimistic user message
    const newMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      imageUrl: image ? URL.createObjectURL(image) : undefined
    };

    setMessages(prev => [...prev, newMessage]);

    // Call API
    analyzeMutation.mutate(
      { text, image },
      {
        onSuccess: (data) => {
          setMessages(prev => [
            ...prev,
            {
              id: (Date.now() + 1).toString(),
              role: "ai",
              data: data
            }
          ]);
        },
        onError: (error) => {
          setMessages(prev => [
            ...prev,
            {
              id: (Date.now() + 1).toString(),
              role: "ai",
              content: "I'm sorry, I couldn't analyze that properly. Please try again with a clearer image or check the medicine name.",
              isError: true
            }
          ]);
          toast({
            title: "Analysis Failed",
            description: error.message,
            variant: "destructive"
          });
        }
      }
    );
  };

  return (
    <div className="min-h-screen flex flex-col pt-16">
      <Header />

      {/* Chat Container */}
      <main className="flex-1 w-full max-w-4xl mx-auto p-4 overflow-y-auto custom-scrollbar">
        <div className="space-y-6 pb-24">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div className={`
                flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
                ${msg.role === 'ai' 
                  ? 'bg-gradient-to-br from-primary to-blue-600 shadow-lg shadow-primary/20' 
                  : 'bg-white/10'}
              `}>
                {msg.role === 'ai' ? (
                  <Bot className="w-5 h-5 text-white" />
                ) : (
                  <User className="w-5 h-5 text-gray-300" />
                )}
              </div>

              {/* Message Content */}
              <div className={`
                flex flex-col gap-2 max-w-[85%] md:max-w-[75%]
                ${msg.role === 'user' ? 'items-end' : 'items-start'}
              `}>
                
                {/* User Image if exists */}
                {msg.imageUrl && (
                  <div className="rounded-2xl overflow-hidden border border-white/10 shadow-lg max-w-[200px]">
                    <img src={msg.imageUrl} alt="User upload" className="w-full h-auto" />
                  </div>
                )}

                {/* Text Content */}
                {msg.content && (
                  <div className={`
                    px-5 py-3.5 rounded-2xl text-sm md:text-base leading-relaxed
                    ${msg.role === 'user' 
                      ? 'bg-primary/20 text-white rounded-tr-none border border-primary/20' 
                      : msg.isError
                        ? 'bg-red-500/10 text-red-200 border border-red-500/20'
                        : 'bg-white/10 text-gray-200 rounded-tl-none border border-white/5 backdrop-blur-sm'}
                  `}>
                    {msg.isError && <AlertCircle className="w-4 h-4 inline mr-2 mb-0.5" />}
                    {msg.content}
                  </div>
                )}

                {/* Structured Data Content (AI Response) */}
                {msg.data && (
                  <div className="w-full">
                    <MedicineCard data={msg.data} />
                  </div>
                )}
              </div>
            </motion.div>
          ))}

          {/* Loading Indicator */}
          {analyzeMutation.isPending && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-4"
            >
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="bg-white/5 px-5 py-4 rounded-2xl rounded-tl-none border border-white/5 flex items-center gap-3">
                <Loader2 className="w-4 h-4 text-primary animate-spin" />
                <span className="text-sm text-gray-400">Analyzing medicine details...</span>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-black via-black/90 to-transparent pb-2 pt-10">
        <ChatInput 
          onSend={handleSend} 
          isLoading={analyzeMutation.isPending} 
        />
        <div className="text-center pb-2">
          <p className="text-[10px] text-gray-600">
            MediScript AI can make mistakes. Consider checking important information.
          </p>
        </div>
      </div>
    </div>
  );
}
