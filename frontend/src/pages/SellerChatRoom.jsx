import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import client from "../api/client";
import toast from "react-hot-toast";
import socket from "../socket/socket";
export default function SellerChatRoom() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [offer, setOffer] = useState(null);
  const [creatingNewOffer, setCreatingNewOffer] = useState(false);
  const [text, setText] = useState("");

  // Offer fields
  const [summary, setSummary] = useState("");
  const [extraPrice, setExtraPrice] = useState("");
  const [deliveryDays, setDeliveryDays] = useState("");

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
    try {
      const { data } = await client.get(`/chats/${id}`);

      setChat(data.chat);
      setMessages(data.messages);
      setOffer(data.offer);
    } catch (err) {
      console.log(err);
    }
  };

  const dismantle = async () => {
    if (!confirm("Permanently dismantle this chat?")) return;

    await client.put(`/chats/${id}/dismantle`);

    toast.success("Chat dismantled");

    load();
  };

  const sendMessage = async () => {
    if (!text.trim()) return;

    await client.post(`/chats/${id}/message`, {
      text,
    });

    setText("");
  };

  const createOffer = async () => {
    try {
      await client.post(`/offers/${id}`, {
        summary,
        extraPrice: Number(extraPrice),
        estimatedDelivery: Number(deliveryDays),
      });

      toast.success("Offer sent");
      setCreatingNewOffer(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const askFinish = async () => {
    try {
      await client.put(`/offers/${offer._id}/seller-decision`, {
        decision: "Finish",
      });

      toast.success("Finish request sent");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const askContinue = async () => {
    try {
      await client.put(`/offers/${offer._id}/seller-decision`, {
        decision: "Continue",
      });

      toast.success("Continue request sent");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const closeChat = async () => {
    if (!confirm("Leave this chat?")) return;

    await client.put(`/chats/${id}/close`);

    toast.success("Chat closed");

    navigate("/seller/chats");
  };

  if (!chat) return <div className="p-10">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="bg-white rounded-xl border">
        {/* Header */}

        <div className="border-b p-5 flex justify-between items-center">
          <div>
            <h2 className="font-display text-2xl">{chat.product.title}</h2>

            <p className="text-sm text-neutral-500">
              Customer : {chat.customer.name}
            </p>

            <p className="text-sm text-neutral-500">Status : {chat.status}</p>
          </div>

          {chat.status !== "Closed" && (
            <button
              onClick={closeChat}
              className="px-4 py-2 rounded bg-red-500 text-white"
            >
              Leave Chat
            </button>
          )}
          <button
            onClick={dismantle}
            className="bg-red-700 text-white px-4 py-2 rounded"
          >
            Dismantle Chat
          </button>
        </div>

        {/* Messages */}

        <div className="h-[450px] overflow-y-auto p-5">
          {messages.length === 0 && (
            <div className="text-neutral-400">No messages yet.</div>
          )}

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
                  String(m.sender._id) === String(chat.seller._id)
                    ? "text-right"
                    : ""
                }`}
              >
                <div
                  className={`inline-block px-4 py-2 rounded-xl ${
                    String(m.sender._id) === String(chat.seller._id)
                      ? "bg-brand text-white"
                      : "bg-neutral-200"
                  }`}
                >
                  <div className="text-xs opacity-70 mb-1">{m.sender.name}</div>

                  {m.message}
                </div>
              </div>
            );
          })}
        </div>

        {/* Send message */}

        {chat.status !== "Closed" && chat.status !== "Dismantled" && (
          <div className="border-t p-4 flex gap-2">
            <input
              className="flex-1 border rounded px-3 py-2"
              placeholder="Type message..."
              value={text}
              onChange={(e) => setText(e.target.value)}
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

      {/* Offer */}

      {chat.status === "Dismantled" ? (
        <div className="mt-6 bg-yellow-100 border border-yellow-400 rounded-xl p-5 text-center">
          <h3 className="font-bold text-xl">⚠ CHAT DISMANTLED</h3>

          <p className="mt-3">This conversation has been permanently closed.</p>

          <p>You may now leave the chat.</p>
        </div>
      ) : offer && !creatingNewOffer ? (
        <div className="mt-6 bg-green-50 border border-green-300 rounded-xl p-5">
          <h3 className="font-bold mb-2">Customization Offer</h3>

          <p>{offer.summary}</p>

          <p className="mt-2">Extra Price : ₹{offer.extraPrice}</p>

          <p>Delivery : {offer.estimatedDelivery} days</p>

          <p className="mt-2 font-medium">Status : {offer.status}</p>

          {/* CUSTOMER REJECTED */}

          {offer.status === "Rejected" && (
            <div className="mt-5 p-4 bg-yellow-50 rounded-lg border">
              <p className="mb-3">Customer rejected this offer.</p>

              <button
                onClick={() => {
                  setCreatingNewOffer(true);

                  setSummary("");
                  setExtraPrice("");
                  setDeliveryDays("");
                }}
                className="bg-brand text-white px-5 py-2 rounded"
              >
                Create New Offer
              </button>
            </div>
          )}

          {/* CUSTOMER ACCEPTED */}

          {offer.status === "Accepted" && offer.sellerDecision === "None" && (
            <div className="mt-5 border-t pt-4">
              <p className="mb-3 font-medium">Customer accepted the offer.</p>

              <div className="flex gap-3">
                <button
                  onClick={askFinish}
                  className="bg-green-600 text-white px-5 py-2 rounded"
                >
                  Finish Chat
                </button>

                <button
                  onClick={askContinue}
                  className="bg-yellow-500 text-white px-5 py-2 rounded"
                >
                  Continue Chat
                </button>
              </div>
            </div>
          )}

          {/* WAITING */}

          {offer.sellerDecision === "Finish" &&
            offer.customerDecision === "None" && (
              <div className="mt-5 text-green-700 font-medium">
                Waiting for customer to confirm finishing...
              </div>
            )}

          {offer.sellerDecision === "Continue" &&
            offer.customerDecision === "None" && (
              <div className="mt-5 text-blue-700 font-medium">
                Waiting for customer response...
              </div>
            )}

          {offer.status === "Completed" && (
            <div className="mt-5 text-green-700 font-semibold">
              ✔ Deal Completed
            </div>
          )}
        </div>
      ) : (
        chat.status !== "Closed" &&
        chat.status !== "Dismantled" && (
          <div className="mt-6 bg-white border rounded-xl p-5">
            <h3 className="font-display text-xl mb-4">Create Offer</h3>

            <textarea
              className="w-full border rounded p-3 mb-3"
              rows={4}
              placeholder="Customization details"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />

            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                className="border rounded px-3 py-2"
                placeholder="Extra Price"
                value={extraPrice}
                onChange={(e) => setExtraPrice(e.target.value)}
              />

              <input
                type="number"
                className="border rounded px-3 py-2"
                placeholder="Delivery Days"
                value={deliveryDays}
                onChange={(e) => setDeliveryDays(e.target.value)}
              />
            </div>

            <button
              onClick={createOffer}
              className="mt-4 bg-brand text-white px-5 py-2 rounded"
            >
              Send Offer
            </button>
          </div>
        )
      )}
    </div>
  );
}
