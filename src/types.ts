export interface Attachment {
  base64: string;
  mimeType: string;
  name: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  typing?: boolean;
  attachment?: Attachment;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  isPinned: boolean;
  isArchived: boolean;
  timestamp: string;
}

export interface QubitState {
  N: number;
  dS: string;
  omega: string;
  sigma: string;
  description: string;
}

export const STATE_TABLE: QubitState[] = [
  {
    N: 2,
    dS: "0.62 - 0.79",
    omega: "0.278",
    sigma: "0.445",
    description: "Maximum efficiency zone. Coherence is highly stable and active.",
  },
  {
    N: 4,
    dS: "0.70",
    omega: "0.062",
    sigma: "0.089",
    description: "Sharp operational decay. State space complexity begins choking coherence.",
  },
  {
    N: 6,
    dS: "0.84",
    omega: "0.013",
    sigma: "0.015",
    description: "Significant collapse. Entropic noise overpowers coherent feedback.",
  },
  {
    N: 8,
    dS: "0.95",
    omega: "0.0029",
    sigma: "0.003",
    description: "Deep fragmentation. Sub-atomic structural pathways are highly chaotic.",
  },
  {
    N: 10,
    dS: "1.04",
    omega: "0.00065",
    sigma: "0.0006",
    description: "Near absolute disintegration. Active energy-consumption required to prevent void collapse.",
  },
  {
    N: 12,
    dS: "1.11",
    omega: "0.00015",
    sigma: "0.0001",
    description: "Asymptotic Limit. Coherence is virtually zero. State approaches absolute dark space.",
  },
];
