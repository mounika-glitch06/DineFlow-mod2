import { useEffect, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';

// Sample Menu Data (Later, this will come from your MongoDB database!)
const SAMPLE_MENU = [
  { id: 1, name: 'Paneer Tikka', category: 'Starters', price: 240, veg: true, desc: 'Grilled cottage cheese cubes with mint chutney' },
  { id: 2, name: 'Chicken 65', category: 'Starters', price: 280, veg: false, desc: 'Crispy spicy fried chicken bites' },
  { id: 3, name: 'Butter Naan & Dal Makhani', category: 'Main Course', price: 320, veg: true, desc: 'Creamy black lentils served with 2 butter naans' },
  { id: 4, name: 'Hyderabadi Chicken Biryani', category: 'Main Course', price: 360, veg: false, desc: 'Aromatic basmati rice cooked with spiced chicken' },
  { id: 5, name: 'Fresh Lime Soda', category: 'Beverages', price: 90, veg: true, desc: 'Chilled sweet and salted lime refresher' },
  { id: 6, name: 'Gulab Jamun (2 pcs)', category: 'Desserts', price: 110, veg: true, desc: 'Warm khoya dumplings soaked in sugar syrup' },
];

export default function App() {
  // Switch between 'menu' and 'reserve' screens
  const [activeTab, setActiveTab] = useState('menu');

  // --- DIGITAL MENU STATE ---
  // Reads ?table=X from the URL (e.g., localhost:5173/?table=4), defaults to Table 4
  const params = new URLSearchParams(window.location.search);
  const tableNumber = params.get('table') || '4';

const [menuItems, setMenuItems] = useState(SAMPLE_MENU);

useEffect(() => {
  fetch('http://localhost:5001/api/menu')
    .then((res) => res.json())
    .then((data) => {
      if (Array.isArray(data) && data.length > 0) {
        setMenuItems(data);
      }
    })
    .catch(() => {});
}, []);
 

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart, setCart] = useState([]);

  // --- RESERVATION STATE ---
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('19:30');
  const [partySize, setPartySize] = useState('2');
  const [reservations, setReservations] = useState([]);
  const [lookupCode, setLookupCode] = useState('');
  const [foundBooking, setFoundBooking] = useState(null);

  // Filter menu items based on search text & category
  const filteredMenu = menuItems.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Add item to customer cart
  const addToCart = (item) => {
    setCart([...cart, item]);
  };

  // Handle booking a table
const handleBookTable = async (e) => {
  e.preventDefault();

  try {
    const res = await fetch('http://localhost:5001/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: name,
        phone,
        date,
        timeSlot,
        partySize: Number(partySize),
        tableNumber: Number(tableNumber),
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || 'Could not save reservation');
      return;
    }

    const newBooking = {
      ...data,
      code: data.reservationCode,
      name: data.customerName,
    };

    setReservations([...reservations, newBooking]);
    setFoundBooking(newBooking);
    setName('');
    setPhone('');
    alert(`Table Reserved! Your Reservation Code is: ${data.reservationCode}`);
  } catch (err) {
    console.error('Booking error:', err);
    alert('Network error: make sure node server.js is running.');
  }
};
  // Look up booking by code
 const handleLookup = async () => {
  const code = lookupCode.trim().toUpperCase();
  if (!code) {
    alert('Please enter a reservation code.');
    return;
  }

  try {
    const res = await fetch(`http://localhost:5001/api/reservations/${code}`);
    const data = await res.json();

    if (!res.ok) {
      alert(data.error || 'No reservation found with that code.');
      setFoundBooking(null);
      return;
    }

    setFoundBooking({
      ...data,
      code: data.reservationCode,
      name: data.customerName,
    });
  } catch (err) {
    console.error('Lookup error:', err);
    alert('Network error: make sure node server.js is running.');
  }
};
  // Cancel a booking
