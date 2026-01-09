import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";
import { Sparkles, Gift, ArrowLeft, Loader2, Home, Palette, Banknote } from "lucide-react";
import { Streamdown } from "streamdown";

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
            <Gift className="w-5 h-5 text-red-500" />
            <span className="font-display text-lg font-semibold">Công Cụ Tết 2026</span>
          </div>
        </div>
        <div className="w-24" />
      </div>
    </header>
  );
}

function XongDatTab() {
  const [birthYear, setBirthYear] = useState("");
  const [result, setResult] = useState<any>(null);

  const xongDatMutation = trpc.tet.xongDat.useMutation({
    onSuccess: (data) => {
      setResult(data);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!birthYear) return;
    xongDatMutation.mutate({ ownerBirthYear: parseInt(birthYear) });
  };

  return (
    <div className="space-y-6">
      {!result ? (
        <Card className="max-w-md mx-auto">
          <CardHeader className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <Home className="w-8 h-8 text-red-600 dark:text-red-400" />
            </div>
            <CardTitle>Xông Đất Đầu Năm</CardTitle>
            <CardDescription>
              Tìm tuổi hợp xông đất cho gia chủ
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ownerYear">Năm sinh gia chủ</Label>
                <Input
                  id="ownerYear"
                  type="number"
                  placeholder="VD: 1990"
                  value={birthYear}
                  onChange={(e) => setBirthYear(e.target.value)}
                  min="1900"
                  max="2100"
                  required
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-red-500 to-pink-600 hover:opacity-90"
                disabled={xongDatMutation.isPending}
              >
                {xongDatMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Đang tính toán...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Xem Tuổi Xông Đất
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <Button
            variant="outline"
            onClick={() => setResult(null)}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Tính lại
          </Button>

          <Card className="border-red-200 dark:border-red-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Home className="w-5 h-5 text-red-500" />
                Kết Quả Xông Đất
              </CardTitle>
              <CardDescription>
                Gia chủ tuổi {result.ownerZodiac} - Mệnh {result.ownerElement}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                  <h4 className="font-semibold text-green-700 dark:text-green-400 mb-2">
                    Tuổi Hợp Xông Đất
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {result.suitableZodiacs.map((zodiac: string) => (
                      <span key={zodiac} className="px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 text-sm">
                        {zodiac}
                      </span>
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    Các tuổi: {result.suitableAges.join(", ")}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                  <h4 className="font-semibold text-red-700 dark:text-red-400 mb-2">
                    Tuổi Nên Tránh
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {result.avoidZodiacs.map((zodiac: string) => (
                      <span key={zodiac} className="px-3 py-1 rounded-full bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 text-sm">
                        {zodiac}
                      </span>
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    Các tuổi: {result.avoidAges.join(", ")}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-red-500" />
                Hướng Dẫn Chi Tiết
              </CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <Streamdown>{result.aiAdvice}</Streamdown>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function LuckyColorsTab() {
  const [birthYear, setBirthYear] = useState("");
  
  const luckyColors = trpc.tet.luckyColors.useQuery(
    { birthYear: parseInt(birthYear) },
    { enabled: birthYear.length === 4 && parseInt(birthYear) >= 1900 }
  );

  return (
    <div className="space-y-6">
      <Card className="max-w-md mx-auto">
        <CardHeader className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
            <Palette className="w-8 h-8 text-amber-600 dark:text-amber-400" />
          </div>
          <CardTitle>Màu Sắc May Mắn</CardTitle>
          <CardDescription>
            Tìm màu sắc hợp mệnh cho năm mới
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="colorYear">Năm sinh của bạn</Label>
              <Input
                id="colorYear"
                type="number"
                placeholder="VD: 1990"
                value={birthYear}
                onChange={(e) => setBirthYear(e.target.value)}
                min="1900"
                max="2100"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {luckyColors.data && (
        <Card className="max-w-2xl mx-auto border-amber-200 dark:border-amber-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-amber-500" />
              Màu Sắc Cho {luckyColors.data.zodiac}
            </CardTitle>
            <CardDescription>
              Mệnh {luckyColors.data.element}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="font-semibold text-green-600 dark:text-green-400 mb-3">
                Màu May Mắn
              </h4>
              <div className="flex flex-wrap gap-3">
                {luckyColors.data.luckyColors.map((color: string) => (
                  <div key={color} className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                    <div className="w-4 h-4 rounded-full bg-gradient-to-r from-green-400 to-emerald-500" />
                    <span className="font-medium">{color}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-red-600 dark:text-red-400 mb-3">
                Màu Nên Tránh
              </h4>
              <div className="flex flex-wrap gap-3">
                {luckyColors.data.avoidColors.map((color: string) => (
                  <div key={color} className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                    <div className="w-4 h-4 rounded-full bg-gradient-to-r from-red-400 to-pink-500" />
                    <span className="font-medium">{color}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function LuckyMoneyTab() {
  const [birthYear, setBirthYear] = useState("");
  
  const luckyMoney = trpc.tet.luckyMoney.useQuery(
    { recipientBirthYear: parseInt(birthYear) },
    { enabled: birthYear.length === 4 && parseInt(birthYear) >= 1900 }
  );

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <Card className="max-w-md mx-auto">
        <CardHeader className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
            <Banknote className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
          </div>
          <CardTitle>Gợi Ý Lì Xì</CardTitle>
          <CardDescription>
            Số tiền lì xì may mắn theo mệnh người nhận
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="recipientYear">Năm sinh người nhận</Label>
              <Input
                id="recipientYear"
                type="number"
                placeholder="VD: 2010"
                value={birthYear}
                onChange={(e) => setBirthYear(e.target.value)}
                min="1900"
                max="2100"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {luckyMoney.data && (
        <Card className="max-w-2xl mx-auto border-yellow-200 dark:border-yellow-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Banknote className="w-5 h-5 text-yellow-500" />
              Lì Xì Cho {luckyMoney.data.zodiac}
            </CardTitle>
            <CardDescription>
              Mệnh {luckyMoney.data.element} - Số may mắn: {luckyMoney.data.luckyNumbers.join(", ")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <h4 className="font-semibold">Số Tiền Gợi Ý</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {luckyMoney.data.suggestedAmounts.slice(0, 8).map((amount: number) => (
                  <div
                    key={amount}
                    className="p-3 rounded-lg bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 border border-yellow-200 dark:border-yellow-800 text-center"
                  >
                    <span className="font-bold text-yellow-700 dark:text-yellow-400">
                      {formatMoney(amount)}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                Các số tiền trên được tính toán dựa trên mệnh và số may mắn của người nhận
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function FullAdviceTab() {
  const [birthYear, setBirthYear] = useState("");
  const [result, setResult] = useState<any>(null);

  const fullAdviceMutation = trpc.tet.fullAdvice.useMutation({
    onSuccess: (data) => {
      setResult(data);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!birthYear) return;
    fullAdviceMutation.mutate({ birthYear: parseInt(birthYear) });
  };

  return (
    <div className="space-y-6">
      {!result ? (
        <Card className="max-w-md mx-auto">
          <CardHeader className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-red-500 to-pink-500 flex items-center justify-center">
              <Gift className="w-8 h-8 text-white" />
            </div>
            <CardTitle>Tư Vấn Tết Toàn Diện</CardTitle>
            <CardDescription>
              Nhận tư vấn đầy đủ về màu sắc, lì xì và phong thủy Tết
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullYear">Năm sinh của bạn</Label>
                <Input
                  id="fullYear"
                  type="number"
                  placeholder="VD: 1990"
                  value={birthYear}
                  onChange={(e) => setBirthYear(e.target.value)}
                  min="1900"
                  max="2100"
                  required
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-red-500 to-pink-600 hover:opacity-90"
                disabled={fullAdviceMutation.isPending}
              >
                {fullAdviceMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Đang tạo tư vấn...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Nhận Tư Vấn Tết 2026
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <Button
            variant="outline"
            onClick={() => setResult(null)}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Tư vấn khác
          </Button>

          <Card className="border-red-200 dark:border-red-800 overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-red-500 to-pink-600" />
            <CardHeader className="text-center">
              <CardTitle className="font-display text-2xl">
                Tư Vấn Tết 2026 Cho {result.zodiac}
              </CardTitle>
              <CardDescription>
                Mệnh {result.element}
              </CardDescription>
            </CardHeader>
          </Card>

          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Palette className="w-5 h-5 text-amber-500" />
                  Màu May Mắn
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {result.luckyColors.luckyColors.map((color: string) => (
                    <span key={color} className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-sm font-medium">
                      {color}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Banknote className="w-5 h-5 text-yellow-500" />
                  Số May Mắn
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {result.luckyMoney.luckyNumbers.map((num: number) => (
                    <span key={num} className="px-4 py-2 rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-lg font-bold">
                      {num}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-red-500" />
                Tư Vấn Chi Tiết Từ AI
              </CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <Streamdown>{result.aiAdvice}</Streamdown>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export default function Tet() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container py-8">
        <div className="max-w-6xl mx-auto">
          {/* Hero */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-100 dark:bg-red-900/30 mb-4">
              <Gift className="w-4 h-4 text-red-600" />
              <span className="text-sm font-medium text-red-700 dark:text-red-400">
                Tết Bính Ngọ 2026
              </span>
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Công Cụ Tết 2026
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Chuẩn bị cho một năm mới thịnh vượng với các công cụ xông đất, 
              màu may mắn và gợi ý lì xì theo mệnh.
            </p>
          </div>

          <Tabs defaultValue="full" className="w-full">
            <TabsList className="grid w-full grid-cols-4 max-w-2xl mx-auto">
              <TabsTrigger value="full">Tư Vấn Toàn Diện</TabsTrigger>
              <TabsTrigger value="xongdat">Xông Đất</TabsTrigger>
              <TabsTrigger value="colors">Màu May Mắn</TabsTrigger>
              <TabsTrigger value="money">Lì Xì</TabsTrigger>
            </TabsList>
            
            <TabsContent value="full" className="mt-8">
              <FullAdviceTab />
            </TabsContent>
            
            <TabsContent value="xongdat" className="mt-8">
              <XongDatTab />
            </TabsContent>
            
            <TabsContent value="colors" className="mt-8">
              <LuckyColorsTab />
            </TabsContent>
            
            <TabsContent value="money" className="mt-8">
              <LuckyMoneyTab />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
