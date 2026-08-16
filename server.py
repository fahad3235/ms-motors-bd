import http.server
import socketserver
import json
import os
import sys
import urllib.parse
from datetime import datetime

PORT = int(os.environ.get('PORT', 8080))
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, 'data')

os.makedirs(DATA_DIR, exist_ok=True)

BOOKINGS_FILE = os.path.join(DATA_DIR, 'bookings.json')
BAYS_FILE = os.path.join(DATA_DIR, 'bays.json')
PARTS_FILE = os.path.join(DATA_DIR, 'parts.json')
SERVICES_FILE = os.path.join(DATA_DIR, 'services.json')

DEFAULT_BAYS = [
  {"id": 1, "name": "BAY #01 // TUNING DOCK", "bike": "Yamaha YZF-R15M V4", "service": "CAN-Bus ECU Remap + Quickshifter Cal", "status": "tuning", "progress": 78, "tech": "Engr. Tareq Rahman", "est": "3:30 PM"},
  {"id": 2, "name": "BAY #02 // OVERHAUL DOCK", "bike": "Kawasaki Ninja ZX-6R 636", "service": "Full Master Engine Rebuild & Shimming", "status": "tuning", "progress": 88, "tech": "Master Tech Kamal", "est": "5:00 PM"},
  {"id": 3, "name": "BAY #03 // SUSPENSION DOCK", "bike": "KTM RC 390 2024", "service": "WP APEX USD Fork Re-valving & Seals", "status": "ready", "progress": 100, "tech": "Tech Farhan", "est": "Ready"},
  {"id": 4, "name": "BAY #04 // DETAILING DOCK", "bike": "Honda CBR650R Inline-4", "service": "9H Dual-Layer Nano Ceramic Coat", "status": "tuning", "progress": 45, "tech": "Detailer Imran", "est": "Tomorrow 11 AM"},
  {"id": 5, "name": "BAY #05 // DIAGNOSTICS DOCK", "bike": "Ducati Monster 821", "service": "Desmodromic Valve Clearance Check", "status": "tuning", "progress": 62, "tech": "Engr. Tareq Rahman", "est": "6:30 PM"},
  {"id": 6, "name": "BAY #06 // EXPRESS FLUIDS", "bike": "Suzuki GSX-R150 DOHC", "service": "Motul 300V Oil Matrix + DID Chain Setup", "status": "tuning", "progress": 92, "tech": "Tech Sohel", "est": "20 Mins"}
]

DEFAULT_BOOKINGS = [
  {"id": "MSM-8821", "rider": "Tanvir Hossain", "phone": "01711223344", "bike": "Kawasaki Ninja ZX-6R", "reg": "DHAKA-METRO-LA-8821", "service": "Master Engine Overhaul & Balancing", "slot": "Morning Slot (10:00 AM - 01:30 PM)", "status": "confirmed", "date": "2026-08-17"},
  {"id": "MSM-9042", "rider": "Shakib Al Hasan", "phone": "01899887766", "bike": "Yamaha YZF-R15M V4", "reg": "DHAKA-METRO-LA-2026", "service": "Computerized EFI & ECU Flash", "slot": "Afternoon Slot (02:30 PM - 06:00 PM)", "status": "confirmed", "date": "2026-08-17"},
  {"id": "MSM-7719", "rider": "Arif Chowdhury", "phone": "01922334455", "bike": "Ducati Monster 821", "reg": "DHAKA-METRO-KHA-7719", "service": "9H Nano-Ceramic Shield & Detailing", "slot": "Morning Slot (10:00 AM - 01:30 PM)", "status": "pending", "date": "2026-08-18"},
  {"id": "MSM-6501", "rider": "Mahmudul Hasan", "phone": "01655443322", "bike": "KTM RC 390", "reg": "DHAKA-METRO-GA-6501", "service": "USD Suspension & Fork Re-Valving", "slot": "Evening Slot (06:30 PM - 09:30 PM)", "status": "completed", "date": "2026-08-16"}
]

