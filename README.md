# ServiceSaverAI

ServiceSaverAI is your personal AI assistant to help you negotiate better deals on ANY service - moving, internet/phone, insurance, healthcare, auto services, home repairs, education, and more! Just tell me what service you need help with and I'll create a custom strategy. For example: 'I need cheaper car insurance' or 'Help me negotiate moving costs' or 'I want a better phone plan.'

## Features

- **Multi-Service Support**: Get negotiation strategies for moving, telecom, insurance, healthcare, auto services, home repairs, education, and more
- **AI-Powered Voice Assistant**: Interactive voice-based assistance through Twilio integration
- **Real-time Chat Interface**: Web-based chat interface for text interactions
- **Firebase Integration**: User authentication and data storage
- **Cross-Platform**: React Native app with web support
- **Local LLM Support**: Integration with AnythingLLM for local AI processing

## Architecture

- **Frontend**: React Native with web support (Webpack)
- **Backend**: FastAPI server with voice processing capabilities
- **Database**: Firebase Firestore
- **AI**: OpenAI API and AnythingLLM integration
- **Voice**: Twilio for phone integration
- **Deployment**: Google Cloud Run readyerviceSaverAI

ServiceSaverAI is your personal AI assistant to help you negotiate better deals on ANY service - moving, internet/phone, insurance, healthcare, auto services, home repairs, education, and more! Just tell me what service you need help with and I’ll create a custom strategy. For example: ‘I need cheaper car insurance’ or ‘Help me negotiate moving costs’ or ‘I want a better phone plan.’

## Frontend Setup Instructions

### Getting Started

