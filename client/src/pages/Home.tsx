import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { 
  Sparkles, 
  Star, 
  Calendar, 
  Gift, 
  Hash,
  Moon,
  Sun,
  ChevronRight,
  User,
  LogOut,
  History,
  Settings
} from "lucide-react";

const features = [
  {
    id: "tuvi",
    title: "Xem Lá Số Tử Vi",
    description: "Khám phá chi tiết 12 cung trong lá số tử vi của bạn với thuật toán chính xác và phân tích AI chuyên sâu.",
    icon: Star,
    href: "/tuvi",
    gradient: "from-purple-500 to-indigo-600",
    iconBg: "bg-purple-100 dark:bg-purple-900/30",
  },
  {
    id: "numerology",
    title: "Khám Phá Thần Số Học",
    description: "Tìm hiểu con số chủ đạo, số linh hồn, số nhân cách và vận mệnh qua họ tên và ngày sinh của bạn.",
    icon: Hash,
    href: "/numerology",
    gradient: "from-amber-500 to-orange-600",
    iconBg: "bg-amber-100 dark:bg-amber-900/30",
  },
  {
    id: "zodiac",
    title: "Tử Vi 12 Con Giáp 2026",
    description: "Dự báo chi tiết vận mệnh năm 2026 cho 12 con giáp về sự nghiệp, tài chính, tình duyên và sức khỏe.",
    icon: Moon,
    href: "/zodiac",
    gradient: "from-blue-500 to-cyan-600",
    iconBg: "bg-blue-100 dark:bg-blue-900/30",
  },
  {
    id: "auspicious",
    title: "Ngày Đẹp Giờ Tốt",
    description: "Chọn ngày tốt theo mục đích và xem giờ hoàng đạo cho các việc quan trọng trong cuộc sống.",
    icon: Calendar,
    href: "/auspicious",
    gradient: "from-emerald-500 to-teal-600",
    iconBg: "bg-emerald-100 dark:bg-emerald-900/30",
  },
  {
    id: "tet",
    title: "Công Cụ Tết 2026",
    description: "Xông đất, màu may mắn và gợi ý lì xì theo mệnh - Chuẩn bị cho một năm mới thịnh vượng.",
    icon: Gift,
    href: "/tet",
    gradient: "from-red-500 to-pink-600",
    iconBg: "bg-red-100 dark:bg-red-900/30",
  },
];

