import { Outlet, NavLink } from 'react-router-dom';
import { BookOpen, LayoutDashboard, Settings, Library } from 'lucide-react';

const Layout = () => {
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Inventory', path: '/inventory', icon: Library },
    { name: 'Admin', path: '/admin', icon: Settings },
  ];

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 glass-panel border-r border-t-0 border-b-0 border-l-0 flex flex-col items-center py-8 z-10 hidden md:flex">
        <div className="flex items-center gap-3 mb-12">
          <div className="p-2 bg-accent-blue/20 rounded-lg">
            <BookOpen className="w-8 h-8 text-accent-cyan" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">Library Vault</h1>
        </div>
        
        <nav className="w-full px-4 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive 
                    ? 'bg-accent-blue/10 text-accent-cyan border border-accent-blue/20 shadow-[inset_0_0_12px_rgba(59,130,246,0.1)]' 
                    : 'text-gray-400 hover:text-gray-200 hover:bg-deepsea-700/50'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-y-auto w-full">
        <div className="absolute inset-0 bg-gradient-to-br from-deepsea-900 to-[#030912] -z-10" />
        <div className="p-6 md:p-10 max-w-7xl w-full mx-auto pb-24 md:pb-10">
          <Outlet />
        </div>
      </main>

      {/* Mobile nav (simple bottom bar) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 glass-panel border-t border-deepsea-700/50 flex justify-around p-4 z-20 pb-safe pb-6">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 transition-colors ${isActive ? 'text-accent-cyan' : 'text-gray-400'}`
            }
          >
            <item.icon className="w-6 h-6" />
            <span className="text-[10px] font-medium">{item.name}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
};

export default Layout;
