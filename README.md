# Document Signature App

A full-stack MERN web application for document signing, similar to DocuSign. This application allows users to upload PDF documents, request signatures from others, and manage the entire document signing workflow.

## Features

- JWT-based user authentication
- Secure PDF upload and storage
- Drag-and-drop signature field placement
- Tokenized public signature links
- Server-side PDF modification using pdf-lib
- Audit logging with timestamps and IP tracking
- Document status lifecycle (Pending → Signed/Rejected)
- Responsive UI with Tailwind CSS

## Tech Stack

### Frontend
- React 18 with Vite
- Tailwind CSS for styling
- Axios for API calls
- react-pdf for PDF viewing
- react-draggable for signature placement
- React Router for navigation

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT for authentication
- Multer for file uploads
- pdf-lib for PDF manipulation
- bcryptjs for password hashing

## Project Structure

```
root/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── context/       # React context (Auth)
│   │   ├── pages/         # Page components
│   │   └── main.jsx       # Entry point
│   └── package.json
├── server/                # Node.js backend
│   ├── controllers/       # Route controllers
│   ├── models/           # Mongoose models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   └── uploads/          # Uploaded PDFs
├── pdf-sign/             # Original PDF signing logic
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd document-signature-app
```

### 2. Backend Setup
```bash
cd server
npm install
```

Create a `.env` file in the `server` directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/document-signature-app
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 3. Frontend Setup
```bash
cd ../client
npm install
```

### 4. Start the Application

#### Start Backend (from server directory)
```bash
cd server
npm run dev
```
Backend will run on http://localhost:5000

#### Start Frontend (from client directory)
```bash
cd client
npm run dev
```
Frontend will run on http://localhost:5173

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Documents
- `POST /api/docs/upload` - Upload PDF document (protected)
- `GET /api/docs/mydocs` - Get user's documents (protected)
- `GET /api/docs/:id` - Get single document (protected)
- `GET /api/docs/:id/download` - Download document (protected)
- `DELETE /api/docs/:id` - Delete document (protected)

### Signatures
- `POST /api/signatures` - Create signature request (protected)
- `GET /api/signatures/token/:token` - Get signature by token (public)
- `POST /api/signatures/sign/:token` - Sign document (public)
- `POST /api/signatures/reject/:token` - Reject signature (public)
- `GET /api/signatures/document/:documentId` - Get document signatures (protected)

### Audit Logs
- `GET /api/audit/:documentId` - Get audit logs for document (protected)

## Usage Flow

1. **Register/Login**: Create an account or login
2. **Upload Document**: Upload a PDF document
3. **Place Signature Field**: Drag and drop signature box on the PDF
4. **Send Signature Request**: Enter signer's email to generate a unique link
5. **Sign Document**: Signer uses the link to sign or reject
6. **View Audit Log**: Track all actions on the document

## Database Models

### User
- name, email, password, createdAt

### Document
- title, filePath, owner, status, createdAt

### Signature
- documentId, page, x, y, signerEmail, status, token, signedAt, createdAt

### AuditLog
- documentId, user, action, ipAddress, timestamp

## Deployment

### Backend (Render/Railway)
1. Create a new web service
2. Connect your repository
3. Set environment variables
4. Deploy

### Frontend (Vercel/Netlify)
1. Connect your repository
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Deploy

### Database (MongoDB Atlas)
1. Create a cluster
2. Get connection string
3. Update MONGODB_URI in backend .env

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Protected routes with middleware
- File type validation (PDF only)
- File size limits (10MB)
- Owner-based access control
- Secure token generation for public links

## Future Enhancements

- Email notifications for signature requests
- Multiple signature fields per document
- Image-based signatures
- Document templates
- Bulk document operations
- Advanced PDF signing with certificates (using existing pdf-sign logic)
- Two-factor authentication
- Document expiration dates

## Original PDF Signing Logic

This project preserves the original PDF signing logic from the `pdf-sign` directory, which includes:
- Azure Key Vault integration
- PEM certificate signing
- P12 certificate signing
- Advanced cryptographic operations

To use the advanced signing features, refer to the `pdf-sign/README.md` file.

## License

MIT

## Author

Built on top of the pdf-sign project by Stephen Lee
