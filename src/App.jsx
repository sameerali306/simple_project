import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const SEAT_PRICE = 3500;
const FULL_CAR_PRICE = 13000;

function App() {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [bookingType, setBookingType] = useState("per_seat"); // 'per_seat' or 'full_car'
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [isFullCarBooked, setIsFullCarBooked] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  // Fetch booked seats on date/type change
  useEffect(() => {
    axios
      .get(`http://localhost:5000/api/booked-seats?date=${date}`)
      .then((res) => {
        setBookedSeats(res.data.bookedSeats);
        setIsFullCarBooked(res.data.isFullCarBooked);
      })
      .catch((err) => console.error(err));
  }, [date]);

  const toggleSeat = (seatNum) => {
    if (selectedSeats.includes(seatNum)) {
      setSelectedSeats(selectedSeats.filter((s) => s !== seatNum));
    } else {
      setSelectedSeats([...selectedSeats, seatNum]);
    }
  };

  const calculateTotal = () => {
    if (bookingType === "full_car") return FULL_CAR_PRICE;
    return selectedSeats.length * SEAT_PRICE;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (bookingType === "per_seat" && selectedSeats.length === 0) {
      alert("Please select at least one seat.");
      return;
    }

    try {
      const payload = {
        passengerName: name,
        phone,
        travelDate: date,
        bookingType,
        selectedSeats:
          bookingType === "per_seat" ? selectedSeats : [1, 2, 3, 4],
      };

      const res = await axios.post(
        "http://localhost:5000/api/bookings",
        payload,
      );
      alert(
        `Booking Confirmed! Total Price: PKR ${res.data.booking.totalPrice}`,
      );

      // Reset form
      setSelectedSeats([]);
      setName("");
      setPhone("");
      // Refresh seat status
      const updated = await axios.get(
        `http://localhost:5000/api/booked-seats?date=${date}`,
      );
      setBookedSeats(updated.data.bookedSeats);
      setIsFullCarBooked(updated.data.isFullCarBooked);
    } catch (err) {
      alert("Error creating booking. Try again.");
    }
  };

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "30px auto",
        fontFamily: "Arial, sans-serif",
        padding: "20px",
        border: "1px solid #ddd",
        borderRadius: "8px",
      }}
    >
      <h2>Gilgit to Rawalpindi Transport Booking</h2>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "15px" }}>
          <label>
            <strong>Travel Date:</strong>{" "}
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            style={{ padding: "8px", marginLeft: "10px" }}
          />
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label>
            <strong>Booking Option:</strong>{" "}
          </label>
          <div style={{ marginTop: "5px" }}>
            <label style={{ marginRight: "15px" }}>
              <input
                type="radio"
                name="bType"
                value="per_seat"
                checked={bookingType === "per_seat"}
                onChange={() => setBookingType("per_seat")}
              />{" "}
              Single / Multiple Seats (PKR 3,500 / seat)
            </label>
            <label>
              <input
                type="radio"
                name="bType"
                value="full_car"
                checked={bookingType === "full_car"}
                onChange={() => setBookingType("full_car")}
              />{" "}
              Reserved Full Car (PKR 13,000)
            </label>
          </div>
        </div>

        {isFullCarBooked ? (
          <p style={{ color: "red" }}>
            <strong>This car is fully reserved for the selected date.</strong>
          </p>
        ) : (
          <>
            {bookingType === "per_seat" && (
              <div style={{ marginBottom: "15px" }}>
                <label>
                  <strong>Select Seat(s):</strong>
                </label>
                <div
                  style={{ display: "flex", gap: "10px", marginTop: "10px" }}
                >
                  {[1, 2, 3, 4].map((seatNum) => {
                    const isBooked = bookedSeats.includes(seatNum);
                    const isSelected = selectedSeats.includes(seatNum);
                    return (
                      <button
                        key={seatNum}
                        type="button"
                        disabled={isBooked}
                        onClick={() => toggleSeat(seatNum)}
                        style={{
                          padding: "12px 20px",
                          backgroundColor: isBooked
                            ? "#ccc"
                            : isSelected
                              ? "#28a745"
                              : "#007bff",
                          color: "#fff",
                          border: "none",
                          borderRadius: "5px",
                          cursor: isBooked ? "not-allowed" : "pointer",
                        }}
                      >
                        Seat {seatNum} {isBooked ? "(Booked)" : ""}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div style={{ marginBottom: "15px" }}>
              <input
                type="text"
                placeholder="Passenger Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "10px",
                  boxSizing: "border-box",
                  marginBottom: "10px",
                }}
              />
              <input
                type="tel"
                placeholder="Phone Number (e.g. 03001234567)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "10px",
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div
              style={{
                background: "#f8f9fa",
                padding: "15px",
                borderRadius: "5px",
                marginBottom: "15px",
              }}
            >
              <h4>Total Price: PKR {calculateTotal()}</h4>
            </div>

            <button
              type="submit"
              style={{
                width: "100%",
                padding: "12px",
                backgroundColor: "#28a745",
                color: "white",
                border: "none",
                borderRadius: "5px",
                fontSize: "16px",
                cursor: "pointer",
              }}
            >
              Confirm & Book
            </button>
          </>
        )}
      </form>
    </div>
  );
}

export default App;
