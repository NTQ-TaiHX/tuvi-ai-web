import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";
import { Sparkles, Star, ArrowLeft, Loader2, Download, Info } from "lucide-react";
import { Streamdown } from "streamdown";

const BIRTH_HOURS = [
  { value: "ty", label: "Giờ Tý (23:00 - 01:00)" },
  { value: "suu", label: "Giờ Sửu (01:00 - 03:00)" },
  { value: "dan", label: "Giờ Dần (03:00 - 05:00)" },
  { value: "mao", label: "Giờ Mão (05:00 - 07:00)" },
  { value: "thin", label: "Giờ Thìn (07:00 - 09:00)" },
  { value: "ti", label: "Giờ Tỵ (09:00 - 11:00)" },
  { value: "ngo", label: "Giờ Ngọ (11:00 - 13:00)" },
  { value: "mui", label: "Giờ Mùi (13:00 - 15:00)" },
  { value: "than", label: "Giờ Thân (15:00 - 17:00)" },
  { value: "dau", label: "Giờ Dậu (17:00 - 19:00)" },
  { value: "tuat", label: "Giờ Tuất (19:00 - 21:00)" },
  { value: "hoi", label: "Giờ Hợi (21:00 - 23:00)" },
];

interface TuviFormData {
  fullName: string;
  birthDate: string;
  birthHour: string;
  gender: "male" | "female";
  calendarType: "lunar" | "solar";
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
            <Star className="w-5 h-5 text-primary" />
            <span className="font-display text-lg font-semibold">Xem Lá Số Tử Vi</span>
          </div>
        </div>
        <div className="w-24" />
      </div>
    </header>
  );
}

