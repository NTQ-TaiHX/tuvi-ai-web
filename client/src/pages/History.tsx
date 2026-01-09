import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";
import Layout from "@/components/Layout";
import { getLoginUrl } from "@/const";
import { History as HistoryIcon, Star, Hash, Loader2, Calendar, User } from "lucide-react";

function TuviHistory() {
  const { data: readings, isLoading } = trpc.tuvi.history.useQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
      </div>
    );
  }

  if (!readings || readings.length === 0) {
    return (
      <div className="result-card text-center py-12">
        <Star className="w-12 h-12 mx-auto text-gray-300 mb-4" />
        <h3 className="font-bold text-lg text-gray-900 mb-2">Chưa có lịch sử</h3>
        <p className="text-gray-500 mb-4">
          Bạn chưa xem lá số tử vi nào. Hãy bắt đầu khám phá!
        </p>
        <Link href="/tuvi">
          <Button className="btn-primary">Xem Lá Số Tử Vi</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {readings.map((reading: any) => (
        <div key={reading.id} className="p-6 bg-white rounded-2xl border border-gray-100 hover:shadow-lg transition-shadow">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0">
              <Star className="w-6 h-6 text-purple-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-900">{reading.fullName}</h3>
              <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {reading.birthDate}
                </span>
                <span className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  {reading.gender === "male" ? "Nam" : "Nữ"}
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Xem lúc: {new Date(reading.createdAt).toLocaleString("vi-VN")}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function NumerologyHistory() {
  const { data: readings, isLoading } = trpc.numerology.history.useQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!readings || readings.length === 0) {
    return (
      <div className="result-card text-center py-12">
        <Hash className="w-12 h-12 mx-auto text-gray-300 mb-4" />
        <h3 className="font-bold text-lg text-gray-900 mb-2">Chưa có lịch sử</h3>
        <p className="text-gray-500 mb-4">
          Bạn chưa xem thần số học nào. Hãy bắt đầu khám phá!
        </p>
        <Link href="/numerology">
          <Button className="btn-primary">Khám Phá Thần Số Học</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {readings.map((reading: any) => (
        <div key={reading.id} className="p-6 bg-white rounded-2xl border border-gray-100 hover:shadow-lg transition-shadow">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center flex-shrink-0">
              <Hash className="w-6 h-6 text-indigo-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-900">{reading.fullName}</h3>
              <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {reading.birthDate}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-xs font-medium">
                  Số Chủ Đạo: {reading.lifePathNumber}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs font-medium">
                  Số Linh Hồn: {reading.soulNumber}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium">
                  Số Định Mệnh: {reading.destinyNumber}
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Xem lúc: {new Date(reading.createdAt).toLocaleString("vi-VN")}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function History() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
        </div>
      </Layout>
    );
  }

  if (!user) {
    return (
      <Layout>
        <section className="py-20">
          <div className="container">
            <div className="max-w-md mx-auto text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-purple-100 flex items-center justify-center">
                <HistoryIcon className="w-10 h-10 text-purple-600" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                Đăng Nhập Để Xem Lịch Sử
              </h1>
              <p className="text-gray-500 mb-8">
                Bạn cần đăng nhập để xem lịch sử tra cứu Tử Vi và Thần Số Học của mình.
              </p>
              <a href={getLoginUrl()}>
                <Button className="btn-primary">
                  Đăng Nhập Ngay
                </Button>
              </a>
            </div>
          </div>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-gray-50 to-white py-12">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 text-gray-700 text-sm font-medium mb-6">
              <HistoryIcon className="w-4 h-4" />
              Lịch sử tra cứu
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Lịch Sử Tra Cứu
            </h1>
            <p className="text-gray-600">
              Xem lại các lá số tử vi và kết quả thần số học bạn đã tra cứu.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <Tabs defaultValue="tuvi" className="w-full">
              <TabsList className="tab-list mb-8">
                <TabsTrigger value="tuvi" className="tab-trigger">
                  <Star className="w-4 h-4" />
                  Tử Vi
                </TabsTrigger>
                <TabsTrigger value="numerology" className="tab-trigger">
                  <Hash className="w-4 h-4" />
                  Thần Số Học
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="tuvi" className="mt-0">
                <TuviHistory />
              </TabsContent>
              
              <TabsContent value="numerology" className="mt-0">
                <NumerologyHistory />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>
    </Layout>
  );
}
