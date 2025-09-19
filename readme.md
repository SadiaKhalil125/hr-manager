# Employee Access Simulation System

A full-stack application for simulating employee access to secure rooms with time-based restrictions, access levels, and cooldown periods.

## Tech Stack

- **Backend**: FastAPI (Python)
- **Frontend**: React.js with Tailwind CSS
- **Database**: MongoDB (Local)
- **Icons**: Lucide React

## Features

### Backend Features
- RESTful API with FastAPI
- Async MongoDB integration with Motor
- Comprehensive access control logic
- Access logging and history
- CORS support for frontend integration
- Input validation with Pydantic

### Frontend Features
- Modern React interface with Tailwind CSS
- Real-time simulation results
- Employee data visualization
- Room configuration display
- Access logs viewer
- Responsive design

### Access Control Logic
- **Access Level Verification**: Employees need minimum access level per room
- **Time Window Validation**: Rooms have specific operating hours
- **Cooldown Management**: Prevents rapid successive access attempts
- **Detailed Logging**: All access attempts tracked with timestamps and reasons

## Room Configuration

| Room | Min Access Level | Open Time | Close Time | Cooldown |
|------|-----------------|-----------|------------|----------|
| ServerRoom | 2 | 09:00 | 11:00 | 15 min |
| Vault | 3 | 09:00 | 10:00 | 30 min |
| R&D Lab | 1 | 08:00 | 12:00 | 10 min |

## Prerequisites

- Python 3.8+
- Node.js 16+
- MongoDB (local installation)
- Git

## Installation & Setup

### 1. Clone Repository
```bash
git clone <your-repo-url>
cd employee-access-simulation
git checkout dev
```

### 2. MongoDB Setup
```bash
# Install MongoDB locally
# For Ubuntu/Debian:
sudo apt-get install mongodb

# For macOS:
brew install mongodb-community

# Start MongoDB service
sudo systemctl start mongod
# OR for macOS:
brew services start mongodb-community
```

### 3. Backend Setup
```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run FastAPI server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 4. Frontend Setup
```bash
# In a new terminal, navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start React development server
npm start
```

## API Endpoints

### GET `/`
Health check endpoint

### GET `/rooms`
Returns room configuration and rules

### POST `/simulate`
Simulates access for multiple employees
```json
{
  "employees": [
    {
      "id": "EMP001",
      "access_level": 2,
      "request_time": "09:15",
      "room": "ServerRoom"
    }
  ]
}
```

### GET `/logs`
Returns all access logs

### DELETE `/logs`
Clears all access logs

## Usage

1. **Start Services**: Ensure MongoDB, FastAPI backend, and React frontend are running
2. **Load Data**: Employee data is pre-loaded in the frontend
3. **Simulate Access**: Click "Simulate Access" button to process all requests
4. **View Results**: Results show granted/denied status with detailed reasons
5. **Check Logs**: Use "View Logs" to see persistent access history
6. **Clear Data**: Use "Clear Logs" to reset access history

## Project Structure

```
employee-access-simulation/
├── main.py                 # FastAPI backend
├── requirements.txt        # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── App.js         # React main component
│   │   └── index.js       # React entry point
│   ├── package.json       # Node dependencies
│   └── public/
└── README.md
```

## Development Notes

### Commit Guidelines
- Maintain at least 5 meaningful commits
- Keep commit messages concise (7 words max)
- Use present tense: "Add access control logic"

### Code Quality
- Backend includes comprehensive error handling
- Frontend has loading states and user feedback
- All data properly validated
- Responsive design for mobile devices

### Testing
- API endpoints tested with built-in FastAPI docs at `http://localhost:8000/docs`
- Frontend tested with React development tools
- MongoDB collections can be inspected using MongoDB Compass

## Troubleshooting

### MongoDB Connection Issues
```bash
# Check MongoDB status
sudo systemctl status mongod

# Restart MongoDB
sudo systemctl restart mongod
```

### CORS Issues
- Ensure FastAPI CORS middleware includes React app URL
- Check that React proxy is set to FastAPI port

### Port Conflicts
- Backend runs on port 8000
- Frontend runs on port 3000
- Ensure these ports are available

## Future Enhancements

- Role-based access control
- Real-time notifications
- Bulk employee data upload
- Advanced reporting and analytics
- Multi-building support
- Integration with HR systems