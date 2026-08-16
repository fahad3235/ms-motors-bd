/**
 * Netlify Serverless Function for M S Motors BD Bookings API
 * Handles GET /api/bookings and POST /api/bookings on Netlify
 */

let inMemoryBookings = [
  { id: 'MSM-8821', rider: 'Tanvir Hossain', phone: '01711223344', bike: 'Kawasaki Ninja ZX-6R', reg: 'DHAKA-METRO-LA-8821', service: 'Master Engine Overhaul & Balancing', slot: 'Morning Slot (10:00 AM - 01:30 PM)', status: 'confirmed', date: '2026-08-17' },
  { id: 'MSM-9042', rider: 'Shakib Al Hasan', phone: '01899887766', bike: 'Yamaha YZF-R15M V4', reg: 'DHAKA-METRO-LA-2026', service: 'Computerized EFI & ECU Flash', slot: 'Afternoon Slot (02:30 PM - 06:00 PM)', status: 'confirmed', date: '2026-08-17' },
  { id: 'MSM-7719', rider: 'Arif Chowdhury', phone: '01922334455', bike: 'Ducati Monster 821', reg: 'DHAKA-METRO-KHA-7719', service: '9H Nano-Ceramic Shield & Detailing', slot: 'Morning Slot (10:00 AM - 01:30 PM)', status: 'pending', date: '2026-08-18' },
  { id: 'MSM-6501', rider: 'Mahmudul Hasan', phone: '01655443322', bike: 'KTM RC 390', reg: 'DHAKA-METRO-GA-6501', service: 'USD Suspension & Fork Re-Valving', slot: 'Evening Slot (06:30 PM - 09:30 PM)', status: 'completed', date: '2026-08-16' }
];

exports.handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod === 'GET') {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(inMemoryBookings)
    };
  }

  if (event.httpMethod === 'POST') {
    try {
      const data = JSON.parse(event.body || '{}');
      const bookingId = data.id || `MSM-${Math.floor(1000 + Math.random() * 9000)}`;
      const newBooking = {
        id: bookingId,
        rider: data.rider || 'Customer Rider',
        phone: data.phone || '01975723538',
        bike: data.bike || 'Motorcycle',
        reg: data.reg || 'DHAKA-METRO-2026',
        service: data.service || 'Master Service',
        slot: data.slot || 'Morning Slot',
        notes: data.notes || '',
        status: data.status || 'pending',
        date: data.date || new Date().toISOString().split('T')[0]
      };

      inMemoryBookings = inMemoryBookings.filter(b => b.id !== bookingId);
      inMemoryBookings.unshift(newBooking);

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true, booking: newBooking, total: inMemoryBookings.length })
      };
    } catch (e) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: e.message }) };
    }
  }

  return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method Not Allowed' }) };
};
