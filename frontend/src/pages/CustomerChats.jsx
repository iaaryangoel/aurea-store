import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";

export default function CustomerChats() {
  const [chats, setChats] = useState([]);

  useEffect(() => {
    client.get("/chats/customer").then((r) => {
      setChats(r.data);
    });
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="font-display text-3xl mb-6">My Personalization Chats</h1>

      {chats.length === 0 && (
        <div className="text-neutral-500">No personalization requests yet.</div>
      )}

      {chats.map((chat) => (
        <div
          key={chat._id}
          className="bg-white border rounded-xl p-5 mb-4 flex justify-between items-center"
        >
          <div>
            <h2 className="font-semibold text-lg">{chat.product.title}</h2>

            <p className="text-neutral-500">Seller : {chat.seller.name}</p>

            <p className="text-sm capitalize mt-1">Status : {chat.status}</p>
          </div>

          <Link
            to={`/chats/${chat._id}`}
            className="bg-brand text-white px-5 py-2 rounded"
          >
            Open Chat
          </Link>
        </div>
      ))}
    </div>
  );
}
