
import { LayoutDashboard, Users } from "lucide-react";

function Navbar() {
  return (
    <nav className="h-16 border-b border-[#292d30] px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center">
          <LayoutDashboard size={19} className="text-black" />
        </div>

        <div>
          <h1 className="font-bold text-sm">Hoi Choi</h1>
          <p className="text-[10px] text-gray-500">
            Project workspace
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-400">
        <Users size={16} />
        Collaborative board
      </div>
    </nav>
  );
}

export default Navbar;
