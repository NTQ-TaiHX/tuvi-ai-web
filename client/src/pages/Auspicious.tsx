import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "wouter";
import { Sparkles, Calendar, ArrowLeft, Loader2, Heart, Store, Shovel, Plane, Home } from "lucide-react";
import { Streamdown } from "streamdown";

const PURPOSES = [
  { id: "wedding", name: "Cưới hỏi", icon: Heart, description: "Chọn ngày tốt cho lễ cưới, ăn hỏi" },
  { id: "business_opening", name: "Khai trương", icon: Store, description: "Mở cửa hàng, công ty, văn phòng" },
  { id: "groundbreaking", name: "Động thổ", icon: Shovel, description: "Khởi công xây dựng, sửa chữa nhà" },
  { id: "travel", name: "Xuất hành", icon: Plane, description: "Du lịch, công tác, di chuyển xa" },
  { id: "moving_house", name: "Nhập trạch", icon: Home, description: "Dọn về nhà mới, chuyển nhà" },
];

type Purpose = typeof PURPOSES[number]["id"];

interface FormData {
  purpose: Purpose;
  startDate: string;
  endDate: string;
  ownerBirthYear: string;
}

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
            <Calendar className="w-5 h-5 text-emerald-500" />
            <span className="font-display text-lg font-semibold">Ngày Đẹp Giờ Tốt</span>
          </div>
        </div>
        <div className="w-24" />
      </div>
    </header>
  );
}

function PurposeCard({ 
  purpose, 
  isSelected, 
  onClick 
}: { 
  purpose: typeof PURPOSES[number]; 
  isSelected: boolean;
  onClick: () => void;
}) {
  const Icon = purpose.icon;
  
  return (
    <Card 
      className={`cursor-pointer transition-all hover:scale-105 ${
        isSelected 
          ? "ring-2 ring-emerald-500 border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20" 
          : "hover:border-emerald-500/50"
      }`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${
          isSelected 
            ? "bg-emerald-500 text-white" 
            : "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
        }`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="font-semibold">{purpose.name}</div>
        <div className="text-xs text-muted-foreground mt-1">
          {purpose.description}
        </div>
      </CardContent>
    </Card>
  );
}

export default function Auspicious() {
  const [formData, setFormData] = useState<FormData>({
    purpose: "",
    startDate: "",
    endDate: "",
    ownerBirthYear: "",
  });
  const [result, setResult] = useState<any>(null);

  const getDatesMutation = trpc.auspicious.getDates.useMutation({
    onSuccess: (data) => {
      setResult(data);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.purpose || !formData.startDate || !formData.endDate) {
      return;
    }
    getDatesMutation.mutate({
      purpose: formData.purpose as any,
      startDate: formData.startDate,
      endDate: formData.endDate,
      ownerBirthYear: formData.ownerBirthYear ? parseInt(formData.ownerBirthYear) : undefined,
    });
  };

  // Set default date range (next 3 months)
  const today = new Date();
  const threeMonthsLater = new Date(today);
  threeMonthsLater.setMonth(threeMonthsLater.getMonth() + 3);

  const defaultStartDate = today.toISOString().split("T")[0];
  const defaultEndDate = threeMonthsLater.toISOString().split("T")[0];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container py-8">
        <div className="max-w-6xl mx-auto">
          {!result ? (
            <div className="space-y-8">
              {/* Purpose Selection */}
              <div>
                <h2 className="font-display text-2xl font-bold text-center mb-2">
                  Chọn Mục Đích
                </h2>
                <p className="text-center text-muted-foreground mb-6">
                  Bạn muốn xem ngày tốt cho việc gì?
                </p>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {PURPOSES.map((purpose) => (
                    <PurposeCard
                      key={purpose.id}
                      purpose={purpose}
                      isSelected={formData.purpose === purpose.id}
                      onClick={() => setFormData({ ...formData, purpose: purpose.id })}
                    />
                  ))}
                </div>
              </div>

              {/* Date Range Form */}
              {formData.purpose && (
                <Card className="max-w-xl mx-auto">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-emerald-500" />
                      Chọn Khoảng Thời Gian
                    </CardTitle>
                    <CardDescription>
                      Hệ thống sẽ tìm các ngày tốt trong khoảng thời gian bạn chọn
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="startDate">Từ ngày</Label>
                          <Input
                            id="startDate"
                            type="date"
                            value={formData.startDate || defaultStartDate}
                            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="endDate">Đến ngày</Label>
                          <Input
                            id="endDate"
                            type="date"
                            value={formData.endDate || defaultEndDate}
                            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="ownerBirthYear">Năm sinh gia chủ (tùy chọn)</Label>
                        <Input
                          id="ownerBirthYear"
                          type="number"
                          placeholder="VD: 1990"
                          value={formData.ownerBirthYear}
                          onChange={(e) => setFormData({ ...formData, ownerBirthYear: e.target.value })}
                          min="1900"
                          max="2100"
                        />
                        <p className="text-xs text-muted-foreground">
                          Nhập năm sinh để xem ngày hợp tuổi
                        </p>
                      </div>

                      <Button
                        type="submit"
                        className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-90"
                        disabled={getDatesMutation.isPending}
                      >
                        {getDatesMutation.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Đang tìm ngày tốt...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 mr-2" />
                            Xem Ngày Đẹp Giờ Tốt
                          </>
                        )}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={() => setResult(null)}
                  className="gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Tìm kiếm khác
                </Button>
              </div>

              {/* Result Header */}
              <Card className="border-emerald-200 dark:border-emerald-800 overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-emerald-500 to-teal-600" />
                <CardHeader className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                    {(() => {
                      const purpose = PURPOSES.find(p => p.id === result.purpose);
                      const Icon = purpose?.icon || Calendar;
                      return <Icon className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />;
                    })()}
                  </div>
                  <CardTitle className="font-display text-2xl">
                    Ngày Tốt Cho {PURPOSES.find(p => p.id === result.purpose)?.name}
                  </CardTitle>
                  <CardDescription>
                    Từ {new Date(result.dateRange.start).toLocaleDateString("vi-VN")} đến {new Date(result.dateRange.end).toLocaleDateString("vi-VN")}
                  </CardDescription>
                </CardHeader>
              </Card>

              {/* Result Content */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-emerald-500" />
                    Kết Quả Xem Ngày
                  </CardTitle>
                </CardHeader>
                <CardContent className="prose prose-sm dark:prose-invert max-w-none">
                  <Streamdown>{result.result}</Streamdown>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
