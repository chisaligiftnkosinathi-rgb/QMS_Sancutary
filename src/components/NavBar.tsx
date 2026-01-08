import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";

const NavBar = () => {
  const { user } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/login");
      alert("🙏 You have exited the Sanctuary reverently.");
    } catch (err) {
      console.error(err);
      alert("🚫 Logout failed. Please try again.");
    }
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex flex-col md:flex-row md:justify-between md:items-center gap-2">
        
        {/* Left: Welcome */}
        <div className="flex items-center space-x-2">
          <span className="font-bold text-xl text-blue-900">🏛 Sanctuary</span>
          {user && (
            <span className="text-gray-600 text-sm font-normal">
              | Welcome, {user.email}
            </span>
          )}
        </div>

        {/* Center: Navigation Links */}
        <div className="flex flex-col md:flex-row md:items-center md:space-x-6 text-center">
          <Link href="/qms_sanctuary" className="hover:text-gold transition">
            📜 Sanctuary
          </Link>
          {user && (
            <>
              <Link href="/qms_home" className="hover:text-gold transition">
                🕊️ QMS Home
              </Link>
              <Link href="/qms_governance" className="hover:text-gold transition">
                🏛 Governance
              </Link>
            </>
          )}
        </div>

        {/* Right: Login / Logout */}
        <div className="flex justify-end mt-2 md:mt-0">
          {!user ? (
            <Link href="/login" className="bg-blue-900 text-white px-4 py-1 rounded hover:bg-gold transition">
              🔑 Login
            </Link>
          ) : (
            <button
              onClick={handleLogout}
              className="bg-blue-900 text-white px-4 py-1 rounded hover:bg-gold transition"
            >
              🚪 Logout
            </button>
          )}
        </div>
      </div>

      <div className="border-t border-gray-200 mt-2"></div>
    </nav>
  );
};

export default NavBar;