DEFAULT_PARTS = [
  {"id": "PART-01", "name": "Akrapovič Evolution Titanium Full System", "category": "exhaust", "brand": "Akrapovič", "compat": "Yamaha R15 V4 / R3 / MT-15", "price": 32500, "stock": 4, "img": "assets/akrapovic_exhaust.jpg", "status": "in-stock"},
  {"id": "PART-02", "name": "Brembo GP4-RX Billet Radial Caliper Pair", "category": "brakes", "brand": "Brembo", "compat": "Kawasaki ZX-6R / Ducati / Honda CBR", "price": 48000, "stock": 3, "img": "assets/brembo_brakes.jpg", "status": "in-stock"},
  {"id": "PART-03", "name": "D.I.D 520VX3 Gold X-Ring Heavy Duty Chain", "category": "transmission", "brand": "DID", "compat": "Universal 150cc - 650cc Sportbikes", "price": 8200, "stock": 12, "img": "assets/parts_vault.jpg", "status": "in-stock"},
  {"id": "PART-04", "name": "Motul 300V Factory Line 10W-40 Synthetic (4L)", "category": "fluids", "brand": "Motul", "compat": "All 4T High-RPM Motorcycle Engines", "price": 7400, "stock": 25, "img": "assets/parts_vault.jpg", "status": "in-stock"},
  {"id": "PART-05", "name": "K&N High-Flow Performance Air Filter", "category": "engine", "brand": "K&N", "compat": "Suzuki GSX-R150 / Gixxer / Honda", "price": 6800, "stock": 8, "img": "assets/parts_vault.jpg", "status": "in-stock"},
  {"id": "PART-06", "name": "Öhlins TTX GP Rear Monoshock Suspension", "category": "engine", "brand": "Öhlins", "compat": "Kawasaki ZX-10R / Yamaha R1 / Ducati", "price": 115000, "stock": 1, "img": "assets/engine_tuning.jpg", "status": "low-stock"}
]

DEFAULT_SERVICES = [
  {"id": "srv-01", "name": "Master Engine Overhaul & Balancing", "badge": "STAGE 3 REBUILD", "icon": "⚙️", "price": 18500, "desc": "Complete micrometer cylinder bore honing, forged piston fitting, valve lash shimming, and crankshaft dynamic balancing for maximum compression.", "specs": ["50-Point Micrometer Tolerance Check", "Valve Seat Lapping & Vacuum Seal Test", "6-Month / 5,000 KM Warranty"]},
  {"id": "srv-02", "name": "Computerized EFI & ECU Flash", "badge": "ECU TUNING", "icon": "💻", "price": 7500, "desc": "Eliminate factory throttle restrictions, calibrate fuel injection pulse width, advance ignition timing curves, and optimize AFR for Bangladesh fuel octane.", "specs": ["Dyno Run Real-Time Mapping", "Quickshifter Cut-Time Calibration", "Custom Rev-Limiter & Pop-Tune"]},
  {"id": "srv-03", "name": "USD Suspension & Fork Re-Valving", "badge": "CHASSIS DYNAMICS", "icon": "🔧", "price": 5500, "desc": "Inverted front fork disassembly, low-friction SKF oil seal install, custom Motul fork oil viscosity blending, and rear monoshock nitrogen recharge.", "specs": ["Rider Sag & Rebound Damping Tuning", "High-Pressure Ultrasonic Tube Cleaning", "Precision Laser Triple-Tree Alignment"]},
  {"id": "srv-04", "name": "Superbike Brembo Braking & ABS Bleed", "badge": "BRAKING & SAFETY", "icon": "🛑", "price": 4200, "desc": "Radial caliper piston rebuild with high-temperature silicone seals, Brembo sintered race pads installation, and pneumatic ABS module high-temp flush.", "specs": ["Motul RBF 660 High-Temp Racing Fluid", "Disc Rotor Micrometer Truing & Deglaze", "Steel Braided Line Custom Routing"]},
  {"id": "srv-05", "name": "EFI Throttle Body & Injector Ultrasonic Service", "badge": "EFI PRECISION", "icon": "🧪", "price": 2200, "desc": "Ultrasonic fuel injector nozzle decoking, high-pressure flow bench spray pattern test, stepper motor sync, and TPS electronic voltage calibration.", "specs": ["28kHz Ultrasonic Chemical Cleaning", "Fuel Atomization Flow Rate Restoration", "Instant Throttle Response Recovery"]},
  {"id": "srv-06", "name": "Laser Computerized Chassis & T-Stem Alignment", "badge": "LASER ALIGNMENT", "icon": "📐", "price": 3500, "desc": "Restores accidental frame bend, steering cone-set wobble, and wheel tracking offset back to 0.1mm factory laser tolerance.", "specs": ["Hydraulic Jig Straightening System", "Japanese High-Precision Cone-Set Fitting", "High-Speed Highway Stability Guarantee"]},
  {"id": "srv-07", "name": "Slipper Clutch & Heavy-Duty D.I.D Chain Setup", "badge": "TRANSMISSION", "icon": "⛓️", "price": 4800, "desc": "FCC friction plate renewal, assist & slipper clutch cam shimming, and D.I.D / RK Gold X-Ring chain laser sprocketing.", "specs": ["Zero Clutch Slip Power Transfer", "Motul Chain Lube Deep Penetration", "Smooth & Crisp Gear Shifts"]},
  {"id": "srv-08", "name": "Pre-Touring 60-Point Highway Safety Overhaul", "badge": "HIGHWAY TOUR READY", "icon": "🛣️", "price": 3200, "desc": "Comprehensive pre-ride inspection before Sajek, Cox's Bazar, or Sylhet cross-country tours. Ensures 100% mechanical reliability on highways.", "specs": ["Radiator Coolant Flush & Fan Relay Test", "Stator Charging & Battery Load Stress Test", "Brake Fluid, Cable Lubrication & Tire Truing"]},
  {"id": "srv-09", "name": "SmartXonnect, Wiring & Digital Meter Diagnostics", "badge": "ELECTRICAL & SMART", "icon": "⚡", "price": 2500, "desc": "Full electrical loom diagnostics, Bluetooth SmartXonnect console fix, LED headlight relay upgrade, and CAN-bus sensor wiring repairs.", "specs": ["Short-Circuit & Battery Drain Isolation", "High-Output Stator Coil Rewinding", "Waterproof Heat-Shrink Connector Seals"]},
  {"id": "srv-10", "name": "9H Nano-Ceramic Shield & Detailing", "badge": "NANO DETAILING", "icon": "✨", "price": 8500, "desc": "Deep ultrasonic degreasing, 3-stage rotary paint correction removing swirl marks, and 9H dual-layer ceramic glass coating for hydrophobic protection.", "specs": ["Deep Engine Bay Steam Sanitation", "Exhaust Header Chemical Descaling", "2-Year Hydrophobic Coating Durability"]},
  {"id": "srv-11", "name": "Fairing Dent Repair, Laser Paint & Decals", "badge": "AESTHETICS", "icon": "🎨", "price": 9500, "desc": "Plastic welding for cracked sportbike fairings, factory color matching in specialized bake chamber, and custom vinyl wrap installation.", "specs": ["OEM Color Spectrometer Code Match", "High-Gloss UV Clear Coat Lacquer", "Custom Monster / MotoGP / Repsol Graphics"]},
  {"id": "srv-12", "name": "Express 50-Point Health Check & Motul 300V", "badge": "PERIODIC CARE", "icon": "🛢️", "price": 3800, "desc": "Fast-track preventive maintenance: 100% genuine French Motul 300V Ester Core oil, OEM oil filter, D.I.D chain laser alignment, and full ECU check.", "specs": ["50-Point Torque & Safety Inspection", "Battery Load & Stator Output Analysis", "90-Minute Express Bay Turnaround"]}
]

