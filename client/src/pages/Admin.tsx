import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Settings, Loader2, CheckCircle, XCircle, Eye, EyeOff, Trash2, RefreshCw } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useState, useEffect } from "react";
import { toast } from "sonner";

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
            <Settings className="w-5 h-5 text-primary" />
            <span className="font-display text-lg font-semibold">Quản Trị Hệ Thống</span>
          </div>
        </div>
        <div className="w-24" />
      </div>
    </header>
  );
}

export default function Admin() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  
  // Form state
  const [baseUrl, setBaseUrl] = useState("");
  const [model, setModel] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  
  // Query current settings
  const { data: currentSettings, isLoading: settingsLoading, refetch } = trpc.admin.getLLMSettings.useQuery(
    undefined,
    { enabled: user?.role === "admin" }
  );
  
  // Mutations
  const updateSettings = trpc.admin.updateLLMSettings.useMutation({
    onSuccess: () => {
      toast.success("Đã lưu cấu hình LLM thành công!");
      refetch();
    },
    onError: (error) => {
      toast.error(`Lỗi: ${error.message}`);
    },
  });
  
  const testConnection = trpc.admin.testLLMConnection.useMutation({
    onSuccess: (data) => {
      if (data.success) {
        toast.success(data.message || "Kết nối thành công!");
      } else {
        toast.error(data.error || "Kết nối thất bại");
      }
    },
    onError: (error) => {
      toast.error(`Lỗi: ${error.message}`);
    },
  });
  
  const deleteSettings = trpc.admin.deleteLLMSettings.useMutation({
    onSuccess: () => {
      toast.success("Đã xóa cấu hình tùy chỉnh. Hệ thống sẽ sử dụng LLM mặc định.");
      setBaseUrl("");
      setModel("");
      setApiKey("");
      refetch();
    },
    onError: (error) => {
      toast.error(`Lỗi: ${error.message}`);
    },
  });
  
  // Load current settings into form
  useEffect(() => {
    if (currentSettings) {
      setBaseUrl(currentSettings.baseUrl || "");
      setModel(currentSettings.model || "");
      setApiKey(currentSettings.apiKey || "");
    }
  }, [currentSettings]);
  
  const handleSave = () => {
    if (!baseUrl || !model || !apiKey) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }
    updateSettings.mutate({ baseUrl, model, apiKey });
  };
  
  const handleTest = () => {
    if (!baseUrl || !model || !apiKey) {
      toast.error("Vui lòng điền đầy đủ thông tin trước khi test");
      return;
    }
    testConnection.mutate({ baseUrl, model, apiKey });
  };
  
  const handleDelete = () => {
    if (confirm("Bạn có chắc muốn xóa cấu hình tùy chỉnh? Hệ thống sẽ sử dụng LLM mặc định.")) {
      deleteSettings.mutate();
    }
  };

  if (authLoading) {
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
              <Settings className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
              <h2 className="font-display text-2xl font-bold mb-2">Đăng Nhập Để Truy Cập</h2>
              <p className="text-muted-foreground mb-6">
                Bạn cần đăng nhập với tài khoản admin để truy cập trang quản trị.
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

  if (user.role !== "admin") {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container py-8">
          <Card className="max-w-md mx-auto text-center py-12">
            <CardContent>
              <XCircle className="w-16 h-16 mx-auto text-red-500/50 mb-4" />
              <h2 className="font-display text-2xl font-bold mb-2">Không Có Quyền Truy Cập</h2>
              <p className="text-muted-foreground mb-6">
                Trang này chỉ dành cho quản trị viên. Vui lòng liên hệ admin nếu bạn cần quyền truy cập.
              </p>
              <Button asChild variant="outline">
                <Link href="/">Quay Về Trang Chủ</Link>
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
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="font-display text-3xl font-bold mb-2">Cấu Hình LLM</h1>
            <p className="text-muted-foreground">
              Tùy chỉnh kết nối đến OpenAI-compatible API cho các tính năng AI
            </p>
          </div>

          {/* Current Status */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {currentSettings ? (
                  <>
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    Đang sử dụng LLM tùy chỉnh
                  </>
                ) : (
                  <>
                    <Settings className="w-5 h-5 text-blue-500" />
                    Đang sử dụng LLM mặc định
                  </>
                )}
              </CardTitle>
              <CardDescription>
                {currentSettings 
                  ? `Model: ${currentSettings.model} | URL: ${currentSettings.baseUrl}`
                  : "Hệ thống đang sử dụng LLM built-in của Manus. Bạn có thể cấu hình LLM riêng bên dưới."
                }
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Configuration Form */}
          <Card>
            <CardHeader>
              <CardTitle>Cấu Hình OpenAI-Compatible API</CardTitle>
              <CardDescription>
                Nhập thông tin kết nối đến API tương thích OpenAI (OpenAI, Azure OpenAI, Anthropic, local LLM, v.v.)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Base URL */}
              <div className="space-y-2">
                <Label htmlFor="baseUrl">Base URL</Label>
                <Input
                  id="baseUrl"
                  type="url"
                  placeholder="https://api.openai.com/v1"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  URL gốc của API (không bao gồm /chat/completions)
                </p>
              </div>

              {/* Model */}
              <div className="space-y-2">
                <Label htmlFor="model">Model</Label>
                <Input
                  id="model"
                  type="text"
                  placeholder="gpt-4o, gpt-4-turbo, claude-3-opus, ..."
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Tên model sử dụng cho phân tích AI
                </p>
              </div>

              {/* API Key */}
              <div className="space-y-2">
                <Label htmlFor="apiKey">API Key</Label>
                <div className="relative">
                  <Input
                    id="apiKey"
                    type={showApiKey ? "text" : "password"}
                    placeholder="sk-..."
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => setShowApiKey(!showApiKey)}
                  >
                    {showApiKey ? (
                      <EyeOff className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <Eye className="w-4 h-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  API key để xác thực với dịch vụ LLM
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 pt-4">
                <Button
                  onClick={handleTest}
                  variant="outline"
                  disabled={testConnection.isPending || !baseUrl || !model || !apiKey}
                >
                  {testConnection.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4 mr-2" />
                  )}
                  Test Kết Nối
                </Button>
                
                <Button
                  onClick={handleSave}
                  className="bg-mystic-gradient"
                  disabled={updateSettings.isPending || !baseUrl || !model || !apiKey}
                >
                  {updateSettings.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4 mr-2" />
                  )}
                  Lưu Cấu Hình
                </Button>

                {currentSettings && (
                  <Button
                    onClick={handleDelete}
                    variant="destructive"
                    disabled={deleteSettings.isPending}
                  >
                    {deleteSettings.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4 mr-2" />
                    )}
                    Xóa & Dùng Mặc Định
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Help Section */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Hướng Dẫn Cấu Hình</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <div>
                <h4 className="font-semibold text-foreground mb-1">OpenAI</h4>
                <p>Base URL: <code className="bg-muted px-1 rounded">https://api.openai.com/v1</code></p>
                <p>Model: <code className="bg-muted px-1 rounded">gpt-4o</code>, <code className="bg-muted px-1 rounded">gpt-4-turbo</code>, <code className="bg-muted px-1 rounded">gpt-3.5-turbo</code></p>
              </div>
              
              <div>
                <h4 className="font-semibold text-foreground mb-1">Azure OpenAI</h4>
                <p>Base URL: <code className="bg-muted px-1 rounded">https://YOUR_RESOURCE.openai.azure.com/openai/deployments/YOUR_DEPLOYMENT</code></p>
              </div>
              
              <div>
                <h4 className="font-semibold text-foreground mb-1">Local LLM (Ollama, LM Studio)</h4>
                <p>Base URL: <code className="bg-muted px-1 rounded">http://localhost:11434/v1</code></p>
                <p>Model: Tên model đã cài đặt</p>
              </div>
              
              <div>
                <h4 className="font-semibold text-foreground mb-1">Các dịch vụ khác</h4>
                <p>Hỗ trợ bất kỳ API nào tương thích với OpenAI Chat Completions API.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
