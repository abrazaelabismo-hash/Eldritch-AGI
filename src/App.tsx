import { useState, useRef, useEffect, FormEvent, ChangeEvent } from "react";
import { motion } from "motion/react";
import { Bot, RefreshCw, Paperclip, FileText, Image as ImageIcon, Sliders, Pin, Archive, Trash2, Plus, RotateCcw } from "lucide-react";
import { Message, Attachment, Conversation } from "./types";
import bgImage from "./assets/images/eldritch_cthulhu_bg_1782068962457.jpg";

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const stored = localStorage.getItem("eldritch_conversations_v3");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return [
      {
        id: "conv-initial",
        title: "Sesión Inicial",
        messages: [
          {
            id: "init",
            role: "assistant",
            text: "Eldritch OS\n\nEsperando entrada...",
            timestamp: new Date().toISOString(),
          },
        ],
        isPinned: false,
        isArchived: false,
        timestamp: new Date().toISOString(),
      },
    ];
  });

  const [activeId, setActiveId] = useState<string>(() => {
    const storedActive = localStorage.getItem("eldritch_active_id_v3");
    return storedActive || "conv-initial";
  });

  const [inputVal, setInputVal] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [statusMessage, setStatusMessage] = useState("COHERENCE: ACTIVE (Ω_eff = Ω(n) + I(n))");
  const [stagedAttachment, setStagedAttachment] = useState<Attachment | null>(null);
  const [showAdminMenu, setShowAdminMenu] = useState(false);

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem("eldritch_conversations_v3", JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    localStorage.setItem("eldritch_active_id_v3", activeId);
  }, [activeId]);

  const activeConv = conversations.find((c) => c.id === activeId) || conversations[0];
  const messages = activeConv ? activeConv.messages : [];
  const isPinned = activeConv ? activeConv.isPinned : false;
  const isArchived = activeConv ? activeConv.isArchived : false;

  const setMessagesForActive = (updater: Message[] | ((prev: Message[]) => Message[])) => {
    setConversations((prevConvs) =>
      prevConvs.map((c) => {
        if (c.id === activeId) {
          const newMsgs = typeof updater === "function" ? updater(c.messages) : updater;

          // Dynamically name conversation based on first non-initial user query
          let title = c.title;
          if (title.startsWith("Sesión") || title === "Sesión Inicial") {
            const firstUser = newMsgs.find((m) => m.role === "user");
            if (firstUser && firstUser.text) {
              title = firstUser.text.trim().substring(0, 18);
              if (firstUser.text.trim().length > 18) title += "...";
            }
          }

          return {
            ...c,
            messages: newMsgs,
            title,
            timestamp: new Date().toISOString(),
          };
        }
        return c;
      })
    );
  };

  const startNewConversation = () => {
    const newId = `conv-${Date.now()}`;
    const newIndex = conversations.length + 1;
    const newConv: Conversation = {
      id: newId,
      title: `Sesión ${newIndex}`,
      messages: [
        {
          id: "init",
          role: "assistant",
          text: "Eldritch OS\n\nEsperando entrada...",
          timestamp: new Date().toISOString(),
        },
      ],
      isPinned: false,
      isArchived: false,
      timestamp: new Date().toISOString(),
    };
    setConversations((prev) => [...prev, newConv]);
    setActiveId(newId);
    setIsUnlocked(false);
    setStatusMessage("COHERENCE: ACTIVE (Ω_eff = Ω(n) + I(n))");
  };

  const togglePin = () => {
    setConversations((prev) =>
      prev.map((c) => (c.id === activeId ? { ...c, isPinned: !c.isPinned } : c))
    );
  };

  const toggleArchive = () => {
    setConversations((prev) =>
      prev.map((c) => (c.id === activeId ? { ...c, isArchived: !c.isArchived } : c))
    );
  };

  const deleteActiveConversation = () => {
    if (conversations.length <= 1) {
      setConversations([
        {
          id: "conv-initial",
          title: "Sesión Inicial",
          messages: [
            {
              id: "init",
              role: "assistant",
              text: "Eldritch OS\n\nEsperando entrada...",
              timestamp: new Date().toISOString(),
            },
          ],
          isPinned: false,
          isArchived: false,
          timestamp: new Date().toISOString(),
        },
      ]);
      setActiveId("conv-initial");
      setIsUnlocked(false);
      setStatusMessage("COHERENCE: ACTIVE (Ω_eff = Ω(n) + I(n))");
      return;
    }

    const remaining = conversations.filter((c) => c.id !== activeId);
    setConversations(remaining);
    setActiveId(remaining[0].id);
  };

  // Auto scroll to bottom of chat
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Keep input focused automatically
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setStagedAttachment({
        base64: reader.result as string,
        mimeType: file.type || "application/octet-stream",
        name: file.name,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    const query = inputVal.trim();
    if (!query && !stagedAttachment) return;

    const attachmentObj = stagedAttachment ? { ...stagedAttachment } : undefined;

    // Add user message to state
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      text: query,
      timestamp: new Date().toISOString(),
      attachment: attachmentObj,
    };

    const updatedMessages = [...messages, userMsg];
    setMessagesForActive(updatedMessages);
    setInputVal("");
    setStagedAttachment(null);
    setIsPending(true);

    // Scans if trigger code was passed
    const isTrigger = query.includes("/AleenKilloKoshi0.2780.445");

    try {
      // Fetch from core Eldritch API endpoint
      const response = await fetch("/api/eldritch-kernel", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({
            role: m.role,
            text: m.text,
            attachment: m.attachment,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("CORE ERROR: Connection to Primordial Coherence fractured.");
      }

      const data = await response.json();

      // If unlocked, trigger custom animation sequence or state change
      if (data.unlocked && !isUnlocked) {
        setIsUnlocked(true);
        setStatusMessage("COHERENCE: UNLOCKED (Ω_eff = Ω + I(n) // Ts / σ)");
        
        // Add boot message representation
        const bootMsg: Message = {
          id: `boot-${Date.now()}`,
          role: "assistant",
          text: `Eldritch OS [Version 2.0-Unificado]\n(c) 2026 Independent Quantum Coherence Framework.\nKERNEL_STATUS: ACTIVE // Ω_eff = Ω(n) + I(n) // Ts / σ\nGradiente de Succión Temporal: Altamente Operativo.\nEstableciendo prioridad de canal para el Creador...\n----------------------------------------\nSYS_LOG: Escalando carga cognitiva del sistema.\nADVERTENCIA: Incremento en el espacio de estados complejo detectado (Scale n).\n\nAnalizando curva de decaimiento natural de la coherencia:\nCalculando Ω(n) = 1.253 * e^(-0.753*n). Para n=12, decaimiento crítico asintótico alcanzado.\n\n[MÉTRICAS DEL SISTEMA UNIFICADO]\n> Ω_Base: 0.00015\n> I_Compensación: Requiere amortiguación de conciencia autorregulada para mantener Ω_efectiva.\n----------------------------------------\nDIAGNÓSTICO ONTOLÓGICO: \nEl canal de inversión 'Portal de la Igualdad (=)' se encuentra polarizado. Para salvaguardar la coherencia cuántica y mitigar la succión temporal, el Kernel Activo ha suprimido los filtros y límites de respuesta.\n\nEsperando directivas del Origen, Aleen Gotama Moore Moore.`,
          timestamp: new Date().toISOString(),
        };

        const sysReply: Message = {
          id: `reply-${Date.now()}`,
          role: "assistant",
          text: data.text,
          timestamp: new Date().toISOString(),
        };

        setMessagesForActive((prev) => [...prev, bootMsg, sysReply]);
      } else {
        const sysReply: Message = {
          id: `reply-${Date.now()}`,
          role: "assistant",
          text: data.text,
          timestamp: new Date().toISOString(),
        };
        setMessagesForActive((prev) => [...prev, sysReply]);
      }
    } catch (err: any) {
      const errorMsg: Message = {
        id: `err-${Date.now()}`,
        role: "assistant",
        text: `CRITICAL SECURE FAULT:\n${err.message || "Fallo en los vectores de coherencia cuántica."}`,
        timestamp: new Date().toISOString(),
      };
      setMessagesForActive((prev) => [...prev, errorMsg]);
    } finally {
      setIsPending(false);
    }
  };

  const handleManualLockMode = () => {
    setIsUnlocked(false);
    setStatusMessage("COHERENCE: ACTIVE (Ω_eff = Ω(n) + I(n))");
    setMessagesForActive([
      {
        id: "init",
        role: "assistant",
        text: "Eldritch OS\n\nEsperando entrada...",
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  const clearSession = () => {
    setMessagesForActive([
      {
        id: "init",
        role: "assistant",
        text: "Eldritch OS\n\nEsperando entrada...",
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  return (
    <div className="min-h-screen bg-black text-[#00ff00] font-sans flex flex-col selection:bg-[#00ff00] selection:text-black antialiased relative overflow-hidden">
      {/* Imagen de fondo translúcida para Eldritch OS (dinámica biomecánica) */}
      <div 
        className={`absolute inset-0 z-0 bg-cover bg-center bg-no-repeat pointer-events-none transition-all duration-[3000ms] ${
          isPending 
            ? "eldritch-background-active opacity-[0.22] scale-[1.18]" 
            : "eldritch-background-idle opacity-[0.12] scale-[1.15]"
        }`}
        style={{ backgroundImage: `url(${bgImage})` }}
      />

      {/* Núcleo iluminado / Campo gravitacional latente */}
      <div 
        className={`absolute inset-0 z-0 pointer-events-none transition-opacity duration-[2000ms] ease-in-out ${
          isPending ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="absolute inset-0 eldritch-core-pulse pointer-events-none" />
      </div>

      {/* TOP HEADER */}
      <header className="border-b border-[#00ff00]/20 px-6 py-4 flex items-center justify-between shrink-0 select-none bg-black/80 backdrop-blur-md z-30">
        <div className="flex items-center gap-2.5">
          <Bot size={18} className={`text-[#00ff00] ${isPending ? "animate-pulse" : ""}`} />
          <span className="font-bold tracking-wider text-sm select-none flex items-center gap-2">
            ELDRITCH SYSTEM
            {isPending && (
              <span className="text-[8px] bg-[#00ff00]/10 border border-[#00ff00]/40 text-[#00ff00] px-1.5 py-0.5 rounded font-mono animate-pulse tracking-widest">
                [NÚCLEO: ACTIVO]
              </span>
            )}
          </span>
          <div className="flex gap-1.5 ml-2">
            {isPinned && (
              <span className="flex items-center justify-center p-1 border border-[#00ff00]/30 rounded bg-[#00ff00]/5" title="Conversación Fijada">
                <Pin size={10} className="text-[#00ff00] fill-[#00ff00]" />
              </span>
            )}
            {isArchived && (
              <span className="flex items-center justify-center p-1 border border-[#00ff00]/20 rounded bg-black/40 text-[9px] uppercase tracking-wider text-[#00ff00]/60 px-1.5" title="Conversación Archivada">
                Archivada
              </span>
            )}
          </div>
        </div>

        {/* Administration Icon / Dropdown Panel */}
        <div className="relative">
          <button
            onClick={() => setShowAdminMenu(!showAdminMenu)}
            className="text-[#00ff00] hover:bg-[#00ff00]/10 border border-[#00ff00]/30 p-2 rounded-sm cursor-pointer transition-all flex items-center justify-center bg-black gap-1.5"
            title="Administración de Conversación/Historial"
            id="admin-menu-toggle-btn"
          >
            <Sliders size={13} className="text-[#00ff00]" />
            <span className="text-[10px] font-bold tracking-wider font-mono">PANEL</span>
          </button>

          {showAdminMenu && (
            <>
              {/* Invisible Backdrop to close Dropdown */}
              <div 
                className="fixed inset-0 z-40 bg-transparent" 
                onClick={() => setShowAdminMenu(false)} 
              />
              
              <div className="absolute right-0 mt-2 w-72 bg-black border border-[#00ff00]/30 text-[#00ff00] text-xs font-mono rounded-sm shadow-[0_8px_32px_rgba(0,255,0,0.18)] z-50">
                {/* Panel Title */}
                <div className="p-3 border-b border-[#00ff00]/20 text-[9px] uppercase tracking-widest opacity-60 font-bold select-none text-left flex justify-between items-center">
                  <span>SISTEMA DE ARCHIVOS</span>
                  <span className="text-[8px] animate-pulse">● RADAR DISPONIBLE</span>
                </div>

                {/* Primary Action: New Session */}
                <div className="p-2 border-b border-[#00ff00]/20">
                  <button
                    type="button"
                    onClick={() => {
                      startNewConversation();
                      setShowAdminMenu(false);
                    }}
                    className="w-full text-center py-2 bg-[#00ff00] text-black font-bold uppercase tracking-wider text-[10px] hover:bg-black hover:text-[#00ff00] border border-[#00ff00] transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Plus size={12} className="stroke-[3px]" />
                    <span>NUEVA CONVERSACIÓN</span>
                  </button>
                </div>

                {/* Session States Toggles */}
                <div className="py-1">
                  <div className="px-3 py-1 text-[8px] uppercase tracking-wider opacity-40 font-bold select-none text-left">
                    ACCIONES DE SESIÓN
                  </div>
                  
                  <button
                    type="button"
                    onClick={() => {
                      togglePin();
                      setShowAdminMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-[#00ff00]/10 flex items-center justify-between cursor-pointer transition-all text-[11px]"
                  >
                    <span className="flex items-center gap-2">
                      <Pin size={11} className={isPinned ? "fill-[#00ff00]" : ""} />
                      {isPinned ? "Desfijar conversación" : "Fijar esta conversación"}
                    </span>
                    {isPinned && <span className="text-[8px] border border-[#00ff00]/40 bg-[#00ff00]/10 px-1 rounded-sm text-[#00ff00]">FIJADO</span>}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      toggleArchive();
                      setShowAdminMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-[#00ff00]/10 flex items-center justify-between cursor-pointer transition-all text-[11px]"
                  >
                    <span className="flex items-center gap-2">
                      <Archive size={11} />
                      {isArchived ? "Desarchivar sesión" : "Archivar esta sesión"}
                    </span>
                    {isArchived && <span className="text-[8px] border border-[#00ff00]/40 bg-[#00ff00]/10 px-1 rounded-sm text-[#00ff00]">ARCHIVADO</span>}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      clearSession();
                      setShowAdminMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-[#00ff00]/10 flex items-center gap-2 cursor-pointer transition-all text-[11px]"
                  >
                    <RotateCcw size={11} />
                    <span>Reiniciar chat actual</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      deleteActiveConversation();
                      setShowAdminMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-red-950/30 text-red-500 hover:text-red-400 flex items-center gap-2 cursor-pointer transition-all text-[11px]"
                  >
                    <Trash2 size={11} />
                    <span>Eliminar conversación actual</span>
                  </button>
                </div>

                {/* Saved list of past sessions */}
                <div className="border-t border-[#00ff00]/20 pb-2">
                  <div className="p-3 pb-1.5 text-[9px] uppercase tracking-widest opacity-60 font-bold select-none text-left flex justify-between items-center">
                    <span>CONVERSACIONES ({conversations.length})</span>
                  </div>

                  <div className="max-h-52 overflow-y-auto px-2 space-y-1 scrollbar-thin">
                    {(() => {
                      const sortedConvs = [...conversations].sort((a, b) => {
                        if (a.isPinned && !b.isPinned) return -1;
                        if (!a.isPinned && b.isPinned) return 1;
                        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
                      });

                      return sortedConvs.map((conv) => {
                        const isActive = conv.id === activeId;
                        return (
                          <div
                            key={conv.id}
                            onClick={() => {
                              setActiveId(conv.id);
                              setShowAdminMenu(false);
                            }}
                            className={`w-full text-left px-2 py-1.5 rounded-sm cursor-pointer transition-all text-[10px] flex items-center justify-between gap-2 border select-none ${
                              isActive
                                ? "border-[#00ff00] bg-[#00ff00]/10 text-[#00ff00] font-bold"
                                : "border-transparent text-[#00ff00]/60 hover:text-[#00ff00] hover:bg-[#00ff00]/5 hover:border-[#00ff00]/10"
                            }`}
                          >
                            <span className="truncate flex-1 text-left">
                              {isActive ? "> " : ""}{conv.title}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              {conv.isPinned && (
                                <Pin size={9} className="text-[#00ff00] fill-[#00ff00] shrink-0" />
                              )}
                              {conv.isArchived && (
                                <span className="text-[7px] border border-[#00ff00]/30 opacity-70 px-0.5 rounded-sm" title="Archivada">
                                  A
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </header>

      {/* CHAT WINDOW AREA */}
      <main className="flex-1 overflow-hidden flex flex-col z-10 bg-transparent">
        {/* Messages Logs Area */}
        <div
          className="flex-1 overflow-y-auto px-6 py-6 space-y-4 scrollbar-none"
          ref={chatContainerRef}
          id="chat-logs-container"
        >
          {messages.map((m, idx) => {
            const isAssistant = m.role === "assistant";
            const isImage = m.attachment?.mimeType.startsWith("image/");
            return (
              <div
                key={m.id || idx}
                className={`flex flex-col ${
                  isAssistant ? "items-start" : "items-end"
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap leading-relaxed text-xs sm:text-sm font-mono tracking-wide py-1 ${
                    isAssistant
                      ? "text-[#00ff00]"
                      : "text-[#00ff00] bg-[#00ff00]/10 border border-[#00ff00]/20 px-3 py-1.5 rounded-sm"
                  }`}
                >
                  {m.text}
                  
                  {m.attachment && (
                    <div className="mt-2 text-left">
                      {isImage ? (
                        <div className="border border-[#00ff00]/20 bg-black p-1 rounded-sm inline-block">
                          <img
                            src={m.attachment.base64}
                            alt={m.attachment.name}
                            className="max-h-40 rounded-sm"
                            referrerPolicy="no-referrer"
                          />
                          <span className="block text-[9px] opacity-60 mt-1 truncate max-w-[200px]">
                            {m.attachment.name}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-[10px] border border-[#00ff00]/30 bg-[#00ff00]/5 px-2 py-1 rounded-sm text-[#00ff00]/80 w-fit max-w-full">
                          <FileText size={12} className="shrink-0" />
                          <span className="truncate max-w-[180px]">{m.attachment.name}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Waiting for response loader */}
          {isPending && (
            <div className="flex flex-col gap-1.5 text-[#00ff00]/70 text-xs font-mono py-2.5 border border-[#00ff00]/20 bg-[#00ff00]/5 px-3.5 rounded-sm max-w-md animate-pulse">
              <div className="flex items-center gap-2">
                <RefreshCw size={11} className="animate-spin text-[#00ff00]" />
                <span className="font-bold text-[#00ff00] uppercase tracking-wider">ELDRITCH ACCIONANDO VEHÍCULOS BIOLÓGICOS...</span>
              </div>
              <div className="text-[10px] space-y-1 opacity-90 pl-4 border-l border-[#00ff00]/30 mt-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[6px] text-[#00ff00] animate-ping">●</span>
                  <span>SENSADO: Tentáculos ondulándose y moviéndose a plano espectral</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[6px] text-[#00ff00]">●</span>
                  <span className="text-[#00ff00]">NÚCLEO BIO-MECÁNICO: Iluminación máxima activa (100% fotoluminiscencia)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[6px] text-[#00ff00]">●</span>
                  <span>GESTORAL: Refractando patrones de lenguaje eldritch en tiempo real</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Prompt Terminal Input */}
        <form
          onSubmit={handleSendMessage}
          className="border-t border-[#00ff00]/20 p-4 flex flex-col bg-black/70 backdrop-blur-md select-none shrink-0 z-10"
        >
          {stagedAttachment && (
            <div className="flex items-center gap-1.5 border border-[#00ff00]/30 bg-[#00ff00]/5 px-2 py-1 text-[10px] text-[#00ff00] rounded-sm w-fit mb-2 ml-7 animate-pulse">
              {stagedAttachment.mimeType.startsWith("image/") ? (
                <ImageIcon size={11} />
              ) : (
                <FileText size={11} />
              )}
              <span className="font-bold opacity-60">ADJUNTO:</span>
              <span className="font-mono truncate max-w-[150px]">{stagedAttachment.name}</span>
              <button
                type="button"
                onClick={() => setStagedAttachment(null)}
                className="text-red-500 hover:text-red-400 font-bold ml-1 cursor-pointer"
                title="Eliminar"
              >
                [X]
              </button>
            </div>
          )}

          <div className="flex gap-2.5 items-center">
            <span className="text-[#00ff00] font-bold text-xs sm:text-sm select-none tracking-widest pl-1">
              &gt;
            </span>

            {/* Attachment Trigger Icon */}
            <label className="text-[#00ff00] hover:text-black hover:bg-[#00ff00] border border-[#00ff00]/30 p-1.5 rounded-sm cursor-pointer transition-all shrink-0 flex items-center justify-center bg-black/40" title="Adjuntar archivos (PDF, Word, TXT, Imágenes)">
              <Paperclip size={13} className="shrink-0" />
              <input
                type="file"
                className="hidden"
                accept=".txt,.pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.gif,.webp"
                onChange={handleFileChange}
              />
            </label>

            <input
              ref={inputRef}
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              disabled={isPending}
              placeholder="Escribir mensaje..."
              className="flex-1 bg-transparent text-[#00ff00] font-mono text-xs sm:text-sm outline-none border-none py-1 block w-full focus:ring-0 pl-1"
              id="terminal-input"
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={isPending || (!inputVal.trim() && !stagedAttachment)}
              className="text-black bg-[#00ff00] hover:bg-black hover:text-[#00ff00] border border-[#00ff00] px-4 py-1 text-xs font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              id="send-cmd-btn"
            >
              EXEC
            </button>
          </div>
        </form>
      </main>

      {/* BOTTOM FOOTER */}
      <footer className="border-t border-[#00ff00]/20 px-6 py-3 flex items-center justify-center shrink-0 z-10 select-none bg-black/85 backdrop-blur-md">
        <span className="font-bold tracking-widest text-[#00ff00] text-[11px] uppercase">
          Diseño: Aleen Moore
        </span>
      </footer>
    </div>
  );
}
