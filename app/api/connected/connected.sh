#!/bin/bash

# Optionally scope to a room: append &room=Support (defaults to the public room)
url="http://localhost:8000/api/v1/connected?user=call-me";

authorization="your_api_key_secret"

response=$(curl -s -X GET "$url" -H "authorization: your_api_key_secret" -H "Content-Type: application/json")

echo "$response"