function StarField() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(50)].map((_, i) => (
        <div
          key={i}
          className="absolute w-1 h-1 bg-primary/30 rounded-full animate-twinkle"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 3}s`,
            animationDuration: `${2 + Math.random() * 2}s`,
          }}
        />
      ))}
    </div>
  );
}

function Header() {
  const { user, loading, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 glass border-b border-border/50">
      <div className="container flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-mystic-gradient flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="font-display text-xl font-semibold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
            Tử Vi AI
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link href="/tuvi" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Tử Vi
          </Link>
          <Link href="/numerology" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Thần Số Học
          </Link>
          <Link href="/zodiac" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            12 Con Giáp
          </Link>
          <Link href="/auspicious" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Ngày Đẹp
          </Link>
          <Link href="/tet" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Tết 2026
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {loading ? (
            <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
          ) : user ? (
            <div className="flex items-center gap-2">
              <Link href="/history">
                <Button variant="ghost" size="sm" className="gap-2">
                  <History className="w-4 h-4" />
                  <span className="hidden sm:inline">Lịch sử</span>
                </Button>
              </Link>
              {user.role === "admin" && (
                <Link href="/admin">
                  <Button variant="ghost" size="sm" className="gap-2 text-primary">
                    <Settings className="w-4 h-4" />
                    <span className="hidden sm:inline">Admin</span>
                  </Button>
                </Link>
              )}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary">
                <User className="w-4 h-4" />
                <span className="text-sm font-medium">{user.name || "Người dùng"}</span>
              </div>
              <Button variant="ghost" size="icon" onClick={() => logout()}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <Button asChild className="bg-mystic-gradient hover:opacity-90">
              <a href={getLoginUrl()}>Đăng nhập</a>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

function HeroSection() {
  return (
    <section className="relative py-20 md:py-32 overflow-hidden">
      <StarField />
      
      {/* Decorative elements */}
      <div className="absolute top-20 left-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
      
      <div className="container relative">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/80 backdrop-blur mb-6">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Kết hợp trí tuệ nhân tạo & thuật toán truyền thống</span>
          </div>
          
          <h1 className="font-display text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Khám Phá{" "}
            <span className="bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent">
              Vận Mệnh
            </span>
            <br />
            Của Bạn
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Tử Vi AI kết hợp thuật toán tử vi đẩu số truyền thống với công nghệ AI hiện đại, 
            mang đến những phân tích chuyên sâu và chính xác về vận mệnh của bạn.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button asChild size="lg" className="bg-mystic-gradient hover:opacity-90 gap-2 px-8">
              <Link href="/tuvi">
                <Star className="w-5 h-5" />
                Xem Lá Số Tử Vi
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="gap-2 px-8">
              <Link href="/numerology">
                <Hash className="w-5 h-5" />
                Khám Phá Thần Số Học
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section className="py-20 bg-cosmic-gradient">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Các Tính Năng Nổi Bật
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Khám phá bộ công cụ tử vi và phong thủy toàn diện, được phát triển dựa trên 
            kiến thức truyền thống và công nghệ AI tiên tiến.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Link key={feature.id} href={feature.href}>
              <Card className="feature-card h-full group cursor-pointer border-border/50 hover:border-primary/30">
                <CardHeader>
                  <div className={`w-12 h-12 rounded-xl ${feature.iconBg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <feature.icon className={`w-6 h-6 bg-gradient-to-r ${feature.gradient} bg-clip-text`} style={{ color: 'transparent', backgroundClip: 'text', WebkitBackgroundClip: 'text' }} />
                    <feature.icon className={`w-6 h-6 absolute`} style={{ 
                      background: `linear-gradient(135deg, var(--tw-gradient-stops))`,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }} />
                  </div>
                  <CardTitle className="flex items-center justify-between">
                    {feature.title}
                    <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </CardTitle>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function AISection() {
  return (
    <section className="py-20">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-100 dark:bg-amber-900/30 mb-6">
              <Sun className="w-4 h-4 text-amber-600" />
              <span className="text-sm font-medium text-amber-700 dark:text-amber-400">Công nghệ AI tiên tiến</span>
            </div>
            
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-6">
              Phân Tích Chuyên Sâu
              <br />
              <span className="bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
                Bằng Trí Tuệ Nhân Tạo
              </span>
            </h2>
            
            <p className="text-muted-foreground mb-6">
              Tử Vi AI sử dụng các mô hình ngôn ngữ lớn (LLM) tiên tiến nhất để phân tích 
              và luận giải lá số tử vi, thần số học một cách chi tiết và chính xác.
            </p>
            
            <ul className="space-y-4">
              {[
                "Thuật toán tử vi đẩu số truyền thống chính xác",
                "Phân tích AI chuyên sâu cho từng cung mệnh",
                "Hỗ trợ tiếng Việt có dấu trong thần số học",
                "Dự báo chi tiết theo từng tháng, từng năm",
              ].map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Sparkles className="w-3 h-3 text-primary" />
                  </div>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-amber-500/20 rounded-3xl blur-3xl" />
            <div className="relative glass rounded-3xl p-8 glow-mystic">
              <div className="grid grid-cols-3 gap-4 mb-6">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <div
                    key={num}
                    className="aspect-square rounded-xl bg-secondary/50 flex items-center justify-center font-display text-2xl font-bold text-primary"
                  >
                    {num}
                  </div>
                ))}
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">Biểu đồ ngày sinh</p>
                <p className="font-display text-lg font-semibold">Khám phá con số vận mệnh của bạn</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="py-12 border-t border-border/50 bg-secondary/30">
      <div className="container">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-mystic-gradient flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-display text-lg font-semibold">Tử Vi AI</span>
          </div>
          
          <nav className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/tuvi" className="hover:text-foreground transition-colors">Tử Vi</Link>
            <Link href="/numerology" className="hover:text-foreground transition-colors">Thần Số Học</Link>
            <Link href="/zodiac" className="hover:text-foreground transition-colors">12 Con Giáp</Link>
            <Link href="/auspicious" className="hover:text-foreground transition-colors">Ngày Đẹp</Link>
            <Link href="/tet" className="hover:text-foreground transition-colors">Tết 2026</Link>
          </nav>
          
          <p className="text-sm text-muted-foreground">
            © 2026 Tử Vi AI. Kết hợp truyền thống & công nghệ.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <FeaturesSection />
        <AISection />
      </main>
      <Footer />
    </div>
  );
}
