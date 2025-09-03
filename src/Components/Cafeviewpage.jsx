import React, { useEffect, useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import {
  FaUser,
  FaPhone,
  FaPlus,
  FaCheckCircle,
  FaClock,
  FaUtensils,
  FaSearch,
  FaPrint,
} from "react-icons/fa";

// 🟢 Update these snacks as per your gaming cafe menu!
const snackOptions = [
  "Maggie",
  "Cold Coffee",
  "French Fries",
  "Veg Sandwich",
  "Club Sandwich",
  "Tea",
  "Hot Coffee",
  "Samosa",
  "Pasta",
  "Lemonade",
  "Nachos",
  "Pizza",
  "Garlic Bread",
  "Burger",
];

const CafeOrderView = () => {
  const [orders, setOrders] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCancelled, setShowCancelled] = useState(false);

  const [newOrder, setNewOrder] = useState({
    customerName: "",
    customerPhone: "",
    status: "Pending",
    screen: "",
    totalPrice: 0,
    items: [],
    statusTimestamp: null,
  });
  const [item, setItem] = useState({
    snackName: snackOptions[0],
    snackQuantity: 1,
    snackPrice: 0,
  });

  const [check, setcheck] = useState([]);
  useEffect(() => {
    const fetchItems = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/customers/snacksAndDrinks"
        ); // Adjust this endpoint if different
        const fetchedItems = res.data;

        const snacks = fetchedItems.filter((item) => item.category === "Snack");
        const drinks = fetchedItems.filter((item) => item.category === "Drink");

        setcheck({ Snacks: snacks, Drinks: drinks });
      } catch (error) {
        console.error("Failed to fetch snacks and drinks:", error);
      }
    };

    fetchItems();
  }, []);
  // console.log(check);

  function cancelOrder(orderId) {
    const reason = window.prompt("Enter reason for cancellation:");
    if (!reason || reason.trim() === "") {
      alert("Cancellation reason is required.");
      return;
    }

    axios
      .put(`http://localhost:5000/api/orders/${orderId}/cancel`, {
        cancelMessage: reason,
      })
      .then((res) => {
        alert("Order cancelled successfully!");
        setAddOrder((prev) => !prev); // refresh
      })
      .catch((err) => {
        console.error(err);
        alert("Failed to cancel order.");
      });
  }

  const [addOrder, setAddOrder] = useState(true);
  // Dummy orders on first render
  useEffect(() => {
    const fetch = async () => {
      await axios
        .get("http://localhost:5000/api/orders")
        .then((e) => {
          // console.log(e.data);
          setOrders(e.data);
        })
        .catch((e) => {
          console.log(e);
        });
    };
    fetch();
    const interval = setInterval(() => {
      fetch();
    }, 3000);
    return () => clearInterval(interval);
  }, [addOrder]);

  const getStatusIcon = (status) => {
    switch (status) {
      case "Pending":
        return <FaClock className="me-1" />;
      case "Preparing":
        return <FaUtensils className="me-1" />;
      case "Delivered":
        return <FaCheckCircle className="me-1" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Pending":
        return "warning";
      case "Cooking":
        return "info";
      case "Delivered":
        return "#27ae60";
      default:
        return "#95a5a6";
    }
  };

  // Status change buttons
  const handleStateChange = (orderId, newStatus) => {
    orders.map(async (item) => {
      if (orderId == item.orderId) {
        if (item.status == "Pending") {
          await axios
            .patch(`http://localhost:5000/api/orders/${orderId}/start-cooking`)
            .then((e) => {
              console.log(e);
              setAddOrder(!addOrder);
            })
            .catch((e) => {
              console.log(`Front-end error` + e);
            });
        } else if (item.status == "Cooking") {
          await axios
            .patch(`http://localhost:5000/api/orders/${orderId}/mark-Prepared`)
            .then((e) => {
              console.log(e);
              setAddOrder(!addOrder);
            })
            .catch((e) => {
              console.log(e);
            });
        }
      }
    });
    console.log(orders);
  };

  // ORDER CARD
  const OrderCard = ({ order }) => {
    const statusColor = getStatusColor(order.status);
    return (
      <div
        className="order-card mb-3"
        style={{
          backgroundColor: "#2c3e50",
          border: `1px solid ${statusColor}`,
          borderRadius: "8px",
          overflow: "hidden",
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.3)",
        }}
      >
        <div
          style={{
            backgroundColor: statusColor,
            color: "white",
            padding: "12px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontWeight: "600",
          }}
        >
          <span>{order.screen}</span>
          <span>
            {getStatusIcon(order.status)}
            {order.status}
          </span>
        </div>
        <div style={{ padding: "16px", color: "#ecf0f1" }}>
          <p className="mb-2" style={{ color: "#bdc3c7" }}>
            <FaUser className="me-2" style={{ color: "#3498db" }} />
            <strong style={{ color: "#ecf0f1" }}>{order.customerName}</strong>
          </p>
          <p className="mb-2">
            <FaPhone className="me-1" /> {order.phone}
          </p>
          <p className="mb-2">{order.screenNumber}</p>
          <div
            style={{
              maxHeight: "120px",
              overflowY: "auto",
              marginBottom: "12px",
              backgroundColor: "#34495e",
              borderRadius: "6px",
              padding: "8px",
            }}
          >
            {order.items.map((item, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "6px 8px",
                  backgroundColor: i % 2 === 0 ? "#2c3e50" : "transparent",
                  borderRadius: "4px",
                  fontSize: "0.9rem",
                  color: "#ecf0f1",
                }}
              >
                <span>
                  {item.snackName} × {item.snackQuantity}
                </span>
                {/* <span style={{ color: '#f39c12', fontWeight: '600' }}>₹{item.snackPrice}</span> */}
              </div>
            ))}
          </div>
          {/* <div style={{ 
            textAlign: 'right', 
            fontWeight: 'bold', 
            fontSize: '1.1rem',
            color: '#f39c12',
            marginBottom: '12px'
          }}>
            Total: ₹{order.totalPrice}
          </div> */}

          {/* cancle button */}
          {order.status === "Pending" && (
            <div className="mb-2 text-end">
              <button
                style={{
                  backgroundColor: "#e74c3c",
                  border: "none",
                  color: "white",
                  padding: "6px 12px",
                  borderRadius: "4px",
                  fontSize: "0.85rem",
                  cursor: "pointer",
                }}
                onClick={() => cancelOrder(order._id)}
              >
                Cancel Order
              </button>
            </div>
          )}

          {/* Manual status change */}
          <div className="text-end">
            {order.status === "Pending" && (
              <button
                style={{
                  backgroundColor: "#3498db",
                  border: "none",
                  color: "white",
                  padding: "8px 16px",
                  borderRadius: "4px",
                  fontSize: "0.9rem",
                  cursor: "pointer",
                  marginRight: "8px",
                }}
                onClick={() => handleStateChange(order.orderId, "Preparing")}
              >
                Start Preparing
              </button>
            )}
            {order.status === "Cooking" && (
              <button
                style={{
                  backgroundColor: "#27ae60",
                  border: "none",
                  color: "white",
                  padding: "8px 16px",
                  borderRadius: "4px",
                  fontSize: "0.9rem",
                  cursor: "pointer",
                }}
                onClick={() => handleStateChange(order.orderId, "Delivered")}
              >
                Mark Served
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Filter orders by status & search
  const filterOrders = (status) => {
    const q = searchTerm.trim().toLowerCase();
    return (
      orders
        .filter((o) => {
          if (o.status !== status) return false;
          if (q === "") return true;

          return (
            o.customerName.toLowerCase().includes(q) || o.phone.includes(q)
          );
        })
        // Sort so newest (based on createdAt or updatedAt) comes first
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    );
  };

  // Section column
  const renderSection = (title, status) => {
    const filtered = filterOrders(status);
    const statusColor = getStatusColor(status);
    return (
      <div className="col-lg-4 col-md-6 col-12">
        <div
          style={{
            backgroundColor: "#34495e",
            borderRadius: "8px 8px 0 0",
            padding: "16px",
            marginBottom: "16px",
            border: `2px solid ${statusColor}`,
            borderBottom: "none",
          }}
        >
          <h5
            style={{
              textAlign: "center",
              margin: 0,
              color: "#ecf0f1",
              fontSize: "1.1rem",
              fontWeight: "600",
            }}
          >
            {getStatusIcon(status)} {title}
            <span
              style={{
                backgroundColor: statusColor,
                color: "white",
                padding: "4px 8px",
                borderRadius: "12px",
                fontSize: "0.8rem",
                marginLeft: "8px",
              }}
            >
              {filtered.length}
            </span>
          </h5>
        </div>
        <div
          style={{
            maxHeight: "600px",
            minHeight: "100px",
            overflowY: "auto",
            backgroundColor: "#2c3e50",
            border: `2px solid ${statusColor}`,
            borderTop: "none",
            borderRadius: "0 0 8px 8px",
            padding: "16px",
          }}
        >
          {filtered.length === 0 ? (
            <p
              style={{
                textAlign: "center",
                color: "#7f8c8d",
                paddingTop: "32px",
                fontStyle: "italic",
              }}
            >
              No {title.toLowerCase()}.
            </p>
          ) : (
            filtered.map((order) => <OrderCard key={order._id} order={order} />)
          )}
        </div>
      </div>
    );
  };

  // 🟢 FIXED: Add snack item to new order (in modal)
  const addItemToOrder = () => {
    if (item.snackName && item.snackQuantity > 0 && item.snackPrice > 0) {
      const updatedItems = [...newOrder.items, item];
      const totalPrice = updatedItems.reduce(
        (sum, i) => sum + i.snackQuantity * i.snackPrice,
        0
      );
      setNewOrder({ ...newOrder, items: updatedItems, totalPrice });
      // FIX: Only reset quantity & price. Keep snackName for fast multi-add!
      setItem({ ...item, snackQuantity: 1, snackPrice: 0 });
    }
  };

  // Remove a snack item from new order
  const removeItem = (idx) => {
    const updatedItems = newOrder.items.filter((_, i) => i !== idx);
    const totalPrice = updatedItems.reduce(
      (sum, i) => sum + i.snackQuantity * i.snackPrice,
      0
    );
    setNewOrder({ ...newOrder, items: updatedItems, totalPrice });
  };

  // Final add new order
  const submitNewOrder = async () => {
    const { customerName, customerPhone, screen, items } = newOrder;
    if (
      !customerName.trim() ||
      !customerPhone.trim() ||
      // !screen.trim() ||
      items.length === 0
    ) {
      alert("Please fill all order details and add at least one item.");
      return;
    }
    await axios
      .post("http://localhost:5000/api/orders", {
        customer: "64efabc1234567890abcde12",
        customerName: customerName,
        phone: customerPhone,
        items: items,
      })
      .then((e) => {
        setAddOrder(!addOrder);
      })
      .catch((e) => {
        console.log(e.message);
      });
    setNewOrder({
      customerName: "",
      customerPhone: "",
      status: "Pending",
      // screen: "",
      totalPrice: 0,
      items: [],
      statusTimestamp: null,
    });
    setShowModal(false);
    setItem({ snackName: snackOptions[0], snackQuantity: 1, snackPrice: 0 });
  };

  const renderCancelledOrders = () => {
    const cancelledOrders = orders
      .filter((o) => o.status === "Cancelled")
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (!showCancelled) return null; // hide if toggle is off

    return (
      <div
        style={{
          marginTop: "20px",
          padding: "16px",
          backgroundColor: "#2c3e50",
          borderRadius: "8px",
          border: "2px solid #e74c3c",
        }}
      >
        <h5
          style={{ color: "#e74c3c", fontWeight: "bold", marginBottom: "16px" }}
        >
          ❌ Cancelled Orders ({cancelledOrders.length})
        </h5>

        {cancelledOrders.length === 0 ? (
          <p style={{ color: "#bdc3c7", fontStyle: "italic" }}>
            No cancelled orders.
          </p>
        ) : (
          cancelledOrders.map((order) => (
            <div
              key={order._id}
              style={{
                backgroundColor: "#34495e",
                padding: "12px",
                marginBottom: "10px",
                borderRadius: "6px",
              }}
            >
              <p style={{ margin: "0", color: "#ecf0f1" }}>
                <strong>{order.customerName}</strong> ({order.phone})
              </p>
              <p style={{ margin: "4px 0", color: "#ecf0f1" }}>
                Screen: {order.screenNumber}
              </p>
              <div style={{ color: "#ecf0f1", marginTop: "8px" }}>
                <strong>Items:</strong>
                <ul style={{ margin: 0, paddingLeft: "20px" }}>
                  {order.items.map((it, idx) => (
                    <li key={idx}>
                      {it.snackName} × {it.snackQuantity} — ₹{it.snackPrice}
                    </li>
                  ))}
                </ul>
              </div>
              <p style={{ color: "#f39c12", margin: "6px 0" }}>
                Total: ₹{order.totalPrice}
              </p>
              <p style={{ color: "#e74c3c", fontStyle: "italic" }}>
                Reason: {order.cancelMessage}
              </p>
              <p style={{ color: "#95a5a6", fontSize: "0.85rem" }}>
                Cancelled at: {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
          ))
        )}
      </div>
    );
  };

  return (
    <div
      style={{
        backgroundColor: "#1a252f",
        minHeight: "100vh",
        padding: "32px 0",
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      <div className="container">
        <h2
          style={{
            textAlign: "center",
            fontWeight: "bold",
            marginBottom: "32px",
            color: "#ecf0f1",
            fontSize: "2rem",
            textShadow: "0 2px 4px rgba(0,0,0,0.3)",
          }}
        >
          📦 Café Orders Dashboard
        </h2>

        {/* Search bar */}
        <div className="row justify-content-center mb-4">
          <div className="col-md-7">
            <div style={{ position: "relative" }}>
              <div
                style={{
                  display: "flex",
                  backgroundColor: "#34495e",
                  borderRadius: "8px",
                  border: "2px solid #3498db",
                  overflow: "hidden",
                }}
              >
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "12px 16px",
                    backgroundColor: "#2c3e50",
                    color: "#3498db",
                  }}
                >
                  <FaSearch />
                </span>
                <input
                  type="text"
                  style={{
                    flex: 1,
                    border: "none",
                    backgroundColor: "transparent",
                    color: "#ecf0f1",
                    padding: "12px 16px",
                    fontSize: "1.1rem",
                    outline: "none",
                  }}
                  placeholder="Search customer by name or phone"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    style={{
                      border: "none",
                      backgroundColor: "#e74c3c",
                      color: "white",
                      padding: "12px 16px",
                      cursor: "pointer",
                    }}
                    onClick={() => setSearchTerm("")}
                    type="button"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Add Order Button */}
        {/* <div className="text-center mb-4">
          <button
            style={{
              backgroundColor: '#27ae60',
              border: 'none',
              color: 'white',
              padding: '16px 32px',
              fontSize: '1.1rem',
              borderRadius: '8px',
              cursor: 'pointer',
              boxShadow: '0 4px 8px rgba(39, 174, 96, 0.3)',
              fontWeight: '600'
            }}
            onClick={() => setShowModal(true)}
          >
            <FaPlus className="me-2" /> Add New Order
          </button>
        </div> */}
        <div className="text-center mb-4">
          <button
            style={{
              backgroundColor: showCancelled ? "#e67e22" : "#e74c3c",
              border: "none",
              color: "white",
              padding: "12px 20px",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "600",
            }}
            onClick={() => setShowCancelled((prev) => !prev)}
          >
            {showCancelled ? "Hide Cancelled Orders" : "View Cancelled Orders"}
          </button>
        </div>
        {renderCancelledOrders()}

        {/* 3 Section Columns */}
        <div className="row g-4">
          {renderSection("Pending Orders", "Pending")}
          {renderSection("Preparing Orders", "Cooking")}
          {renderSection("Served Orders", "Prepared")}
        </div>

        {/* Modal for adding order */}
        {showModal && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0, 0, 0, 0.8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1050,
            }}
          >
            <div
              style={{
                backgroundColor: "#2c3e50",
                borderRadius: "12px",
                width: "90%",
                maxWidth: "600px",
                maxHeight: "90vh",
                overflow: "auto",
                border: "2px solid #3498db",
              }}
            >
              <div
                style={{
                  backgroundColor: "#3498db",
                  color: "white",
                  padding: "16px 24px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontWeight: "600",
                }}
              >
                <h5 style={{ margin: 0 }}>📝 New Order</h5>
                <button
                  style={{
                    background: "none",
                    border: "none",
                    color: "white",
                    fontSize: "1.2rem",
                    cursor: "pointer",
                  }}
                  onClick={() => setShowModal(false)}
                >
                  ✕
                </button>
              </div>
              <div style={{ padding: "24px", color: "#ecf0f1" }}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        color: "#bdc3c7",
                        fontWeight: "500",
                      }}
                    >
                      Customer Name
                    </label>
                    <input
                      type="text"
                      style={{
                        width: "100%",
                        padding: "12px",
                        backgroundColor: "#34495e",
                        border: "1px solid #7f8c8d",
                        borderRadius: "6px",
                        color: "#ecf0f1",
                        outline: "none",
                      }}
                      value={newOrder.customerName}
                      onChange={(e) =>
                        setNewOrder({
                          ...newOrder,
                          customerName: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        color: "#bdc3c7",
                        fontWeight: "500",
                      }}
                    >
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      style={{
                        width: "100%",
                        padding: "12px",
                        backgroundColor: "#34495e",
                        border: "1px solid #7f8c8d",
                        borderRadius: "6px",
                        color: "#ecf0f1",
                        outline: "none",
                      }}
                      value={newOrder.customerPhone}
                      onChange={(e) =>
                        setNewOrder({
                          ...newOrder,
                          customerPhone: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="col-md-12">
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        color: "#bdc3c7",
                        fontWeight: "500",
                      }}
                    >
                      Screen
                    </label>
                    <input
                      type="text"
                      style={{
                        width: "100%",
                        padding: "12px",
                        backgroundColor: "#34495e",
                        border: "1px solid #7f8c8d",
                        borderRadius: "6px",
                        color: "#ecf0f1",
                        outline: "none",
                      }}
                      value={newOrder.screen}
                      onChange={(e) =>
                        setNewOrder({
                          ...newOrder,
                          screen: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <hr
                  style={{
                    borderColor: "#7f8c8d",
                    margin: "24px 0",
                  }}
                />

                <h6
                  style={{
                    color: "#3498db",
                    fontWeight: "bold",
                    marginBottom: "16px",
                  }}
                >
                  Add Snacks
                </h6>

                <div className="row g-3 align-items-end mb-3">
                  <div className="col-md-4">
                    <select
                      style={{
                        width: "100%",
                        padding: "12px",
                        backgroundColor: "#34495e",
                        border: "1px solid #7f8c8d",
                        borderRadius: "6px",
                        color: "#ecf0f1",
                        outline: "none",
                      }}
                      value={item.snackName}
                      onChange={(e) =>
                        setItem({ ...item, snackName: e.target.value })
                      }
                    >
                      {snackOptions.map((snack, idx) => (
                        <option key={idx} value={snack}>
                          {snack}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-3">
                    <input
                      type="number"
                      style={{
                        width: "100%",
                        padding: "12px",
                        backgroundColor: "#34495e",
                        border: "1px solid #7f8c8d",
                        borderRadius: "6px",
                        color: "#ecf0f1",
                        outline: "none",
                      }}
                      placeholder="Qty"
                      min={1}
                      value={item.snackQuantity}
                      onChange={(e) =>
                        setItem({
                          ...item,
                          snackQuantity: parseInt(e.target.value) || 1,
                        })
                      }
                    />
                  </div>
                  <div className="col-md-3">
                    <input
                      type="number"
                      style={{
                        width: "100%",
                        padding: "12px",
                        backgroundColor: "#34495e",
                        border: "1px solid #7f8c8d",
                        borderRadius: "6px",
                        color: "#ecf0f1",
                        outline: "none",
                      }}
                      placeholder="Price"
                      min={1}
                      value={item.snackPrice}
                      onChange={(e) =>
                        setItem({
                          ...item,
                          snackPrice: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                  <div className="col-md-2">
                    <button
                      style={{
                        width: "100%",
                        padding: "12px",
                        backgroundColor: "#27ae60",
                        border: "none",
                        borderRadius: "6px",
                        color: "white",
                        cursor: "pointer",
                        fontWeight: "600",
                      }}
                      onClick={addItemToOrder}
                      type="button"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {newOrder.items.length > 0 && (
                  <>
                    <div
                      style={{
                        maxHeight: "120px",
                        overflowY: "auto",
                        marginBottom: "16px",
                        backgroundColor: "#34495e",
                        borderRadius: "6px",
                        padding: "12px",
                      }}
                    >
                      {newOrder.items.map((i, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "8px 12px",
                            backgroundColor:
                              idx % 2 === 0 ? "#2c3e50" : "transparent",
                            borderRadius: "4px",
                            marginBottom: "4px",
                          }}
                        >
                          <span style={{ color: "#ecf0f1" }}>
                            {i.snackName} × {i.snackQuantity}
                          </span>
                          <span
                            style={{ display: "flex", alignItems: "center" }}
                          >
                            <span
                              style={{
                                color: "#f39c12",
                                fontWeight: "600",
                                marginRight: "12px",
                              }}
                            >
                              ₹{i.snackPrice}
                            </span>
                            <button
                              style={{
                                background: "none",
                                border: "none",
                                color: "#e74c3c",
                                cursor: "pointer",
                                fontSize: "0.9rem",
                              }}
                              title="Remove this snack"
                              onClick={() => removeItem(idx)}
                            >
                              ✖
                            </button>
                          </span>
                        </div>
                      ))}
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <h5
                        style={{
                          fontWeight: "bold",
                          color: "#f39c12",
                        }}
                      >
                        Total: ₹{newOrder.totalPrice}
                      </h5>
                    </div>
                  </>
                )}
              </div>
              <div
                style={{
                  padding: "16px 24px",
                  backgroundColor: "#34495e",
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                }}
              >
                <button
                  style={{
                    padding: "12px 24px",
                    backgroundColor: "#7f8c8d",
                    border: "none",
                    borderRadius: "6px",
                    color: "white",
                    cursor: "pointer",
                  }}
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  style={{
                    padding: "12px 24px",
                    backgroundColor: "#3498db",
                    border: "none",
                    borderRadius: "6px",
                    color: "white",
                    cursor: "pointer",
                    fontWeight: "600",
                  }}
                  onClick={submitNewOrder}
                >
                  Save Order
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CafeOrderView;
