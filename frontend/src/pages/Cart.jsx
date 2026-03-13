import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { 
  ShoppingBag, Trash2, ArrowLeft, CreditCard, ShieldCheck, 
  CheckCircle, Truck, Package, Clock, MapPin 
} from "lucide-react";
import "./Cart.css";

function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("");
  const navigate = useNavigate();

  const API_BASE = "http://localhost:5000";

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user?._id) {
      setCurrentUser(user);
      fetchCart(user._id);
    } else setLoading(false);
  }, []);

  const getSellerPhotoUrl = (seller) => {
    if (!seller || !seller.photo || seller.photo.trim() === "") {
      return "/default-avatar.png";
    }
    return `${API_BASE}/uploads/profiles/${seller.photo}`;
  };

  const getItemImageUrl = (photos) => {
    if (photos && photos.length > 0) {
      return `${API_BASE}/uploads/${photos[0]}`;
    }
    return "/placeholder-item.png";
  };

  const fetchCart = async (userId) => {
    try {
      const res = await fetch(`${API_BASE}/api/cart/${userId}`);
      const data = await res.json();
      setCartItems(data.items || []);
    } catch (err) {
      console.error("Error fetching cart:", err);
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      const res = await fetch(`${API_BASE}/api/cart/remove`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser._id, itemId }),
      });
      if (res.ok) {
        setCartItems((prev) => prev.filter((item) => item.itemId !== itemId));
      } else {
        const data = await res.json();
        alert(data.error || "Failed to remove item");
      }
    } catch (err) {
      console.error("Remove error:", err);
    }
  };

  const handleBuyNow = () => {
    if (cartItems.length === 0) return;
    setShowPaymentModal(true);
  };

  const handlePaymentConfirm = () => {
    if (!selectedPaymentMethod) return;

    if (selectedPaymentMethod === "cash_on_delivery") {
      fetch(`${API_BASE}/api/cart/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser._id, paymentMethod: "cash_on_delivery" }),
      })
        .then(res => res.ok ? res.json() : res.json().then(data => Promise.reject(data)))
        .then(() => {
          setCartItems([]);
          setShowPaymentModal(false);
          navigate("/payment-success");
        })
        .catch(err => alert(err.error || "Payment failed"));
    } else if (selectedPaymentMethod === "online_payment") {
      const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      navigate("/payment", { state: { amount: totalAmount, cartItems, user: currentUser } });
    }
  };

  if (loading) return (
    <div className="mycart-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div className="loading-spinner-large"></div>
    </div>
  );

  if (cartItems.length === 0) return (
    <div className="mycart-container">
      <div className="premium-empty-state">
        <div className="empty-icon-box">
          <ShoppingBag size={50} />
        </div>
        <h2>Your Cart is Empty</h2>
        <p>Looks like you haven't added anything to your cart yet. Explore our campus marketplace to find what you need!</p>
        <Link to="/home" className="browse-btn-premium">
          Explore Marketplace
        </Link>
      </div>
    </div>
  );

  const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="mycart-container">
      {/* Premium Header */}
      <header className="cart-header">
        <div className="cart-header-title">
          <Link to="/home" className="back-to-home">
            <ArrowLeft size={20} /> Back
          </Link>
          <h1>My Cart</h1>
        </div>
        <div className="cart-status-pill">
          <CheckCircle size={16} /> Secure Checkout
        </div>
      </header>

      <div className="cart-layout">
        {/* Main Cart Items Section */}
        <div className="cart-items-section">
          {cartItems.map((item, index) => (
            <div className="cart-item-card" key={item.itemId} style={{ animationDelay: `${index * 0.1}s` }}>
              <div className="cart-img-box">
                <img src={getItemImageUrl(item.photos)} alt={item.name} onError={(e) => (e.target.src = "/placeholder-item.png")} />
              </div>
              <div className="cart-info-box">
                <div className="item-top-row">
                  <div>
                    <h3>{item.name}</h3>
                    <div className="seller-tag">
                      <img src={getSellerPhotoUrl(item.seller)} alt="Seller" />
                      <span>{item.seller?.name || "Anonymous Seller"}</span>
                    </div>
                  </div>
                  <div className="item-price">₹{item.price * item.quantity}</div>
                </div>

                <div className="item-meta-grid">
                  <div className="meta-pill">
                    <label><Clock size={12} /> Usage</label>
                    <span>{item.yearsUsed} {item.yearsUsed === 1 ? 'Year' : 'Years'}</span>
                  </div>
                  <div className="meta-pill">
                    <label><Package size={12} /> Qty</label>
                    <span>{item.quantity}</span>
                  </div>
                  <div className="meta-pill">
                    <label><MapPin size={12} /> Mode</label>
                    <span>{item.deliveryOption === "buyer_pickup" ? "Pickup" : "Delivery"}</span>
                  </div>
                </div>

                <div className="item-bottom-actions">
                  <button className="remove-item-btn" onClick={() => removeFromCart(item.itemId)}>
                    <Trash2 size={16} /> Remove Item
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar Order Summary */}
        <aside className="order-summary-sidebar">
          <div className="order-summary-card">
            <h2 className="summary-title">Order Summary</h2>
            
            <div className="summary-details">
              <div className="summary-row">
                <span>Subtotal ({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})</span>
                <span>₹{totalAmount}</span>
              </div>
              <div className="summary-row">
                <span>Service Fee</span>
                <span style={{ color: '#10b981' }}>FREE</span>
              </div>
              <div className="summary-row total">
                <span>Total Amount</span>
                <span>₹{totalAmount}</span>
              </div>
            </div>

            <button className="checkout-btn" onClick={handleBuyNow}>
              <CreditCard size={20} /> Proceed to Checkout
            </button>

            <div className="trust-badges">
              <div className="trust-item">
                <ShieldCheck size={18} color="#10b981" />
                <span>Secure SSL Encryption</span>
              </div>
              <div className="trust-item">
                <Truck size={18} color="#6366f1" />
                <span>Verified Campus Delivery</span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="modal-overlay premium-modal-overlay" onClick={() => setShowPaymentModal(false)}>
          <div className="modal-content premium-modal" onClick={(e) => e.stopPropagation()}>
            <h2>Choose Payment</h2>
            <div className="payment-grid">
              <div 
                className={`payment-card-option ${selectedPaymentMethod === 'cash_on_delivery' ? 'active' : ''}`}
                onClick={() => setSelectedPaymentMethod('cash_on_delivery')}
              >
                <div className="pay-icon">💵</div>
                <span>Cash/UPI on Delivery</span>
              </div>
              <div 
                className={`payment-card-option ${selectedPaymentMethod === 'online_payment' ? 'active' : ''}`}
                onClick={() => setSelectedPaymentMethod('online_payment')}
              >
                <div className="pay-icon">💳</div>
                <span>Secure Online Pay</span>
              </div>
            </div>
            
            <div className="modal-actions" style={{ marginTop: '2.5rem' }}>
              <button 
                className="confirm-btn" 
                onClick={handlePaymentConfirm}
                disabled={!selectedPaymentMethod}
                style={{ width: '100%', opacity: selectedPaymentMethod ? 1 : 0.5 }}
              >
                Complete Payment Plan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;