const handleCancelBooking = async (code) => {
  try {
    const res = await fetch(`http://localhost:5001/api/reservations/${code}/cancel`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Cancelled' }),
    });

    const data = await res.json();
    if (!res.ok) {
      alert(data.error || 'Could not cancel reservation.');
      return;
    }

    const updated = reservations.map((r) =>
      r.code === code ? { ...r, status: 'Cancelled' } : r
    );
    setReservations(updated);
    setFoundBooking({ ...foundBooking, status: 'Cancelled' });
    alert(`Reservation ${code} has been cancelled.`);
  } catch (err) {
    console.error('Cancel error:', err);
    alert('Network error: make sure node server.js is running.');
  }
};
  const totalBill = cart.reduce((sum, item) => sum + item.price, 0);

  return (
    <div style={styles.page}>
      {/* Top Header */}
      <header style={styles.header}>
      <div style={{ textAlign: 'center', margin: '16px 0' }}>
  <QRCodeCanvas
    value={`http://localhost:5173/?table=${tableNumber}`}
    size={160}
  />
  <p>Scan for Table #{tableNumber} Menu</p>
</div>
        <h1 style={{ margin: 0, fontSize: '24px' }}>🍽️ DineFlow</h1>
        <p style={{ margin: '4px 0 0', fontSize: '14px', opacity: 0.9 }}>
          Smart Restaurant Digital Menu & Table Reservations
        </p>

        {/* Navigation Buttons */}
        <div style={styles.navBar}>
          <button
            onClick={() => setActiveTab('menu')}
            style={activeTab === 'menu' ? styles.activeBtn : styles.inactiveBtn}
          >
            📱 QR Digital Menu
          </button>
          <button
            onClick={() => setActiveTab('reserve')}
            style={activeTab === 'reserve' ? styles.activeBtn : styles.inactiveBtn}
          >
            📅 Reserve a Table
          </button>
        </div>
      </header>

      {/* SCREEN 1: QR DIGITAL MENU */}
      {activeTab === 'menu' && (
        <main style={styles.container}>
          <div style={styles.tableBanner}>
            ✅ Scanned QR Code: <strong>Table #{tableNumber}</strong>
          </div>

          {/* Search & Category Filter */}
          <input
            type="text"
            placeholder="🔍 Search dishes (e.g., Biryani, Paneer)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.input}
          />

          <div style={styles.categoryRow}>
            {['All', 'Starters', 'Main Course', 'Beverages', 'Desserts'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={selectedCategory === cat ? styles.catActive : styles.catBtn}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Menu Items List */}
          <div style={styles.grid}>
            {filteredMenu.map((item) => (
              <div key={item.id} style={styles.card}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{item.veg ? '🟢' : '🔴'} {item.name}</strong>
                  <span style={{ fontWeight: 'bold', color: '#d97706' }}>₹{item.price}</span>
                </div>
                <p style={{ fontSize: '13px', color: '#555', margin: '6px 0 12px' }}>{item.desc}</p>
                <button onClick={() => addToCart(item)} style={styles.primaryBtn}>
                  + Add to Order
                </button>
              </div>
            ))}
          </div>

          {/* Simple Order Summary Box */}
          {cart.length > 0 && (
            <div style={styles.cartBox}>
              <h3>🛒 Your Table #{tableNumber} Order ({cart.length} items)</h3>
              <p>Total: <strong>₹{totalBill}</strong></p>
              <button
                onClick={() => {
                  alert(`Order sent to Kitchen for Table #${tableNumber}!`);
                  setCart([]);
                }}
                style={styles.primaryBtn}
              >
                Place Order Now
              </button>
            </div>
          )}
        </main>
      )}

      {/* SCREEN 2: TABLE RESERVATIONS */}
      {activeTab === 'reserve' && (
        <main style={styles.container}>
          <div style={styles.card}>
            <h2>Book a Table Online</h2>
            <form onSubmit={handleBookTable} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input
                type="text"
                placeholder="Your Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={styles.input}
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={styles.input}
              />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={styles.input}
              />
              <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} style={styles.input}>
                <option value="13:00">1:00 PM (Lunch)</option>
                <option value="19:30">7:30 PM (Dinner)</option>
                <option value="21:00">9:00 PM (Late Dinner)</option>
              </select>
              <select value={partySize} onChange={(e) => setPartySize(e.target.value)} style={styles.input}>
                <option value="2">2 Guests</option>
                <option value="4">4 Guests</option>
                <option value="6">6 Guests</option>
              </select>
              <button type="submit" style={styles.primaryBtn}>
                Confirm Reservation
              </button>
            </form>
          </div>

          {/* View or Cancel Existing Booking */}
          <div style={{ ...styles.card, marginTop: '20px' }}>
            <h3>Manage Your Booking</h3>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                placeholder="Enter Code (e.g., DF-1234)"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                style={{ ...styles.input, marginBottom: 0 }}
              />
              <button onClick={handleLookup} style={styles.primaryBtn}>
                Find
              </button>
            </div>

            {foundBooking && (
              <div style={styles.bookingResult}>
                <p><strong>Code:</strong> {foundBooking.code}</p>
                <p><strong>Name:</strong> {foundBooking.name} ({foundBooking.partySize} Guests)</p>
                <p><strong>Date & Time:</strong> {foundBooking.date} at {foundBooking.timeSlot}</p>
                <p><strong>Status:</strong> {foundBooking.status}</p>
                {foundBooking.status === 'Confirmed' && (
                  <button
                    onClick={() => handleCancelBooking(foundBooking.code)}
                    style={styles.cancelBtn}
                  >
                    Cancel Reservation
                  </button>
                )}
              </div>
            )}
          </div>
        </main>
      )}
    </div>
  );
}

// Clean, built-in styling so you don't need extra CSS files yet
const styles = {
  page: { fontFamily: 'sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh', color: '#1e293b' },
  header: { backgroundColor: '#0f172a', color: 'white', padding: '20px', textAlign: 'center' },
  navBar: { display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '15px' },
  activeBtn: { padding: '10px 16px', backgroundColor: '#f59e0b', color: '#000', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' },
  inactiveBtn: { padding: '10px 16px', backgroundColor: '#334155', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' },
  container: { maxWidth: '700px', margin: '20px auto', padding: '0 15px' },
  tableBanner: { backgroundColor: '#dcfce7', color: '#166534', padding: '10px 14px', borderRadius: '8px', marginBottom: '15px' },
  input: { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', marginBottom: '12px', boxSizing: 'border-box' },
  categoryRow: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '15px' },
  catBtn: { padding: '6px 12px', borderRadius: '20px', border: '1px solid #cbd5e1', backgroundColor: 'white', color:'#0f172a', cursor: 'pointer' },
  catActive: { padding: '6px 12px', borderRadius: '20px', border: 'none', backgroundColor: '#0f172a', color: 'white', cursor: 'pointer' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
  card: { backgroundColor: 'white', padding: '15px', borderRadius: '10px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  primaryBtn: { padding: '10px 14px', backgroundColor: '#0f172a', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  cancelBtn: { padding: '8px 12px', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', marginTop: '8px' },
  cartBox: { marginTop: '20px', padding: '15px', backgroundColor: '#fef3c7', borderRadius: '10px', border: '1px solid #f59e0b' },
  bookingResult: { marginTop: '15px', padding: '12px', backgroundColor: '#f1f5f9', borderRadius: '8px' },
};