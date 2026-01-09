import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, useLocation } from "wouter";
import { ArrowLeft, History as HistoryIcon, Star, Hash, Loader2, Calendar, User } from "lucide-react";
import { getLoginUrl } from "@/const";

function Header() {
  return (
    <header className="sticky top-0 z-50 glass border-b border-border/50">
      <div className="container flex items-center h-16">
        <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
          <span>Trang chủ</span>
        </Link>
        <div className="flex-1 flex justify-center">
          <div className="flex items-center gap-2">
            <HistoryIcon className="w-5 h-5 text-primary" />
            <span className="font-display text-lg font-semibold">Lịch Sử Tra Cứu</span>
          </div>
        </div>
        <div className="w-24" />
      </div>
    </header>
  );
}

function TuviHistory() {
  const { data: readings, isLoading } = trpc.tuvi.history.useQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!readings || readings.length === 0) {
    return (
      <Card className="text-center py-12">
        <CardContent>
          <Star className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
          <h3 className="font-semibold text-lg mb-2">Chưa có lịch sử</h3>
          <p className="text-muted-foreground mb-4">
            Bạn chưa xem lá số tử vi nào. Hãy bắt đầu khám phá!
          </p>
          <Button asChild>
            <Link href="/tuvi">Xem Lá Số Tử Vi</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {readings.map((reading) => (
        <Card key={reading.id} className="hover:border-primary/50 transition-colors">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Star className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{reading.fullName}</h3>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {reading.birthDate}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      {reading.gender === "male" ? "Nam" : "Nữ"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Xem lúc: {new Date(reading.createdAt).toLocaleString("vi-VN")}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function NumerologyHistory() {
  const { data: readings, isLoading } = trpc.numerology.history.useQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }

  if (!readings || readings.length === 0) {
    return (
      <Card className="text-center py-12">
        <CardContent>
          <Hash className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
          <h3 className="font-semibold text-lg mb-2">Chưa có lịch sử</h3>
          <p className="text-muted-foreground mb-4">
            Bạn chưa xem thần số học nào. Hãy bắt đầu khám phá!
          </p>
          <Button asChild className="bg-gold-gradient">
            <Link href="/numerology">Khám Phá Thần Số Học</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {readings.map((reading) => (
        <Card key={reading.id} className="hover:border-amber-500/50 transition-colors">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center flex-shrink-0">
                  <Hash className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <h3 className="font-semibold">{reading.fullName}</h3>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {reading.birthDate}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs">
                      Số Chủ Đạo: {reading.lifePathNumber}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs">
                      Số Linh Hồn: {reading.soulNumber}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs">
                      Số Định Mệnh: {reading.destinyNumber}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Xem lúc: {new Date(reading.createdAt).toLocaleString("vi-VN")}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function History() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container py-8">
          <Card className="max-w-md mx-auto text-center py-12">
            <CardContent>
              <HistoryIcon className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
              <h2 className="font-display text-2xl font-bold mb-2">Đăng Nhập Để Xem Lịch Sử</h2>
              <p className="text-muted-foreground mb-6">
                Bạn cần đăng nhập để xem lịch sử tra cứu tử vi và thần số học của mình.
              </p>
              <Button asChild className="bg-mystic-gradient">
                <a href={getLoginUrl()}>Đăng Nhập Ngay</a>
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="font-display text-3xl font-bold mb-2">Lịch Sử Tra Cứu</h1>
            <p className="text-muted-foreground">
              Xem lại các lá số tử vi và kết quả thần số học bạn đã tra cứu
            </p>
          </div>

          <Tabs defaultValue="tuvi" className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
              <TabsTrigger value="tuvi" className="gap-2">
                <Star className="w-4 h-4" />
                Tử Vi
              </TabsTrigger>
              <TabsTrigger value="numerology" className="gap-2">
                <Hash className="w-4 h-4" />
                Thần Số Học
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="tuvi" className="mt-6">
              <TuviHistory />
            </TabsContent>
            
            <TabsContent value="numerology" className="mt-6">
              <NumerologyHistory />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