function TuviChart({ chart, input }: { chart: any; input: TuviFormData }) {
  // Palace positions in the traditional 4x4 grid layout
  // The layout follows the traditional Tử Vi chart format
  const palacePositions = [
    // Row 1: Tỵ, Ngọ, Mùi, Thân
    { row: 0, col: 0, branch: "Tỵ" },
    { row: 0, col: 1, branch: "Ngọ" },
    { row: 0, col: 2, branch: "Mùi" },
    { row: 0, col: 3, branch: "Thân" },
    // Row 2: Thìn, (center), (center), Dậu
    { row: 1, col: 0, branch: "Thìn" },
    { row: 1, col: 3, branch: "Dậu" },
    // Row 3: Mão, (center), (center), Tuất
    { row: 2, col: 0, branch: "Mão" },
    { row: 2, col: 3, branch: "Tuất" },
    // Row 4: Dần, Sửu, Tý, Hợi
    { row: 3, col: 0, branch: "Dần" },
    { row: 3, col: 1, branch: "Sửu" },
    { row: 3, col: 2, branch: "Tý" },
    { row: 3, col: 3, branch: "Hợi" },
  ];

  return (
    <div className="space-y-6">
      {/* Chart Info */}
      <Card className="border-primary/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Info className="w-5 h-5 text-primary" />
            Thông Tin Lá Số
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Họ tên:</span>
              <p className="font-medium">{input.fullName}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Ngày sinh (Âm lịch):</span>
              <p className="font-medium">
                {chart.lunarDate.day}/{chart.lunarDate.month}/{chart.lunarDate.year}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground">Thiên Can - Địa Chi:</span>
              <p className="font-medium">{chart.heavenlyStem} {chart.earthlyBranch}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Mệnh:</span>
              <p className="font-medium text-primary">{chart.element}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chart Grid */}
      <div className="grid grid-cols-4 gap-1 md:gap-2">
        {/* Row 1 */}
        {[0, 1, 2, 3].map((col) => {
          const palace = chart.palaces.find((p: any) => {
            const pos = palacePositions.find(pp => pp.row === 0 && pp.col === col);
            return pos && p.position === palacePositions.indexOf(pos) % 12;
          }) || chart.palaces[col];
          
          return (
            <Card key={`0-${col}`} className="palace-cell min-h-[120px] md:min-h-[150px]">
              <div className="text-xs md:text-sm font-semibold text-primary mb-1">
                {palace?.name}
              </div>
              <div className="text-[10px] md:text-xs text-muted-foreground mb-2">
                {palace?.nameChinese}
              </div>
              <div className="space-y-1">
                {palace?.mainStars?.slice(0, 3).map((star: any, i: number) => (
                  <div
                    key={i}
                    className={`text-[10px] md:text-xs px-1 py-0.5 rounded ${
                      star.nature === "good"
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        : star.nature === "bad"
                        ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                        : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                    }`}
                  >
                    {star.name}
                  </div>
                ))}
              </div>
            </Card>
          );
        })}

        {/* Row 2 */}
        <Card className="palace-cell min-h-[120px] md:min-h-[150px]">
          <div className="text-xs md:text-sm font-semibold text-primary mb-1">
            {chart.palaces[4]?.name}
          </div>
          <div className="text-[10px] md:text-xs text-muted-foreground mb-2">
            {chart.palaces[4]?.nameChinese}
          </div>
          <div className="space-y-1">
            {chart.palaces[4]?.mainStars?.slice(0, 3).map((star: any, i: number) => (
              <div
                key={i}
                className={`text-[10px] md:text-xs px-1 py-0.5 rounded ${
                  star.nature === "good"
                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                    : star.nature === "bad"
                    ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                    : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                }`}
              >
                {star.name}
              </div>
            ))}
          </div>
        </Card>
        
        {/* Center area */}
        <div className="col-span-2 row-span-2 flex items-center justify-center bg-gradient-to-br from-primary/5 to-amber-500/5 rounded-lg border border-dashed border-primary/20">
          <div className="text-center p-4">
            <div className="font-display text-lg md:text-xl font-bold text-primary mb-1">
              {input.fullName}
            </div>
            <div className="text-sm text-muted-foreground">
              {chart.heavenlyStem} {chart.earthlyBranch}
            </div>
            <div className="text-sm font-medium text-amber-600 dark:text-amber-400 mt-2">
              Mệnh {chart.element}
            </div>
          </div>
        </div>
        
        <Card className="palace-cell min-h-[120px] md:min-h-[150px]">
          <div className="text-xs md:text-sm font-semibold text-primary mb-1">
            {chart.palaces[5]?.name}
          </div>
          <div className="text-[10px] md:text-xs text-muted-foreground mb-2">
            {chart.palaces[5]?.nameChinese}
          </div>
          <div className="space-y-1">
            {chart.palaces[5]?.mainStars?.slice(0, 3).map((star: any, i: number) => (
              <div
                key={i}
                className={`text-[10px] md:text-xs px-1 py-0.5 rounded ${
                  star.nature === "good"
                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                    : star.nature === "bad"
                    ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                    : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                }`}
              >
                {star.name}
              </div>
            ))}
          </div>
        </Card>

        {/* Row 3 */}
        <Card className="palace-cell min-h-[120px] md:min-h-[150px]">
          <div className="text-xs md:text-sm font-semibold text-primary mb-1">
            {chart.palaces[6]?.name}
          </div>
          <div className="text-[10px] md:text-xs text-muted-foreground mb-2">
            {chart.palaces[6]?.nameChinese}
          </div>
          <div className="space-y-1">
            {chart.palaces[6]?.mainStars?.slice(0, 3).map((star: any, i: number) => (
              <div
                key={i}
                className={`text-[10px] md:text-xs px-1 py-0.5 rounded ${
                  star.nature === "good"
                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                    : star.nature === "bad"
                    ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                    : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                }`}
              >
                {star.name}
              </div>
            ))}
          </div>
        </Card>
        
        <Card className="palace-cell min-h-[120px] md:min-h-[150px]">
          <div className="text-xs md:text-sm font-semibold text-primary mb-1">
            {chart.palaces[7]?.name}
          </div>
          <div className="text-[10px] md:text-xs text-muted-foreground mb-2">
            {chart.palaces[7]?.nameChinese}
          </div>
          <div className="space-y-1">
            {chart.palaces[7]?.mainStars?.slice(0, 3).map((star: any, i: number) => (
              <div
                key={i}
                className={`text-[10px] md:text-xs px-1 py-0.5 rounded ${
                  star.nature === "good"
                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                    : star.nature === "bad"
                    ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                    : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                }`}
              >
                {star.name}
              </div>
            ))}
          </div>
        </Card>

        {/* Row 4 */}
        {[8, 9, 10, 11].map((idx) => (
          <Card key={idx} className="palace-cell min-h-[120px] md:min-h-[150px]">
            <div className="text-xs md:text-sm font-semibold text-primary mb-1">
              {chart.palaces[idx]?.name}
            </div>
            <div className="text-[10px] md:text-xs text-muted-foreground mb-2">
              {chart.palaces[idx]?.nameChinese}
            </div>
            <div className="space-y-1">
              {chart.palaces[idx]?.mainStars?.slice(0, 3).map((star: any, i: number) => (
                <div
                  key={i}
                  className={`text-[10px] md:text-xs px-1 py-0.5 rounded ${
                    star.nature === "good"
                      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      : star.nature === "bad"
                      ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                      : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                  }`}
                >
                  {star.name}
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 justify-center text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-green-500" />
          <span>Sao tốt</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-red-500" />
          <span>Sao xấu</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-gray-500" />
          <span>Sao trung tính</span>
        </div>
      </div>
    </div>
  );
}

export default function TuVi() {
  const { user } = useAuth();
  const [formData, setFormData] = useState<TuviFormData>({
    fullName: "",
    birthDate: "",
    birthHour: "",
    gender: "male",
    calendarType: "solar",
  });
  const [result, setResult] = useState<any>(null);

  const analyzeMutation = trpc.tuvi.analyze.useMutation({
    onSuccess: (data) => {
      setResult(data);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.birthDate || !formData.birthHour) {
      return;
    }
    analyzeMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container py-8">
        <div className="max-w-6xl mx-auto">
          {!result ? (
            <Card className="max-w-2xl mx-auto">
              <CardHeader className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-mystic-gradient flex items-center justify-center">
                  <Star className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="font-display text-2xl">Xem Lá Số Tử Vi</CardTitle>
                <CardDescription>
                  Nhập thông tin của bạn để xem lá số tử vi và nhận phân tích chi tiết từ AI
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Họ và tên đầy đủ</Label>
                    <Input
                      id="fullName"
                      placeholder="Nguyễn Văn A"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Loại lịch</Label>
                    <RadioGroup
                      value={formData.calendarType}
                      onValueChange={(value: "lunar" | "solar") => 
                        setFormData({ ...formData, calendarType: value })
                      }
                      className="flex gap-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="solar" id="solar" />
                        <Label htmlFor="solar" className="cursor-pointer">Dương lịch</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="lunar" id="lunar" />
                        <Label htmlFor="lunar" className="cursor-pointer">Âm lịch</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="birthDate">Ngày sinh</Label>
                    <Input
                      id="birthDate"
                      type="date"
                      value={formData.birthDate}
                      onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="birthHour">Giờ sinh</Label>
                    <Select
                      value={formData.birthHour}
                      onValueChange={(value) => setFormData({ ...formData, birthHour: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn giờ sinh" />
                      </SelectTrigger>
                      <SelectContent>
                        {BIRTH_HOURS.map((hour) => (
                          <SelectItem key={hour.value} value={hour.value}>
                            {hour.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Giới tính</Label>
                    <RadioGroup
                      value={formData.gender}
                      onValueChange={(value: "male" | "female") => 
                        setFormData({ ...formData, gender: value })
                      }
                      className="flex gap-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="male" id="male" />
                        <Label htmlFor="male" className="cursor-pointer">Nam</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="female" id="female" />
                        <Label htmlFor="female" className="cursor-pointer">Nữ</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-mystic-gradient hover:opacity-90"
                    disabled={analyzeMutation.isPending}
                  >
                    {analyzeMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Đang phân tích...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Xem Lá Số & Phân Tích AI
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
                  Xem lá số khác
                </Button>
                <Button variant="outline" className="gap-2">
                  <Download className="w-4 h-4" />
                  Xuất PDF
                </Button>
              </div>

              <Tabs defaultValue="chart" className="w-full">
                <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
                  <TabsTrigger value="chart">Lá Số Tử Vi</TabsTrigger>
                  <TabsTrigger value="analysis">Phân Tích AI</TabsTrigger>
                </TabsList>
                
                <TabsContent value="chart" className="mt-6">
                  <TuviChart chart={result.chart} input={formData} />
                </TabsContent>
                
                <TabsContent value="analysis" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-primary" />
                        Phân Tích Chi Tiết Từ AI
                      </CardTitle>
                      <CardDescription>
                        Luận giải chuyên sâu về lá số tử vi của {formData.fullName}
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
