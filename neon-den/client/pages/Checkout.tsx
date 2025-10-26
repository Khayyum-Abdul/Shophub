import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { CheckoutResponse } from "@shared/api";
import { CreditCard, Smartphone, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useEffect } from "react";

export default function Checkout() {
  const { isAuthenticated, token } = useAuth();
  const { items, subtotal, discount, total, clearCart } = useCart();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState<"CARD" | "UPI">("CARD");
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderResult, setOrderResult] = useState<CheckoutResponse | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (items.length === 0) {
      navigate("/cart");
    }
  }, [isAuthenticated, items, navigate]);

  if (!isAuthenticated || items.length === 0) {
    return null;
  }

  const handleCheckout = async () => {
    setIsProcessing(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items,
          paymentMethod,
        }),
      });

      const data: CheckoutResponse = await response.json();
      setOrderResult(data);

      if (data.success) {
        clearCart();
        toast.success("Order placed successfully!");
      } else {
        toast.error(data.message || "Payment failed");
      }
    } catch (error) {
      toast.error("Failed to process checkout");
    } finally {
      setIsProcessing(false);
    }
  };

  if (orderResult) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {orderResult.success ? (
            <div className="bg-white rounded-lg shadow-md border border-gray-200 p-12 text-center">
              <CheckCircle className="w-20 h-20 mx-auto text-green-600 mb-6" />
              <h1 className="text-4xl font-bold text-gray-900 mb-4">Order Confirmed!</h1>
              <p className="text-gray-600 text-lg mb-8">
                Thank you for your purchase. Your order has been placed successfully.
              </p>

              {orderResult.order && (
                <div className="bg-gray-50 rounded-lg p-6 mb-8 text-left">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Details</h2>
                  <div className="space-y-2 text-gray-700">
                    <p>
                      <strong>Order ID:</strong> {orderResult.order.id}
                    </p>
                    <p>
                      <strong>Amount:</strong> ${orderResult.order.total.toFixed(2)}
                    </p>
                    <p>
                      <strong>Payment Method:</strong>{" "}
                      {orderResult.order.paymentMethod === "CARD"
                        ? "Credit/Debit Card"
                        : "UPI"}
                    </p>
                    <p>
                      <strong>Items:</strong> {orderResult.order.items.length}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-3">
                <Button
                  onClick={() => navigate("/catalog")}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3"
                >
                  Continue Shopping
                </Button>
                <Button
                  onClick={() => navigate("/cart")}
                  variant="outline"
                >
                  View Orders
                </Button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-md border border-gray-200 p-12 text-center">
              <XCircle className="w-20 h-20 mx-auto text-red-600 mb-6" />
              <h1 className="text-4xl font-bold text-gray-900 mb-4">Payment Failed</h1>
              <p className="text-gray-600 text-lg mb-8">
                {orderResult.message || "Something went wrong. Please try again."}
              </p>

              <div className="flex flex-col gap-3">
                <Button
                  onClick={() => {
                    setOrderResult(null);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3"
                >
                  Try Again
                </Button>
                <Button
                  onClick={() => navigate("/cart")}
                  variant="outline"
                >
                  Back to Cart
                </Button>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Checkout</h1>
          <p className="text-gray-600">Complete your purchase</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Payment Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Payment Method</h2>

              <div className="space-y-4">
                {/* Card Payment */}
                <label
                  className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition ${
                    paymentMethod === "CARD"
                      ? "border-blue-600 bg-blue-50"
                      : "border-gray-300 hover:border-gray-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="CARD"
                    checked={paymentMethod === "CARD"}
                    onChange={() => setPaymentMethod("CARD")}
                    className="w-4 h-4 text-blue-600"
                  />
                  <CreditCard className="w-6 h-6 text-gray-700 ml-4 mr-3" />
                  <div>
                    <p className="font-semibold text-gray-900">Credit/Debit Card</p>
                    <p className="text-sm text-gray-600">Visa, Mastercard, or Amex</p>
                  </div>
                </label>

                {/* UPI Payment */}
                <label
                  className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition ${
                    paymentMethod === "UPI"
                      ? "border-blue-600 bg-blue-50"
                      : "border-gray-300 hover:border-gray-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="UPI"
                    checked={paymentMethod === "UPI"}
                    onChange={() => setPaymentMethod("UPI")}
                    className="w-4 h-4 text-blue-600"
                  />
                  <Smartphone className="w-6 h-6 text-gray-700 ml-4 mr-3" />
                  <div>
                    <p className="font-semibold text-gray-900">UPI Payment</p>
                    <p className="text-sm text-gray-600">Google Pay, PhonePe, BHIM</p>
                  </div>
                </label>
              </div>
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Items</h2>
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex justify-between items-center py-3 border-b border-gray-200"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-semibold text-gray-900">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 h-fit">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Summary</h2>

            <div className="space-y-4 mb-6 pb-6 border-b border-gray-200">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-green-600 font-semibold">
                <span>Discount (5%)</span>
                <span>-${discount.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex justify-between items-center mb-6">
              <span className="text-lg font-bold text-gray-900">Total</span>
              <span className="text-2xl font-bold text-blue-600">
                ${total.toFixed(2)}
              </span>
            </div>

            <Button
              onClick={handleCheckout}
              disabled={isProcessing}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-3"
            >
              {isProcessing ? "Processing..." : "Place Order"}
            </Button>

            <Button
              onClick={() => navigate("/cart")}
              variant="outline"
              className="w-full mt-3"
            >
              Back to Cart
            </Button>

            <p className="text-xs text-gray-500 mt-4 text-center">
              This is a demo. No actual payment will be processed.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
