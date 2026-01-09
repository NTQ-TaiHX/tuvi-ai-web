import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Link, useLocation } from "wouter";
import { 
  Sparkles, 
  Star, 
  Hash,
  Moon,
  Calendar,
  Gift,
  History,
  Settings,
  User,
  LogOut,
  Menu,
  X,
  ChevronRight
} from "lucide-react";
import { useState } from "react";

const navItems = [
  { href: "/tuvi", label: "Tử Vi", icon: Star },
  { href: "/numerology", label: "Thần Số Học", icon: Hash },
  { href: "/zodiac", label: "12 Con Giáp", icon: Moon },
  { href: "/auspicious", label: "Ngày Đẹp", icon: Calendar },
  { href: "/tet", label: "Tết 2026", icon: Gift },
];

function Header() {
  const { user, loading, logout } = useAuth();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-purple-100 shadow-sm">
      <div className="container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/25 group-hover:shadow-purple-500/40 transition-shadow">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-purple-700 to-indigo-600 bg-clip-text text-transparent">
              Tử Vi AI
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href}>
                  <button
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? "bg-purple-100 text-purple-700"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                </Link>
              );
            })}
          </nav>

          {/* Right side - Auth & Actions */}
          <div className="flex items-center gap-2">
            {loading ? (
              <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse" />
            ) : user ? (
              <div className="flex items-center gap-2">
                <Link href="/history">
                  <Button variant="ghost" size="sm" className="hidden sm:flex gap-2 text-gray-600 hover:text-purple-700">
                    <History className="w-4 h-4" />
                    <span className="hidden md:inline">Lịch sử</span>
                  </Button>
                </Link>
                {user.role === "admin" && (
                  <Link href="/admin">
                    <Button variant="ghost" size="sm" className="hidden sm:flex gap-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50">
                      <Settings className="w-4 h-4" />
                      <span className="hidden md:inline">Admin</span>
                    </Button>
                  </Link>
                )}
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-50 border border-purple-100">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="text-sm font-medium text-purple-700 max-w-[100px] truncate">
                    {user.name || "Người dùng"}
                  </span>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => logout()}
                  className="text-gray-500 hover:text-red-600 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <Button asChild className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-lg shadow-purple-500/25">
                <a href={getLoginUrl()}>Đăng nhập</a>
              </Button>
            )}

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-gray-100">
            <nav className="flex flex-col gap-1">
              {navItems.map((item) => {
                const isActive = location === item.href;
                const Icon = item.icon;
                return (
                  <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)}>
                    <button
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                        isActive
                          ? "bg-purple-100 text-purple-700"
                          : "text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {item.label}
                      <ChevronRight className="w-4 h-4 ml-auto opacity-50" />
                    </button>
                  </Link>
                );
              })}
              {user && (
                <>
                  <div className="h-px bg-gray-100 my-2" />
                  <Link href="/history" onClick={() => setMobileMenuOpen(false)}>
                    <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">
                      <History className="w-5 h-5" />
                      Lịch sử tra cứu
                      <ChevronRight className="w-4 h-4 ml-auto opacity-50" />
                    </button>
                  </Link>
                  {user.role === "admin" && (
                    <Link href="/admin" onClick={() => setMobileMenuOpen(false)}>
                      <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-purple-600 hover:bg-purple-50">
                        <Settings className="w-5 h-5" />
                        Quản trị
                        <ChevronRight className="w-4 h-4 ml-auto opacity-50" />
                      </button>
                    </Link>
                  )}
                </>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="bg-gradient-to-b from-gray-50 to-gray-100 border-t border-gray-200">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-purple-700 to-indigo-600 bg-clip-text text-transparent">
                Tử Vi AI
              </span>
            </Link>
            <p className="text-sm text-gray-500 leading-relaxed">
              Kết hợp thuật toán tử vi đẩu số truyền thống với công nghệ AI hiện đại, mang đến những phân tích chuyên sâu về vận mệnh.
            </p>
          </div>

          {/* Features */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Tính năng</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/tuvi" className="text-sm text-gray-500 hover:text-purple-600 transition-colors">
                  Xem Lá Số Tử Vi
                </Link>
              </li>
              <li>
                <Link href="/numerology" className="text-sm text-gray-500 hover:text-purple-600 transition-colors">
                  Thần Số Học
                </Link>
              </li>
              <li>
                <Link href="/zodiac" className="text-sm text-gray-500 hover:text-purple-600 transition-colors">
                  Tử Vi 12 Con Giáp
                </Link>
              </li>
            </ul>
          </div>

          {/* Tools */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Công cụ</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/auspicious" className="text-sm text-gray-500 hover:text-purple-600 transition-colors">
                  Ngày Đẹp Giờ Tốt
                </Link>
              </li>
              <li>
                <Link href="/tet" className="text-sm text-gray-500 hover:text-purple-600 transition-colors">
                  Công Cụ Tết 2026
                </Link>
              </li>
              <li>
                <Link href="/history" className="text-sm text-gray-500 hover:text-purple-600 transition-colors">
                  Lịch Sử Tra Cứu
                </Link>
              </li>
            </ul>
          </div>

          {/* About */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Về chúng tôi</h4>
            <p className="text-sm text-gray-500 leading-relaxed mb-4">
              Tử Vi AI được phát triển với mục tiêu mang đến trải nghiệm xem tử vi và thần số học chính xác, dễ hiểu nhất cho người Việt.
            </p>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                AI đang hoạt động
              </span>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-10 pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-400">
            © 2026 Tử Vi AI. Kết hợp truyền thống và công nghệ.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-400">Powered by AI</span>
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3 h-3 text-yellow-400 fill-yellow-400" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

interface LayoutProps {
  children: React.ReactNode;
  showFooter?: boolean;
}

export default function Layout({ children, showFooter = true }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-white via-purple-50/30 to-white">
      <Header />
      <main className="flex-1">
        {children}
      </main>
      {showFooter && <Footer />}
    </div>
  );
}
