import asyncio
import httpx
import jwt
from datetime import datetime
import uuid

# Config
BASE_URL = "http://127.0.0.1:8000/api/v1"
MOCK_USER_ID = "user_test_123"

# Mint a fake JWT (since backend has verify_signature=False for MVP)
def create_mock_token(user_id):
    payload = {"sub": user_id, "exp": 9999999999}
    return jwt.encode(payload, "secret", algorithm="HS256")

async def main():
    token = create_mock_token(MOCK_USER_ID)
    headers = {"Authorization": f"Bearer {token}"}
    
    async with httpx.AsyncClient() as client:
        print(f"1. Testing Unauthenticated Access...")
        resp = await client.get(f"{BASE_URL}/runs")
        if resp.status_code in [401, 403]:
            print(f"   SUCCESS: Got {resp.status_code}")
        else:
            print(f"   FAILURE: Got {resp.status_code} - {resp.text}")
            return
            
        print(f"\n2. Creating Project as {MOCK_USER_ID}...")
        resp = await client.post(
            f"{BASE_URL}/projects", 
            json={"name": "Auth Test Project"},
            headers=headers
        )
        if resp.status_code == 200:
            project = resp.json()
            api_key = project["api_key"]
            print(f"   SUCCESS: Project created. Key: {api_key}")
        else:
            print(f"   FAILURE: {resp.status_code} - {resp.text}")
            return
            
        print(f"\n3. Ingesting Trace with API Key...")
        run_id = str(uuid.uuid4())
        trace_data = {
            "run_id": run_id,
            "spans": [{
                "id": str(uuid.uuid4()),
                "run_id": run_id,
                "name": "Auth Verified Span",
                "start_time": datetime.now().isoformat()
            }]
        }
        
        # Unauthorized ingest
        resp = await client.post(f"{BASE_URL}/traces/traces", json=trace_data)
        if resp.status_code in [401, 403]:
             print(f"   SUCCESS: Unauthorized ingest blocked ({resp.status_code})")
        else:
             print(f"   FAILURE: Unauthorized ingest allowed ({resp.status_code})")

        # Authorized ingest
        resp = await client.post(
            f"{BASE_URL}/traces/traces", 
            json=trace_data,
            headers={"X-API-Key": api_key}
        )
        if resp.status_code == 202:
            print(f"   SUCCESS: Authorized ingest accepted")
        else:
            print(f"   FAILURE: {resp.text}")
            return
            
        print(f"\n4. Verifying Data Visibility (Filtered by User)...")
        # Access with Token
        resp = await client.get(f"{BASE_URL}/runs", headers=headers)
        runs = resp.json()
        found = any(r["id"] == run_id for r in runs)
        if found:
            print(f"   SUCCESS: Found run {run_id} in lists")
        else:
            print(f"   FAILURE: Run not found in list. Response: {runs}")

        # Access with DIFFERENT User
        other_token = create_mock_token("user_other_456")
        resp = await client.get(f"{BASE_URL}/runs", headers={"Authorization": f"Bearer {other_token}"})
        runs = resp.json()
        if len(runs) == 0:
            print(f"   SUCCESS: Other user sees 0 runs")
        else:
            print(f"   FAILURE: Other user saw runs! {runs}")

if __name__ == "__main__":
    asyncio.run(main())
