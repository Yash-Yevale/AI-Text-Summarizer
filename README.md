# AI Text Summarizer

An AI-powered web application that summarizes lengthy text and PDF documents into concise, meaningful content using Hugging Face's BART model.

## 🚀 Features

- **Text Summarization:** Convert lengthy text into concise summaries.
- **PDF Summarization:** Upload PDF documents and generate summaries.
- **AI-Powered Processing:** Uses the BART model for natural language summarization.
- **User-Friendly Interface:** Simple and responsive web interface.
- **Download Summary:** Save generated summaries for future reference.

## 🛠️ Tech Stack

- **Frontend:** React.js, Vite
- **Backend:** Node.js, Express.js
- **AI Model:** Hugging Face BART (`facebook/bart-large-cnn`)
- **PDF Processing:** PDF parsing libraries
- **API Communication:** Axios
- **Styling:** CSS

## ⚙️ Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/AI-Text-Summarizer.git
cd AI-Text-Summarizer
```

### 2. Install Dependencies

Install backend dependencies:

```bash
cd backend
npm install
```

Install frontend dependencies:

```bash
cd ../frontend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the backend directory and configure your Hugging Face API credentials as required by your application.

```env
HUGGINGFACE_API_KEY=your_api_key_here
```

### 4. Run the Application

Start the backend:

```bash
cd backend
npm start
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

Open the local URL displayed in your terminal.

## 🔄 How It Works

1. Enter text or upload a PDF document.
2. The application extracts the document content.
3. The backend sends the content to the Hugging Face BART model.
4. The AI model generates a concise summary.
5. View and download the generated summary.

## 🎯 Project Objective

The project aims to simplify information processing by using AI-powered natural language processing to convert large amounts of text into clear, readable summaries.

---

**AI Text Summarizer – Less Reading. More Understanding.**
