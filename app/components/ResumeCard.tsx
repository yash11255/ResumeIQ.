import { Link } from "react-router-dom";
import ScoreCircle from "~/components/ScoreCircle";
import {useEffect, useState} from "react";
import {useAppStore} from "~/lib/store";

const ResumeCard = ({ resume, onDelete }: { resume: Resume; onDelete?: () => void }) => {
    const { id, companyName, jobTitle, feedback, imagePath, createdAt } = resume;
    const { fs } = useAppStore();
    const [resumeUrl, setResumeUrl] = useState('');

    useEffect(() => {
        const loadResume = async () => {
            const blob = await fs.read(imagePath);
            if(!blob) return;
            let url = URL.createObjectURL(blob);
            setResumeUrl(url);
        }

        loadResume();
    }, [imagePath]);

    const dateLabel = createdAt
        ? new Date(createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
        : null;

    return (
        <Link to={`/resume/${id}`} className="resume-card animate-in fade-in duration-1000">
            <div className="resume-card-header">
                <div className="flex flex-col gap-2">
                    {companyName && <h2 className="!text-black font-bold break-words">{companyName}</h2>}
                    {jobTitle && <h3 className="text-lg break-words text-gray-500">{jobTitle}</h3>}
                    {!companyName && !jobTitle && <h2 className="!text-black font-bold">Resume</h2>}
                    {dateLabel && <p className="text-sm text-gray-400">{dateLabel}</p>}
                </div>
                <div className="flex-shrink-0">
                    <ScoreCircle score={feedback.overallScore} />
                </div>
            </div>
            {resumeUrl && (
                <div className="gradient-border animate-in fade-in duration-1000">
                    <div className="w-full h-full">
                        <img
                            src={resumeUrl}
                            alt="resume"
                            className="w-full h-[350px] max-sm:h-[200px] object-cover object-top"
                        />
                    </div>
                </div>
                )}
            {onDelete && (
                <button
                    className="delete-button"
                    title="Delete this analysis"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onDelete();
                    }}
                >
                    <img src="/icons/cross.svg" alt="delete" className="w-3 h-3" />
                    Delete
                </button>
            )}
        </Link>
    )
}
export default ResumeCard
