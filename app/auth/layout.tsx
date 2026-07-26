export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-green-50 p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-primary mb-2">DIPO</h1>
            <p className="text-muted-foreground">Digital Identity & Financial Platform</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
