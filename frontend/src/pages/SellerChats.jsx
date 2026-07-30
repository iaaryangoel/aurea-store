import { useEffect, useState } from "react";
import client from "../api/client";
import { Link } from "react-router-dom";
import socket from "../socket/socket";

export default function SellerChats() {
  const [chats, setChats] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    loadChats();

    const reload = () => {
      loadChats();
    };

    socket.on("newChatNotification", reload);
    socket.on("chatListUpdated", loadChats);
    return () => {
      socket.off("newChatNotification", reload);
    };
  }, []);

  const loadChats = async () => {
    const { data } = await client.get("/chats/seller");
    const sortedChats = [...data].sort(
      (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt),
    );

    setChats(sortedChats);
  };

  const filteredChats = chats.filter((chat) => {
    if (filter === "active") {
      return ["Pending", "Offer Sent", "Negotiating", "Accepted"].includes(
        chat.status,
      );
    }

    if (filter === "accepted") {
      return chat.status === "Completed";
    }

    if (filter === "closed") {
      return chat.status === "Closed";
    }

    return true;
  });
  return (
    <div>
      <h2 className="font-display text-2xl mb-6">Personalization Requests</h2>

      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-2 rounded-full border ${
            filter === "all"
              ? "bg-black text-white"
              : "bg-white hover:bg-neutral-100"
          }`}
        >
          All
        </button>

        <button
          onClick={() => setFilter("active")}
          className={`px-4 py-2 rounded-full border ${
            filter === "active"
              ? "bg-black text-white"
              : "bg-white hover:bg-neutral-100"
          }`}
        >
          Active
        </button>

        <button
          onClick={() => setFilter("closed")}
          className={`px-4 py-2 rounded-full border ${
            filter === "closed"
              ? "bg-black text-white"
              : "bg-white hover:bg-neutral-100"
          }`}
        >
          Closed
        </button>

        <button
          onClick={() => setFilter("accepted")}
          className={`px-4 py-2 rounded-full border ${
            filter === "accepted"
              ? "bg-black text-white"
              : "bg-white hover:bg-neutral-100"
          }`}
        >
          Accepted
        </button>
      </div>

      {filteredChats.length === 0 && (
        <div className="bg-white border rounded-xl p-8 text-center text-neutral-500">
          No personalization requests yet.
        </div>
      )}

      <div className="space-y-4">
        {filteredChats.map((chat) => (
          <div
            key={chat._id}
            className={`bg-white border rounded-xl p-5 flex justify-between items-center  ${
              chat.status === "Pending"
                ? "border-red-500"
                : "border-neutral-200"
            }`}
          >
            <div>
              <p className="font-semibold">{chat.product?.title}</p>

              <p className="text-sm text-neutral-500">
                Customer : {chat.customer?.name}
              </p>

              <p className="text-sm mt-2">
                Status :
                <span className="font-medium ml-2 capitalize">
                  {chat.status === "Completed" ? "Accepted" : chat.status}
                </span>
              </p>
            </div>

            <Link
              to={`/seller/chat/${chat._id}`}
              className="bg-brand text-white px-5 py-2 rounded-full"
            >
              Open Chat
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
