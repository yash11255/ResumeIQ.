import { useEffect, useState } from "react";
import { Link } from "react-router";
import Navbar from "~/components/Navbar";
import { useAppStore } from "~/lib/store";

export const meta = () => ([
    { title: "ResumeIQ | Manage Data — IBM Bob" },
    { name: 'description', content: 'Manage your stored resumes and AI feedback data — powered by IBM Bob.' },
    { name: 'keywords', content: 'manage resumes, IBM Bob, resume data, delete resumes' },
    { property: 'og:title', content: 'ResumeIQ | Manage Data — IBM Bob' },
    { property: 'og:description', content: 'Manage your stored resumes and AI feedback data — powered by IBM Bob.' },
    { name: 'twitter:title', content: 'ResumeIQ | Manage Data — IBM Bob' },
    { name: 'twitter:description', content: 'Manage your stored resumes and AI feedback data — powered by IBM Bob.' },
])

const WipeApp = () => {
    const { fs, kv } = useAppStore();
    const [files, setFiles] = useState<StoredFile[]>([]);
    const [resumeCount, setResumeCount] = useState(0);
    const [wiped, setWiped] = useState(false);

    const loadData = async () => {
        const files = await fs.readDir();
        setFiles(files);
        const keys = await kv.list('resume:*');
        setResumeCount(keys.length);
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleDelete = async () => {
        if (!window.confirm('Delete ALL stored resumes and feedback? This cannot be undone.')) return;
        for (const file of files) {
            await fs.delete(file.path);
        }
        await kv.flush();
        setWiped(true);
        loadData();
    };

    const isEmpty = files.length === 0 && resumeCount === 0;

    return (
        <main className="bg-[url('/images/bg-main.svg')] bg-cover">
            <Navbar />

            <section className="main-section">
                <div className="page-heading py-16">
                    <h1>Manage Your Data</h1>
                    <h2>Everything is stored locally in your browser — nothing leaves your device.</h2>
                </div>

                <div className="bg-white rounded-2xl p-8 w-full max-w-2xl flex flex-col gap-6 shadow-sm">
                    {wiped && (
                        <div className="bg-badge-green text-badge-green-text rounded-2xl px-6 py-4">
                            <p className="font-semibold">All data wiped successfully.</p>
                        </div>
                    )}

                    <div className="flex flex-row justify-between items-center">
                        <p className="text-dark-200">Saved analyses</p>
                        <p className="font-semibold text-black">{resumeCount}</p>
                    </div>
                    <div className="flex flex-row justify-between items-center">
                        <p className="text-dark-200">Stored files</p>
                        <p className="font-semibold text-black">{files.length}</p>
                    </div>

                    {files.length > 0 && (
                        <div className="flex flex-col gap-2 max-h-60 overflow-y-auto border-t border-gray-100 pt-4">
                            {files.map((file) => (
                                <p key={file.path} className="text-sm text-gray-500 truncate">{file.name}</p>
                            ))}
                        </div>
                    )}

                    {isEmpty ? (
                        <div className="flex flex-col items-center gap-4 py-4">
                            <p className="text-gray-500">Nothing stored yet.</p>
                            <Link to="/upload" className="primary-button w-fit px-8 font-semibold">
                                Upload Resume
                            </Link>
                        </div>
                    ) : (
                        <button
                            className="bg-badge-red text-badge-red-text font-semibold px-6 py-3 rounded-full cursor-pointer hover:bg-red-100 transition-colors w-fit mx-auto"
                            onClick={handleDelete}
                        >
                            Wipe All App Data
                        </button>
                    )}
                </div>
            </section>
        </main>
    );
};

export default WipeApp;
