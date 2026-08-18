from pathlib import Path
import sqlite3

from flask import Flask, g, jsonify, request, send_from_directory


BASE_DIR = Path(__file__).resolve().parent
WORKFLOW_DIR = BASE_DIR / ".qodo" / "workflows"
DATABASE_PATH = BASE_DIR / "nyumbafind.db"
app = Flask(__name__, static_folder=str(BASE_DIR), static_url_path="/assets")

SEED_PROPERTIES = [
    ("4 Bedroom Family House", "Muthaiga", "House", 4, 3, 150000, "muthaiga.jpg", "Spacious family house with parking, kitchen and large living room."),
    ("4 Bedroom Family House", "Langata", "House", 4, 3, 90000, "mainsouthc.jpg", "Comfortable family home with spacious rooms and parking."),
    ("3 Bedroom Family House", "Lavington", "House", 3, 2, 120000, "mainlavington.jpg", "Modern family home in a quiet residential neighbourhood."),
    ("3 Bedroom House", "South C", "House", 3, 2, 85000, "mainsouthc.jpg", "Family house close to shops and other amenities."),
    ("2 Bedroom Apartment", "South B", "Apartment", 2, 2, 35000, "bedsitter-southb.jpg", "Located around Sanasana Shopping Centre, Aresa and Diamond areas."),
    ("2 Bedroom Apartment", "South C", "Apartment", 2, 2, 40000, "south-b.jpg", "Apartments around Mogoya, Dafam and Five Star areas."),
    ("2 Bedroom Apartment", "Westlands", "Apartment", 2, 2, 65000, "parkland.jpg", "Modern apartment close to shopping centres and offices."),
    ("3 Bedroom Apartment", "Kileleshwa", "Apartment", 3, 2, 75000, "keleshwa.jpg", "Spacious modern apartment suitable for a family."),
    ("1 Bedroom Apartment", "Parklands", "Apartment", 1, 1, 45000, "parkland.jpg", "Modern apartment suitable for an individual or couple."),
    ("3 Bedroom Apartment", "Lavington", "Apartment", 3, 2, 80000, "lavington.jpg", "Spacious apartment with modern finishes."),
]


def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(DATABASE_PATH)
        g.db.row_factory = sqlite3.Row
    return g.db


@app.teardown_appcontext
def close_db(_error):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def initialise_database():
    db = get_db()
    db.executescript("""
        CREATE TABLE IF NOT EXISTS properties (
            id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, location TEXT NOT NULL,
            property_type TEXT NOT NULL, bedrooms INTEGER NOT NULL, bathrooms INTEGER NOT NULL,
            monthly_rent INTEGER NOT NULL, image_name TEXT NOT NULL, description TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS contact_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT, full_name TEXT NOT NULL, email TEXT NOT NULL,
            message TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
    """)
    if db.execute("SELECT COUNT(*) FROM properties").fetchone()[0] == 0:
        db.executemany("""
            INSERT INTO properties (title, location, property_type, bedrooms, bathrooms, monthly_rent, image_name, description)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, SEED_PROPERTIES)
    db.commit()


@app.get("/")
def home():
    return send_from_directory(WORKFLOW_DIR, "homepage.html")


@app.get("/style.css")
def stylesheet():
    return send_from_directory(WORKFLOW_DIR, "style.css")


@app.get("/app.js")
def frontend_script():
    return send_from_directory(WORKFLOW_DIR, "app.js")


@app.get("/api/properties")
def list_properties():
    location = request.args.get("location", "").strip()
    property_filter = request.args.get("property", "").strip()
    bedrooms = request.args.get("bedrooms", "").strip()
    max_rent = request.args.get("max_rent", type=int)
    query, params = "SELECT * FROM properties WHERE 1 = 1", []
    if location:
        query += " AND location = ?"
        params.append(location)
    if property_filter in {"House", "Apartment"}:
        query += " AND property_type = ?"
        params.append(property_filter)
    elif property_filter.endswith("Bedroom") and property_filter[0].isdigit():
        query += " AND bedrooms = ?"
        params.append(int(property_filter[0]))
    if bedrooms:
        query += " AND bedrooms >= ?" if bedrooms == "5+ Bedrooms" else " AND bedrooms = ?"
        params.append(5 if bedrooms == "5+ Bedrooms" else int(bedrooms[0]))
    if max_rent is not None:
        query += " AND monthly_rent <= ?"
        params.append(max_rent)
    rows = get_db().execute(query + " ORDER BY monthly_rent ASC", params).fetchall()
    return jsonify([dict(row) for row in rows])


@app.post("/api/contact")
def create_contact_message():
    data = request.get_json(silent=True) or {}
    name, email, message = (str(data.get(key, "")).strip() for key in ("name", "email", "message"))
    if not name or not email or not message:
        return jsonify({"error": "Name, email, and message are required."}), 400
    if "@" not in email or len(name) > 100 or len(email) > 254 or len(message) > 2000:
        return jsonify({"error": "Please provide valid contact details."}), 400
    db = get_db()
    db.execute("INSERT INTO contact_messages (full_name, email, message) VALUES (?, ?, ?)", (name, email, message))
    db.commit()
    return jsonify({"message": "Thanks. We will get back to you shortly."}), 201


with app.app_context():
    initialise_database()


if __name__ == "__main__":
    app.run(debug=True)
