import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import client from "../api/client";
import toast from "react-hot-toast";
import socket from "../socket/socket";
export default function CustomerChatRoom() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refresh } = useCart();

  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [offer, setOffer] = useState(null);
  const [text, setText] = useState("");

  useEffect(() => {
    load();

    socket.emit("joinChat", id);

    socket.on("receiveMessage", (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on("offerUpdated", () => {
      load();
    });

    socket.on("notification", (data) => {
      toast.success(`${data.title}\n${data.message}`);
    });

    return () => {
      socket.emit("leaveChat", id);
      socket.off("receiveMessage");
      socket.off("offerUpdated");
      socket.off("notification");
    };
  }, [id]);

  const load = async () => {
    const { data } = await client.get(`/chats/${id}`);

    setChat(data.chat);
    setMessages(data.messages);
    setOffer(data.offer);
  };

  const sendMessage = async () => {
    if (!text.trim()) return;

    await client.post(`/chats/${id}/message`, {
      text,
    });

    setText("");
  };

  const acceptOffer = async () => {
    await client.put(`/offers/${offer._id}/accept`);

    await refresh();

    toast.success("Offer accepted");
  };

  const rejectOffer = async () => {
    await client.put(`/offers/${offer._id}/reject`);

    toast.success("Offer rejected");
  };

  const chooseFinish = async () => {
    try {
      await client.put(`/offers/${offer._id}/customer-decision`, {
        decision: "Finish",
      });

      await refresh();

      toast.success("Deal completed");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const chooseContinue = async () => {
    try {
      await client.put(`/offers/${offer._id}/customer-decision`, {
        decision: "Continue",
      });

      toast.success("Continuing discussion");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const closeChat = async () => {
    if (!confirm("Leave chat?")) return;

    await client.put(`/chats/${id}/close`);

    navigate("/chats");
  };

  if (!chat) return <div className="p-10">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="bg-white rounded-xl border">
        <div className="border-b p-5 flex justify-between">
          <div>
            <h2 className="font-display text-2xl">{chat.product.title}</h2>

            <p className="text-neutral-500">Seller : {chat.seller.name}</p>

            <p>Status : {chat.status}</p>
          </div>

          {chat.status !== "Dismantled" && (
            <button
              onClick={closeChat}
              className="bg-red-500 text-white px-4 py-2 rounded"
            >
              Leave Chat
            </button>
          )}
        </div>

        <div className="h-[450px] overflow-y-auto p-5">
          {messages.map((m) => {
            if (m.type === "system") {
              return (
                <div key={m._id} className="flex justify-center my-4">
                  <div className="bg-yellow-100 border border-yellow-300 text-yellow-800 px-4 py-2 rounded-full text-sm">
                    {m.message}
                  </div>
                </div>
              );
            }

            return (
              <div
                key={m._id}
                className={`mb-4 ${
                  String(m.sender._id) === String(chat.customer._id)
                    ? "text-right"
                    : ""
                }`}
              >
                <div
                  className={`inline-block px-4 py-2 rounded-xl ${
                    String(m.sender._id) === String(chat.customer._id)
                      ? "bg-brand text-white"
                      : "bg-neutral-200"
                  }`}
                >
                  <div className="text-xs opacity-70">{m.sender.name}</div>

                  {m.message}
                </div>
              </div>
            );
          })}
        </div>

        {chat.status !== "Closed" &&
          chat.status !== "Completed" &&
          chat.status !== "Dismantled" && (
            <div className="border-t p-4 flex gap-2">
              <input
                className="flex-1 border rounded px-3 py-2"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type message..."
              />

              <button
                onClick={sendMessage}
                className="bg-brand text-white px-5 rounded"
              >
                Send
              </button>
            </div>
          )}
      </div>

      {chat.status === "Dismantled" ? (
        <div className="mt-6 bg-yellow-100 border border-yellow-400 rounded-xl p-5 text-center">
          <h3 className="font-bold text-xl">⚠ CHAT DISMANTLED</h3>

          <p className="mt-3">Seller has closed this customization request.</p>

          <p>You may now leave the chat.</p>
        </div>
      ) : (
        offer && (
          <div className="mt-6 bg-green-50 border rounded-xl p-5">
            <h3 className="font-bold text-lg mb-3">Seller Offer</h3>

            <p>{offer.summary}</p>

            <p className="mt-2">Extra Price : ₹{offer.extraPrice}</p>

            <p>Delivery : {offer.estimatedDelivery} days</p>

            <p className="mt-3 font-medium">Status : {offer.status}</p>

            {/* Customer has not yet accepted */}

            {offer.status === "Pending" && (
              <div className="flex gap-3 mt-5">
                <button
                  onClick={acceptOffer}
                  className="bg-green-600 text-white px-5 py-2 rounded"
                >
                  Accept Offer
                </button>

                <button
                  onClick={rejectOffer}
                  className="bg-red-600 text-white px-5 py-2 rounded"
                >
                  Reject Offer
                </button>
              </div>
            )}

            {/* Seller wants to finish */}

            {offer.status === "Accepted" &&
              offer.sellerDecision === "Finish" &&
              offer.customerDecision === "None" && (
                <div className="mt-6 border-t pt-4">
                  <p className="font-medium mb-3">
                    Seller wants to finish this customization.
                  </p>

                  <div className="flex gap-3">
                    <button
                      onClick={chooseFinish}
                      className="bg-green-600 text-white px-5 py-2 rounded"
                    >
                      Finish Chat
                    </button>

                    <button
                      onClick={chooseContinue}
                      className="bg-yellow-500 text-white px-5 py-2 rounded"
                    >
                      Continue Chat
                    </button>
                  </div>
                </div>
              )}

            {/* Seller suggests continue */}

            {offer.status === "Accepted" &&
              offer.sellerDecision === "Continue" &&
              offer.customerDecision === "None" && (
                <div className="mt-6 border-t pt-4">
                  <p className="font-medium mb-3">
                    Seller suggests continuing the discussion.
                  </p>

                  <div className="flex gap-3">
                    <button
                      onClick={chooseContinue}
                      className="bg-blue-600 text-white px-5 py-2 rounded"
                    >
                      Continue Chat
                    </button>

                    <button
                      onClick={chooseFinish}
                      className="bg-green-600 text-white px-5 py-2 rounded"
                    >
                      Finish Chat
                    </button>
                  </div>
                </div>
              )}

            {/* Waiting */}

            {offer.status === "Accepted" && offer.sellerDecision === "None" && (
              <p className="mt-5 text-green-700">
                Offer accepted. Waiting for seller's final decision...
              </p>
            )}

            {/* Negotiation restarted */}

            {offer.status === "Pending" &&
              offer.sellerDecision === "None" &&
              offer.customerDecision === "None" && (
                <p className="mt-5 text-blue-700">Negotiation is active.</p>
              )}

            {/* Completed */}

            {offer.status === "Completed" && (
              <div className="mt-5 bg-green-100 border border-green-300 rounded-lg p-4">
                <p className="text-green-700 font-bold">✔ DEAL CLOSED</p>

                <p className="mt-2">
                  Your customized product has been added to your cart.
                </p>

                <p className="text-sm text-neutral-600 mt-2">
                  This customization request has been completed. You may now
                  leave the chat.
                </p>
              </div>
            )}

            {/* Rejected */}

            {offer.status === "Rejected" && (
              <p className="mt-5 text-red-600">
                Offer rejected. Seller may send another offer.
              </p>
            )}
          </div>
        )
      )}
    </div>
  );
}
