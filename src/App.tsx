/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Send,
  MoreVertical,
  Paperclip,
  Smile,
  Mic,
  Camera,
  Search,
  ArrowLeft,
  Check,
  CheckCheck,
  Phone,
  Video,
  User,
  Bot
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  status: 'sent' | 'delivered' | 'read';
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Halo! Saya adalah Wira Assistant bertenaga Gemini. Bagaimana saya bisa membantu Anda hari ini? 😊",
      sender: 'bot',
      timestamp: new Date(),
      status: 'read'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date(),
      status: 'sent'
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            role: "user",
            parts: [{ text: input }]
          }
        ],
        config: {
          systemInstruction: "Anda adalah chatbot asisten cerdas bernama Wira. Anda merespons dalam bahasa Indonesia yang santai tapi profesional. Gunakan bahasa yang elegan. Gunakan emoji sesekali."
        }
      });

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response.text || "Maaf, saya sedang tidak bisa berpikir jernih. Bisa ulangi?",
        sender: 'bot',
        timestamp: new Date(),
        status: 'read'
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error("Gemini Error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "Waduh, sepertinya ada gangguan koneksi. Coba lagi ya!",
        sender: 'bot',
        timestamp: new Date(),
        status: 'read'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <TooltipProvider>
      <div className="flex h-screen bg-soph-bg-deep text-[#e0e0e0] font-sans overflow-hidden">
        {/* Navigation Rail */}
        <nav className="w-16 flex flex-col items-center py-6 bg-[#050505] border-r border-white/5 space-y-8 shrink-0">
          <div className="w-10 h-10 rounded-full bg-soph-accent flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-emerald-900/20 font-serif italic">W</div>
          <div className="space-y-6 opacity-40">
            <div className="w-6 h-6 border-2 border-current rounded-sm"></div>
            <div className="w-6 h-6 border-2 border-current rounded-full"></div>
            <div className="w-6 h-6 border-2 border-current rotate-45"></div>
            <div className="w-6 h-6 border-2 border-current rounded-lg"></div>
          </div>
          <div className="mt-auto mb-4 opacity-40">
            <div className="w-6 h-6 border-2 border-current rounded-full transition-colors cursor-pointer hover:text-soph-accent hover:opacity-100"></div>
          </div>
        </nav>

        {/* Sidebar Aside */}
        <aside className="hidden lg:flex w-72 bg-soph-bg-light border-r border-white/5 flex-col shrink-0">
          <div className="p-6">
            <h2 className="text-xs uppercase tracking-[0.2em] text-soph-accent font-semibold mb-6">Pilih Chatbot</h2>
            <div className="space-y-1">
              <div className="flex items-center p-3 bg-white/5 rounded-lg border border-white/10 cursor-pointer">
                <div className="flex-1">
                  <p className="text-sm font-medium">Wira Assistant</p>
                  <p className="text-[10px] text-soph-accent font-mono italic uppercase">Aktif • Online</p>
                </div>
                <div className="w-2 h-2 rounded-full bg-soph-accent animate-pulse"></div>
              </div>
              <div className="flex items-center p-3 opacity-40 hover:opacity-100 transition-opacity cursor-pointer group">
                <div className="flex-1">
                  <p className="text-sm font-medium group-hover:text-white transition-colors">Customer Care</p>
                  <p className="text-[10px] text-gray-500 font-mono italic uppercase">Offline</p>
                </div>
              </div>
              <div className="flex items-center p-3 opacity-40 hover:opacity-100 transition-opacity cursor-pointer group">
                <div className="flex-1">
                  <p className="text-sm font-medium group-hover:text-white transition-colors">Sales Automation</p>
                  <p className="text-[10px] text-gray-500 font-mono italic uppercase">Draft</p>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-auto p-6 bg-[#0a0a0a]">
            <div className="p-4 border border-emerald-900/30 bg-emerald-900/10 rounded-xl">
              <p className="text-xs font-serif italic text-emerald-100">"Ciptakan alur percakapan yang manusiawi."</p>
            </div>
          </div>
        </aside>

        {/* Main Chat Content */}
        <main className="flex-1 flex flex-col bg-soph-bg-mid min-w-0">
          <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 shrink-0">
            <div>
              <h1 className="text-2xl font-serif italic text-white">Wira <span className="text-sm font-sans not-italic text-neutral-500 ml-2 uppercase tracking-widest">Preview Chat</span></h1>
            </div>
            <div className="flex space-x-4 items-center">
              <div className="hidden md:flex flex-col items-end mr-4">
                <span className="text-xs font-medium text-white">Gemini 3 Flash</span>
                <span className="text-[10px] text-soph-accent uppercase tracking-tighter italic">Low Latency</span>
              </div>
              <Button variant="outline" className="hidden sm:flex h-8 px-4 text-xs border border-white/10 rounded-full hover:bg-white/5 text-white bg-transparent">
                Logs
              </Button>
              <Button className="h-8 px-4 text-xs bg-soph-accent text-white rounded-full font-medium shadow-lg shadow-emerald-900/20 hover:bg-emerald-700">
                Simpan
              </Button>
            </div>
          </header>

          <ScrollArea className="flex-1 p-8">
            <div className="max-w-3xl mx-auto flex flex-col space-y-8">
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-start' : 'items-end text-right'}`}
                  >
                    <div
                      className={`p-4 rounded-2xl shadow-sm border max-w-[85%] ${
                        msg.sender === 'user'
                          ? 'bg-soph-user-bubble rounded-tl-none border-white/5'
                          : 'bg-soph-accent-dim rounded-tr-none border-soph-accent/20'
                      }`}
                    >
                      <p className={`text-sm leading-relaxed ${msg.sender === 'bot' ? 'text-emerald-50' : 'text-[#e0e0e0]'}`}>
                        {msg.text}
                      </p>
                    </div>
                    <span className={`text-[10px] mt-2 uppercase tracking-tighter ${
                      msg.sender === 'user' ? 'opacity-30' : 'text-soph-accent/50 italic font-bold'
                    }`}>
                      {msg.sender === 'user' ? 'Pengguna' : 'Wira Bot'} • {formatTime(msg.timestamp)}
                    </span>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {isLoading && (
                <div className="flex flex-col items-end text-right">
                  <div className="bg-soph-accent-dim p-4 rounded-2xl rounded-tr-none border border-soph-accent/20 shadow-sm">
                    <div className="flex gap-1.5 px-2">
                      <span className="w-2 h-2 bg-soph-accent rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-2 h-2 bg-soph-accent rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-2 h-2 bg-soph-accent rounded-full animate-bounce" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Input Area */}
          <div className="p-6 border-t border-white/5 bg-soph-bg-light">
            <div className="max-w-3xl mx-auto flex items-center space-x-4 bg-soph-input p-2 rounded-2xl border border-white/5 shadow-inner">
              <Button size="icon" variant="ghost" className="rounded-full w-10 h-10 hover:bg-white/5 text-white/40">
                <Smile className="w-5 h-5" />
              </Button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                placeholder="Ketik pesan untuk uji coba bot..."
                className="flex-1 bg-transparent border-none focus:ring-0 text-sm placeholder:text-neutral-600 text-white outline-none"
              />
              <Button 
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="bg-soph-accent hover:bg-emerald-700 px-6 h-10 rounded-xl text-xs font-bold text-white transition-all shadow-lg shadow-emerald-900/20 active:scale-95"
              >
                KIRIM
              </Button>
            </div>
          </div>
        </main>

        {/* Configuration Section (Right Sidebar) */}
        <section className="hidden xl:flex w-80 border-l border-white/5 bg-soph-bg-light flex-col shrink-0">
          <div className="p-6 border-b border-white/5">
            <h3 className="text-xs uppercase tracking-widest text-neutral-500 mb-4">Konfigurasi Bot</h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] uppercase text-neutral-600 block mb-1 tracking-tighter">Status Mesin AI</label>
                <div className="bg-black p-2 rounded border border-white/5 text-[10px] font-mono text-soph-accent truncate">gemini-3-flash-v1.0</div>
              </div>
              <div>
                <label className="text-[10px] uppercase text-neutral-600 block mb-1 tracking-tighter">Kreativitas (Temperature)</label>
                <div className="w-full h-1.5 bg-black rounded-full overflow-hidden mt-2">
                  <div className="w-[70%] h-full bg-soph-accent shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                </div>
              </div>
            </div>
          </div>
          <div className="p-6 flex-1">
            <h3 className="text-xs uppercase tracking-widest text-neutral-500 mb-4">Statistik Bot</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
                <p className="text-lg font-serif italic text-white">{messages.length}</p>
                <p className="text-[10px] uppercase text-neutral-600">Pesan</p>
              </div>
              <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
                <p className="text-lg font-serif italic text-soph-accent">98%</p>
                <p className="text-[10px] uppercase text-neutral-600">Akurasi</p>
              </div>
            </div>
            
            <div className="mt-8 p-4 bg-soph-accent/5 border border-soph-accent/10 rounded-xl">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] uppercase text-neutral-600">Integrasi WA</span>
                <Badge className="bg-soph-accent/20 text-soph-accent text-[8px] py-0 px-1 border-none">CONNECTED</Badge>
              </div>
              <p className="text-[10px] text-neutral-500">Bot Anda sudah terhubung dengan nomor bisnis WhatsApp.</p>
            </div>
          </div>
          <div className="p-6 border-t border-white/5">
            <Button className="w-full py-6 bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-neutral-200 transition-colors rounded-lg">
              Integrasi Webhook
            </Button>
          </div>
        </section>
      </div>
    </TooltipProvider>
  );
}
