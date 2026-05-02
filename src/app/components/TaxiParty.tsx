import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronLeft,
  Users,
  MapPin,
  CreditCard,
  UserCircle,
  Clock,
  Send,
  Lightbulb,
  X,
  Check,
} from "lucide-react";

interface TaxiPartyProps {
  from: string;
  to: string;
  onBack: () => void;
}

interface PartyData {
  time: string;
  currentUsers: number;
  maxUsers: number;
  spot: string;
  payment: string;
  gender: string;
}

interface ChatMessage {
  id: string;
  name: string;
  body: string;
  time: string;
  variant: "other" | "me" | "system";
}

interface PendingProposal {
  spot: string;
  payment: string;
  votes: Record<string, boolean>;
}

const SPOT_OPTIONS = ["행정관 앞", "서울대 정문", "43동 앞", "301동 앞", "중앙도서관 앞"];
const PAYMENT_OPTIONS = ["카카오페이", "토스", "더치페이", "네이버페이"];

function generatePartyData(): PartyData[] {
  const data: PartyData[] = [];
  const spots = [...SPOT_OPTIONS];
  const payments = [...PAYMENT_OPTIONS];
  const genders = ["성별 무관", "동성만"];

  for (let hour = 8; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const timeString = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
      const currentUsers = Math.floor(Math.random() * 5);
      data.push({
        time: timeString,
        currentUsers,
        maxUsers: 4,
        spot: spots[Math.floor(Math.random() * spots.length)],
        payment: payments[Math.floor(Math.random() * payments.length)],
        gender: genders[Math.floor(Math.random() * genders.length)],
      });
    }
  }

  data.push({
    time: "24:00",
    currentUsers: Math.floor(Math.random() * 5),
    maxUsers: 4,
    spot: spots[Math.floor(Math.random() * spots.length)],
    payment: payments[Math.floor(Math.random() * payments.length)],
    gender: genders[Math.floor(Math.random() * genders.length)],
  });

  return data;
}