def load_data(filepath, default_val):
    if not os.path.exists(filepath):
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(default_val, f, indent=2, ensure_ascii=False)
        return default_val
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return default_val

def save_data(filepath, data):
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

# Pre-populate if missing
load_data(BOOKINGS_FILE, DEFAULT_BOOKINGS)
load_data(BAYS_FILE, DEFAULT_BAYS)
load_data(PARTS_FILE, DEFAULT_PARTS)
load_data(SERVICES_FILE, DEFAULT_SERVICES)

class MSMotorsHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def _send_cors_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')

    def do_OPTIONS(self):
        self.send_response(200)
        self._send_cors_headers()
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == '/api/status':
            self._json_response(200, {"status": "online", "time": datetime.now().isoformat()})
            return

        if path == '/api/bookings':
            data = load_data(BOOKINGS_FILE, DEFAULT_BOOKINGS)
            self._json_response(200, data)
            return

        if path == '/api/bays':
            data = load_data(BAYS_FILE, DEFAULT_BAYS)
            self._json_response(200, data)
            return

        if path == '/api/services':
            data = load_data(SERVICES_FILE, DEFAULT_SERVICES)
            self._json_response(200, data)
            return

        if path == '/api/parts':
            data = load_data(PARTS_FILE, DEFAULT_PARTS)
            self._json_response(200, data)
            return

        # Fallback to static file server
        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        content_length = int(self.headers.get('Content-Length', 0))
        body_bytes = self.rfile.read(content_length)
        
        try:
            body = json.loads(body_bytes.decode('utf-8')) if body_bytes else {}
        except Exception:
            body = {}

        # 1. New Booking from User on Website or Admin
        if path == '/api/bookings':
            bookings = load_data(BOOKINGS_FILE, DEFAULT_BOOKINGS)
            booking_id = body.get('id') or f"MSM-{datetime.now().strftime('%M%S')}"
            new_booking = {
                "id": booking_id,
                "rider": body.get("rider", "Anonymous Rider"),
                "phone": body.get("phone", "01975723538"),
                "bike": body.get("bike", "Motorcycle"),
                "reg": body.get("reg", "DHAKA-METRO-2026"),
                "service": body.get("service", "Master Service"),
                "slot": body.get("slot", "Morning Slot (10:00 AM)"),
                "status": body.get("status", "pending"),
                "notes": body.get("notes", ""),
                "date": body.get("date", datetime.now().strftime('%Y-%m-%d')),
                "createdAt": datetime.now().isoformat()
            }
            # Remove existing with same id if updating
            bookings = [b for b in bookings if b.get('id') != booking_id]
            bookings.insert(0, new_booking)
            save_data(BOOKINGS_FILE, bookings)
            print(f"[NEW BOOKING RECEIVED] ID: {booking_id} | Rider: {new_booking['rider']} | Phone: {new_booking['phone']} | Bike: {new_booking['bike']}")
            self._json_response(200, {"success": True, "booking": new_booking, "total": len(bookings)})
            return

        # 2. Update Booking Status / Bay Assignment
        if path == '/api/bookings/update':
            bookings = load_data(BOOKINGS_FILE, DEFAULT_BOOKINGS)
            booking_id = body.get('id')
            found = False
            for b in bookings:
                if b.get('id') == booking_id:
                    if 'status' in body: b['status'] = body['status']
                    if 'slot' in body: b['slot'] = body['slot']
                    if 'service' in body: b['service'] = body['service']
                    if 'bike' in body: b['bike'] = body['bike']
                    found = True
                    break
            if found:
                save_data(BOOKINGS_FILE, bookings)
                self._json_response(200, {"success": True, "message": "Booking updated", "bookings": bookings})
            else:
                self._json_response(404, {"error": "Booking not found"})
            return

        # 3. Delete Booking
        if path == '/api/bookings/delete':
            booking_id = body.get('id')
            bookings = load_data(BOOKINGS_FILE, DEFAULT_BOOKINGS)
            bookings = [b for b in bookings if b.get('id') != booking_id]
            save_data(BOOKINGS_FILE, bookings)
            self._json_response(200, {"success": True, "message": "Booking deleted", "bookings": bookings})
            return

        # 4. Save/Update Bays
        if path == '/api/bays':
            bays = body.get('bays', body)
            if isinstance(bays, list):
                save_data(BAYS_FILE, bays)
                self._json_response(200, {"success": True, "bays": bays})
                return
            self._json_response(400, {"error": "Invalid bays payload"})
            return

        # 5. Add / Update Services
        if path == '/api/services':
            services = load_data(SERVICES_FILE, DEFAULT_SERVICES)
            if isinstance(body, list):
                save_data(SERVICES_FILE, body)
                self._json_response(200, {"success": True, "services": body})
                return
            elif isinstance(body, dict):
                srv_id = body.get('id') or f"srv-{datetime.now().strftime('%M%S')}"
                body['id'] = srv_id
                services = [s for s in services if s.get('id') != srv_id]
                services.append(body)
                save_data(SERVICES_FILE, services)
                self._json_response(200, {"success": True, "service": body, "services": services})
                return
            self._json_response(400, {"error": "Invalid service payload"})
            return

        # 6. Delete Service
        if path == '/api/services/delete':
            srv_id = body.get('id')
            services = load_data(SERVICES_FILE, DEFAULT_SERVICES)
            services = [s for s in services if s.get('id') != srv_id]
            save_data(SERVICES_FILE, services)
            self._json_response(200, {"success": True, "services": services})
            return

        # 7. Add / Update Parts
        if path == '/api/parts':
            parts = load_data(PARTS_FILE, DEFAULT_PARTS)
            if isinstance(body, list):
                save_data(PARTS_FILE, body)
                self._json_response(200, {"success": True, "parts": body})
                return
            elif isinstance(body, dict):
                part_id = body.get('id') or f"PART-{datetime.now().strftime('%M%S')}"
                body['id'] = part_id
                parts = [p for p in parts if p.get('id') != part_id]
                parts.append(body)
                save_data(PARTS_FILE, parts)
                self._json_response(200, {"success": True, "part": body, "parts": parts})
                return
            self._json_response(400, {"error": "Invalid parts payload"})
            return

        # 8. Delete Part
        if path == '/api/parts/delete':
            part_id = body.get('id')
            parts = load_data(PARTS_FILE, DEFAULT_PARTS)
            parts = [p for p in parts if p.get('id') != part_id]
            save_data(PARTS_FILE, parts)
            self._json_response(200, {"success": True, "parts": parts})
            return

        self._json_response(404, {"error": "Endpoint not found"})

    def _json_response(self, code, data):
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self._send_cors_headers()
        self.end_headers()
        self.wfile.write(json.dumps(data, ensure_ascii=False).encode('utf-8'))

if __name__ == '__main__':
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), MSMotorsHandler) as httpd:
        print(f"==================================================")
        print(f"  M S MOTORS BD - FULL-STACK BACKEND SERVER")
        print(f"  Live Port: {PORT}")
        print(f"  Directory: {BASE_DIR}")
        print(f"  REST API: /api/bookings, /api/bays, /api/services, /api/parts")
        print(f"==================================================")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server...")
            httpd.server_close()
