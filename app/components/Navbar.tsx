import {Link} from "react-router";

const Navbar = () => {
    return (
        <nav className="navbar">
            <Link to="/">
                <p className="text-2xl font-bold text-gradient">ResumeIQ</p>
            </Link>
            <div className="flex flex-row items-center gap-6">
                <Link to="/wipe" className="text-gray-500 hover:text-gray-800 text-sm font-medium max-sm:hidden">
                    Manage Data
                </Link>
                <Link to="/upload" className="primary-button w-fit">
                    Upload Resume
                </Link>
            </div>
        </nav>
    )
}
export default Navbar
