import {type FormEvent, useState} from 'react'
import Navbar from "~/components/Navbar";
import FileUploader from "~/components/FileUploader";
import {useAppStore} from "~/lib/store";
import {useNavigate} from "react-router";
import {convertPdfToImage, extractTextFromPdf} from "~/lib/pdf2img";
import {generateUUID} from "~/lib/utils";
import {prepareInstructions} from "../../constants";


export const meta = () => ([
    { title: "ResumeIQ | Upload Resume — IBM Bob" },
    { name: 'description', content: 'Upload your resume and receive AI-powered feedback instantly — built with IBM Bob.' },
    { name: 'keywords', content: 'upload resume, AI resume analyzer, IBM Bob, resume feedback, job application' },
    { property: 'og:title', content: 'ResumeIQ | Upload Resume — IBM Bob' },
    { property: 'og:description', content: 'Upload your resume and receive AI-powered feedback instantly — built with IBM Bob.' },
    { name: 'twitter:title', content: 'ResumeIQ | Upload Resume — IBM Bob' },
    { name: 'twitter:description', content: 'Upload your resume and receive AI-powered feedback instantly — built with IBM Bob.' },
])


const Upload = () => {
    const { fs, ai, kv, error } = useAppStore();
    const navigate = useNavigate();
    const [isProcessing, setIsProcessing] = useState(false);
    const [statusText, setStatusText] = useState('');
    const [file, setFile] = useState<File | null>(null);

    const handleFileSelect = (file: File | null) => {
        setFile(file)
    }

    const handleAnalyze = async ({ companyName, jobTitle, jobDescription, file }: { companyName: string, jobTitle: string, jobDescription: string, file: File  }) => {
        setIsProcessing(true);

        setStatusText('Saving the file...');
        const uploadedFile = await fs.upload([file]);
        if(!uploadedFile) return setStatusText('Error: Failed to save file');

        setStatusText('Converting to image...');
        const imageFile = await convertPdfToImage(file);
        if(!imageFile.file) return setStatusText('Error: Failed to convert PDF to image');

        setStatusText('Saving the image...');
        const uploadedImage = await fs.upload([imageFile.file]);
        if(!uploadedImage) return setStatusText('Error: Failed to save image');

        setStatusText('Reading resume text...');
        const resumeText = await extractTextFromPdf(file);
        if(!resumeText) return setStatusText('Error: Could not read any text from the PDF');

        setStatusText('Preparing data...');
        const uuid = generateUUID();
        const data = {
            id: uuid,
            resumePath: uploadedFile.path,
            imagePath: uploadedImage.path,
            companyName, jobTitle, jobDescription,
            createdAt: Date.now(),
            feedback: '',
        }
        await kv.set(`resume:${uuid}`, JSON.stringify(data));

        setStatusText('Analyzing with Groq...');

        const feedbackText = await ai.feedback(
            resumeText,
            prepareInstructions({ jobTitle, jobDescription })
        )
        if (!feedbackText) {
            return setStatusText(`Error: ${useAppStore.getState().error || 'Failed to analyze resume'}`);
        }

        try {
            data.feedback = JSON.parse(feedbackText);
        } catch {
            return setStatusText('Error: AI returned an invalid response, please try again');
        }
        await kv.set(`resume:${uuid}`, JSON.stringify(data));
        setStatusText('Analysis complete, redirecting...');
        console.log(data);
        navigate(`/resume/${uuid}`);
    }

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget.closest('form');
        if(!form) return;
        const formData = new FormData(form);

        const companyName = formData.get('company-name') as string;
        const jobTitle = formData.get('job-title') as string;
        const jobDescription = formData.get('job-description') as string;

        if(!file) return;

        handleAnalyze({ companyName, jobTitle, jobDescription, file });
    }

    return (
        <main className="bg-[url('/images/bg-main.svg')] bg-cover">
            <Navbar />

            <section className="main-section">
                <div className="page-heading py-16">
                    <h1>Smart feedback for your dream job</h1>
                    {isProcessing ? (
                        statusText.startsWith('Error:') ? (
                            <div className="flex flex-col items-center gap-6 mt-4">
                                <div className="bg-badge-red text-badge-red-text rounded-2xl px-6 py-4 max-w-2xl">
                                    <p className="font-semibold">Something went wrong</p>
                                    <p className="text-sm mt-1">{statusText.replace('Error: ', '')}</p>
                                </div>
                                <button
                                    className="primary-button w-fit px-8 text-lg font-semibold"
                                    onClick={() => { setIsProcessing(false); setStatusText(''); }}
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : (
                        <>
                            <h2>{statusText}</h2>
                            <img src="/images/resume-scan.gif" className="w-full" />
                        </>
                        )
                    ) : (
                        <h2>Drop your resume for an ATS score and improvement tips</h2>
                    )}
                    {!isProcessing && (
                        <form id="upload-form" onSubmit={handleSubmit} className="flex flex-col gap-4 mt-8">
                            <div className="form-div">
                                <label htmlFor="company-name">Company Name</label>
                                <input type="text" name="company-name" placeholder="Company Name" id="company-name" />
                            </div>
                            <div className="form-div">
                                <label htmlFor="job-title">Job Title</label>
                                <input type="text" name="job-title" placeholder="Job Title" id="job-title" />
                            </div>
                            <div className="form-div">
                                <label htmlFor="job-description">Job Description</label>
                                <textarea rows={5} name="job-description" placeholder="Job Description" id="job-description" />
                            </div>

                            <div className="form-div">
                                <label htmlFor="uploader">Upload Resume</label>
                                <FileUploader onFileSelect={handleFileSelect} />
                            </div>

                            <button className="primary-button" type="submit">
                                Analyze Resume
                            </button>
                        </form>
                    )}
                </div>
            </section>
        </main>
    )
}
export default Upload
