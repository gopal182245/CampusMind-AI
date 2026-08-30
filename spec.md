# CampusMind AI — RAG-Based College Chatbot

## 1. Project Overview

CampusMind AI is an AI-powered college information assistant.

The application helps students ask questions about college information such as:

- Admissions
- Departments
- Courses
- Fees
- Examinations
- Academic Calendar
- Hostel
- Library
- Clubs
- Placements
- Scholarships
- Policies
- Events
- General college information

The chatbot must answer questions using the college's uploaded documents and knowledge base.

The application must use a real Retrieval-Augmented Generation (RAG) pipeline.

This is NOT a simple LLM chatbot.

---

## 2. Main Goal

Build a modern, professional and responsive college AI assistant that:

1. Allows users to create accounts and log in.
2. Allows administrators to upload college documents.
3. Extracts text from uploaded documents.
4. Splits documents into meaningful chunks.
5. Generates embeddings.
6. Stores embeddings in a vector database.
7. Searches the vector database when a student asks a question.
8. Retrieves the most relevant document chunks.
9. Sends the retrieved context to the LLM.
10. Generates an answer grounded in the retrieved documents.
11. Shows the sources used for the answer.
12. Clearly says when the information is unavailable.
13. Maintains conversation history.
14. Provides an admin document management system.

---

## 3. Required RAG Pipeline

College Documents
        ↓
Text Extraction
        ↓
Text Cleaning
        ↓
Chunking
        ↓
Embedding Generation
        ↓
Vector Database
        ↓
User Question
        ↓
Question Embedding
        ↓
Similarity Search
        ↓
Relevant Chunks
        ↓
LLM
        ↓
Grounded Answer
        ↓
Source References

The vector database and semantic retrieval are mandatory.

---

## 4. User Roles

### Student

Students can:

- Register
- Login
- Logout
- Ask questions
- View AI answers
- View answer sources
- Continue conversations
- View chat history

### Admin

Administrators can:

- Login
- Upload documents
- View uploaded documents
- Delete documents
- Replace/update documents
- See document processing status
- View basic knowledge-base statistics

---

## 5. Frontend

Technology:

- Next.js
- TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React

The UI must be modern, responsive and professional.

Design direction:

- Dark premium AI interface
- Purple/blue gradient accents
- Glassmorphism cards
- Smooth animations
- Subtle glowing effects
- Micro-interactions
- Responsive mobile layout
- Accessible UI
- Clear loading states
- Friendly empty states
- Proper error states

The interface should feel like a polished modern AI product rather than a college project template.

---

## 6. Main Pages

### Landing Page

Show:

- CampusMind AI branding
- Hero section
- Animated background
- AI assistant introduction
- Feature cards
- RAG explanation
- Example questions
- Call-to-action
- Footer

### Login

- Email
- Password
- Login button
- Validation
- Loading state
- Error handling

### Signup

- Name
- Email
- Password
- Confirm password
- Validation

### Chat

Main student interface.

Components:

- Sidebar
- New conversation
- Conversation history
- Chat messages
- User message
- AI message
- Typing animation
- Source cards
- Suggested questions
- Input box
- Send button
- Loading animation
- Error handling

### Admin Dashboard

Components:

- Overview statistics
- Document upload
- Document list
- Processing status
- Delete document
- Update document
- Knowledge base statistics

---

## 7. Chat Experience

The chatbot should feel intelligent and natural.

Example:

User:

"What is the hostel fee?"

System:

1. Convert question into embedding.
2. Search vector database.
3. Retrieve relevant chunks.
4. Send retrieved context to LLM.
5. Generate grounded answer.
6. Display source document.

The answer should include:

Answer

Sources:
- College Hostel Handbook.pdf
- Page 12

If no relevant information is found:

"I couldn't find this information in the college knowledge base."

The system must not invent college-specific information.

---

## 8. Document Processing

Supported documents:

- PDF
- DOCX
- TXT

Processing pipeline:

1. Upload document.
2. Validate file.
3. Extract text.
4. Clean text.
5. Split text into chunks.
6. Generate embeddings.
7. Store vectors.
8. Store document metadata.
9. Mark document as processed.

