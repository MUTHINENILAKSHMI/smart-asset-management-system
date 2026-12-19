import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

def get_database_context(db):
    cursor = db.cursor(dictionary=True)

    try:
        context = {}

        # Employee count
        cursor.execute("SELECT COUNT(*) AS total FROM employees")
        context["total_employees"] = cursor.fetchone()["total"]

        # Asset count
        cursor.execute("""
            SELECT
                COUNT(*) AS total_assets,
                SUM(CASE WHEN status = 'Available' THEN 1 ELSE 0 END)
                    AS available_assets,
                SUM(CASE WHEN status = 'Assigned' THEN 1 ELSE 0 END)
                    AS assigned_assets
            FROM assets
        """)
        context["asset_summary"] = cursor.fetchone()

        # Recent asset records
        cursor.execute("""
            SELECT asset_name, asset_type, brand, serial_number, status
            FROM assets
            ORDER BY id DESC
            LIMIT 30
        """)
        context["assets"] = cursor.fetchall()

        # Current assignments
        cursor.execute("""
            SELECT
                e.name AS employee_name,
                a.asset_name,
                aa.assigned_at,
                aa.status
            FROM asset_assignments aa
            JOIN employees e ON aa.employee_id = e.id
            JOIN assets a ON aa.asset_id = a.id
            WHERE aa.status = 'Assigned'
            ORDER BY aa.id DESC
            LIMIT 30
        """)
        context["assignments"] = cursor.fetchall()

        # Maintenance records
        cursor.execute("""
            SELECT
                a.asset_name,
                m.issue_description,
                m.status,
                m.maintenance_date
            FROM maintenance m
            JOIN assets a ON m.asset_id = a.id
            ORDER BY m.id DESC
            LIMIT 30
        """)
        context["maintenance"] = cursor.fetchall()

        return context

    finally:
        cursor.close()


def get_chatbot_answer(question, db):

    if not API_KEY:
        raise ValueError("GEMINI_API_KEY is missing from .env")

    context = get_database_context(db)

    client = genai.Client(api_key=API_KEY)

    prompt = f"""
    You are Smart Asset Assistant, a chatbot for an
    Asset Management System.

    Answer the user's question using ONLY the database
    information provided below.

    Rules:
    1. Do not invent employee or asset information.
    2. If information is not available, say so.
    3. Give simple, clear answers.
    4. Do not generate or execute SQL.
    5. Do not claim that you changed or deleted any data.

    DATABASE INFORMATION:
    {context}

    USER QUESTION:
    {question}
    """

    response = client.models.generate_content(
        model="gemini-3.8-flash",
        contents=prompt
    )

    return response.text