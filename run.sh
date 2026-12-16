echo "Starting server..."
(cd backend && pip install -r requirements.txt) && python3 -m uvicorn backend.main:app --reload &

echo "Starting client..."
(cd frontend && npm install --legacy-peer-deps && npm run dev) &

wait
echo "Project started successfully!"
