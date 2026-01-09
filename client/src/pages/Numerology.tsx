import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";
import { Sparkles, Hash, ArrowLeft, Loader2, Download, Info } from "lucide-react";
import { Streamdown } from "streamdown";

interface NumerologyFormData {
  fullName: string;
  birthDate: string;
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
            <Hash className="w-5 h-5 text-amber-500" />
            <span className="font-display text-lg font-semibold">Khám Phá Thần Số Học</span>
          </div>
        </div>
        <div className="w-24" />
      </div>
    </header>
  );
}

function NumberCard({ 
  number, 
  title, 
  subtitle, 
  description,
  color = "primary"
}: { 
  number: number; 
  title: string; 
  subtitle?: string;
  description?: string;
  color?: "primary" | "amber" | "emerald" | "blue" | "purple";
}) {
  const colorClasses = {
    primary: "from-primary to-purple-600",
    amber: "from-amber-500 to-orange-600",
    emerald: "from-emerald-500 to-teal-600",
    blue: "from-blue-500 to-cyan-600",
    purple: "from-purple-500 to-pink-600",
  };

  return (
    <Card className="overflow-hidden">
      <div className={`h-2 bg-gradient-to-r ${colorClasses[color]}`} />
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center flex-shrink-0`}>
            <span className="text-2xl font-bold text-white">{number}</span>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg">{title}</h3>
            {subtitle && (
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            )}
            {description && (
              <p className="text-sm mt-2">{description}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function BirthChart({ chart }: { chart: number[][] }) {
  // Chart layout: 
  // 3 6 9
  // 2 5 8
  // 1 4 7
  const positions = [
    [3, 6, 9],
    [2, 5, 8],
    [1, 4, 7],
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Info className="w-5 h-5 text-primary" />
          Biểu Đồ Ngày Sinh
        </CardTitle>
        <CardDescription>
          Tần suất xuất hiện các con số trong ngày sinh của bạn
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="max-w-xs mx-auto">
          <div className="birth-chart-grid">
            {positions.map((row, rowIdx) =>
              row.map((num, colIdx) => {
                const count = chart[rowIdx][colIdx];
                return (
                  <div
                    key={`${rowIdx}-${colIdx}`}
                    className={`birth-chart-cell ${count > 0 ? "has-number" : ""}`}
                  >
                    {count > 0 ? (
                      <div className="text-center">
                        <div className="text-xl font-bold">{num}</div>
                        {count > 1 && (
                          <div className="text-xs opacity-80">x{count}</div>
                        )}
                      </div>
                    ) : (
                      <span className="text-muted-foreground/30">{num}</span>
                    )}
                  </div>
                );
              })
            )}
          </div>
          
          <div className="mt-6 space-y-3 text-sm">
            <div className="flex items-center justify-between p-2 rounded-lg bg-secondary/50">
              <span>Trục Trí Tuệ (3-6-9)</span>
              <span className="font-medium">
                {chart[0].filter(n => n > 0).length > 0 ? "Có" : "Thiếu"}
              </span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg bg-secondary/50">
              <span>Trục Tinh Thần (2-5-8)</span>
              <span className="font-medium">
                {chart[1].filter(n => n > 0).length > 0 ? "Có" : "Thiếu"}
              </span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg bg-secondary/50">
              <span>Trục Thể Chất (1-4-7)</span>
              <span className="font-medium">
                {chart[2].filter(n => n > 0).length > 0 ? "Có" : "Thiếu"}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Numerology() {
  const { user } = useAuth();
  const [formData, setFormData] = useState<NumerologyFormData>({
    fullName: "",
    birthDate: "",
  });
  const [result, setResult] = useState<any>(null);

  const analyzeMutation = trpc.numerology.analyze.useMutation({
    onSuccess: (data) => {
      setResult(data);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.birthDate) {
      return;
    }
    analyzeMutation.mutate(formData);
  };

  const getMeaningTitle = (num: number) => {
    const meanings: Record<number, string> = {
      1: "Người Tiên Phong",
      2: "Người Hòa Giải",
      3: "Người Sáng Tạo",
      4: "Người Xây Dựng",
      5: "Người Tự Do",
      6: "Người Chăm Sóc",
      7: "Người Tìm Kiếm",
      8: "Người Thành Đạt",
      9: "Người Nhân Đạo",
      11: "Người Trực Giác",
      22: "Người Kiến Tạo",
      33: "Người Thầy",
    };
    return meanings[num] || "";
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container py-8">
        <div className="max-w-6xl mx-auto">
          {!result ? (
            <Card className="max-w-2xl mx-auto">
              <CardHeader className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gold-gradient flex items-center justify-center">
                  <Hash className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="font-display text-2xl">Khám Phá Thần Số Học</CardTitle>
                <CardDescription>
                  Nhập họ tên và ngày sinh để khám phá các con số vận mệnh của bạn
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Họ và tên đầy đủ (tiếng Việt có dấu)</Label>
                    <Input
                      id="fullName"
                      placeholder="Nguyễn Văn A"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      Nhập đúng họ tên khai sinh, bao gồm cả dấu tiếng Việt
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="birthDate">Ngày sinh (dương lịch)</Label>
                    <Input
                      id="birthDate"
                      type="date"
                      value={formData.birthDate}
                      onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-gold-gradient hover:opacity-90"
                    disabled={analyzeMutation.isPending}
                  >
                    {analyzeMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Đang tính toán...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Khám Phá Con Số Vận Mệnh
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={() => setResult(null)}
                  className="gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Xem kết quả khác
                </Button>
                <Button variant="outline" className="gap-2">
                  <Download className="w-4 h-4" />
                  Xuất PDF
                </Button>
              </div>

              {/* Summary Card */}
              <Card className="border-amber-200 dark:border-amber-800">
                <CardHeader className="text-center pb-2">
                  <CardTitle className="font-display text-xl">
                    Thần Số Học của {formData.fullName}
                  </CardTitle>
                  <CardDescription>
                    Ngày sinh: {new Date(formData.birthDate).toLocaleDateString("vi-VN")}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap justify-center gap-4">
                    {result.result.masterNumbers.length > 0 && (
                      <div className="px-4 py-2 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-sm font-medium">
                        Số Chủ: {result.result.masterNumbers.join(", ")}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Tabs defaultValue="numbers" className="w-full">
                <TabsList className="grid w-full grid-cols-3 max-w-lg mx-auto">
                  <TabsTrigger value="numbers">Các Con Số</TabsTrigger>
                  <TabsTrigger value="chart">Biểu Đồ</TabsTrigger>
                  <TabsTrigger value="analysis">Phân Tích AI</TabsTrigger>
                </TabsList>
                
                <TabsContent value="numbers" className="mt-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <NumberCard
                      number={result.result.lifePathNumber}
                      title="Số Chủ Đạo (Life Path)"
                      subtitle={getMeaningTitle(result.result.lifePathNumber)}
                      description="Con số quan trọng nhất, thể hiện sứ mệnh và con đường cuộc đời của bạn."
                      color="primary"
                    />
                    <NumberCard
                      number={result.result.soulNumber}
                      title="Số Linh Hồn (Soul)"
                      subtitle={getMeaningTitle(result.result.soulNumber)}
                      description="Thể hiện khát khao nội tâm, động lực sâu xa bên trong bạn."
                      color="amber"
                    />
                    <NumberCard
                      number={result.result.personalityNumber}
                      title="Số Nhân Cách (Personality)"
                      subtitle={getMeaningTitle(result.result.personalityNumber)}
                      description="Hình ảnh bên ngoài, cách người khác nhìn nhận về bạn."
                      color="emerald"
                    />
                    <NumberCard
                      number={result.result.destinyNumber}
                      title="Số Định Mệnh (Destiny)"
                      subtitle={getMeaningTitle(result.result.destinyNumber)}
                      description="Mục tiêu cuộc đời, tiềm năng cần phát triển."
                      color="blue"
                    />
                    <NumberCard
                      number={result.result.birthDayNumber}
                      title="Số Ngày Sinh (Birthday)"
                      subtitle={getMeaningTitle(result.result.birthDayNumber)}
                      description="Tài năng bẩm sinh, điểm mạnh tự nhiên của bạn."
                      color="purple"
                    />
                  </div>
                </TabsContent>
                
                <TabsContent value="chart" className="mt-6">
                  <div className="max-w-md mx-auto">
                    <BirthChart chart={result.result.birthChart} />
                  </div>
                </TabsContent>
                
                <TabsContent value="analysis" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-amber-500" />
                        Phân Tích Chi Tiết Từ AI
                      </CardTitle>
                      <CardDescription>
                        Luận giải chuyên sâu về các con số thần số học của {formData.fullName}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="prose prose-sm dark:prose-invert max-w-none">
                      <Streamdown>{result.analysis}</Streamdown>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
