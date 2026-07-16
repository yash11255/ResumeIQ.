# ResumeIQ

**A project by Yash Singh**

ResumeIQ is a modern web application that leverages AI to analyze resumes, provide ATS (Applicant Tracking System) scores, and deliver actionable feedback to help users improve their job applications. Built with React, TypeScript, and Zustand, powered by the Groq API for lightning-fast AI analysis. All resumes and feedback are stored locally in your browser — no account needed.

<img width="1543" height="868" alt="Screenshot 2025-07-23 153032" src="https://github.com/user-attachments/assets/637146d3-a68d-4516-9bcb-2074f34cdb5d" />




---


## 🚀 Features

- **AI-Powered Resume Analysis:** Upload your resume and receive detailed feedback on ATS compatibility, tone, content, structure, and skills.
  
   <img width="943" height="792" alt="Screenshot 2025-07-23 145522" src="https://github.com/user-attachments/assets/06078bd9-fe0c-49b0-abbc-9a300f0e6650" />
   
- **ATS Score:** Instantly see how your resume performs against automated screening systems.

   <img width="1779" height="857" alt="Screenshot 2025-07-23 152710" src="https://github.com/user-attachments/assets/ede0463f-1d8d-4227-86c1-9428815bbdff" />
   
- **Actionable Tips:** Get categorized suggestions for improvement, including specific explanations.
   
   <img width="1885" height="806" alt="Screenshot 2025-07-23 152958" src="https://github.com/user-attachments/assets/8cbcbcf4-7d87-4a2e-a7f9-d2d0b3efefdd" />
   
- **Job-Aware Feedback:** Optionally provide job title and description for tailored analysis.
- **Local-First Storage:** Resumes and feedback are stored in your browser (IndexedDB + localStorage) — no sign-up required.
- **Responsive UI:** Works seamlessly across devices.
- **Data Management:** Wipe all your uploaded data with a single click.

---

## 🤖 Built with IBM Bob

This project was created entirely using **IBM Bob**, IBM's AI-powered software engineering assistant. IBM Bob handled architecture decisions, component implementation, API integration, and styling — enabling rapid full-stack development without sacrificing code quality.

---

## 🛠️ Tech Stack

- **React 19** & **TypeScript**
- **Groq API** (Llama 3.3 70B) for AI analysis
- **React Router 7** (with SSR support)
- **Vite** for fast development
- **Tailwind CSS** & **tw-animate-css** for styling and animation
- **Zustand** for state management
- **IndexedDB & localStorage** for on-device file and data storage
- **pdfjs-dist** for PDF preview and conversion

---

## 📦 Project Structure

```
resumeiq/
├── app/
│   ├── components/      # Reusable UI components
│   ├── lib/             # Utility libraries (Groq client, storage, PDF conversion, etc.)
│   ├── routes/          # Route components (home, upload, resume, auth, wipe)
│   ├── app.css          # Tailwind and custom styles
│   └── root.tsx         # App root and error boundary
├── constants/           # Static data and AI prompt templates
├── public/              # Static assets (images, icons, pdf worker)
├── types/               # TypeScript type definitions
├── .react-router/       # React Router build artifacts
├── package.json         # Project scripts and dependencies
├── vite.config.ts       # Vite configuration
└── README.md            # This file
```

---

## ⚡ Quick Start

### Prerequisites

- [Node.js 20+](https://nodejs.org/)
- [npm](https://www.npmjs.com/)

### Installation

1. **Clone the repository:**
   ```sh
   git clone https://github.com/yourusername/AI-Powered-Resume-Analyzer.git
   cd ai-resume-analyzer
   ```

2. **Install dependencies:**
   ```sh
   npm install
   ```

3. **Set up your Groq API key:**

   Copy `.env.example` to `.env` and add your key (free at [console.groq.com/keys](https://console.groq.com/keys)):
   ```sh
   VITE_GROQ_API_KEY=your_groq_api_key_here
   ```

4. **Run the development server:**
   ```sh
   npm run dev
   ```

5. **Open in your browser:**
   ```
   http://localhost:5173
   ```

### Build for Production

```sh
npm run build
```

### Start Production Server

```sh
npm run start
```

---

## 📝 Usage

1. **Upload Resume:** Go to "Upload Resume", fill in job details, and upload your PDF.
2. **Analyze:** Wait for the AI to process your resume and generate feedback.
3. **Review Feedback:** View ATS score, detailed tips, and download your resume preview.
4. **Manage Data:** Use the "Wipe App Data" page to delete all your uploaded files and feedback.

---

## 📂 Assets & Resources

- **PDF Worker:** [public/pdf.worker.min.mjs](public/pdf.worker.min.mjs) is required for PDF preview.
- **Icons:** [public/icons/](public/icons/)
- **Images:** [public/images/](public/images/)

---

## 🤖 AI Response Format

The AI feedback is structured as a [`Feedback`](types/index.d.ts) object, with scores and categorized tips for ATS, tone, content, structure, and skills. See [constants/index.ts](constants/index.ts) for the full format and prompt instructions.

---

## 🧑‍💻 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## 🙋 More Resources

- [Groq API Documentation](https://console.groq.com/docs)
- [React Router Docs](https://reactrouter.com/)
