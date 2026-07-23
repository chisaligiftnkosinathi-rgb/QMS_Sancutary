import datetime

def generate_uuid():
    """Generate a simple UUID"""
    import uuid
    return str(uuid.uuid4())

def current_date():
    """Return today's date as string YYYY-MM-DD"""
    return datetime.date.today().isoformat()
