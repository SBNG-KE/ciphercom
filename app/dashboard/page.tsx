"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CryptoJS from "crypto-js";
import { generateAESKey, encryptMessage, decryptMessage } from "@/lib/aes";
import { loadPrivateKeyLocally } from "@/lib/rsa"; // still used for RSA key decrypts

interface Message {
  id: string;
  sender_id: string;
  recipient_id: string;
  ciphertext: string;
  iv: string;
  created_at: string;
}

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; username: string } | null>(null);
  const [recipientId, setRecipientId] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [aesKey, setAesKey] = useState<string | null>(null);

  
  // --- Fetch and import any shared AES keys ---
  async function fetchAndImportSharedKeys() {
    if (!user) return;
    const res = await fetch("/api/get-keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipient_id: user.id }),
    });
    if (!res.ok) return;

    const data = await res.json();
    const shares = data.keys || [];
    if (shares.length === 0) return;

    const myPrivate = await loadPrivateKeyLocally();
    if (!myPrivate) {
      console.warn("No local private RSA key found.");
      return;
    }

    for (const share of shares) {
      try {
        const encryptedBuf = Uint8Array.from(
          atob(share.encrypted_key),
          (c) => c.charCodeAt(0)
        );
        const decrypted = await crypto.subtle.decrypt(
          { name: "RSA-OAEP" },
          myPrivate,
          encryptedBuf
        );
        const aesKeyBase64 = new TextDecoder().decode(decrypted);
        localStorage.setItem("ciphercom_aes_key", aesKeyBase64);
        setAesKey(aesKeyBase64);

        // ✅ Mark key as consumed
        await fetch("/api/consume-key", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ share_id: share.id }),
        });
      } catch (err) {
        console.error("Failed to import shared key", err);
      }
    }
    await loadMessages();
  }

  // --- Initialize user + AES key ---
  useEffect(() => {
  let cancelled = false;

  async function init() {
    const saved = localStorage.getItem("ciphercom_user");
    if (!saved) {
      router.push("/");
      return;
    }
    const userData = JSON.parse(saved);
    if (!cancelled) setUser(userData);

    // --- use fixed AES key for testing ---
    // 32 random bytes encoded in Base64
const TEST_KEY = "w7ZxH2R5+uJ6FQ3tPQ8Xm4ZbF4u/1uZ1LZ7eX9v6Zk0=";
    localStorage.setItem("ciphercom_aes_key", TEST_KEY);
    if (!cancelled) setAesKey(TEST_KEY);
  }

  init();
  return () => { cancelled = true; };
}, [router]);



  // --- Load messages ---
  async function loadMessages() {
    if (!user) return;
    const res = await fetch("/api/inbox", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: user.id }),
    });
    const data = await res.json();
    if (res.ok && data.messages) setMessages(data.messages);
  }

  useEffect(() => {
    if (!user) return;
    (async () => {
      await loadMessages();
      await fetchAndImportSharedKeys();
    })();
  }, [user]);

  // --- Send AES-encrypted message ---
  async function sendMessage() {
    if (!text.trim() || !recipientId.trim() || !user || !aesKey) return;
    const { ciphertext, iv } = encryptMessage(text, aesKey);

    await fetch("/api/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sender_id: user.id,
        recipient_id: recipientId,
        ciphertext,
        iv,
      }),
    });

    setText("");
    await loadMessages();
  }

  // --- Try decrypt message ---
  async function tryDecrypt(msg: Message) {
    if (!aesKey) return "[key missing]";
    return decryptMessage(msg.ciphertext, msg.iv, aesKey);
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-3xl mx-auto bg-gray-900 p-6 rounded-2xl shadow-lg">
        <h2 className="text-xl font-semibold mb-3">🔒 CipherCom Secure Chat</h2>

        <div className="mb-4 flex gap-2 items-center">
          <input
            placeholder="Recipient ID"
            value={recipientId}
            onChange={(e) => setRecipientId(e.target.value)}
            className="flex-1 p-2 bg-gray-800 rounded border border-gray-700"
          />
          <button
            onClick={() => alert("Key sharing temporarily disabled (AES now local).")}
            className="bg-green-700 px-3 py-2 rounded"
          >
            Share Key
          </button>
          <button onClick={loadMessages} className="bg-gray-700 px-3 py-2 rounded">
            Refresh
          </button>
        </div>

        <div className="h-[50vh] overflow-y-auto bg-gray-800 p-3 rounded mb-4">
          {messages.length === 0 ? (
            <p className="text-gray-400">No messages yet.</p>
          ) : (
            messages.map((m) => (
              <DecryptedRow
                key={m.id}
                m={m}
                tryDecrypt={tryDecrypt}
                userId={user.id}
              />
            ))
          )}
        </div>

        <div className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 p-2 bg-gray-800 rounded border border-gray-700"
          />
          <button onClick={sendMessage} className="bg-blue-600 px-4 py-2 rounded">
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

function DecryptedRow({
  m,
  tryDecrypt,
  userId,
}: {
  m: Message;
  tryDecrypt: (m: Message) => Promise<string>;
  userId: string;
}) {
  const [plain, setPlain] = useState<string>("Decrypting...");
  useEffect(() => {
    tryDecrypt(m).then(setPlain);
  }, [m, tryDecrypt]);

  return (
    <div
      className={`mb-2 p-2 rounded ${
        m.sender_id === userId ? "bg-blue-700 text-right" : "bg-gray-700 text-left"
      }`}
    >
      <div className="text-xs text-gray-300 mb-1">
        {m.sender_id === userId ? "You" : m.sender_id}
      </div>
      <div>{plain}</div>
      <div className="text-xs text-gray-400 mt-1">
        {new Date(m.created_at).toLocaleTimeString()}
      </div>
    </div>
  );
}
