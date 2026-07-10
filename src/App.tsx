import React, { useState, useEffect, useRef, DragEvent, MouseEvent, ChangeEvent } from "react";
import { 
  Camera, 
  Upload, 
  Sparkles, 
  CheckCircle, 
  Circle, 
  Trash2, 
  RefreshCw, 
  MessageSquare, 
  Send, 
  Info, 
  Layout, 
  Archive, 
  Compass,
  AlertTriangle,
  ArrowRight,
  User,
  Bot,
  HelpCircle,
  Plus
} from "lucide-react";
import { RoomAnalysis, ChatMessage } from "./types.ts";
import { sampleRooms } from "./sampleRooms.ts";

export default function App() {
  const [analyses, setAnalyses] = useState<RoomAnalysis[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<string>("");
  const [roomNameInput, setRoomNameInput] = useState<string>("");
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string>("");

  // Chat state
  const [chatHistory, setChatHistory] = useState<Record<string, ChatMessage[]>>({});
  const [currentMessageText, setCurrentMessageText] = useState<string>("");
  const [isSendingMessage, setIsSendingMessage] = useState<boolean>(false);
  const [chatOpen, setChatOpen] = useState<boolean>(true);

  // Completed steps state (persist locally)
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});

  // Active sub-section tab in right panel
  const [activeTab, setActiveTab] = useState<"checklist" | "storage" | "layout">("checklist");
  // Highlighted hotspot
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Initialize application data
  useEffect(() => {
    const saved = localStorage.getItem("declutter_room_analyses");
    const savedCompleted = localStorage.getItem("declutter_completed_steps");
    const savedChat = localStorage.getItem("declutter_chat_history");

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setAnalyses(parsed);
        if (parsed.length > 0) {
          setSelectedRoomId(parsed[0].id);
        }
      } catch (e) {
        // Fallback to samples
        setAnalyses(sampleRooms);
        setSelectedRoomId(sampleRooms[0].id);
      }
    } else {
      // Use preloaded sample rooms by default
      setAnalyses(sampleRooms);
      setSelectedRoomId(sampleRooms[0].id);
    }

    if (savedCompleted) {
      try {
        setCompletedSteps(JSON.parse(savedCompleted));
      } catch (e) {}
    }

    if (savedChat) {
      try {
        setChatHistory(JSON.parse(savedChat));
      } catch (e) {}
    }
  }, []);

  // Save changes to localStorage
  const saveAnalyses = (updated: RoomAnalysis[]) => {
    setAnalyses(updated);
    localStorage.setItem("declutter_room_analyses", JSON.stringify(updated));
  };

  const toggleStepCompletion = (stepId: string) => {
    const updated = { ...completedSteps, [stepId]: !completedSteps[stepId] };
    setCompletedSteps(updated);
    localStorage.setItem("declutter_completed_steps", JSON.stringify(updated));
  };

  const getActiveRoom = (): RoomAnalysis | undefined => {
    return analyses.find((r) => r.id === selectedRoomId);
  };

  const activeRoom = getActiveRoom();

  // Scroll chat to bottom when message arrives
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, selectedRoomId, isSendingMessage, chatOpen]);

  // Handle Drag & Drop
  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processImageFile(e.target.files[0]);
    }
  };

  // Convert uploaded image to base64 and call server API
  const processImageFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setApiError("Please select a valid image file (PNG, JPG, or WEBP).");
      return;
    }

    // Limit client-side processing to ~10MB
    if (file.size > 12 * 1024 * 1024) {
      setApiError("The image is too large. Please select an image under 12MB.");
      return;
    }

    setApiError("");
    const reader = new FileReader();
    reader.onloadstart = () => {
      setUploadProgress("Reading image file...");
    };
    reader.onload = async (e) => {
      const base64String = e.target?.result as string;
      if (base64String) {
        await analyzeRoomImage(base64String, file.name);
      }
    };
    reader.onerror = () => {
      setApiError("Failed to read the image file. Please try again.");
    };
    reader.readAsDataURL(file);
  };

  const analyzeRoomImage = async (base64Data: string, fileName: string) => {
    setIsAnalyzing(true);
    setUploadProgress("Transmitting room scan details to organization AI...");
    setApiError("");

    try {
      const roomLabel = roomNameInput.trim() || `My ${fileName.split(".")[0] || "Room"}`;
      
      const response = await fetch("/api/analyze-room", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: base64Data,
          roomName: roomLabel,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to analyze the room. Please check your network and API configuration.");
      }

      const result = await response.json();
      
      // Build final RoomAnalysis entry
      const newAnalysis: RoomAnalysis = {
        id: `room_${Date.now()}`,
        roomName: roomLabel,
        roomType: result.roomType,
        clutterRating: result.clutterRating,
        summary: result.summary,
        clutterHotspots: result.clutterHotspots,
        declutterSteps: result.declutterSteps,
        storageIdeas: result.storageIdeas,
        layoutTips: result.layoutTips,
        imageUrl: base64Data,
        createdAt: new Date().toISOString()
      };

      const updatedAnalyses = [newAnalysis, ...analyses];
      saveAnalyses(updatedAnalyses);
      setSelectedRoomId(newAnalysis.id);
      setRoomNameInput("");
      
      // Auto-populate introductory coach message for this room
      const introMessage: ChatMessage = {
        id: `msg_intro_${Date.now()}`,
        role: "model",
        text: `Hello! I've completed a full visual scan of your **${newAnalysis.roomName}** (${newAnalysis.roomType}). I see a clutter density rating of **${newAnalysis.clutterRating}/10**. \n\n${newAnalysis.summary}\n\nI've generated a set of action items divided into immediate quick wins, weekend projects, and smart habits. How would you like to start? I can guide you through your first checklist item, or help you brainstorm free DIY storage setups!`,
        createdAt: new Date().toISOString()
      };

      const newHistory = {
        ...chatHistory,
        [newAnalysis.id]: [introMessage]
      };
      setChatHistory(newHistory);
      localStorage.setItem("declutter_chat_history", JSON.stringify(newHistory));

    } catch (err: any) {
      setApiError(err.message || "An unexpected error occurred during room analysis.");
    } finally {
      setIsAnalyzing(false);
      setUploadProgress("");
    }
  };

  const deleteRoomAnalysis = (id: string, e: MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this room analysis?")) {
      const filtered = analyses.filter((item) => item.id !== id);
      saveAnalyses(filtered);
      
      // Remove step completions
      const stepsToKeep = { ...completedSteps };
      const roomToDelete = analyses.find((r) => r.id === id);
      roomToDelete?.declutterSteps.forEach((s) => {
        delete stepsToKeep[s.id];
      });
      setCompletedSteps(stepsToKeep);
      localStorage.setItem("declutter_completed_steps", JSON.stringify(stepsToKeep));

      // Remove chat history
      const chatToKeep = { ...chatHistory };
      delete chatToKeep[id];
      setChatHistory(chatToKeep);
      localStorage.setItem("declutter_chat_history", JSON.stringify(chatToKeep));

      if (selectedRoomId === id) {
        if (filtered.length > 0) {
          setSelectedRoomId(filtered[0].id);
        } else {
          setSelectedRoomId("");
        }
      }
    }
  };

  // Get active room's chat message thread
  const getActiveRoomMessages = (): ChatMessage[] => {
    if (!selectedRoomId) return [];
    
    // If empty, create initial guide response if the room is a sample
    if (!chatHistory[selectedRoomId]) {
      const active = analyses.find(r => r.id === selectedRoomId);
      if (active) {
        const initialText = `Hello! I've scanned the photo of your **${active.roomName}**. I estimate a clutter rating of **${active.clutterRating}/10**. \n\n${active.summary}\n\nWe have created custom declutter steps for you, including quick wins and weekend challenges. Ask me any specific questions about how to sort, recycle, or arrange things!`;
        return [{
          id: `msg_init_${selectedRoomId}`,
          role: "model",
          text: initialText,
          createdAt: new Date().toISOString()
        }];
      }
    }
    return chatHistory[selectedRoomId] || [];
  };

  const activeMessages = getActiveRoomMessages();

  // Send message to the Clutter Care Coach
  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || currentMessageText.trim();
    if (!textToSend || !selectedRoomId || isSendingMessage) return;

    if (!customText) {
      setCurrentMessageText("");
    }

    const userMsg: ChatMessage = {
      id: `msg_user_${Date.now()}`,
      role: "user",
      text: textToSend,
      createdAt: new Date().toISOString()
    };

    const currentThread = activeMessages;
    const updatedThread = [...currentThread, userMsg];

    // Optimistically update chat history UI
    const updatedHistory = {
      ...chatHistory,
      [selectedRoomId]: updatedThread
    };
    setChatHistory(updatedHistory);
    setIsSendingMessage(true);

    try {
      const response = await fetch("/api/chat-organizer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedThread,
          currentRoomAnalysis: activeRoom
        }),
      });

      if (!response.ok) {
        throw new Error("Chat request failed. Please check your server or API key.");
      }

      const result = await response.json();
      
      const coachMsg: ChatMessage = {
        id: `msg_coach_${Date.now()}`,
        role: "model",
        text: result.text,
        createdAt: new Date().toISOString()
      };

      const finalHistory = {
        ...chatHistory,
        [selectedRoomId]: [...updatedThread, coachMsg]
      };
      setChatHistory(finalHistory);
      localStorage.setItem("declutter_chat_history", JSON.stringify(finalHistory));

    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `msg_err_${Date.now()}`,
        role: "model",
        text: "I'm having a little trouble connecting with my organization core right now. Please verify your GEMINI_API_KEY in your settings and try again! I'm still here to support you physically in the meantime.",
        createdAt: new Date().toISOString()
      };
      const finalHistory = {
        ...chatHistory,
        [selectedRoomId]: [...updatedThread, errorMsg]
      };
      setChatHistory(finalHistory);
    } finally {
      setIsSendingMessage(false);
    }
  };

  // Helper function to calculate active progress
  const getActiveRoomProgress = () => {
    if (!activeRoom) return 0;
    const totalSteps = activeRoom.declutterSteps.length;
    if (totalSteps === 0) return 0;
    const completedCount = activeRoom.declutterSteps.filter(s => completedSteps[s.id]).length;
    return Math.round((completedCount / totalSteps) * 100);
  };

  const progressPercentage = getActiveRoomProgress();

  // Helper label based on clutter level
  const getClutterSeverityInfo = (rating: number) => {
    if (rating <= 3) return { label: "Lite Tidy", color: "text-emerald-600 bg-emerald-50 border-emerald-200" };
    if (rating <= 6) return { label: "Balanced Focus", color: "text-amber-600 bg-amber-50 border-amber-200" };
    if (rating <= 8) return { label: "Active Reclaim", color: "text-orange-600 bg-orange-50 border-orange-200" };
    return { label: "Complete Transformation", color: "text-rose-600 bg-rose-50 border-rose-200" };
  };

  return (
    <div className="min-h-screen bg-[#fcfdfd] text-slate-800 flex flex-col font-sans selection:bg-emerald-100 antialiased">
      
      {/* Top Main Navigation Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-100 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">Room Organizer & Declutter AI</h1>
              <p className="text-xs text-slate-500 hidden sm:block">Empathetic spatial diagnostics & personalized storage guides</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
              v1.2 Studio Core
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row gap-6">
        
        {/* Left Control Sidebar & Photo Grid (28% Width) */}
        <div className="w-full lg:w-80 flex flex-col gap-6 shrink-0">
          
          {/* Section: Upload & Scan */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Camera className="w-4 h-4 text-emerald-600" />
              Analyze New Room
            </h2>

            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${
                dragActive 
                  ? "border-emerald-500 bg-emerald-50/50" 
                  : "border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-slate-50"
              }`}
            >
              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleFileChange}
              />
              <div className="mx-auto w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 mb-3">
                <Upload className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-slate-700">Drag photo here or click</p>
              <p className="text-[10px] text-slate-400 mt-1">Supports JPEG, PNG, WEBP</p>
            </div>

            {/* Room custom name input */}
            <div className="mt-4">
              <label htmlFor="roomName" className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
                Room Custom Name (Optional)
              </label>
              <input
                id="roomName"
                type="text"
                placeholder="e.g., Guest Bedroom, Messy Kitchen Counter"
                value={roomNameInput}
                onChange={(e) => setRoomNameInput(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500 transition-colors bg-slate-50/30"
              />
            </div>

            {isAnalyzing && (
              <div className="mt-4 p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-800 text-xs flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span className="font-semibold">Processing image...</span>
                </div>
                <p className="text-[10px] text-emerald-700 leading-relaxed">{uploadProgress}</p>
              </div>
            )}

            {apiError && (
              <div className="mt-4 p-3 bg-rose-50 border border-rose-100 rounded-lg text-rose-800 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Analysis Failed</span>
                  <p className="text-[10px] text-rose-700 mt-0.5 leading-relaxed">{apiError}</p>
                </div>
              </div>
            )}
          </div>

          {/* Section: Saved Room Analyses */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex-1 flex flex-col min-h-[300px]">
            <h2 className="text-sm font-semibold text-slate-900 mb-3 flex items-center justify-between">
              <span>Saved Spaces ({analyses.length})</span>
              <button 
                onClick={() => {
                  if (confirm("Reset active room portfolio to default sample rooms?")) {
                    setAnalyses(sampleRooms);
                    setSelectedRoomId(sampleRooms[0].id);
                    setCompletedSteps({});
                    setChatHistory({});
                    localStorage.removeItem("declutter_room_analyses");
                    localStorage.removeItem("declutter_completed_steps");
                    localStorage.removeItem("declutter_chat_history");
                  }
                }}
                className="text-[10px] text-slate-400 hover:text-slate-600 transition-colors flex items-center gap-1"
                title="Reset to sample rooms"
              >
                <RefreshCw className="w-3 h-3" /> Reset
              </button>
            </h2>

            <div className="space-y-2 overflow-y-auto max-h-[380px] lg:max-h-none flex-1 pr-1">
              {analyses.length === 0 ? (
                <div className="text-center py-8 px-4 border border-dashed border-slate-100 rounded-xl bg-slate-50/50">
                  <p className="text-xs text-slate-400">No rooms loaded.</p>
                  <p className="text-[10px] text-slate-400 mt-1">Upload a room photo to start your design journey!</p>
                </div>
              ) : (
                analyses.map((room) => {
                  const isActive = room.id === selectedRoomId;
                  const severity = getClutterSeverityInfo(room.clutterRating);
                  return (
                    <div
                      key={room.id}
                      onClick={() => {
                        setSelectedRoomId(room.id);
                        setActiveHotspotId(null);
                      }}
                      className={`group p-3 rounded-xl border transition-all duration-150 cursor-pointer flex gap-3 items-center ${
                        isActive
                          ? "bg-slate-50 border-slate-300 shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)]"
                          : "bg-white border-slate-100 hover:border-slate-200"
                      }`}
                    >
                      {/* Room Thumbnail mini */}
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 border border-slate-200/50 shrink-0 relative flex items-center justify-center">
                        {room.imageUrl.startsWith("data:image/svg+xml") ? (
                          <div className="w-full h-full scale-125 origin-center" dangerouslySetInnerHTML={{ 
                            __html: room.imageUrl.substring(room.imageUrl.indexOf(",") + 1).replace(/%23/g, "#") 
                          }} />
                        ) : (
                          <img src={room.imageUrl} alt="" className="w-full h-full object-cover" />
                        )}
                      </div>

                      {/* Info block */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-xs font-semibold text-slate-800 truncate">{room.roomName}</p>
                          <button
                            onClick={(e) => deleteRoomAnalysis(room.id, e)}
                            className="text-slate-300 hover:text-rose-600 p-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100"
                            title="Delete Space"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="text-[9px] text-slate-500 font-medium px-1.5 py-0.5 bg-slate-100 rounded-md">
                            {room.roomType}
                          </span>
                          <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-md border ${severity.color}`}>
                            Rating: {room.clutterRating}/10
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Center / Right Content Pane */}
        {activeRoom ? (
          <div className="flex-1 flex flex-col gap-6 min-w-0">
            
            {/* Split Top Panel: Visual Room Display & Clutter Stats */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
              
              {/* Photo & Interactive Hotspots Overlay (7 Cols) */}
              <div className="md:col-span-7 bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Layout className="w-3.5 h-3.5 text-emerald-600" />
                    Interactive Hotspot Map
                  </h3>
                  <p className="text-[11px] text-slate-400">Click highlighted badges to isolate areas</p>
                </div>

                {/* Main Visual Frame */}
                <div className="relative flex-1 bg-slate-900 rounded-xl overflow-hidden aspect-video border border-slate-200 flex items-center justify-center group shadow-inner">
                  {activeRoom.imageUrl.startsWith("data:image/svg+xml") ? (
                    // Render sample vector SVG inline
                    <div 
                      className="w-full h-full"
                      dangerouslySetInnerHTML={{ 
                        __html: activeRoom.imageUrl.substring(activeRoom.imageUrl.indexOf(",") + 1).replace(/%23/g, "#") 
                      }}
                    />
                  ) : (
                    // Render user uploaded photo with interactive pins
                    <>
                      <img 
                        src={activeRoom.imageUrl} 
                        alt={activeRoom.roomName} 
                        className="w-full h-full object-contain"
                      />
                      
                      {/* Pins Layer: Generated dynamically based on hotspot index */}
                      <div className="absolute inset-0 pointer-events-none">
                        {activeRoom.clutterHotspots.map((hotspot, idx) => {
                          // Deterministic responsive coordinates based on hash of id
                          const hash = hotspot.id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
                          const leftPct = 15 + (hash % 70); // 15% to 85%
                          const topPct = 20 + ((hash * 7) % 60); // 20% to 80%
                          
                          const isHighlighted = activeHotspotId === hotspot.id;

                          return (
                            <button
                              key={hotspot.id}
                              onClick={() => {
                                setActiveHotspotId(isHighlighted ? null : hotspot.id);
                                setActiveTab("checklist"); // focus steps tab
                              }}
                              className="absolute pointer-events-auto transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-200 hover:scale-125 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 rounded-full"
                              style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                              title={`${hotspot.name} (${hotspot.severity} severity)`}
                            >
                              <div className="relative flex items-center justify-center">
                                {/* Ripple effect for warning */}
                                <span className={`absolute inline-flex h-7 w-7 rounded-full opacity-75 animate-ping ${
                                  hotspot.severity === "high" ? "bg-rose-400" : "bg-amber-400"
                                }`} />
                                
                                <div className={`relative flex items-center justify-center w-6 h-6 rounded-full text-white font-bold text-xs shadow-md ${
                                  isHighlighted 
                                    ? "bg-slate-900 border-2 border-white ring-4 ring-emerald-400" 
                                    : hotspot.severity === "high" 
                                      ? "bg-rose-500 border border-rose-300" 
                                      : "bg-amber-500 border border-amber-300"
                                }`}>
                                  {idx + 1}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>

                {/* Hotspot highlights slider or mini notes */}
                <div className="mt-4 border-t border-slate-50 pt-3">
                  <div className="flex flex-wrap gap-2">
                    {activeRoom.clutterHotspots.map((h, i) => {
                      const isHighlighted = activeHotspotId === h.id;
                      return (
                        <button
                          key={h.id}
                          onClick={() => setActiveHotspotId(isHighlighted ? null : h.id)}
                          className={`text-[11px] font-medium px-2.5 py-1.5 rounded-lg border transition-all duration-150 ${
                            isHighlighted
                              ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                              : "bg-slate-50 text-slate-700 border-slate-100 hover:bg-slate-100"
                          }`}
                        >
                          <span className={`inline-block w-2 h-2 rounded-full mr-1.5 ${
                            h.severity === "high" ? "bg-rose-500" : "bg-amber-500"
                          }`} />
                          {i + 1}. {h.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Clutter Rating Meter & Summary (5 Cols) */}
              <div className="md:col-span-5 bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      AI Clutter Score Card
                    </h3>
                    <span className="text-xs text-slate-400">
                      ID: #{activeRoom.id.replace("room_", "")}
                    </span>
                  </div>

                  {/* Rating Dial & Info */}
                  <div className="flex items-center gap-4 bg-slate-50/50 p-4 rounded-xl border border-slate-100 mb-4">
                    <div className="relative shrink-0 flex items-center justify-center">
                      {/* Circular Gauge */}
                      <svg className="w-16 h-16 transform -rotate-90">
                        <circle cx="32" cy="32" r="28" stroke="#f1f5f9" strokeWidth="6" fill="transparent" />
                        <circle 
                          cx="32" 
                          cy="32" 
                          r="28" 
                          stroke={activeRoom.clutterRating > 6 ? "#f43f5e" : activeRoom.clutterRating > 3 ? "#f59e0b" : "#10b981"} 
                          strokeWidth="6" 
                          fill="transparent" 
                          strokeDasharray={2 * Math.PI * 28}
                          strokeDashoffset={2 * Math.PI * 28 * (1 - activeRoom.clutterRating / 10)}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute text-center">
                        <span className="text-lg font-extrabold text-slate-900">{activeRoom.clutterRating}</span>
                        <span className="text-[10px] text-slate-400 block -mt-1">/10</span>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Diagnostic Profile</p>
                      <p className="text-sm font-bold text-slate-800 leading-snug mt-0.5">
                        {getClutterSeverityInfo(activeRoom.clutterRating).label}
                      </p>
                      <p className="text-xs text-slate-500 leading-relaxed mt-1">
                        High potential but current structural friction.
                      </p>
                    </div>
                  </div>

                  {/* AI Summary Text */}
                  <div className="relative">
                    <p className="text-xs text-slate-600 leading-relaxed italic bg-emerald-50/20 rounded-xl p-4 border border-emerald-100/30 text-justify">
                      &ldquo;{activeRoom.summary}&rdquo;
                    </p>
                  </div>
                </div>

                {/* Progress bar info */}
                <div className="mt-5 pt-4 border-t border-slate-50">
                  <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5">
                    <span className="font-semibold">Room Declutter Momentum</span>
                    <span className="font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-bold">
                      {progressPercentage}% Completed
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div 
                      className="bg-emerald-600 h-full transition-all duration-300 rounded-full"
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2 text-center">
                    {progressPercentage === 100 
                      ? "🏆 Masterful! This room is fully organized and pristine!" 
                      : progressPercentage >= 50 
                        ? "✨ Incredible work! Clear physical spaces foster clear thoughts."
                        : "💪 Start with 5-minute quick wins to build natural energy."}
                  </p>
                </div>

              </div>

            </div>

            {/* Interactive Section Panel: Checklists, Storage, and Layout Guidelines */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm flex flex-col">
              
              {/* Navigation Tabs */}
              <div className="border-b border-slate-100 px-6 flex items-center justify-between">
                <div className="flex gap-4">
                  <button
                    onClick={() => setActiveTab("checklist")}
                    className={`py-4 px-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
                      activeTab === "checklist"
                        ? "border-emerald-600 text-emerald-800"
                        : "border-transparent text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    <CheckCircle className="w-4 h-4" />
                    Declutter Plan
                  </button>

                  <button
                    onClick={() => setActiveTab("storage")}
                    className={`py-4 px-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
                      activeTab === "storage"
                        ? "border-emerald-600 text-emerald-800"
                        : "border-transparent text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    <Archive className="w-4 h-4" />
                    Storage Guides
                  </button>

                  <button
                    onClick={() => setActiveTab("layout")}
                    className={`py-4 px-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
                      activeTab === "layout"
                        ? "border-emerald-600 text-emerald-800"
                        : "border-transparent text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    <Compass className="w-4 h-4" />
                    Spatial Layout
                  </button>
                </div>
              </div>

              {/* Dynamic Tab Body */}
              <div className="p-6">
                
                {activeTab === "checklist" && (
                  <div className="space-y-6">
                    
                    {/* Hotspot banner notice */}
                    {activeHotspotId && (
                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                          <span>
                            Filtering steps for <strong>&ldquo;{activeRoom.clutterHotspots.find(h => h.id === activeHotspotId)?.name}&rdquo;</strong>
                          </span>
                        </div>
                        <button 
                          onClick={() => setActiveHotspotId(null)}
                          className="text-amber-700 font-bold hover:underline"
                        >
                          Clear Filter
                        </button>
                      </div>
                    )}

                    {/* Categorized Steps */}
                    {["immediate", "weekend", "longterm"].map((phase) => {
                      const phaseSteps = activeRoom.declutterSteps.filter(s => s.phase === phase);
                      if (phaseSteps.length === 0) return null;

                      return (
                        <div key={phase} className="space-y-3">
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            {phase === "immediate" && "⚡ Immediate Wins (5-30 Mins)"}
                            {phase === "weekend" && "📅 Weekend Challenges (1-3 Hours)"}
                            {phase === "longterm" && "🌱 Long-term Habits"}
                          </h4>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {phaseSteps.map((step) => {
                              const isCompleted = completedSteps[step.id];
                              return (
                                <div
                                  key={step.id}
                                  onClick={() => toggleStepCompletion(step.id)}
                                  className={`p-4 rounded-xl border transition-all duration-150 cursor-pointer flex items-start gap-3 text-left hover:border-slate-300 ${
                                    isCompleted
                                      ? "bg-slate-50/50 border-slate-100 opacity-60 line-through text-slate-400"
                                      : "bg-white border-slate-100"
                                  }`}
                                >
                                  <button className="shrink-0 mt-0.5 text-slate-400 hover:text-emerald-600 transition-colors">
                                    {isCompleted ? (
                                      <CheckCircle className="w-5 h-5 text-emerald-600 fill-emerald-50" />
                                    ) : (
                                      <Circle className="w-5 h-5" />
                                    )}
                                  </button>
                                  
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-1.5 mb-1">
                                      <p className="text-xs font-bold text-slate-800 leading-snug truncate">
                                        {step.title}
                                      </p>
                                      <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">
                                        {step.timeEstimate}
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
                                      {step.description}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}

                  </div>
                )}

                {activeTab === "storage" && (
                  <div>
                    <p className="text-xs text-slate-500 mb-4">
                      Clever organizers focus on function first. Here are professional storage products matched side-by-side with clever, completely free DIY alternatives.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeRoom.storageIdeas.map((idea, idx) => (
                        <div key={idx} className="bg-slate-50/50 border border-slate-100 rounded-xl p-4 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Concept #{idx + 1}</span>
                              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">Cost-saver</span>
                            </div>
                            <h4 className="text-xs font-extrabold text-slate-800 mt-1">{idea.item}</h4>
                            <p className="text-[11px] text-slate-500 leading-relaxed mt-1">{idea.purpose}</p>
                          </div>

                          <div className="mt-3 pt-3 border-t border-slate-100/50 bg-white/70 rounded-lg p-2.5 border border-dashed border-slate-200">
                            <span className="text-[9px] font-bold text-amber-800 uppercase tracking-wide block mb-0.5">💡 Smart DIY Hack:</span>
                            <p className="text-[11px] text-amber-900 leading-relaxed font-serif italic">
                              &ldquo;{idea.diyAlternative}&rdquo;
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === "layout" && (
                  <div className="space-y-4">
                    <p className="text-xs text-slate-500">
                      Feng shui, natural illumination, and visual balance play enormous roles in keeping spaces clean. Our design team recommends:
                    </p>

                    <div className="space-y-3">
                      {activeRoom.layoutTips.map((tip, idx) => (
                        <div key={idx} className="flex gap-3 items-start bg-slate-50/40 p-4 rounded-xl border border-slate-100/60">
                          <div className="w-5 h-5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                            {idx + 1}
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                            {tip}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

            </div>

          </div>
        ) : (
          <div className="flex-1 bg-white border border-slate-100 rounded-2xl p-12 text-center shadow-sm flex flex-col items-center justify-center min-h-[400px]">
            <Sparkles className="w-12 h-12 text-slate-300 mb-4 animate-bounce" />
            <h3 className="text-sm font-extrabold text-slate-800">No Space Selected</h3>
            <p className="text-xs text-slate-500 mt-2 max-w-sm">
              Upload a picture of your messy space or kitchen, or use one of our beautiful preloaded samples to experience AI diagnostics.
            </p>
            <button
              onClick={() => {
                setAnalyses(sampleRooms);
                setSelectedRoomId(sampleRooms[0].id);
              }}
              className="mt-6 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Load Sample Rooms
            </button>
          </div>
        )}

      </div>

      {/* Floating Chat Assistant Panel ("Clutter Care Coach") */}
      {activeRoom && (
        <div className={`fixed bottom-6 right-6 z-50 flex flex-col bg-white border border-slate-200 rounded-2xl shadow-[0_10px_25px_rgba(0,0,0,0.1)] overflow-hidden transition-all duration-300 ${
          chatOpen ? "w-[360px] h-[480px]" : "w-14 h-14"
        }`}>
          {chatOpen ? (
            // Full Expandable Chat Layout
            <div className="flex flex-col h-full">
              {/* Chat Header */}
              <div 
                onClick={() => setChatOpen(false)}
                className="bg-slate-900 text-white px-4 py-3 cursor-pointer flex items-center justify-between select-none"
              >
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <div>
                    <h4 className="text-xs font-bold leading-none">Clutter Care Coach</h4>
                    <span className="text-[9px] text-slate-400 mt-0.5 block">Your personal organization guide</span>
                  </div>
                </div>
                <button className="text-slate-400 hover:text-white text-xs font-bold font-mono">
                  &minus;
                </button>
              </div>

              {/* Chat Thread */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
                {activeMessages.map((msg) => (
                  <div 
                    key={msg.id} 
                    className={`flex gap-2.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {msg.role !== "user" && (
                      <div className="w-7 h-7 rounded-lg bg-emerald-100 border border-emerald-200 text-emerald-800 flex items-center justify-center shrink-0">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}
                    <div className={`max-w-[80%] rounded-xl px-3 py-2 text-xs leading-relaxed shadow-sm ${
                      msg.role === "user" 
                        ? "bg-slate-900 text-white rounded-tr-none" 
                        : "bg-white border border-slate-100 text-slate-700 rounded-tl-none whitespace-pre-wrap"
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                
                {isSendingMessage && (
                  <div className="flex gap-2.5 justify-start">
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 animate-pulse">
                      <Bot className="w-4 h-4 animate-spin" />
                    </div>
                    <div className="bg-white border border-slate-100 rounded-xl rounded-tl-none px-3 py-2 text-xs text-slate-400 italic">
                      Coach is typing organization insights...
                    </div>
                  </div>
                )}
                
                <div ref={chatEndRef} />
              </div>

              {/* Instant Preset prompt buttons */}
              <div className="px-3 py-1.5 border-t border-slate-100 flex gap-1.5 overflow-x-auto whitespace-nowrap bg-white">
                <button 
                  onClick={() => handleSendMessage("How should I tackle step 1 without feeling overwhelmed?")}
                  className="text-[10px] bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 px-2 py-1 rounded-full shrink-0"
                >
                  Start Step 1
                </button>
                <button 
                  onClick={() => handleSendMessage("Can you give me 3 cheap DIY options for storage bins?")}
                  className="text-[10px] bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 px-2 py-1 rounded-full shrink-0"
                >
                  Cheap Storage
                </button>
                <button 
                  onClick={() => handleSendMessage("Suggest a quick 5-minute daily maintenance routine for this room")}
                  className="text-[10px] bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 px-2 py-1 rounded-full shrink-0"
                >
                  5-Min Habit
                </button>
              </div>

              {/* Chat Input */}
              <div className="p-2 border-t border-slate-100 flex items-center gap-2 bg-white">
                <input
                  type="text"
                  placeholder="Ask Coach for spatial advice..."
                  value={currentMessageText}
                  onChange={(e) => setCurrentMessageText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSendMessage();
                  }}
                  className="flex-1 text-xs px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 transition-colors bg-slate-50/50"
                />
                <button
                  onClick={() => handleSendMessage()}
                  disabled={!currentMessageText.trim() || isSendingMessage}
                  className="p-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl shadow-md transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            // Small Floating Circle Button to Expand
            <button 
              onClick={() => setChatOpen(true)}
              className="w-full h-full bg-slate-900 hover:bg-black text-white flex items-center justify-center rounded-2xl shadow-xl transition-all hover:scale-105"
              title="Open Organizer Coach"
            >
              <MessageSquare className="w-5 h-5 text-emerald-400" />
            </button>
          )}
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-6 mt-12 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Room Organizer & Declutter AI. Respecting spaces, empowering minds.</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-600 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-600 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-600 cursor-pointer">Support Desk</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