>**Note**: Make sure you have completed the [React Native - Environment Setup](https://reactnative.dev/docs/environment-setup) instructions till "Creating a new application" step, before proceeding.

#### Step 1: Install Dependencies

```bash
# using npm
npm install
```

#### Step 2: Start Webpack

Let Webpack bundle your react native project so that it can serve it for web.

```bash
# using npm
npm run web
```

## Backend Setup Instructions

This guide will help you set up the backend server for the voice assistant application.

### Prerequisites

- Ensure you have Python 3.8+ installed on your machine
- You need an account with Twilio and a verified phone number. You can verify your number in the [Twilio Console](https://console.twilio.com/us1/develop/phone-numbers/manage/verified)
- **Firebase Setup**: Create a Firebase project and download the `firebase_adminsdk.json` file
- **OpenAI API Key**: Get your API key from [OpenAI](https://platform.openai.com/api-keys)
- **AnythingLLM** (optional): For local LLM processing, set up [AnythingLLM](https://useanything.com/)
- **ngrok Account**: Sign up at [ngrok.com](https://ngrok.com/) for tunneling

### Setup Steps

1. **Run ngrok**

   To expose your local server to the internet, you'll need to run ngrok. Open a terminal and execute the following command:

   ```bash
   ngrok http 8000
   ```

   Copy the `Forwarding` URL provided by ngrok. It will look something like `https://[your-ngrok-subdomain].ngrok.app`.

2. **Create and Configure the .env File**

   Create a `.env` file in the `backend/` directory by copying from the example:

   ```bash
   cp .env.example .env
   ```

   Update the `.env` file with your credentials:

   ```bash
   # OpenAI Configuration (required for voice operations and fallback)
   OPENAI_API_KEY=your_openai_api_key_here

   # AnythingLLM Configuration (optional for local LLM)
   ANYTHINGLLM_API_KEY=your_anythingllm_api_key
   ANYTHINGLLM_WORKSPACE_SLUG=your_workspace_slug
   ANYTHINGLLM_BASE_URL=http://localhost:3001/api/v1

   # LLM Provider Selection
   USE_LOCAL_LLM=false
   USE_OPENAI_FOR_VOICE=true

   # Twilio Configuration
   TWILIO_ACCOUNT_SID=your_twilio_account_sid
   TWILIO_AUTH_TOKEN=your_twilio_auth_token
   TWILIO_PHONE_NUMBER=your_twilio_phone_number

   # Server Configuration
   NGROK_URL=https://your-ngrok-subdomain.ngrok.app
   ```

3. **Install Dependencies**

   Navigate to the `backend/` directory and install Python dependencies:

   ```bash
   cd backend
   pip install -r requirements.txt
   ```

4. **Set up Firebase**

   - Place your `firebase_adminsdk.json` file in the `backend/` directory
   - Ensure your Firebase project has Firestore enabled
   - Configure authentication methods as needed

5. **Run the Server**

   Start the FastAPI server:

   ```bash
   python app.py
   ```

   The server will run on `http://localhost:8000` by default.

### Notes

- Ensure the phone number you are calling is verified in the Twilio Console if you are in trial mode
- If you encounter any issues, check the logs for error messages and verify your environment variables are set correctly
- The server uses FastAPI with automatic API documentation available at `http://localhost:8000/docs`

## Firebase Configuration

### Setting up Firebase

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project or use an existing one
   - Enable Firestore Database
   - Enable Authentication (if using user accounts)

2. **Download Service Account Key**
   - Go to Project Settings → Service Accounts
   - Generate new private key
   - Save as `firebase_adminsdk.json` in the `backend/` directory

3. **Configure Firestore Security Rules**
   - Set up appropriate security rules for your use case
   - For development, you can use permissive rules (not recommended for production)

## Twilio Configuration

### Setting up Twilio for Voice Integration

1. **Create a Twilio Account**
   - Sign up at [Twilio Console](https://console.twilio.com/)
   - Get your Account SID and Auth Token
   - Purchase a phone number or use the trial number

2. **Configure Webhook URLs**
   - Set your ngrok URL as the webhook URL for voice calls
   - Format: `https://your-ngrok-subdomain.ngrok.app/voice/webhook`

3. **Verify Phone Numbers**
   - In trial mode, verify the phone numbers you'll be calling
   - Go to Phone Numbers → Manage → Verified Caller IDs

## Development Workflow

### Running the Full Application

1. **Start the Backend**

   ```bash
   cd backend
   python app.py
   ```

2. **Start ngrok** (in a separate terminal)

   ```bash
   ngrok http 8000
   ```

3. **Start the Frontend** (in a separate terminal)

   ```bash
   cd frontend
   npm run web
   ```

4. **Access the Application**
   - Web interface: `http://localhost:8081`
   - API documentation: `http://localhost:8000/docs`
   - Backend API: `http://localhost:8000`

### For Mobile Development

#### Android

```bash
cd frontend
npm run android
```

#### iOS

```bash
cd frontend
npm run ios
```

## API Endpoints

The backend provides the following main endpoints:

- `GET /api/` - Health check
- `POST /voice/webhook` - Twilio voice webhook
- `POST /api/chat` - Chat interface endpoint
- `GET /docs` - API documentation (Swagger UI)

## Environment Variables Reference

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `OPENAI_API_KEY` | OpenAI API key for AI processing | `sk-...` |
| `TWILIO_ACCOUNT_SID` | Twilio Account SID | `AC...` |
| `TWILIO_AUTH_TOKEN` | Twilio Auth Token | `...` |
| `TWILIO_PHONE_NUMBER` | Your Twilio phone number | `+1234567890` |
| `NGROK_URL` | ngrok tunnel URL | `https://abc123.ngrok.app` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `USE_LOCAL_LLM` | Use AnythingLLM instead of OpenAI | `false` |
| `USE_OPENAI_FOR_VOICE` | Use OpenAI for voice processing | `true` |
| `ANYTHINGLLM_API_KEY` | AnythingLLM API key | - |
| `ANYTHINGLLM_BASE_URL` | AnythingLLM server URL | `http://localhost:3001/api/v1` |

## Deployment

### Google Cloud Run

The application is configured for Google Cloud Run deployment:

1. **Build and Deploy**

   ```bash
   cd backend
   chmod +x deploy.sh
   ./deploy.sh
   ```

2. **Configure Environment Variables**
   - Set all required environment variables in Google Cloud Run
   - Update the ngrok URL to your deployed URL

### Docker

You can also run the application using Docker:

```bash
cd backend
docker build -t servicesaver-backend .
docker run -p 8000:8000 --env-file .env servicesaver-backend
```

## Troubleshooting

### Common Issues

1. **ngrok Connection Issues**
   - Ensure ngrok is authenticated with your token
   - Check that the ngrok URL matches what's configured in Twilio

2. **Firebase Connection Issues**
   - Verify `firebase_adminsdk.json` is in the correct location
   - Check that your Firebase project has the necessary services enabled

3. **Voice Call Issues**
   - Ensure your phone number is verified in Twilio Console
   - Check Twilio webhook logs for error details
   - Verify the webhook URL is accessible from outside your network

4. **Frontend Build Issues**
   - Clear node_modules and reinstall: `rm -rf node_modules && npm install`
   - Check that all peer dependencies are installed

### Logs and Debugging

- Backend logs: Check console output where you ran `python app.py`
- Twilio logs: Available in Twilio Console → Monitor → Logs
- Firebase logs: Available in Firebase Console → Functions (if using)
- Frontend logs: Check browser developer console

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and test thoroughly
4. Commit your changes: `git commit -m 'Add feature'`
5. Push to the branch: `git push origin feature-name`
6. Submit a pull request

## License

This project is licensed under the MIT License. See the LICENSE file for details.

## Support

For support and questions:

- Create an issue in the GitHub repository
- Check the troubleshooting section above
- Review the API documentation at `/docs` endpoint

