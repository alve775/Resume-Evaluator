# Resume Evaluator

A web application for reviewing resumes, improving their content, and exporting a polished version. Upload a PDF or DOCX resume to receive an ATS-readiness score and actionable suggestions, make edits in the browser, then download the result as PDF or editable DOCX.

## Features

- Upload and parse PDF and DOCX resumes
- Score contact details, summary, experience, education, and skills
- Generate tailored improvement suggestions with rule-based evaluation or an optional LLM provider
- Review, accept, or reject suggested edits in an editable resume preview
- Export a finished resume in Minimal or Professional templates as PDF or DOCX

## Tech stack

- Next.js 16, React 19, TypeScript, and Tailwind CSS
- `mammoth` and `pdf-parse` for document parsing
- `@react-pdf/renderer` and `docx` for exports

## Run locally

### Prerequisites

- Node.js 20 or newer
- npm

### Installation

```bash
git clone https://github.com/alve775/Resume-Evaluator.git
cd Resume-Evaluator
npm install
```

Create your local environment file:

```bash
cp .env.example .env
```

The application works with its built-in rule-based evaluator. To enable LLM-assisted evaluation, configure the provider and credentials in `.env`; never commit this file.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available commands

```bash
npm run dev    # Start the development server
npm run lint   # Run ESLint
npm run build  # Create a production build
npm run start  # Run the production server
```

## Privacy

Resume files are processed by the application to generate a review and export. Avoid committing resumes, API keys, or any other personal information to the repository.

## License

No license has been specified yet. Add a license before distributing or accepting external contributions.