function nowTime(): string {
  const d = new Date();
  return `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
}

function majorityReached(agreeCount: number, total: number): boolean {
  if (total <= 0) return false;
  return agreeCount * 2 > total;
}

export default function TaxiParty({ from, to, onBack }: TaxiPartyProps) {
  const partyData = useMemo(() => generatePartyData(), []);
  const [selectedParty, setSelectedParty] = useState<PartyData | null>(null);

  const [liveSpot, setLiveSpot] = useState("");
  const [livePayment, setLivePayment] = useState("");
  const [chatJoined, setChatJoined] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");

  const [proposalOpen, setProposalOpen] = useState(false);
  const [proposalSpot, setProposalSpot] = useState(SPOT_OPTIONS[0]);
  const [proposalPayment, setProposalPayment] = useState(PAYMENT_OPTIONS[0]);
  const [pendingProposal, setPendingProposal] = useState<PendingProposal | null>(null);

  const members = useMemo(() => {
    if (!selectedParty) return [];
    const n = Math.max(1, selectedParty.currentUsers + 1);
    return Array.from({ length: n }, (_, i) => ({
      id: i === 0 ? "me" : `m${i}`,
      label: i === 0 ? "나" : `참여자${String.fromCharCode(64 + i)}`,
    }));
  }, [selectedParty]);

  const voterTotal = members.length;

  useEffect(() => {
    if (!selectedParty) return;
    setLiveSpot(selectedParty.spot);
    setLivePayment(selectedParty.payment);
    setChatJoined(false);
    setMessages([]);
    setPendingProposal(null);
    setDraft("");
    setProposalOpen(false);
  }, [selectedParty?.time, selectedParty?.spot, selectedParty?.payment]);

  const pushMessage = (msg: Omit<ChatMessage, "id">) => {
    setMessages((prev) => [
      ...prev,
      { ...msg, id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}` },
    ]);
  };

  const handleJoinChat = () => {
    if (chatJoined || !selectedParty) return;
    setChatJoined(true);
    setMessages([
      {
        id: "seed-a",
        name: "참여자A",
        body: "안녕하세요! 같이 타실 분 구합니다~",
        time: "13:45",
        variant: "other",
      },
      {
        id: "seed-b",
        name: "참여자B",
        body: "저도 참여할게요!",
        time: "13:50",
        variant: "other",
      },
      {
        id: "seed-c",
        name: "참여자C",
        body: "정확히 출발 시간 맞춰 나올게요.",
        time: "13:52",
        variant: "other",
      },
    ]);
  };

  const sendChat = () => {
    const t = draft.trim();
    if (!t || !chatJoined) return;
    pushMessage({ name: "나", body: t, time: nowTime(), variant: "me" });
    setDraft("");
  };

  const submitProposal = () => {
    if (!chatJoined || pendingProposal) return;
    const initialVotes: Record<string, boolean> = {};
    members.forEach((m) => {
      initialVotes[m.id] = false;
    });
    setPendingProposal({
      spot: proposalSpot,
      payment: proposalPayment,
      votes: initialVotes,
    });
    setProposalOpen(false);
    pushMessage({
      name: "시스템",
      body: `제안: 승차 위치 → ${proposalSpot}, 결제 → ${proposalPayment}. 동의해 주세요.`,
      time: nowTime(),
      variant: "system",
    });
  };

  const agreeCount = pendingProposal
    ? Object.values(pendingProposal.votes).filter(Boolean).length
    : 0;

  const vote = (memberId: string) => {
    setPendingProposal((prev) => {
      if (!prev) return null;
      const nextVotes = { ...prev.votes, [memberId]: true };
      const count = Object.values(nextVotes).filter(Boolean).length;
      if (majorityReached(count, voterTotal)) {
        const { spot, payment } = prev;
        setLiveSpot(spot);
        setLivePayment(payment);
        pushMessage({
          name: "시스템",
          body: `과반수 동의로 승차 위치·결제 방식이 변경되었습니다. (${count}/${voterTotal}명 동의)`,
          time: nowTime(),
          variant: "system",
        });
        return null;
      }
      return { ...prev, votes: nextVotes };
    });
  };

  const getAvailabilityColor = (current: number, max: number) => {
    const ratio = current / max;
    if (ratio >= 1) return "bg-gray-100 text-gray-500";
    if (ratio >= 0.75) return "bg-yellow-100 text-yellow-700";
    return "bg-green-100 text-green-700";
  };

  return (
    <div className="h-full bg-white flex flex-col">
      <div className="px-6 pt-16 pb-4 border-b border-gray-100">
        <button
          onClick={() => {
            if (selectedParty) {
              setSelectedParty(null);
            } else {
              onBack();
            }
          }}
          className="mb-4 -ml-2 w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
        <div>
          <h1 className="text-2xl mb-2" style={{ fontWeight: 700 }}>
            택시 팟 구하기
          </h1>
          <p className="text-gray-500">
            {from} → {to}
          </p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!selectedParty ? (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 overflow-y-auto px-6 py-6"
          >
            <div className="mb-6">
              <h3 className="text-lg mb-2" style={{ fontWeight: 700 }}>
                시간대 선택
              </h3>
              <p className="text-gray-500">원하는 출발 시간을 선택하세요</p>
            </div>

            <div className="space-y-3">
              {partyData.map((party, index) => {
                const isFull = party.currentUsers >= party.maxUsers;

                return (
                  <motion.button
                    key={party.time}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => !isFull && setSelectedParty(party)}
                    disabled={isFull}
                    className={`w-full rounded-2xl p-5 transition-all ${
                      isFull
                        ? "bg-gray-50 opacity-60"
                        : "bg-gray-50 hover:bg-gray-100 active:scale-98"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className="text-2xl" style={{ fontWeight: 800 }}>
                          {party.time}
                        </div>
                        <div
                          className={`px-3 py-1 rounded-full text-xs ${getAvailabilityColor(party.currentUsers, party.maxUsers)}`}
                          style={{ fontWeight: 700 }}
                        >
                          {isFull ? "마감" : `${party.currentUsers}/${party.maxUsers}명`}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <MapPin size={16} className="text-gray-400" />
                        <span>{party.spot}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <CreditCard size={16} className="text-gray-400" />
                          <span>{party.payment}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <UserCircle size={16} className="text-gray-400" />
                          <span>{party.gender}</span>
                        </div>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="chat"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="flex-1 flex flex-col min-h-0"
          >
            <div className="bg-gradient-to-br from-[#3182F6] to-[#1e5fcc] text-white px-6 py-6 shrink-0">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Clock size={24} />
                </div>
                <div>
                  <div className="text-sm opacity-90">출발 시간</div>
                  <h3 className="text-2xl" style={{ fontWeight: 800 }}>
                    {selectedParty.time}
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-white/15 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1 opacity-75">
                    <MapPin size={14} />
                    <div className="text-xs">승차 위치</div>
                  </div>
                  <div style={{ fontWeight: 700 }}>{liveSpot}</div>
                </div>

                <div className="bg-white/15 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1 opacity-75">
                    <Users size={14} />
                    <div className="text-xs">참여 인원</div>
                  </div>
                  <div style={{ fontWeight: 700 }}>
                    {selectedParty.currentUsers}/{selectedParty.maxUsers}명
                  </div>
                </div>

                <div className="bg-white/15 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1 opacity-75">
                    <CreditCard size={14} />
                    <div className="text-xs">결제 방식</div>
                  </div>
                  <div style={{ fontWeight: 700 }}>{livePayment}</div>
                </div>

                <div className="bg-white/15 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1 opacity-75">
                    <UserCircle size={14} />
                    <div className="text-xs">팟 구성</div>
                  </div>
                  <div style={{ fontWeight: 700 }}>{selectedParty.gender}</div>
                </div>
              </div>
            </div>

            {chatJoined && (
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-gray-200 bg-white px-4 py-2.5">
                <span className="text-sm text-gray-600" style={{ fontWeight: 600 }}>
                  채팅방
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setProposalSpot(liveSpot);
                    setProposalPayment(livePayment);
                    setProposalOpen(true);
                  }}
                  disabled={!!pendingProposal}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs text-amber-900 ring-1 ring-amber-200/80 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
                  style={{ fontWeight: 700 }}
                >
                  <Lightbulb size={14} />
                  제안하기
                </button>
              </div>
            )}

            <div className="flex-1 min-h-0 bg-gradient-to-b from-gray-50 to-gray-100 overflow-y-auto p-6">
              <div className="space-y-4">
                {messages.map((msg) => (
                  <div key={msg.id} className="flex gap-3">
                    {msg.variant === "system" ? (
                      <div className="w-full">
                        <div className="mx-auto max-w-[95%] rounded-2xl border border-dashed border-gray-300 bg-white/90 px-4 py-3 text-center text-sm text-gray-700">
                          {msg.body}
                        </div>
                        <div className="mt-1 text-center text-xs text-gray-500">{msg.time}</div>
                      </div>
                    ) : msg.variant === "me" ? (
                      <div className="ml-auto flex max-w-[85%] flex-row-reverse gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-800 text-sm text-white" style={{ fontWeight: 700 }}>
                          나
                        </div>
                        <div>
                          <div className="rounded-2xl rounded-tr-sm bg-[#3182F6] p-4 text-white shadow-sm">
                            <p className="text-sm">{msg.body}</p>
                          </div>
                          <div className="mt-1.5 mr-3 text-right text-xs text-gray-500">{msg.time}</div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3182F6] text-sm text-white" style={{ fontWeight: 700 }}>
                          {msg.name.replace(/참여자/, "")}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="rounded-2xl rounded-tl-sm bg-white p-4 shadow-sm">
                            <div className="mb-1.5 text-sm" style={{ fontWeight: 700 }}>
                              {msg.name}
                            </div>
                            <p className="text-sm text-gray-700">{msg.body}</p>
                          </div>
                          <div className="mt-1.5 ml-3 text-xs text-gray-500">{msg.time}</div>
                        </div>
                      </>
                    )}
                  </div>
                ))}

                {pendingProposal && (
                  <div className="rounded-2xl border border-blue-200 bg-white p-4 shadow-sm">
                    <div className="mb-3 text-sm" style={{ fontWeight: 700 }}>
                      진행 중인 제안
                    </div>
                    <div className="mb-2 text-sm text-gray-700">
                      <span className="text-gray-500">승차 위치 </span>
                      <span style={{ fontWeight: 600 }}>{pendingProposal.spot}</span>
                    </div>
                    <div className="mb-4 text-sm text-gray-700">
                      <span className="text-gray-500">결제 </span>
                      <span style={{ fontWeight: 600 }}>{pendingProposal.payment}</span>
                    </div>
                    <div className="mb-2 text-xs text-gray-500">
                      동의 {agreeCount}/{voterTotal}명 · 과반수 반영:{" "}
                      {Math.floor(voterTotal / 2) + 1}명 이상 동의 필요
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {members.map((m) => (
                        <div key={m.id} className="flex flex-col gap-1">
                          <button
                            type="button"
                            disabled={!!pendingProposal.votes[m.id]}
                            onClick={() => vote(m.id)}
                            className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs transition-colors ${
                              pendingProposal.votes[m.id]
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                            } disabled:cursor-default`}
                            style={{ fontWeight: 600 }}
                          >
                            {pendingProposal.votes[m.id] ? <Check size={14} /> : null}
                            {m.label} 동의
                          </button>
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 text-[10px] leading-relaxed text-gray-400">
                      과반수(참여 인원의 절반 초과)가 동의하면 상단 승차 위치·결제가 바로 반영됩니다.
                    </p>
                  </div>
                )}

                {!chatJoined && (
                  <div className="text-center mt-6">
                    <button
                      type="button"
                      onClick={handleJoinChat}
                      className="inline-block rounded-full border border-gray-200 bg-white px-6 py-3 text-sm shadow-sm transition-colors hover:bg-gray-50 active:scale-[0.99]"
                      style={{ fontWeight: 600 }}
                    >
                      채팅방에 참여하시겠습니까?
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="shrink-0 border-t border-gray-200 bg-white p-5">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendChat()}
                  disabled={!chatJoined}
                  placeholder={chatJoined ? "메시지를 입력하세요..." : "먼저 채팅방에 참여해 주세요"}
                  className="flex-1 rounded-full bg-gray-100 px-5 py-4 text-base focus:outline-none focus:ring-2 focus:ring-[#3182F6] disabled:cursor-not-allowed disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={sendChat}
                  disabled={!chatJoined || !draft.trim()}
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-[#3182F6] text-white shadow-lg transition-all hover:bg-[#1e5fcc] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send size={22} />
                </button>
              </div>
            </div>

            <AnimatePresence>
              {proposalOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center p-4"
                  onClick={() => setProposalOpen(false)}
                >
                  <motion.div
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 20, opacity: 0 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <h4 className="text-lg" style={{ fontWeight: 700 }}>
                        승차·결제 제안
                      </h4>
                      <button
                        type="button"
                        onClick={() => setProposalOpen(false)}
                        className="rounded-full p-2 hover:bg-gray-100"
                        aria-label="닫기"
                      >
                        <X size={20} />
                      </button>
                    </div>
                    <label className="mb-2 block text-xs text-gray-500">승차 위치</label>
                    <select
                      value={proposalSpot}
                      onChange={(e) => setProposalSpot(e.target.value)}
                      className="mb-4 w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm"
                    >
                      {SPOT_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <label className="mb-2 block text-xs text-gray-500">결제 방식</label>
                    <select
                      value={proposalPayment}
                      onChange={(e) => setProposalPayment(e.target.value)}
                      className="mb-6 w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm"
                    >
                      {PAYMENT_OPTIONS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={submitProposal}
                      className="w-full rounded-2xl bg-[#3182F6] py-4 text-white shadow-md transition-colors hover:bg-[#1e5fcc]"
                      style={{ fontWeight: 700 }}
                    >
                      채팅방에 제안 올리기
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
