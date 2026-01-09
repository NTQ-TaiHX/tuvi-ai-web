import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Layout from "@/components/Layout";
import { Sparkles, Hash, Loader2, Info, Download, ArrowLeft } from "lucide-react";
import ShareButtons from "@/components/ShareButtons";
import { Streamdown } from "streamdown";
import { exportNumerologyToPDF } from "@/lib/pdfExport";
import { toast } from "sonner";
import { formatDateVN, convertISOToVN } from "@/lib/dateUtils";

interface NumerologyFormData {
  fullName: string;
  birthDate: string;
}

function NumberCard({ 
  number, 
  title, 
  subtitle, 
  description,
  isHighlight = false,
  delay = 0
}: { 
  number: number; 
  title: string; 
  subtitle?: string;
  description?: string;
  isHighlight?: boolean;
  delay?: number;
}) {
  return (
    <div 
      className={`p-6 rounded-2xl border transition-all duration-300 hover:shadow-lg hover:-translate-y-1 animate-fade-in-up ${
        isHighlight 
          ? 'bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200 hover:shadow-purple-500/20' 
          : 'bg-white border-gray-100 hover:shadow-gray-500/10'
      }`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start gap-4">
        <div className={`number-badge flex-shrink-0 ${[11, 22, 33].includes(number) ? 'master animate-pulse-glow' : ''}`}>
          {number}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-900">{title}</h3>
          {subtitle && (
            <p className="text-sm text-purple-600 font-medium">{subtitle}</p>
          )}
          {description && (
            <p className="text-sm text-gray-500 mt-2 leading-relaxed">{description}</p>
          )}
        </div>
      </div>
    </div>
  );
}

function BirthChart({ chart }: { chart: number[][] }) {
  const positions = [
    [3, 6, 9],
    [2, 5, 8],
    [1, 4, 7],
  ];

  return (
    <div className="p-6 bg-white rounded-2xl border border-gray-100 animate-fade-in-up">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
          <Info className="w-5 h-5 text-indigo-600" />
        </div>
        <div>
          <h3 className="font-bold text-gray-900">Biểu Đồ Ngày Sinh</h3>
          <p className="text-sm text-gray-500">Tần suất xuất hiện các con số</p>
        </div>
      </div>
      
      <div className="max-w-[200px] mx-auto">
        <div className="birth-chart-grid">
          {positions.map((row, rowIdx) =>
            row.map((num, colIdx) => {
              const count = chart[rowIdx][colIdx];
              return (
                <div
                  key={`${rowIdx}-${colIdx}`}
                  className={`birth-chart-cell ${count > 0 ? "has-number" : ""}`}
                  style={{ animationDelay: `${(rowIdx * 3 + colIdx) * 100}ms` }}
                >
                  {count > 0 ? (
                    <div className="text-center">
                      <div className="text-lg font-bold">{num}</div>
                      {count > 1 && (
                        <div className="text-xs opacity-80">x{count}</div>
                      )}
                    </div>
                  ) : (
                    <span className="text-gray-300">{num}</span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
      
      <div className="mt-6 space-y-2 text-sm">
        <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 transition-all duration-200 hover:bg-gray-100">
          <span className="text-gray-600">Trục Trí Tuệ (3-6-9)</span>
          <span className={`font-medium ${chart[0].filter(n => n > 0).length > 0 ? 'text-green-600' : 'text-gray-400'}`}>
            {chart[0].filter(n => n > 0).length > 0 ? "Có" : "Thiếu"}
          </span>
        </div>
        <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 transition-all duration-200 hover:bg-gray-100">
          <span className="text-gray-600">Trục Tinh Thần (2-5-8)</span>
          <span className={`font-medium ${chart[1].filter(n => n > 0).length > 0 ? 'text-green-600' : 'text-gray-400'}`}>
            {chart[1].filter(n => n > 0).length > 0 ? "Có" : "Thiếu"}
          </span>
        </div>
        <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 transition-all duration-200 hover:bg-gray-100">
          <span className="text-gray-600">Trục Thể Chất (1-4-7)</span>
          <span className={`font-medium ${chart[2].filter(n => n > 0).length > 0 ? 'text-green-600' : 'text-gray-400'}`}>
            {chart[2].filter(n => n > 0).length > 0 ? "Có" : "Thiếu"}
          </span>
        </div>
      </div>
    </div>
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
    onSuccess: (data: any) => {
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

  const handleExportPDF = () => {
    if (!result) return;
    
    try {
      exportNumerologyToPDF({
        fullName: formData.fullName,
        birthDate: formData.birthDate,
        lifePathNumber: result.result.lifePathNumber,
        soulNumber: result.result.soulNumber,
        personalityNumber: result.result.personalityNumber,
        destinyNumber: result.result.destinyNumber,
        birthDayNumber: result.result.birthDayNumber,
        birthChart: result.result.birthChart,
        aiAnalysis: result.analysis,
      });
      
      toast.success("Đã tải xuống PDF thành công!");
    } catch (error) {
      toast.error("Có lỗi khi tạo PDF. Vui lòng thử lại.");
    }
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
    <Layout>
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-indigo-50 to-white py-12">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100 text-indigo-700 text-sm font-medium mb-6 animate-fade-in-down">
              <Hash className="w-4 h-4 animate-spin-slow" />
              Thuật toán Pythagorean chuẩn
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 animate-fade-in-up">
              Khám Phá Thần Số Học
            </h1>
            <p className="text-gray-600 animate-fade-in-up animate-delay-100">
              Tìm hiểu con số chủ đạo, số linh hồn, số nhân cách và vận mệnh 
              qua họ tên và ngày sinh của bạn.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="container">
          {!result ? (
            <div className="max-w-lg mx-auto animate-fade-in-up">
              <div className="result-card">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="animate-fade-in-up">
                    <Label htmlFor="fullName" className="form-label">Họ và tên đầy đủ</Label>
                    <Input
                      id="fullName"
                      placeholder="Nguyễn Văn A"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="form-input"
                      required
                    />
                    <p className="text-sm text-gray-500 mt-2">
                      Nhập đúng họ tên khai sinh, hỗ trợ tiếng Việt có dấu
                    </p>
                  </div>

                  <div className="animate-fade-in-up animate-delay-100">
                    <Label htmlFor="birthDate" className="form-label">Ngày sinh (dương lịch)</Label>
                    <Input
                      id="birthDate"
                      type="date"
                      value={formData.birthDate}
                      onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                      className="form-input"
                      required
                    />
                  </div>

                  <Button type="submit" className="btn-primary w-full animate-fade-in-up animate-delay-200" disabled={analyzeMutation.isPending}>
                    {analyzeMutation.isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Đang tính toán...
                      </>
                    ) : (
                      <>
                        <Hash className="w-5 h-5" />
                        Khám Phá Con Số Vận Mệnh
                      </>
                    )}
                  </Button>
                </form>
              </div>
            </div>
          ) : (
            <div className="space-y-8 max-w-4xl mx-auto">
              {/* Action buttons */}
              <div className="flex flex-wrap justify-between items-center gap-4 animate-fade-in-down">
                <Button
                  variant="outline"
                  onClick={() => setResult(null)}
                  className="btn-secondary"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Xem kết quả khác
                </Button>
                <div className="flex gap-3">
                  <ShareButtons
                    title="Thần Số Học"
                    description={`Kết quả thần số học của ${formData.fullName}`}
                    type="numerology"
                    data={{
                      name: formData.fullName,
                      birthDate: convertISOToVN(formData.birthDate),
                      mainNumber: result.lifePathNumber,
                    }}
                  />
                  <Button
                    onClick={handleExportPDF}
                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg shadow-green-500/25 hover:shadow-green-500/40 transition-all duration-200 hover:-translate-y-0.5"
                  >
                  <Download className="w-4 h-4 mr-2" />
                    Tải PDF
                  </Button>
                </div>
              </div>

              {/* Summary Card */}
              <div className="result-card text-center animate-fade-in-up">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Thần Số Học của {formData.fullName}
                </h2>
                <p className="text-gray-500 mb-4">
                  Ngày sinh: {convertISOToVN(formData.birthDate)}
                </p>
                {result.result.masterNumbers.length > 0 && (
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-100 text-amber-700 text-sm font-medium animate-pulse-glow">
                    <Sparkles className="w-4 h-4" />
                    Số Chủ: {result.result.masterNumbers.join(", ")}
                  </div>
                )}
              </div>

              <Tabs defaultValue="numbers" className="w-full">
                <TabsList className="tab-list max-w-md mx-auto mb-6">
                  <TabsTrigger value="numbers" className="tab-trigger">Các Con Số</TabsTrigger>
                  <TabsTrigger value="chart" className="tab-trigger">Biểu Đồ</TabsTrigger>
                  <TabsTrigger value="analysis" className="tab-trigger">Phân Tích AI</TabsTrigger>
                </TabsList>
                
                <TabsContent value="numbers" className="mt-0 animate-fade-in">
                  <div className="grid md:grid-cols-2 gap-4">
                    <NumberCard
                      number={result.result.lifePathNumber}
                      title="Số Chủ Đạo (Life Path)"
                      subtitle={getMeaningTitle(result.result.lifePathNumber)}
                      description="Con số quan trọng nhất, thể hiện sứ mệnh và con đường cuộc đời của bạn."
                      isHighlight
                      delay={0}
                    />
                    <NumberCard
                      number={result.result.soulNumber}
                      title="Số Linh Hồn (Soul)"
                      subtitle={getMeaningTitle(result.result.soulNumber)}
                      description="Thể hiện khát khao nội tâm, động lực sâu xa bên trong bạn."
                      delay={100}
                    />
                    <NumberCard
                      number={result.result.personalityNumber}
                      title="Số Nhân Cách (Personality)"
                      subtitle={getMeaningTitle(result.result.personalityNumber)}
                      description="Hình ảnh bên ngoài, cách người khác nhìn nhận về bạn."
                      delay={200}
                    />
                    <NumberCard
                      number={result.result.destinyNumber}
                      title="Số Định Mệnh (Destiny)"
                      subtitle={getMeaningTitle(result.result.destinyNumber)}
                      description="Mục tiêu cuộc đời, tiềm năng cần phát triển."
                      delay={300}
                    />
                    <NumberCard
                      number={result.result.birthDayNumber}
                      title="Số Ngày Sinh (Birthday)"
                      subtitle={getMeaningTitle(result.result.birthDayNumber)}
                      description="Tài năng bẩm sinh, điểm mạnh tự nhiên của bạn."
                      delay={400}
                    />
                  </div>
                </TabsContent>
                
                <TabsContent value="chart" className="mt-0 animate-fade-in">
                  <div className="max-w-md mx-auto">
                    <BirthChart chart={result.result.birthChart} />
                  </div>
                </TabsContent>
                
                <TabsContent value="analysis" className="mt-0 animate-fade-in">
                  <div className="result-card">
                    <div className="result-header">
                      <div className="result-icon bg-gradient-to-br from-indigo-100 to-purple-100">
                        <Sparkles className="w-8 h-8 text-indigo-600 animate-pulse" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">Phân Tích Chi Tiết Từ AI</h3>
                        <p className="text-gray-500">Luận giải chuyên sâu về các con số của {formData.fullName}</p>
                      </div>
                    </div>
                    <div className="prose prose-gray max-w-none">
                      <Streamdown>{result.analysis}</Streamdown>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
