import { useEffect, useState } from "react";
import client from "../api/client";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function EditCompanyModal({ open, onClose, sellerProfile }) {
  const { updateSellerProfile } = useAuth();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    companyName: "",
    companyCategory: "",
    companyDescription: "",
    companyPhone: "",
    companyEmail: "",
    companyWebsite: "",
    address: {
      line1: "",
      line2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "",
    },
  });

  useEffect(() => {
    if (!open) return;

    const p = sellerProfile || {};

    setForm({
      companyName: p.companyName || "",
      companyCategory: p.companyCategory || "",
      companyDescription: p.companyDescription || "",
      companyPhone: p.companyPhone || "",
      companyEmail: p.companyEmail || "",
      companyWebsite: p.companyWebsite || "",
      address: {
        line1: p.address?.line1 || "",
        line2: p.address?.line2 || "",
        city: p.address?.city || "",
        state: p.address?.state || "",
        postalCode: p.address?.postalCode || "",
        country: p.address?.country || "",
      },
    });
  }, [open, sellerProfile]);

  const save = async () => {
    try {
      setLoading(true);

      const { data } = await client.put("/users/seller/profile", form);

      updateSellerProfile(data.sellerProfile);

      toast.success("Company profile updated");

      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold mb-6">Edit Company Profile</h2>

        <div className="space-y-4">
          <input
            className="w-full border rounded-lg p-3"
            placeholder="Company Name"
            value={form.companyName}
            onChange={(e) =>
              setForm({
                ...form,
                companyName: e.target.value,
              })
            }
          />

          <input
            className="w-full border rounded-lg p-3"
            placeholder="Company Category"
            value={form.companyCategory}
            onChange={(e) =>
              setForm({
                ...form,
                companyCategory: e.target.value,
              })
            }
          />

          <textarea
            rows={4}
            className="w-full border rounded-lg p-3"
            placeholder="Description"
            value={form.companyDescription}
            onChange={(e) =>
              setForm({
                ...form,
                companyDescription: e.target.value,
              })
            }
          />

          <input
            className="w-full border rounded-lg p-3"
            placeholder="Phone"
            value={form.companyPhone}
            onChange={(e) =>
              setForm({
                ...form,
                companyPhone: e.target.value,
              })
            }
          />

          <input
            className="w-full border rounded-lg p-3"
            placeholder="Email"
            value={form.companyEmail}
            onChange={(e) =>
              setForm({
                ...form,
                companyEmail: e.target.value,
              })
            }
          />

          <input
            className="w-full border rounded-lg p-3"
            placeholder="Website"
            value={form.companyWebsite}
            onChange={(e) =>
              setForm({
                ...form,
                companyWebsite: e.target.value,
              })
            }
          />

          <hr />

          <h3 className="font-semibold text-lg">Address</h3>

          <input
            className="w-full border rounded-lg p-3"
            placeholder="Address Line 1"
            value={form.address.line1}
            onChange={(e) =>
              setForm({
                ...form,
                address: {
                  ...form.address,
                  line1: e.target.value,
                },
              })
            }
          />

          <input
            className="w-full border rounded-lg p-3"
            placeholder="Address Line 2"
            value={form.address.line2}
            onChange={(e) =>
              setForm({
                ...form,
                address: {
                  ...form.address,
                  line2: e.target.value,
                },
              })
            }
          />
          <div className="grid grid-cols-2 gap-4">
            <input
              className="border rounded-lg p-3"
              placeholder="City"
              value={form.address.city}
              onChange={(e) =>
                setForm({
                  ...form,
                  address: {
                    ...form.address,
                    city: e.target.value,
                  },
                })
              }
            />

            <input
              className="border rounded-lg p-3"
              placeholder="State"
              value={form.address.state}
              onChange={(e) =>
                setForm({
                  ...form,
                  address: {
                    ...form.address,
                    state: e.target.value,
                  },
                })
              }
            />

            <input
              className="border rounded-lg p-3"
              placeholder="Postal Code"
              value={form.address.postalCode}
              onChange={(e) =>
                setForm({
                  ...form,
                  address: {
                    ...form.address,
                    postalCode: e.target.value,
                  },
                })
              }
            />

            <input
              className="border rounded-lg p-3"
              placeholder="Country"
              value={form.address.country}
              onChange={(e) =>
                setForm({
                  ...form,
                  address: {
                    ...form.address,
                    country: e.target.value,
                  },
                })
              }
            />
          </div>

          <div className="flex justify-end gap-3 pt-6">
            <button onClick={onClose} className="px-5 py-2 border rounded-lg">
              Cancel
            </button>

            <button
              onClick={save}
              disabled={loading}
              className="px-5 py-2 bg-black text-white rounded-lg"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
