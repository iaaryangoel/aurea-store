import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import client from "../api/client";
import toast from "react-hot-toast";
import socket from "../socket/socket";

export default function Chat() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [offer, setOffer] = useState(null);
  const [text, setText] = useState("");

  useEffect(() => {
    loadChat();
  }, [id]);

  useEffect(() => {
    socket.emit("joinChat", id);

    socket.on("receiveMessage", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.off("receiveMessage");
    };
  }, [id]);

  const loadChat = async () => {
    try {
      const { data } = await client.get(`/chats/${id}`);

      setChat(data.chat);
      setMessages(data.messages);
      setOffer(data.offer);
    } catch (err) {
      toast.error("Unable to load chat");
    }
  };

  const sendMessage = async () => {
    if (!text.trim()) return;

    try {
      const { data } = await client.post(`/chats/${id}/message`, {
        text,
      });

      socket.emit("sendMessage", data);

      setText("");
    } catch (err) {
      toast.error("Message failed");
    }
  };

  const closeChat = async () => {
    if (!window.confirm("Leave this chat?")) return;

    try {
      await client.put(`/chats/${id}/close`);

      toast.success("Chat closed");

      navigate("/");
    } catch (err) {
      toast.error("Unable to close chat");
    }
  };

  if (!chat) return <div className="p-10">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="bg-white rounded-xl border shadow">
        <div className="border-b p-5">
          <h1 className="text-2xl font-bold">Personalization Chat</h1>

          <p className="text-sm text-gray-500 mt-1">
            Product : {chat.product.title}
          </p>

          <p className="text-sm">
            Status :{" "}
            <span className="capitalize font-medium">{chat.status}</span>
          </p>
        </div>

        <div className="h-[450px] overflow-y-auto p-5 space-y-3 bg-gray-50">
          {messages.map((m) => (
            <div key={m._id} className="bg-white rounded-lg p-3 border">
              <div className="text-xs text-gray-500">{m.sender?.name}</div>

              <div>{m.message}</div>
            </div>
          ))}
        </div>

        {offer && (
          <div className="border-t p-4 bg-yellow-50">
            <h3 className="font-semibold">Seller Offer</h3>

            <p>{offer.summary}</p>

            <p className="mt-1">Extra Price : ₹{offer.extraPrice}</p>

            <p>Delivery : {offer.estimatedDelivery}</p>
          </div>
        )}

        <div className="border-t p-4 flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type message..."
            className="flex-1 border rounded-lg px-4 py-2"
          />

          <button
            onClick={sendMessage}
            className="bg-brand text-white px-5 rounded-lg"
          >
            Send
          </button>
        </div>

        <div className="p-4">
          <button onClick={closeChat} className="text-red-500">
            Leave Chat
          </button>
        </div>
      </div>
    </div>
  );
}
