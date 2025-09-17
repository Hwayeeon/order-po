"use client";

import { useState, useEffect } from "react";
import { ShoppingCart, Plus, Minus, Trash2, MessageCircle } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ContactPerson {
  name: string;
  phone: string;
  role: string;
}

const contactPersons: ContactPerson[] = [
  {
    name: "Gita",
    phone: "6283878400300",
    role: "Panitia",
  },
];

export function Cart() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<ContactPerson>(
    contactPersons[0]
  );
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({ name: "", phone: "" });
  const { addToast } = useToast();
  const {
    items,
    updateQuantity,
    removeFromCart,
    clearCart,
    getTotalPrice,
    getTotalItems,
  } = useCart();

  // Auto-save customer data to localStorage
  useEffect(() => {
    const savedData = localStorage.getItem("lektor-customer-data");
    if (savedData) {
      try {
        const { name, phone } = JSON.parse(savedData);
        if (name) setCustomerName(name);
        if (phone) setCustomerPhone(phone);
      } catch (error) {
        console.warn("Failed to load saved customer data");
      }
    }
  }, []);

  // Save customer data when it changes
  useEffect(() => {
    if (customerName || customerPhone) {
      localStorage.setItem(
        "lektor-customer-data",
        JSON.stringify({
          name: customerName,
          phone: customerPhone,
        })
      );
    }
  }, [customerName, customerPhone]);

  const handleOrderClick = () => {
    if (items.length === 0) return;
    setErrors({ name: "", phone: "" });
    setShowOrderForm(true);
    setIsOpen(false); // Close cart dialog when opening form
  };

  const validateForm = () => {
    const newErrors = { name: "", phone: "" };

    if (!customerName.trim()) {
      newErrors.name = "Nama lengkap wajib diisi";
    } else if (customerName.trim().length < 2) {
      newErrors.name = "Nama minimal 2 karakter";
    }

    if (!customerPhone.trim()) {
      newErrors.phone = "Nomor telepon wajib diisi";
    } else {
      // More comprehensive phone validation
      const phoneRegex = /^(\+62|62|0)[\d\-\s()]{8,15}$/;
      const cleanPhone = customerPhone.trim().replace(/[\s\-()]/g, "");

      if (!phoneRegex.test(customerPhone.trim()) || cleanPhone.length < 9) {
        newErrors.phone =
          "Masukkan nomor HP Indonesia yang valid (08xxx atau +628xxx)";
      }
    }

    setErrors(newErrors);
    return !newErrors.name && !newErrors.phone;
  };

  const handleOrder = async () => {
    if (items.length === 0) return;

    if (!validateForm()) return;

    setIsSubmitting(true);

    const orderDetails = items
      .map(
        (item) =>
          `• ${item.name} x${item.quantity} = Rp ${(
            item.price * item.quantity
          ).toLocaleString()}`
      )
      .join("\n");

    const totalPrice = getTotalPrice();

    // Prepare data for Google Sheets
    const orderData = {
      detailPesanan: orderDetails,
      total: totalPrice,
      panitia: selectedContact.name,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
    };

    try {
      // Send order data to API
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        console.log("Order successfully recorded to Google Sheets");

        addToast({
          type: "success",
          title: "Pesanan Berhasil!",
          description:
            "Data pesanan telah disimpan dan akan dikirim ke WhatsApp",
        });

        // Prepare WhatsApp message
        const message = `Halo ${selectedContact.name}! Saya ingin memesan:

Nama: ${customerName}
No. HP: ${customerPhone}

${orderDetails}

Total: Rp ${totalPrice.toLocaleString()}

Mohon konfirmasi ketersediaan dan pengiriman. Terima kasih!`;

        const whatsappUrl = `https://wa.me/${
          selectedContact.phone
        }?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, "_blank");

        // Clear form and cart after ordering
        clearCart();
        setCustomerName("");
        setCustomerPhone("");
        setShowOrderForm(false);
        setIsOpen(false);

        // Clear saved data from localStorage
        localStorage.removeItem("lektor-customer-data");
      } else {
        const errorData = await response.json();
        console.error("Failed to record order:", errorData);

        addToast({
          type: "warning",
          title: "Pesanan Dikirim",
          description:
            "Pesanan dikirim ke WhatsApp, namun gagal disimpan ke sistem. Mohon informasikan kepada panitia.",
        });

        // Still proceed with WhatsApp even if Google Sheets fails
        const message = `Halo ${selectedContact.name}! Saya ingin memesan:

Nama: ${customerName}
No. HP: ${customerPhone}

${orderDetails}

Total: Rp ${totalPrice.toLocaleString()}

Mohon konfirmasi ketersediaan dan pengiriman. Terima kasih!`;

        const whatsappUrl = `https://wa.me/${
          selectedContact.phone
        }?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, "_blank");

        // Clear form and cart after ordering
        clearCart();
        setCustomerName("");
        setCustomerPhone("");
        setShowOrderForm(false);
        setIsOpen(false);

        // Clear saved data from localStorage
        localStorage.removeItem("lektor-customer-data");
      }
    } catch (error) {
      console.error("Error sending order:", error);

      addToast({
        type: "error",
        title: "Terjadi Kesalahan",
        description:
          "Pesanan tetap dikirim ke WhatsApp, namun ada masalah dengan sistem.",
      });

      // Fallback: still proceed with WhatsApp
      const message = `Halo ${selectedContact.name}! Saya ingin memesan:

Nama: ${customerName}
No. HP: ${customerPhone}

${orderDetails}

Total: Rp ${totalPrice.toLocaleString()}

Mohon konfirmasi ketersediaan dan pengiriman. Terima kasih!`;

      const whatsappUrl = `https://wa.me/${
        selectedContact.phone
      }?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, "_blank");

      // Clear form and cart after ordering
      clearCart();
      setCustomerName("");
      setCustomerPhone("");
      setShowOrderForm(false);
      setIsOpen(false);

      // Clear saved data from localStorage
      localStorage.removeItem("lektor-customer-data");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Cart Button */}
      <Dialog open={isOpen && !showOrderForm} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button
            size="icon"
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 h-12 w-12 sm:h-14 sm:w-14 rounded-full shadow-lg hover:shadow-xl z-40"
          >
            <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6" />
            {getTotalItems() > 0 && (
              <Badge className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 h-5 w-5 sm:h-6 sm:w-6 p-0 flex items-center justify-center bg-destructive text-destructive-foreground text-xs">
                {getTotalItems()}
              </Badge>
            )}
          </Button>
        </DialogTrigger>

        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0 w-[95vw] sm:w-full">
          <DialogHeader className="p-4 sm:p-6 pb-0">
            <DialogTitle className="text-xl sm:text-2xl font-bold">
              Keranjang Belanja
            </DialogTitle>
          </DialogHeader>

          {/* Cart Items - Scrollable Area */}
          <div className="flex-1 overflow-y-auto min-h-0 px-4 sm:px-6">
            {items.length === 0 ? (
              <div className="text-center py-8 sm:py-12 space-y-4">
                <ShoppingCart className="w-12 h-12 sm:w-16 sm:h-16 text-muted-foreground mx-auto" />
                <div className="space-y-2">
                  <p className="text-base sm:text-lg font-semibold">
                    Keranjang masih kosong
                  </p>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Tambahkan makanan untuk mulai memesan
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3 sm:space-y-4 pb-4">
                {items.map((item) => (
                  <Card key={item.id} className="overflow-hidden">
                    <CardContent className="p-3 sm:p-4">
                      <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 sm:w-16 sm:h-16 object-cover rounded-lg flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0 space-y-1">
                          <h3 className="font-semibold text-sm sm:text-base leading-tight">
                            {item.name}
                          </h3>
                          <p className="text-primary font-bold text-sm sm:text-base">
                            Rp {item.price.toLocaleString()}
                          </p>
                          <p className="text-xs sm:text-sm text-muted-foreground">
                            Subtotal: Rp{" "}
                            {(item.price * item.quantity).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 flex-shrink-0">
                          <div className="flex items-center gap-1 sm:gap-2">
                            <Button
                              size="icon"
                              variant="outline"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity - 1)
                              }
                              className="h-7 w-7 sm:h-8 sm:w-8"
                            >
                              <Minus className="w-3 h-3 sm:w-4 sm:h-4" />
                            </Button>
                            <div className="w-8 sm:w-12 text-center font-semibold bg-muted px-1 sm:px-2 py-1 rounded text-sm">
                              {item.quantity}
                            </div>
                            <Button
                              size="icon"
                              variant="outline"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                              className="h-7 w-7 sm:h-8 sm:w-8"
                            >
                              <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                            </Button>
                          </div>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => removeFromCart(item.id)}
                            className="h-7 w-7 sm:h-8 sm:w-8 text-destructive hover:text-destructive sm:ml-2"
                          >
                            <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {/* Scroll indicator for many items */}
                {items.length > 3 && (
                  <div className="text-center py-2">
                    <p className="text-muted-foreground text-xs sm:text-sm">
                      Scroll untuk melihat lebih banyak
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Contact Selection & Order */}
          {items.length > 0 && (
            <div className="border-t bg-muted/30 p-4 sm:p-6 space-y-4 sm:space-y-6">
              {/* Contact Person Selection */}
              <div className="space-y-3">
                <label className="text-sm font-medium">
                  Pilih Contact Person:
                </label>
                <div className="grid grid-cols-1 gap-2 sm:gap-3">
                  {contactPersons.map((contact) => (
                    <Button
                      key={contact.phone}
                      onClick={() => setSelectedContact(contact)}
                      variant={
                        selectedContact.phone === contact.phone
                          ? "default"
                          : "outline"
                      }
                      className="h-auto p-3 sm:p-4 flex items-center justify-start gap-3"
                    >
                      <div className="text-left">
                        <div className="font-semibold text-sm sm:text-base">
                          {contact.name}
                        </div>
                        <div className="text-xs opacity-70">{contact.role}</div>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Total & Order Button */}
              <div className="flex flex-col gap-4 pt-4 border-t">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xl sm:text-2xl font-bold">
                      Rp {getTotalPrice().toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {getTotalItems()} item{getTotalItems() > 1 ? "s" : ""}
                    </div>
                  </div>
                </div>
                <Button
                  onClick={handleOrderClick}
                  size="lg"
                  className="gap-2 w-full h-12"
                >
                  <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                  Pesan via WhatsApp
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Form Modal - Separate from Cart Dialog */}
      {showOrderForm && (
        <div className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md max-h-[90vh] bg-white rounded-2xl overflow-hidden flex flex-col shadow-2xl">
            {/* Header */}
            <div className="px-6 py-5 border-b bg-white shrink-0">
              <h3 className="text-xl font-bold text-center text-gray-900">
                Lengkapi Data Anda
              </h3>
              <p className="text-sm text-center text-gray-600 mt-2">
                Isi data untuk melanjutkan pesanan
              </p>
            </div>

            {/* Content - Scrollable */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <div className="space-y-6">
                {/* Nama Input */}
                <div>
                  <label className="block text-base font-semibold mb-3 text-gray-900">
                    Nama Lengkap <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (errors.name)
                        setErrors((prev) => ({ ...prev, name: "" }));
                    }}
                    placeholder="Masukkan nama lengkap"
                    className={`w-full px-4 py-3 text-base border-2 rounded-xl focus:outline-none focus:ring-2 transition-all ${
                      errors.name
                        ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                        : "border-gray-200 focus:border-blue-500 focus:ring-blue-200"
                    }`}
                    autoFocus
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm mt-2">{errors.name}</p>
                  )}
                </div>

                {/* Phone Input */}
                <div>
                  <label className="block text-base font-semibold mb-3 text-gray-900">
                    Nomor WhatsApp <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => {
                      const v = e.target.value.replace(/[^0-9+\-\s()]/g, "");
                      setCustomerPhone(v);
                      if (errors.phone)
                        setErrors((prev) => ({ ...prev, phone: "" }));
                    }}
                    placeholder="08123456789"
                    className={`w-full px-4 py-3 text-base border-2 rounded-xl focus:outline-none focus:ring-2 transition-all ${
                      errors.phone
                        ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                        : "border-gray-200 focus:border-blue-500 focus:ring-blue-200"
                    }`}
                    inputMode="numeric"
                  />
                  {errors.phone && (
                    <p className="text-red-500 text-sm mt-2">{errors.phone}</p>
                  )}
                </div>

                {/* Order Summary */}
                <div className="bg-blue-50 border border-blue-100 p-5 rounded-xl">
                  <h4 className="font-semibold text-gray-900 mb-4 text-base">
                    Ringkasan Pesanan
                  </h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        Total Pesanan:
                      </span>
                      <span className="font-bold text-lg text-blue-600">
                        Rp {getTotalPrice().toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        Jumlah Item:
                      </span>
                      <span className="text-sm font-medium">
                        {getTotalItems()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Panitia:</span>
                      <span className="text-sm font-medium">
                        {selectedContact.name}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-5 border-t bg-white shrink-0">
              <div className="space-y-3">
                <Button
                  onClick={handleOrder}
                  className="w-full h-12 bg-black text-white font-semibold text-base rounded-xl"
                  disabled={
                    isSubmitting ||
                    !customerName.trim() ||
                    !customerPhone.trim()
                  }
                >
                  {isSubmitting ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Mengirim Pesanan...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <MessageCircle className="w-5 h-5" />
                      Kirim Pesanan
                    </div>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowOrderForm(false);
                    setErrors({ name: "", phone: "" });
                    setIsOpen(true); // Reopen cart dialog when canceling form
                  }}
                  className="w-full h-10 border-2 border-gray-200 text-gray-700 rounded-xl"
                  disabled={isSubmitting}
                >
                  Batal
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
