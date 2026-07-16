import type { Route } from "./+types/home";
import Navbar from "~/components/Navbar";
import ResumeCard from "~/components/ResumeCard";
import {useAppStore} from "~/lib/store";
import {Link} from "react-router";
import {useEffect, useState} from "react";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "ResumeIQ — AI Resume Analyzer by IBM Bob" },
    { name: "description", content: "Smart feedback for your dream job!" },
    { name: "keywords", content: "resume analyzer, AI resume, IBM Bob, job application, resume feedback" },
    { property: "og:title", content: "ResumeIQ — AI Resume Analyzer by IBM Bob" },
    { property: "og:description", content: "Smart feedback for your dream job!" },
    { name: "twitter:title", content: "ResumeIQ — AI Resume Analyzer by IBM Bob" },
    { name: "twitter:description", content: "Smart feedback for your dream job!" },
  ];
}

export default function Home() {
  const { fs, kv } = useAppStore();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(false);

  useEffect(() => {
    const loadResumes = async () => {
      setLoadingResumes(true);

      const resumes = (await kv.list('resume:*', true)) as KVItem[];

      const parsedResumes = resumes?.map((resume) => (
          JSON.parse(resume.value) as Resume
      )).sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));

      setResumes(parsedResumes || []);
      setLoadingResumes(false);
    }

    loadResumes()
  }, []);

  const handleDelete = async (resume: Resume) => {
    if (!window.confirm(`Delete the ${resume.companyName || 'untitled'} resume analysis? This cannot be undone.`)) return;
    await fs.delete(resume.resumePath);
    await fs.delete(resume.imagePath);
    await kv.delete(`resume:${resume.id}`);
    setResumes((prev) => prev.filter((r) => r.id !== resume.id));
  };

  const scores = resumes.map((r) => r.feedback?.overallScore ?? 0);
  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const bestScore = scores.length ? Math.max(...scores) : 0;

  return <main className="bg-[url('/images/bg-main.svg')] bg-cover">
    <Navbar />

    <section className="main-section">
      <div className="page-heading py-16">
        <h1>Track Your Applications & Resume Ratings</h1>
        {!loadingResumes && resumes?.length === 0 ? (
            <h2>No resumes found. Upload your first resume to get feedback.</h2>
        ): (
          <h2>Review your submissions and check AI-powered feedback.</h2>
        )}
      </div>

      {!loadingResumes && resumes.length > 0 && (
        <div className="stats-row">
          <div className="stat-tile">
            <p className="stat-value">{resumes.length}</p>
            <p className="stat-label">Resume{resumes.length > 1 ? 's' : ''} Analyzed</p>
          </div>
          <div className="stat-tile">
            <p className="stat-value">{avgScore}<span className="stat-unit">/100</span></p>
            <p className="stat-label">Average Score</p>
          </div>
          <div className="stat-tile">
            <p className="stat-value">{bestScore}<span className="stat-unit">/100</span></p>
            <p className="stat-label">Best Score</p>
          </div>
        </div>
      )}

      {loadingResumes && (
          <div className="flex flex-col items-center justify-center">
            <img src="/images/resume-scan-2.gif" className="w-[200px]" />
          </div>
      )}

      {!loadingResumes && resumes.length > 0 && (
        <div className="resumes-section">
          {resumes.map((resume) => (
              <ResumeCard key={resume.id} resume={resume} onDelete={() => handleDelete(resume)} />
          ))}
        </div>
      )}

      {!loadingResumes && resumes?.length === 0 && (
          <div className="flex flex-col items-center justify-center mt-10 gap-4">
            <Link to="/upload" className="primary-button w-fit text-xl font-semibold">
              Upload Resume
            </Link>
          </div>
      )}
    </section>
  </main>
}
