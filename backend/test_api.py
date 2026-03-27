import http.client
import json

def test_api():
    conn = http.client.HTTPConnection("localhost", 3001)
    
    # Test POST
    headers = {'Content-Type': 'application/json'}
    payload = {'type': 'car', 'amount': 100}
    
    print("Testing POST /api/footprint...")
    conn.request("POST", "/api/footprint", json.dumps(payload), headers)
    response = conn.getresponse()
    print(f"Status: {response.status}")
    data = json.loads(response.read().decode())
    print(f"Response: {data}")
    
    # Test GET
    print("\nTesting GET /api/footprint...")
    conn.request("GET", "/api/footprint")
    response = conn.getresponse()
    print(f"Status: {response.status}")
    data = json.loads(response.read().decode())
    print(f"Total entries: {len(data)}")
    if data:
        print(f"First entry: {data[0]}")

if __name__ == "__main__":
    test_api()