Document metadata should include:

- filename
- file type
- upload date
- processing status
- chunk count
- document ID

---

## 9. Vector Search

The system must use semantic vector search.

For every user question:

1. Generate query embedding.
2. Search vector database.
3. Retrieve top relevant chunks.
4. Use similarity scores.
5. Send relevant context to the LLM.

The system should avoid sending irrelevant documents to the LLM.

---

## 10. Source References

Every grounded answer should display its supporting sources when available.

Source information:

- Document name
- Page number if available
- Relevant excerpt
- Similarity/relevance information where appropriate

Sources should appear in attractive expandable cards.

---

## 11. Unknown Question Handling

If the knowledge base does not contain enough information:

Do NOT hallucinate.

Return a clear response such as:

"I couldn't find enough information about that in the college knowledge base."

Optionally suggest:

"Try asking about admissions, fees, courses, exams, hostel, library or placements."

---

## 12. Chat History

Store:

- User
- Conversation
- Messages
- Timestamp

Students should be able to:

- Create new chat
- Rename conversation
- View previous conversations
- Continue previous conversation
- Delete conversation

---

## 13. Backend

Technology:

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT authentication
- Multer for uploads

Backend responsibilities:

- Authentication
- User management
- Document upload
- Document processing
- RAG retrieval
- LLM communication
- Chat history
- Admin document management

---

## 14. Security

Never expose:

- API keys
- Database passwords
- JWT secrets
- Private credentials

Use environment variables.

Validate:

- Authentication
- File uploads
- API requests
- User permissions

Admin-only functionality must be protected.

---

## 15. Database

MongoDB collections:

### Users

- name
- email
- passwordHash
- role
- createdAt

### Documents

- filename
- originalName
- fileType
- status
- chunkCount
- uploadedBy
- createdAt
- updatedAt

### Conversations

- userId
- title
- createdAt
- updatedAt

### Messages

- conversationId
- role
- content
- sources
- createdAt

---

## 16. API Structure

Authentication:

POST /api/auth/register
POST /api/auth/login
GET /api/auth/me

Documents:

POST /api/documents/upload
GET /api/documents
DELETE /api/documents/:id

Chat:

POST /api/chat
GET /api/conversations
GET /api/conversations/:id
DELETE /api/conversations/:id

Admin:

GET /api/admin/stats
GET /api/admin/documents

Health:

GET /api/health

---

## 17. AI Answer Rules

The LLM must:

- Use retrieved context.
- Prefer college documents over general knowledge.
- Never invent college-specific facts.
- Say when information is unavailable.
- Provide concise but useful answers.
- Preserve important numbers, dates and policies accurately.
- Include sources whenever possible.

---

## 18. UI Animation

Use Framer Motion for:

- Page entrance animations
- Hero text animation
- Gradient background movement
- Card hover effects
- Chat message appearance
- Typing indicator
- Source card expansion
- Sidebar transitions
- Upload progress
- Loading states
- Modal animations

Animations must remain smooth and professional.

Do not over-animate the application.

---

## 19. Quality Requirements

The application must:

- Be responsive.
- Have proper loading states.
- Have proper error handling.
- Have working API integration.
- Have real database integration.
- Have real document processing.
- Have real vector retrieval.
- Have real RAG generation.
- Have authentication.
- Have source references.
- Work outside localhost after deployment.

---

## 20. Development Strategy

Build the project in phases.

Phase 1:
Authentication + backend foundation

Phase 2:
Premium frontend + chat interface

Phase 3:
Document upload + text extraction

Phase 4:
Chunking + embeddings + vector database

Phase 5:
Complete RAG chat pipeline

Phase 6:
Chat history + source display

Phase 7:
Admin dashboard

Phase 8:
Testing + security + error handling

Phase 9:
Deployment

Phase 10:
Documentation + screenshots + final submission

Never skip testing between phases.

---

## 21. Important Rule

Do not replace the RAG system with a simple LLM API call.

A working retrieval pipeline and vector database are mandatory.

The final product must demonstrate that answers are generated using retrieved college knowledge.